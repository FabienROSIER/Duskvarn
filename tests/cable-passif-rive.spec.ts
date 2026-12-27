import {chargeBeforeReceiver} from './cable-source-fixture.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Browser} from '@playwright/test';
import {act,atSea,boatPose,dist,restore,serialize,step,useCable,voyageStatus,worldCableRoute,worldCableStatus,type State} from '../src/world.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1',still={x:0,z:0};
function mouillage(){
  const s=matinSansHache(233);
  marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
  marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
  expect(act(s)).toMatchObject({ok:true});
  for(let i=0;i<4600;i++){
    const v=voyageStatus(s),b=boatPose(s);
    if(v.action==='dock')return s;
    const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);
    step(s,1/60,still,false,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:
      Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
  }
  throw Error('Mouillage du Goulet non atteint.');
}
async function jouer(browser:Browser,s:State){
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(String(e)));
  const at=new Date('2026-12-21T09:00:00Z');
  await p.clock.install({time:at});await p.clock.pauseAt(new Date(at.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  const centre=async(sel:string)=>{
    const l=p.locator(sel),b=await l.boundingBox();expect(b,sel).not.toBeNull();
    const x=b!.x+b!.width/2,y=b!.y+b!.height/2;
    expect(await l.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y}),sel+' au toucher').toBe(true);
    return {x,y};
  };
  const tap=async(sel:string)=>{if(/^#cable-(rig|one|all|collect|brake|resume|heavy)$/.test(sel)){await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});}if(sel==='#gather')await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});const a=await centre(sel);await p.touchscreen.tap(a.x,a.y);await p.clock.runFor(190);};
  const move=async(x:number,z:number,ms:number)=>{
    const j=await centre('#joystick');
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[j]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:j.x+x,y:j.y+z}]});
    await holdNativeTouch(()=>p.clock.runFor(ms));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.clock.runFor(190);
  };
  const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');if(!atSea(s)){await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});}
  return {c,p,errors,centre,tap,move,read};
}

test('quitter la cale dégage le filet en portrait sans déplier la passe ni perdre le retour',async({browser},info)=>{
  test.slow();
  const b=await jouer(browser,mouillage());
  const {p,tap,move,read,centre}=b;
  const panel=p.locator('#cable-panel'),route=p.locator('#voyage-bar'),compact=p.locator('#voyage-expand'),action=p.locator('#gather');
  try{
    await expect(action).toHaveAccessibleName('Accoster');await expect(panel).toBeHidden();
    await tap('#gather');
    await expect(action).toHaveAccessibleName(/Rembarquer/);await expect(panel).toBeHidden();
    await expect(compact).toBeVisible();await expect(route).toBeHidden();
    await p.screenshot({path:info.outputPath('01-cale.png')});

    await move(1.5,-29,790);
    const rive=await read();
    expect(rive.region).toBe('shoal');expect(rive.axe).toBe(false);expect(rive.visits.ruins).toBe(false);
    expect(worldCableStatus(rive)).toMatchObject({station:'receiver',installed:false,actions:[]});
    expect(voyageStatus(rive).action).toBe('none');
    await expect(p.locator('#scene')).toHaveAttribute('data-carrelet-modele','blender');
    await expect(compact).toBeHidden();await expect(route).toBeHidden();
    await p.screenshot({path:info.outputPath('02-rive-portrait.png')});
    // Graine 233, caméra native : ce point du carré du filet est derrière la palette sur le témoin.
    const caveat=await p.evaluate(()=>document.elementFromPoint(66,166)?.id);
    expect.soft(caveat,'Le carré du filet ne doit pas être sous la palette').toBe('scene');
    await expect(panel).toBeHidden({timeout:1500});
    await centre('#map-open');
    await expect(p.locator('#objective')).toHaveText('Goulet noir · exploration libre');
    await expect(p.locator('#hint .direction-mark')).toHaveCount(0);

    await move(-1.5,29,785);
    await expect(action).toHaveAccessibleName(/Rembarquer/);await expect(panel).toBeHidden();
    await expect(compact).toBeVisible();await expect(route).toBeHidden();
    await tap('#voyage-expand');await expect(route).toBeVisible();
    await tap('#sail-lee');await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    await tap('#gather');await expect(panel).toBeHidden();
    expect(await read()).toMatchObject({passage:'chenal',nav:{mode:'sailing',lastDock:'shoal'}});
    await expect(action).toHaveAccessibleName('Revenir au quai');await tap('#gather');
    await expect(action).toHaveAccessibleName(/Rembarquer/);await expect(compact).toBeVisible();
    expect(atSea(await read())).toBe(false);expect(b.errors).toEqual([]);
  }finally{await b.c.close();}
});

test('la source et le bac actif restent manœuvrables même hors de la zone de retour',async({browser})=>{
  test.slow();
  const s=mouillage();expect(act(s)).toMatchObject({ok:true});
  const cable=worldCableRoute(s);
  marcher(s,s.shoal.lee,.7);marcher(s,cable.source,1.2);
  const a=await jouer(browser,s);
  try{
    await expect(a.p.locator('#cable-rig')).toBeVisible();
    await a.tap('#cable-rig');
    expect((await a.read()).cable?.phase).toBe('pret');
    expect(a.errors).toEqual([]);
  }finally{await a.c.close();}

  expect(useCable(s,{kind:'rig'}).ok).toBe(true);
  marcher(s,s.shoal.lee,.8);marcher(s,s.chart.docks.shoal.land,.4);
  for(let i=0;i<48;i++)step(s,1/60,{x:.045,z:-1});
  expect(worldCableStatus(s)).toMatchObject({station:'receiver',installed:true});
  expect(voyageStatus(s).action).toBe('none');
  chargeBeforeReceiver(s,1);const b=await jouer(browser,s);
  try{
    await expect(b.p.locator('#cable-one')).toBeHidden();
    await expect(b.p.locator('#cable-brake')).toBeVisible();await b.tap('#cable-brake');
    expect((await b.read()).cable).toMatchObject({phase:'descente',load:1,braked:true});
    await expect(b.p.locator('#cable-resume')).toBeVisible();await b.tap('#cable-resume');
    await waitInPlace(b.p,8000);
    await expect(b.p.locator('#cable-collect')).toBeVisible();await b.tap('#cable-collect');
    const bag=await b.read();expect(bag.cable?.phase).toBe('retour');expect(bag.bag.pierre).toBe(1);
    await expect(b.p.locator('#cable-panel')).toBeVisible();
    await expect(b.p.locator('#cable-status')).toContainText('remonte à vide');
    await expect(b.p.locator('#cable-collect')).toBeHidden();
    await expect(b.p.locator('#voyage-bar')).toBeHidden();
    expect(b.errors).toEqual([]);
  }finally{await b.c.close();}
});
