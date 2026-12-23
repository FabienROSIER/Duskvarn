import {feedbackDuration} from '../src/feedback-window.ts';
import {expect, test, type Page} from '@playwright/test';
import {newWorld,restore,serialize,useCable,worldCableRoute,worldCableStatus, type State} from '../src/world.ts';
const key='duskvarn-v1-1',url='**/ressources-rivage-*.glb';
function shore(k:'bois'|'fibre'|'pierre'){
 const s=newWorld(42);s.t=1108;
 const n=s.nodes.find((n)=>n.kind===k&&n.id.startsWith('start-'))!;
 n.left=1;
 Object.assign(s.player,{x:n.x,z:n.z+1.6,a:Math.PI,temp:79});
 return {s,n};
}
function shoal(low=false){
 const s=newWorld(42);s.t=1108;s.axe=true;s.dawn=true;s.visits.ruins=true;s.region='shoal';s.shoalVisited=true;
 s.nav={version:1,dock:'shoal',mode:'moored'};
 const route=worldCableRoute(s);Object.assign(s.player,s.shoal.reserve);
 if(low){Object.assign(s.player,route.source);if(!useCable(s,{kind:'rig'}).ok)throw Error('câble indisponible');Object.assign(s.player,route.receiver);}
 return s;
}
async function resume(p:Page,s:State){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
test('une nouvelle partie utilise les trois ressources texturées sans charger sur l’écran titre',async({page},info)=>{
  test.setTimeout(45000);
  let downloads=0;
  page.on('request',r=>{if(r.url().includes('/ressources-rivage-')&&r.url().endsWith('.glb'))downloads++;});
  await page.setViewportSize({width:1280,height:720});
  await page.goto('/');
  await expect(page.locator('#opening-view')).toHaveAttribute('data-presented',/.+/);
  expect(downloads).toBe(0);
  await page.locator('#seed').fill('42');
  await page.locator('#start').click();
  await expect(page.locator('canvas')).toHaveAttribute('data-ressources','blender',{timeout:14000});
  expect(downloads).toBe(1);
  expect((await read(page)).seed).toBe(42);
  await page.screenshot({path:info.outputPath('ressources-nouvelle-partie-42.png')});
});
for(const kind of ['bois','pierre','fibre'] as const){
 test('ramasser jusqu’à épuisement puis reprendre : '+kind,async({page},info)=>{
  test.setTimeout(52000);
  const {s,n}=shore(kind);
  await page.setViewportSize({width:1280,height:720});
  let attempts=0;
  if(kind==='fibre')await page.route(url,r=>{attempts++;return r.abort();});
  await resume(page,s);
  const scene=page.locator('canvas');
  await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:14000});
  if(kind==='fibre'){
   await expect.poll(()=>attempts).toBe(1);
   await expect(scene).toHaveAttribute('data-ressources','rivage');
  }else await expect(scene).toHaveAttribute('data-ressources','blender',{timeout:14000});
  await page.screenshot({path:info.outputPath(kind+'-avant-recolte.png')});
  await page.locator('#gather').click();
  expect((await read(page)).nodes.find(x=>x.id===n.id)?.left).toBe(0);
  expect((await read(page)).bag[kind]).toBe(1);
  if(kind==='fibre'){
   await page.locator('#pause').click();
   await expect(page.locator('#models-status')).toContainText('Ressources · Blender Rivage provisoire');
   await page.unroute(url);
   await page.locator('#retry-models').click();
   await expect(scene).toHaveAttribute('data-ressources','blender',{timeout:14000});
   await page.locator('#resume').click();
  }
  await page.reload();await page.locator('#continue').click();
  await expect(scene).toHaveAttribute('data-ressources','blender',{timeout:14000});
  await page.screenshot({path:info.outputPath(kind+'-apres-reprise.png')});
  expect((await read(page)).nodes.find(x=>x.id===n.id)?.left).toBe(0);
  expect((await read(page)).bag[kind]).toBe(1);
 });
}
test('la réserve reste visible tant que partielle et le câble prélève le vrai stock',async({browser},info)=>{
 test.setTimeout(75000);
 const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
  await resume(p,shoal());const scene=p.locator('canvas');
  await expect(scene).toHaveAttribute('data-ressources','blender',{timeout:14000});
  await expect(scene).toHaveAttribute('data-reserve-haute','visible');
  await p.screenshot({path:info.outputPath('reserve-pleine-portrait.png')});
  await p.locator('#gather').tap();
  expect((await read(p)).shoal.reserve.left).toBe(3);
  expect((await read(p)).bag.pierre).toBe(1);
  await expect(scene).toHaveAttribute('data-reserve-haute','visible');
  await p.reload();await p.locator('#continue').tap();
  await expect(scene).toHaveAttribute('data-reserve-haute','visible');
  expect((await read(p)).shoal.reserve.left).toBe(3);
  await p.screenshot({path:info.outputPath('reserve-partielle-reprise-portrait.png')});
  for(let i=0;i<3;i++)await p.locator('#gather').tap();
  expect((await read(p)).shoal.reserve.left).toBe(0);
  expect((await read(p)).bag.pierre).toBe(4);
  await expect(scene).toHaveAttribute('data-reserve-haute','masquee');
  expect(error).toEqual([]);
 }finally{await c.close();}
 const d=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await d.newPage();await resume(p,shoal(true));
  await expect(p.locator('canvas')).toHaveAttribute('data-ressources','blender',{timeout:14000});
  await p.locator('#cable-one').tap();
  const after=worldCableStatus(await read(p));
  expect([after.reserve,after.enTrajet,after.auQuai,after.dansSac]).toEqual([3,1,0,0]);
  await expect(p.locator('canvas')).toHaveAttribute('data-reserve-haute','visible');
  await p.screenshot({path:info.outputPath('cable-reserve-partielle-paysage.png')});
 }finally{await d.close();}
});

