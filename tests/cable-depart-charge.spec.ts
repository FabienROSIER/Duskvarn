import {chargeBeforeReceiver} from './cable-source-fixture.ts';
import {expect,test,type BrowserContext,type Page} from '@playwright/test';
import {newWorld,place,restore,serialize,useCable,worldCableRoute,worldCableStatus} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1';
const portrait={width:320,height:480};
const landscape={width:844,height:390};
function shore(rain:boolean){
  const s=newWorld(42);
  Object.assign(s,{t:rain?1550:1030,region:'shoal',axe:true,dawn:true,shoalVisited:true,shoalReserveSeen:true,
    nav:{version:1,dock:'shoal',mode:'moored'}});
  s.visits.ruins=true;
  if(rain){
    const spot={x:140,z:0};
    Object.assign(s.bag,{bois:7,pierre:3,fibre:3});
    Object.assign(s.player,spot);
    expect(place(s,'toit',spot,0).ok).toBe(true);
    expect(place(s,'feu',spot,0).ok).toBe(true);
  }
  const route=worldCableRoute(s);
  Object.assign(s.player,route.source);
  expect(useCable(s,{kind:'rig'}).ok).toBe(true);
  Object.assign(s.player,route.receiver,{a:Math.PI,temp:rain?33:70});
  return s;
}

async function play(c:BrowserContext,source?:string){
  const p=await c.newPage(),input=await c.newCDPSession(p);
  const clock=new Date('2026-12-20T05:10:00Z');
  await p.clock.install({time:clock});
  await p.clock.pauseAt(new Date(clock.getTime()+1000));
  if(source)await p.addInitScript(({key,source})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,source);
  },{key,source});
  await p.goto('/');
  async function press(sel:string,dx=0,dy=0){
    const box=await p.locator(sel).boundingBox();
    expect(box,sel).not.toBeNull();
    const x=box!.x+box!.width/2+dx,y=box!.y+box!.height/2+dy;
    expect(await p.evaluate(({x,y,sel})=>Boolean(document.elementFromPoint(x,y)?.closest(sel)),{x,y,sel}),sel+' au toucher').toBe(true);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  }
  const release=()=>input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const tap=async(sel:string,ms=190)=>{if(/^#cable-(rig|one|all|collect|brake|resume|heavy)$/.test(sel)){await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});}await press(sel);await release();if(ms)await p.clock.runFor(ms);};
  const walk=async(dx:number,dy:number,ms:number)=>{
    await press('#joystick',dx,dy);await p.clock.runFor(ms);await release();await p.clock.runFor(190);
  };
  const read=async()=>restore(await p.evaluate(k=>{
    window.dispatchEvent(new Event('pagehide'));
    return localStorage.getItem(k)!;
  },key))!;
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');const current=await read();if(current.region==='shoal'&&current.nav.mode!=='sailing'){await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});}
  return {p,tap,walk,read,snapshot:()=>p.evaluate(k=>localStorage.getItem(k)!,key)};
}
const note=(p:Page)=>p.locator('#voyage-cargo');
const stock=(s:ReturnType<typeof shore>)=>{
  const {reserve,enTrajet,auQuai,dansSac}=worldCableStatus(s);
  return [reserve,enTrajet,auQuai,dansSac];
};
async function geometry(p:Page){
  const d=await p.evaluate(()=>{
    const rect=(sel:string)=>{
      const el=document.querySelector<HTMLElement>(sel)!,b=el.getBoundingClientRect();
      return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:b.width,h:b.height,overflow:el.scrollWidth-el.clientWidth};
    };
    const controls=['#sail-wide','#sail-lee','#gather','#pause','#camera-right','#map-open','#joystick'];
    const touchable=controls.every(sel=>{
      const r=rect(sel);
      return r.w>0&&r.h>0&&r.x>=0&&r.y>=0&&r.r<=innerWidth&&r.b<=innerHeight&&
        !!document.elementFromPoint(r.x+r.w/2,r.y+r.h/2)?.closest(sel);
    });
    return {bar:rect('#voyage-bar'),hint:rect('#hint'),legend:rect('#voyage-estimate'),
      info:rect('#voyage-info'),note:rect('#voyage-cargo'),touchable};
  });
  expect(d.note.x).toBeGreaterThanOrEqual(d.bar.x);
  expect(d.note.y).toBeGreaterThanOrEqual(d.legend.b);
  expect(d.note.r).toBeLessThanOrEqual(d.bar.r);
  expect(d.note.b).toBeLessThanOrEqual(d.bar.b);
  expect(d.note.overflow).toBeLessThanOrEqual(1);
  expect(d.note.h).toBeLessThanOrEqual(17);
  expect(d.bar.b).toBeLessThan(d.hint.y);
  expect(d.touchable).toBe(true);
  for(const route of ['lee','wide']){
    const cold=p.locator('#sail-'+route+'-cold');
    await expect(cold).toBeVisible();
    await expect(cold).toContainText('≈');
  }
}

