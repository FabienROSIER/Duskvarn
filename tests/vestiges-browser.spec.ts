import {waitVestigesReady} from './vestiges-ready.ts';
import {expect, test, type Page} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
const key='duskvarn-v1-1',url='**/vestiges-rivage-*.glb';
function scenario(wet=false){
 const s=newWorld(42);
 s.t=wet?1555:1340;s.dawn=true;s.axe=true;
 Object.assign(s.player,{x:s.ruins.x,z:s.ruins.z+2.42,a:Math.PI,temp:79});
 return s;
}
async function load(p:Page,s= scenario()){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
async function capture(p:Page,output:string){
 await p.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 await p.screenshot({path:output});
}
test('les vestiges restent absents au départ ; au nord, la stèle originale passe dans le carnet',async({browser},info)=>{
 test.setTimeout(80000);
 const c=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
 try{
  const fresh=await c.newPage();let requests=0;
  fresh.on('request',r=>{if(r.url().includes('/vestiges-rivage-'))requests++;});
  await fresh.goto('/');await fresh.locator('#seed').fill('42');await fresh.locator('#start').click();
  await expect(fresh.locator('canvas')).toHaveAttribute('data-rivage','blender',{timeout:14000});
  expect(requests).toBe(0);
  await fresh.close();
 }finally{await c.close();}
 const at=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
 try{
  const p=await at.newPage(),errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  await load(p);
  const scene=p.locator('canvas');
  await waitVestigesReady(p);
  await expect(scene).toHaveAttribute('data-rivage','blender');
  await expect(p.locator('#hint')).toContainText('Lire la stèle brisée');
  await capture(p,info.outputPath('vestiges-pc-jour-apres.png'));
  await p.locator('#gather').click();
  await expect(p.locator('#notice').and(p.getByText('Stèle : « Quand la ligne de sel pâlit, les îles envoient leurs gardiens. »'))).toBeVisible();
  expect((await read(p)).visits.ruins).toBe(true);
  await p.reload();await p.locator('#continue').click();
  await waitVestigesReady(p);
  expect((await read(p)).visits.ruins).toBe(true);
  await expect(p.locator('#hint')).toContainText('Relire la stèle brisée');await p.locator('#gather').click();await expect(p.locator('#notice')).toContainText('Quand la ligne de sel pâlit');expect((await read(p)).visits.ruins).toBe(true);
  expect(errors).toEqual([]);
 }finally{await at.close();}
});
test('tactile sous la pluie : refus des pierres, pause sûre puis lecture réelle après relance Blender',async({browser},info)=>{
 test.setTimeout(75000);
 const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage(),errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  let attempts=0;await p.route(url,r=>{attempts++;return r.abort();});
  await load(p,scenario(true));
  const canvas=p.locator('canvas');
  await expect.poll(()=>attempts).toBe(1);
  await expect(canvas).toHaveAttribute('data-vestiges','indisponible');
  await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
  await expect(p.locator('#lisiere-model-warning')).toContainText('Vestiges du Rivage');
  await expect(canvas).toHaveAttribute('data-rivage','blender');
  const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  const before=await bytes();await capture(p,info.outputPath('vestiges-portrait-pluie-avant.png'));
  expect((await read(p)).visits.ruins).toBe(false);
  await expect(p.locator('#models-status')).toContainText('Vestiges · indisponible');
  await p.unroute(url);
  await p.locator('#retry-lisiere').tap();
  await expect(canvas).toHaveAttribute('data-vestiges','blender',{timeout:14000});
  await expect(p.locator('#models-status')).toContainText('Vestiges · Blender');
  expect(await bytes()).toEqual(before);await p.locator('#resume').tap();
  await expect(p.locator('#hint')).toContainText('Lire la stèle brisée');await p.locator('#gather').tap();
  await capture(p,info.outputPath('vestiges-portrait-pluie-apres.png'));
  expect((await read(p)).visits.ruins).toBe(true);
  expect(errors).toEqual([]);
 }finally{await c.close();}
});

test('ancien carnet des ruines : transport suspendu, retry distinct et réponse tardive sans déplacement avant reprise',async({page:p})=>{
 test.setTimeout(80000);
 const at=new Date('2026-12-23T09:00:00Z');await p.clock.install({time:at});await p.clock.pauseAt(new Date(at.getTime()+1000));
 let parked:import('@playwright/test').Route|undefined;const retries:string[]=[],errors:string[]=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.route(/\/vestiges-rivage-[^?]+\.glb/,r=>{if(new URL(r.request().url()).searchParams.has('retry')){retries.push(r.request().url());return r.continue();}parked=r;return;});
 await load(p);await p.clock.runFor(150);await expect.poll(()=>!!parked).toBe(true);await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
 const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key),before=await bytes();
 await p.clock.fastForward(12500);await p.clock.runFor(150);await expect(p.locator('#scene')).toHaveAttribute('data-vestiges','indisponible');await expect(p.locator('#scene')).toHaveAttribute('data-vestiges-transport','indisponible');expect(await bytes()).toEqual(before);
 await p.locator('#retry-lisiere').click();await expect(p.locator('#scene')).toHaveAttribute('data-vestiges-transport','blender',{timeout:20000});
 await p.clock.runFor(150);await expect(p.locator('#scene')).toHaveAttribute('data-vestiges','blender');
 await p.clock.runFor(150);
 expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
 const original=parked!.request().url(),responded=p.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await p.clock.runFor(150);
 expect(await bytes()).toEqual(before);expect(errors).toEqual([]);await expect(p.locator('#scene')).toHaveAttribute('data-vestiges-transport','blender');await expect(p.locator('#scene')).toHaveAttribute('data-vestiges','blender');await expect(p.locator('#resume')).toBeEnabled();
 await p.locator('#resume').click();await p.clock.runFor(150);await p.locator('#gather').click();expect((await read(p)).visits.ruins).toBe(true);
});