test('les marques locales des pins ne bloquent pas le lot Blender du Rivage',async({browser},info)=>{
  test.setTimeout(52000);
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),s=newWorld(10),fallback:string[]=[];
    // This seed naturally frames two decorative pines to the left of the resource.
    const n=s.nodes.find(n=>n.id==='wild-14')!;
    s.t=1108;s.dawn=true;s.axe=true;
    Object.assign(s.player,{x:n.x-.35,z:n.z+2.55,a:Math.PI,temp:79});
    p.on('console',m=>{if(m.text().includes('Décor procédural conservé'))fallback.push(m.text());});
    await resume(p,s);
    await expect(p.locator('#scene')).toHaveAttribute('data-rivage','blender');
    expect(fallback).toEqual([]);
    await expect(p.locator('#gather')).toHaveAccessibleName('Couper le bois');
    const notice=p.locator('#notice');
    // La reprise reste lisible 9 s ; laisser une marge de cadence WebGL.
    await expect(notice).toBeHidden({timeout:feedbackDuration('Partie reprise, au moment exact de la sauvegarde.')+2_000});
    await p.screenshot({path:info.outputPath('pins-marques-et-decor-avec-rivage-blender.png')});
    expect((await read(p)).nodes.find(x=>x.id===n.id)?.left).toBe(n.max);
  }finally{await c.close();}
});

test('doubles transports refusés : vraies fibres Rivage dès le premier rendu et récolte conservée',async({page},info)=>{
 test.setTimeout(45000);
 const {s,n}=shore('fibre');let dedicated=0,rivage=0;
 await page.route(/\/ressources-rivage-[^?]+\.glb(?:\?.*)?$/,r=>{dedicated++;return r.abort();});
 await page.route(/\/rivage-[^?]+\.glb(?:\?.*)?$/,r=>{rivage++;return r.abort();});
 await page.setViewportSize({width:320,height:568});
 await resume(page,s);const scene=page.locator('#scene');
 await expect.poll(()=>dedicated&&rivage).toBeTruthy();
 await expect(scene).toHaveAttribute('data-rivage','secours');
 await expect(scene).toHaveAttribute('data-ressources','rivage');
 await page.screenshot({path:info.outputPath('rivage-blender-synchrone-premier-rendu.png')});
 await page.locator('#gather').click();
 expect((await read(page)).nodes.find(x=>x.id===n.id)?.left).toBe(0);
 expect((await read(page)).bag.fibre).toBe(1);
 await page.locator('#pause').click();
 await expect(page.locator('#models-status')).toContainText('Ressources · Blender Rivage provisoire');
 await page.unroute(/\/ressources-rivage-[^?]+\.glb(?:\?.*)?$/);
 await page.locator('#retry-models').click();
 await expect(scene).toHaveAttribute('data-ressources','blender',{timeout:14000});
 await page.locator('#resume').click();
 expect((await read(page)).nodes.find(x=>x.id===n.id)?.left).toBe(0);
 expect((await read(page)).bag.fibre).toBe(1);
});
