import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,place,warmth,dist} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/refuge-roche-*.glb';
function seed(fire=false,wet=true){
  const s=newWorld(42);
  s.t=wet?656:228;
  Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+2.48,a:Math.PI,temp:67});
  if(fire){
    Object.assign(s.bag,{bois:8,pierre:8});
    const p={x:s.shelter.x+.82,z:s.shelter.z+1.04};
    if(!place(s,'feu',p,0).ok)throw Error('foyer indisponible');
  }
  return s;
}
async function resume(p:Page,raw:string){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
const heat=async(p:Page)=>Number((await p.locator('#vitals').textContent())?.match(/Chaleur (\d+)/)?.[1]);
async function moveUntil(p:Page,k:string,covered:boolean){
  await p.keyboard.down(k);
  try{
    if(covered)await expect(p.locator('#vitals')).toContainText('À l’abri de la pluie',{timeout:4500});
    else await expect(p.locator('#vitals')).not.toContainText('À l’abri de la pluie',{timeout:4500});
  }finally{await p.keyboard.up(k);}
}
test('marche réellement sous le surplomb humide et en ressort sans changer la protection naturelle',async({page},info)=>{
  test.setTimeout(55000);
  await page.setViewportSize({width:1280,height:720});
  await resume(page,serialize(seed()));await waitRefugeReady(page);
  const canvas=page.locator('canvas');
  await expect(page.locator('#time')).toContainText('Pluie');
  await expect(page.locator('#vitals')).not.toContainText('À l’abri de la pluie');
  const outside=await heat(page);
  await expect.poll(()=>heat(page)).toBeLessThan(outside);
  await moveUntil(page,'w',true);
  const covered=await heat(page);
  await expect.poll(()=>heat(page)).toBeGreaterThan(covered);
  await page.locator('#pause').click();
  const inside=await read(page);
  expect(dist(inside.player,inside.shelter)).toBeLessThan(1.58);
  expect(warmth(inside)).toEqual({covered:true,fire:false});
  await page.locator('#resume').click();
  await expect(canvas).toHaveAttribute('data-refuge-roche','blender',{timeout:14000});
  await expect(canvas).toHaveAttribute('data-refuge-surplomb','masque');
  await page.screenshot({path:info.outputPath('01-refuge-pluie-a-couvert-pc.png')});
  await moveUntil(page,'s',false);
  await page.keyboard.down('s');await page.waitForTimeout(420);await page.keyboard.up('s');
  await expect(canvas).toHaveAttribute('data-refuge-surplomb','visible');
  await page.screenshot({path:info.outputPath('02-refuge-pluie-entree-pc.png')});
  await page.locator('#pause').click();
  expect(warmth(await read(page))).toEqual({covered:false,fire:false});
});
test('le refuge absent protège le carnet en pause ; le foyer reprend après retry sans créer de protection',async({browser},info)=>{
  test.setTimeout(55000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');let requests=0;
    p.on('pageerror',err=>error.push(err.message));
    await p.route(asset,r=>{requests++;return r.abort();});
    await resume(p,serialize(seed(true)));
    await expect.poll(()=>requests).toBe(1);
    await expect(canvas).toHaveAttribute('data-refuge-roche','indisponible');
    await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
    await expect(p.locator('#lisiere-model-warning')).toContainText('Refuge sous roche');
    const before=await heat(p),bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
    const frozen=await bytes();await p.waitForTimeout(500);expect(await heat(p)).toBe(before);expect(await bytes()).toEqual(frozen);
    const saved=await read(p);
    expect(warmth(saved)).toEqual({covered:false,fire:true});
    await expect(p.locator('#models-status')).toContainText('Refuge sous roche · indisponible');
    await p.unroute(asset);await p.locator('#retry-lisiere').tap();
    await expect(canvas).toHaveAttribute('data-refuge-roche','blender',{timeout:14000});
    await expect(p.locator('#models-status')).toContainText('Refuge sous roche · Blender');
    expect(warmth(await read(p))).toEqual(warmth(saved));
    expect(await bytes()).toEqual(frozen);await p.locator('#resume').tap();
    await expect.poll(()=>heat(p)).toBeGreaterThan(before);
    await expect(p.locator('#vitals')).not.toContainText('À l’abri de la pluie');
    await p.screenshot({path:info.outputPath('03-refuge-feu-pluie-portrait.png')});
    expect(error).toEqual([]);
  }finally{await c.close();}
});

for(const mode of ['normal','volontaire','delai'] as const)test(`refuge ancien : ${mode==='delai'?'délai, pause et reprise volontaire':mode==='volontaire'?'pause choisie pendant transport':'chargement normal, reprise automatique'} sans modifier le monde`,async({page:p},info)=>{
 test.setTimeout(80000);await p.setViewportSize({width:320,height:480});
 const s=seed(true),date=new Date('2026-12-23T09:00:00Z');await p.clock.install({time:date});await p.clock.pauseAt(new Date(date.getTime()+1000));
 let parked:import('@playwright/test').Route|undefined;const retries:string[]=[],errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route(/\/refuge-roche-[^?]+\.glb/,r=>{if(new URL(r.request().url()).searchParams.has('retry')){retries.push(r.request().url());return r.continue();}parked=r;return;});
 await resume(p,serialize(s));
 await expect(p.locator('#hint')).toContainText('Refuge sous roche · modèle 3D en cours de chargement');
 await p.clock.runFor(150);await expect.poll(()=>!!parked).toBe(true);
 const view=p.locator('#scene');await expect(view).toHaveAttribute('data-refuge-roche','chargement');
 await expect(p.locator('#pause-panel')).toBeHidden();await expect(p.locator('#hint')).toContainText('Refuge sous roche · modèle 3D en cours de chargement');
 const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key),before=await bytes(),frozen=await read(p);
 await p.keyboard.down('w');await p.clock.runFor(700);await p.keyboard.up('w');expect(await bytes()).toEqual(before);
 if(mode==='volontaire'){await p.locator('#pause').click();await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();}
 if(mode==='delai'){
  await p.clock.fastForward(12500);await p.clock.runFor(150);await expect(view).toHaveAttribute('data-refuge-roche','indisponible');await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
  expect(await bytes()).toEqual(before);await p.locator('#retry-lisiere').click();await expect(view).toHaveAttribute('data-refuge-transport','blender',{timeout:20000});await p.clock.runFor(150);await expect(view).toHaveAttribute('data-refuge-roche','blender');
  expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
  const original=parked!.request().url(),responded=p.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await p.clock.runFor(150);
  expect(await bytes()).toEqual(before);await expect(p.locator('#resume')).toBeEnabled();await expect(p.locator('#pause-panel')).toBeVisible();await p.locator('#resume').click();
 }else{
  const original=parked!.request().url(),responded=p.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await expect(view).toHaveAttribute('data-refuge-transport','blender',{timeout:20000});await p.clock.runFor(150);
  await expect(view).toHaveAttribute('data-refuge-roche','blender');
  if(mode==='volontaire'){await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeEnabled();await p.locator('#resume').click();}
  else await expect(p.locator('#pause-panel')).toBeHidden();expect(retries).toEqual([]);
 }
 await p.clock.runFor(350);await p.locator('#pause').click();const after=await read(p);
 expect(after.player.x).toBe(frozen.player.x);expect(after.player.z).toBe(frozen.player.z);expect(after.bag).toEqual(frozen.bag);expect(after.t).toBeGreaterThan(frozen.t);expect(after.t-frozen.t).toBeLessThan(.7);expect(warmth(after)).toEqual(warmth(frozen));expect(errors).toEqual([]);
 await p.screenshot({path:info.outputPath('refuge-reprise.png')});
});
