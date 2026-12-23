import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Browser,type TestInfo} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {dist,newWorld,restore,serialize,worldPatelleSite} from '../src/world.ts';

const key='duskvarn-v1-1';
function carnetDuPlateau(){
  const s=newWorld(233);
  Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'},
    bag:{bois:9,pierre:2,fibre:4,baies:2}});
  s.visits.ruins=true;s.shoalReserveSeen=true;s.shoal.reserve.left=2;
  Object.assign(s.player,{x:s.shoal.plateau.x,z:s.shoal.plateau.z,temp:85});
  return s; // Ancien carnet compatible : pas de PV de Patelle ni de découverte du brise-vent.
}
async function withApproach(browser:Browser,info:TestInfo,body:(f:Awaited<ReturnType<typeof approach>>)=>Promise<void>){
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true});
  try{await body(await approach(c,info));}finally{await c.close();}
}
async function approach(c:Awaited<ReturnType<Browser['newContext']>>,info:TestInfo){
  const p=await c.newPage(),input=await c.newCDPSession(p),opening=carnetDuPlateau(),raw=serialize(opening);
  const clock=new Date('2026-12-20T08:00:00Z');
  await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
  expect(raw).not.toMatch(/patelleHp|briseVent/);
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const run=(ms:number)=>p.clock.runFor(ms);
  const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  const tap=async(sel:string)=>{
    const a=await p.locator(sel).boundingBox();expect(a,sel).not.toBeNull();
    await p.touchscreen.tap(a!.x+a!.width/2,a!.y+a!.height/2);
  };
  const walk=async(dx:number,dz:number,ms:number)=>{
    const a=await p.locator('#joystick').boundingBox();expect(a).not.toBeNull();
    const cx=a!.x+a!.width/2,cz=a!.y+a!.height/2,r=Math.max(22,Math.min(a!.width,a!.height)*.34);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+dx*r,y:cz+dz*r}]});
    await holdNativeTouch(()=>run(ms));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const shot=async(name:string)=>{
    const {data}=await input.send('Page.captureScreenshot',{format:'png'});
    await writeFile(info.outputPath(name),Buffer.from(data,'base64'));
  };
  const site=worldPatelleSite(opening),gather=p.locator('#gather'),hint=p.locator('#hint'),scene=p.locator('#scene'),
    impact=p.locator('#combat-impact'),vitals=p.locator('#vitals');
  await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(500);
  await expect(hint).toContainText('sur la crête');
  await expect(scene).toHaveAttribute('data-patelle-modele','blender');
  const g=site.guardHeading;
  await walk(-Math.sin(g),-Math.cos(g),2067);
  await walk(-Math.sin(g),-Math.cos(g),600);
  await run(193);
  await expect(hint).toContainText('écarte-toi sur le côté');
  await expect(hint.locator('.direction-mark')).toHaveCount(0); // Ne pas faire passer le cap de la créature pour l’esquive.
  await expect(scene).toHaveAttribute('data-patelle-phase','redressement');
  await expect(vitals).toContainText('Vie 100');
  await shot('01-redressement.png');
  return {p,run,read,tap,walk,shot,site,gather,hint,scene,impact,vitals,opening};
}
test('Patelle : rester droit devant affiche uniquement le vrai impact',async({browser},info)=>{
  test.setTimeout(50000);
  await withApproach(browser,info,async({run,impact,vitals,p,tap,read,shot,opening})=>{
    await run(690);
    await expect(impact).toBeVisible();
    await expect(impact).toHaveText('Tu es touché');
    await expect(p.locator('#notice')).toContainText('Le souffle de la Patelle te percute');
    await expect(vitals).toContainText('Vie 86');
    await shot('02-impact.png');
    await run(540);await tap('#pause');
    const stored=await read();
    expect(stored.player.hp).toBe(86);expect(stored.bag).toEqual(opening.bag);
  });
});

test('Patelle : une esquive tactile donne accès au pare-vent sans tuer ni perdre de pierres',async({browser},info)=>{
  test.setTimeout(65000);
  await withApproach(browser,info,async({run,impact,vitals,p,tap,read,shot,scene,site,walk,gather,opening})=>{
    const side=site.guardHeading+Math.PI/2;
    await walk(Math.sin(side),Math.cos(side),617);await run(350);
    await expect(impact).toBeHidden();
    await expect(vitals).toContainText('Vie 100');
    await expect(scene).toHaveAttribute('data-patelle-phase','recuperation');
    await tap('#pause');const {player}=await read();await tap('#resume');
    const L=dist(player,site.relic);
    expect(L).toBeGreaterThan(1.65);
    await walk((site.relic.x-player.x)/L,(site.relic.z-player.z)/L,Math.round((L-.6)/4.7*1000));await run(80);
    await expect(gather).toHaveAccessibleName('Étudier le pare-vent de la crête');
    await tap('#gather');await run(156);
    await expect(p.locator('#notice')).toContainText('palissade au nord de toi');
    await shot('02-vestige-etudie.png');
    const studied=await read();expect(studied.shoalWindKnown).toBe(true);
    expect(studied.player.hp).toBe(100);
    expect(studied.bag).toEqual(opening.bag);
    expect(studied.shoal.reserve.left).toBe(2);
    expect(studied.patelle?.phase).not.toBe('vaincue');
    await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(480);
    await expect(gather).not.toHaveAccessibleName('Étudier le pare-vent de la crête');
    await tap('#pause');expect((await read()).shoalWindKnown).toBe(true);
  });
});