test('320×480, froid et frein : le départ signale les quatre pierres laissées, sans imposer de retour',async({browser},info)=>{
  test.setTimeout(75_000);
  const c=await browser.newContext({viewport:portrait,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    let b=await play(c,serialize(chargeBeforeReceiver(shore(true),4)));
    await expect(b.p.locator('#cable-all')).toBeHidden();await b.p.clock.runFor(650);await b.tap('#cable-brake');
    const braked=(await b.read()).cable;
    expect(braked).toMatchObject({phase:'descente',load:4,braked:true});
    await b.tap('#pause',0);
    const paused=await b.snapshot();
    await b.p.close();
    b=await play(c,paused);
    expect((await b.read()).cable).toEqual(braked);
    await b.tap('#voyage-expand');
    await expect(b.p.locator('#cable-status')).toContainText('4 pierres');
    await expect(note(b.p)).toBeHidden();
    await b.walk(-8.5,29.5,620);
    await expect(b.p.locator('#gather span')).toHaveText('Rembarquer');
    await expect(b.p.locator('#cable-panel')).toBeHidden();
    await expect(b.p.locator('#hint')).toContainText('Froid : halte sous toit');
    await expect(b.p.locator('#hint svg')).toHaveCount(1);
    const before=(await b.read());
    expect(stock(before)).toEqual([0,4,0,0]);
    await expect(note(b.p)).toHaveText('4 pierres restent au Goulet.',{timeout:2200});
    await expect(note(b.p)).toBeVisible();
    await expect(b.p.locator('#gather')).toHaveAttribute('aria-describedby','voyage-cargo');
    await expect(b.p.locator('#voyage-info')).toContainText('Pluie forte');
    await geometry(b.p);
    await b.p.screenshot({path:info.outputPath('depart-froid-320x480.png')});
    expect((await b.read()).cable).toEqual(before.cable);

    await b.tap('#gather');
    await expect(note(b.p)).toBeHidden();
    await expect(b.p.locator('#gather span')).toHaveText('Revenir au quai');
    expect((await b.read()).nav.mode).toBe('sailing');
    expect(stock(await b.read())).toEqual([0,4,0,0]);
    await b.tap('#gather');
    expect((await b.read()).nav.mode).toBe('moored');
    expect((await b.read()).cable).toEqual(braked);
    await b.tap('#cable-resume');
    const s=await b.read();
    expect(s.cable?.phase).toBe('descente');
    const elapsed=s.cable!.phase==='descente'?s.cable!.elapsed:0;
    await waitInPlace(b.p,Math.ceil((worldCableRoute(s).downSeconds-elapsed)*1000)+240);
    expect(stock(await b.read())).toEqual([0,0,4,0]);
    await b.tap('#cable-collect');
    expect(stock(await b.read())).toEqual([0,0,0,4]);
    await expect(b.p.locator('#cable-collect')).toBeHidden();
    await b.walk(4,29.5,300);
    await expect(b.p.locator('#gather span')).toHaveText('Rembarquer');
    await expect(b.p.locator('#cable-panel')).toBeHidden();
    await expect(b.p.locator('#voyage-bar')).toBeVisible();
    await expect(note(b.p)).toBeHidden();
    expect(stock(await b.read())).toEqual([0,0,0,4]);
  }finally{await c.close();}
});

test('844×390 : une pierre en trajet ou arrivée est signalée hors de portée, pas le stock resté en haut',async({browser},info)=>{
  test.setTimeout(75_000);
  const c=await browser.newContext({viewport:landscape,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const b=await play(c,serialize(chargeBeforeReceiver(shore(false),1)));
    await expect(b.p.locator('#cable-one')).toBeHidden();await b.walk(-8.5,29.5,620);
    await expect(b.p.locator('#gather span')).toHaveText('Rembarquer');
    await expect(b.p.locator('#cable-panel')).toBeHidden();
    const moving=await b.read();
    expect(moving.cable).toMatchObject({phase:'descente',braked:false,load:1});
    expect(stock(moving)).toEqual([3,1,0,0]);
    await expect(note(b.p)).toHaveText('1 pierre reste au Goulet.',{timeout:2200});
    await expect(note(b.p)).toBeVisible();
    await geometry(b.p);
    const elapsed=moving.cable!.phase==='descente'?moving.cable!.elapsed:0;
    await waitInPlace(b.p,Math.ceil((worldCableRoute(moving).downSeconds-elapsed)*1000)+240);
    expect(stock(await b.read())).toEqual([3,0,1,0]);
    await expect(note(b.p)).toHaveText('1 pierre reste au Goulet.');
    await b.p.screenshot({path:info.outputPath('charge-arrivee-844x390.png')});
    await b.walk(8.5,-29.5,620);
    await expect(b.p.locator('#cable-status')).toContainText('1 pierre à récupérer');
    await expect(note(b.p)).toBeHidden();
    await b.tap('#cable-collect');
    await expect(b.p.locator('#cable-collect')).toBeHidden();
    await b.walk(-8.5,29.5,620);
    await expect(b.p.locator('#cable-panel')).toBeHidden();
    await expect(b.p.locator('#voyage-bar')).toBeVisible();
    await expect(note(b.p)).toBeHidden();
    expect(stock(await b.read())).toEqual([3,0,0,1]);
  }finally{await c.close();}
});
