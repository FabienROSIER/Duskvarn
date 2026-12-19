import {expect, test, type BrowserContext, type Page} from '@playwright/test';
import {canPlace, newWorld, production, restore, serialize, step} from '../src/world.ts';

const key='duskvarn-v1-1';
const url='**/scierie-*.glb';
function fixture(){
  const s=newWorld(42);
  s.t=504;
  Object.assign(s.bag,{bois:26,pierre:20,fibre:16,baies:4});
  const candidates=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8;
    return {a,p:{x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)}};
  });
  const here=candidates.find(v=>Math.hypot(s.player.x-v.p.x,s.player.z-v.p.z)<3.45&&canPlace(s,'scierie',v.p).ok);
  if(!here)throw Error('emplacement indisponible');
  s.player.a=here.a;
  return {s,here};
}
async function resume(page:Page,raw:string){
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await page.goto('/');
  await page.locator('#continue').click();
}
const current=(page:Page)=>page.evaluate(k=>localStorage.getItem(k)!,key);
async function camp(page:Page){
  await page.locator('#craft').click();
  await page.getByRole('button',{name:'Camp',exact:true}).click();
}
async function inContext(c:BrowserContext,run:(p:Page,errors:string[])=>Promise<void>){
  try{
    const p=await c.newPage(),error:string[]=[];
    p.on('pageerror',e=>error.push(e.message));
    await run(p,error);
    expect(error).toEqual([]);
  }finally{await c.close();}
}
test('pose et débit en tactile : lame active, lot mûr immobile puis planches récupérées après reprise',async({browser},info)=>{
  test.setTimeout(80000);
  const {s}=fixture();let ripeSave='';
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  await inContext(c,async(p)=>{
    await resume(p,serialize(s));
    const canvas=p.locator('canvas');
    await p.locator('#build').tap();
    await p.locator('[data-build=scierie]').tap();
    await expect(canvas).toHaveAttribute('data-scierie-preview','blender',{timeout:14000});
    await p.screenshot({path:info.outputPath('01-scierie-apercu-portrait.png')});
    await p.locator('#rotate').tap();
    await p.locator('#place').tap();
    await expect(canvas).toHaveAttribute('data-scierie','blender');
    await expect(p.locator('#build-panel')).toBeHidden();
    await expect(canvas).toHaveAttribute('data-scierie-lame','immobile');
    await p.screenshot({path:info.outputPath('02-scierie-vide-portrait.png')});
    await camp(p);
    await p.getByRole('button',{name:/3 bois → 3 planche/}).tap();
    await expect(p.getByRole('button',{name:/Débit · /})).toBeDisabled();
    await p.locator('#close-book').tap();
    await expect(canvas).toHaveAttribute('data-scierie-lame','active');
    await p.screenshot({path:info.outputPath('03-scierie-active-portrait.png')});
    const save=restore(await current(p))!;
    const building=save.buildings.find(b=>b.kind==='scierie')!;
    expect(building.batch?.job).toBe('sciage');
    expect(save.bag.bois).toBe(17);
    const start=save.t;
    // Le vrai moteur fait vieillir le lot entre deux chargements, sans écrire dans une partie ouverte.
    while(production(building,save.t)!.remaining>0 && save.t-start<49)step(save,1/30,{x:0,z:0});
    expect(production(building,save.t)?.remaining).toBe(0);
    ripeSave=serialize(save);
  });
  const land=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await inContext(land,async(p)=>{
    await resume(p,ripeSave);
    const canvas=p.locator('canvas');
    await expect(canvas).toHaveAttribute('data-scierie','blender',{timeout:14000});
    await expect(canvas).toHaveAttribute('data-scierie-lame','immobile');
    await p.screenshot({path:info.outputPath('04-scierie-prete-paysage.png')});
    await camp(p);
    await p.getByRole('button',{name:'Débit · Récupérer ×3'}).tap();
    const save=restore(await current(p))!;
    expect(save.atelier?.planche).toBe(3);
    expect(save.buildings.filter(b=>b.kind==='scierie')).toHaveLength(1);
    expect(save.buildings.find(b=>b.kind==='scierie')?.batch).toBeUndefined();
    await p.reload();
    await p.locator('#continue').click();
    await expect(canvas).toHaveAttribute('data-scierie','blender',{timeout:14000});
    expect(restore(await current(p))!.atelier?.planche).toBe(3);
  });
});
test('GLB refusé, une vraie scierie coupe toujours ; le mouvement réduit prévaut après retry',async({page},info)=>{
  test.setTimeout(55000);
  const {s}=fixture();
  let requests=0;
  await page.route(url,r=>{requests++;return r.abort();});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1024,height:668});
  await resume(page,serialize(s));
  const canvas=page.locator('canvas');
  await page.locator('#build').click();
  await page.locator('[data-build=scierie]').click();
  await expect.poll(()=>requests).toBe(1);
  await expect(canvas).toHaveAttribute('data-scierie-preview','secours');
  await page.locator('#rotate').click();
  await page.locator('#place').click();
  await expect(page.locator('#build-panel')).toBeHidden();
  await expect(canvas).toHaveAttribute('data-scierie','secours');
  await camp(page);
  await page.getByRole('button',{name:/3 bois → 3 planche/}).click();
  await expect(page.getByRole('button',{name:/Débit · /})).toBeDisabled();
  await page.locator('#close-book').click();
  await expect(canvas).toHaveAttribute('data-scierie-lame','immobile');
  await page.locator('#pause').click();
  await expect(page.locator('#models-status')).toContainText('Scierie · secours');
  const before=restore(await current(page))!.buildings[0].batch;
  await page.unroute(url);
  await page.locator('#retry-models').click();
  await expect(canvas).toHaveAttribute('data-scierie','blender',{timeout:14000});
  await expect(page.locator('#models-status')).toContainText('Scierie · Blender');
  await page.locator('#resume').click();
  await expect(canvas).toHaveAttribute('data-scierie-lame','immobile');
  await page.screenshot({path:info.outputPath('05-scierie-retry-reduit-pc.png')});
  expect(restore(await current(page))!.buildings[0].batch).toEqual(before);
});
