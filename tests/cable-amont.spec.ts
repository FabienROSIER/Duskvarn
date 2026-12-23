import {expect,test,type BrowserContext} from '@playwright/test';
import {dist,newWorld,restore,serialize,useCable,worldCableRoute,worldCableStatus,type P} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1';
function fixture(seed:number,wet=false,installed=false){
  const s=newWorld(seed);
  Object.assign(s,{dawn:true,axe:true,t:wet?1518:1030,region:'shoal',shoalVisited:true,shoalReserveSeen:true,
    nav:{version:1,dock:'shoal',mode:'moored'}});
  s.visits.ruins=true;
  const r=worldCableRoute(s);Object.assign(s.player,r.source);
  if(installed)expect(useCable(s,{kind:'rig'}).ok).toBe(true);
  return s;
}
async function open(c:BrowserContext,raw:string){
  const p=await c.newPage(),input=await c.newCDPSession(p);
  const t=new Date('2026-12-20T08:25:00Z');
  await p.clock.install({time:t});await p.clock.pauseAt(new Date(t.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');
  const press=async(sel:string,dx=0,dz=0)=>{
    const b=await p.locator(sel).boundingBox();expect(b,sel).not.toBeNull();
    const x=b!.x+b!.width/2+dx,y=b!.y+b!.height/2+dz;
    expect(await p.evaluate(({x,y,sel})=>!!document.elementFromPoint(x,y)?.closest(sel),{x,y,sel}),sel+' au toucher').toBe(true);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  };
  const release=()=>input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const tap=async(sel:string)=>{await press(sel);await release();await p.clock.runFor(190);};
  const read=async()=>restore(await p.evaluate(k=>{
    window.dispatchEvent(new Event('pagehide'));
    return localStorage.getItem(k)!;
  },key))!;
  const walk=async(target:P,range=1.5)=>{
    for(let i=0;i<22;i++){
      const s=await read(),gap=dist(s.player,target);
      if(gap<range)return;
      const radius=29;
      // Default, unrotated camera: the two joystick axes align with world X/Z.
      await press('#joystick',(target.x-s.player.x)*radius/gap,(target.z-s.player.z)*radius/gap);
      try {await waitInPlace(p,Math.min(860,Math.round((gap-.25)/4.4*1000)));}
      finally {await release();await p.clock.runFor(70);}
    }
    throw new Error('Station non atteinte : '+JSON.stringify(target));
  };
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
  return {p,tap,read,walk};
}
const amounts=(s:ReturnType<typeof fixture>)=>{
  const {reserve,enTrajet,auQuai,dansSac}=worldCableStatus(s);
  return [reserve,enTrajet,auQuai,dansSac];
};

test('320×480 : réparer, envoyer depuis le haut, suivre le bac, le vider une fois',async({browser},info)=>{
  test.setTimeout(85_000);
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const s=fixture(233),r=worldCableRoute(s);
    let b=await open(c,serialize(s));
    await expect(b.p.locator('#cable-status')).toContainText('basalte de la réserve au ponton');
    await expect(b.p.locator('#cable-all')).toBeHidden();
    await b.tap('#cable-rig');
    await expect(b.p.locator('#cable-all')).toHaveText('Descendre 4 pierres');
    await expect(b.p.locator('#cable-status')).toContainText('t’attend au ponton');
    await expect(b.p.locator('#gather span')).toHaveText('Ramasser');
    expect(amounts(await b.read())).toEqual([4,0,0,0]);
    await b.p.screenshot({path:info.outputPath('01-pret-en-haut.png')});
    await b.tap('#cable-all');
    await expect(b.p.locator('#objective')).toContainText('le bac descend');
    const sent=await b.read();
    expect(sent.cable).toMatchObject({phase:'descente',load:4});
    expect(amounts(sent)).toEqual([0,4,0,0]);
    await b.p.screenshot({path:info.outputPath('02-bac-parti.png')});
    await b.p.close();
    b=await open(c,serialize(sent));
    expect(amounts(await b.read())).toEqual([0,4,0,0]);
    await b.walk(s.shoal.plateau);
    await b.walk(r.receiver);
    await waitInPlace(b.p,900);
    await expect(b.p.locator('#cable-collect')).toBeVisible();
    expect(amounts(await b.read())).toEqual([0,0,4,0]);
    await b.p.screenshot({path:info.outputPath('03-bac-au-ponton.png')});
    await b.tap('#cable-collect');
    await expect(b.p.locator('#cable-collect')).toBeHidden();
    expect(amounts(await b.read())).toEqual([0,0,0,4]);
  }finally{await c.close();}
});

test('844×390 : un ancien montage autorise le portage et l’envoi partiel distincts',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const s=fixture(77,true,true),b=await open(c,serialize(s));
    await expect(b.p.locator('#cable-one')).toHaveText('Descendre 1 pierre');
    await b.tap('#gather');
    expect(amounts(await b.read())).toEqual([3,0,0,1]);
    await expect(b.p.locator('#cable-all')).toHaveText('Descendre 3 pierres');
    const box=(await b.p.locator('#cable-one').boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    await b.p.screenshot({path:info.outputPath('01-portage-ou-cable-844.png')});
    await b.tap('#cable-one');
    expect(amounts(await b.read())).toEqual([2,1,0,1]);
    await expect(b.p.locator('#cable-collect')).toBeHidden();
    await expect(b.p.locator('#cable-brake')).toBeHidden();
  }finally{await c.close();}
});
