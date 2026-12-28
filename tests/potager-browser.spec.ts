import {expect, test, type BrowserContext, type Page} from '@playwright/test';
import {canPlace, newWorld, place, production, restore, serialize, step} from '../src/world.ts';

const key='duskvarn-v1-1';
const url='**/potager-*.glb';
function fixture(){
  const s=newWorld(42);
  s.t=504;
  Object.assign(s.bag,{bois:26,pierre:20,fibre:16,baies:4});
  const candidates=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8;
    return {a,p:{x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)}};
  });
  const here=candidates.find(v=>Math.hypot(s.player.x-v.p.x,s.player.z-v.p.z)<3.45&&canPlace(s,'jardin',v.p).ok);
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
test('pose tactile et baies, maturation à la reprise puis récolte sans changer le lot',async({browser},info)=>{
  test.setTimeout(75000);
  const {s}=fixture();let ripeSave='';
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  await inContext(c,async(p)=>{
    await resume(p,serialize(s));
    const canvas=p.locator('canvas');
    await p.locator('#build').tap();
    await p.locator('[data-build=jardin]').tap();
    await expect(canvas).toHaveAttribute('data-potager-preview','blender',{timeout:14000});
    await p.screenshot({path:info.outputPath('01-potager-apercu-portrait.png')});
    await p.locator('#rotate').tap();
    await p.locator('#place').tap();
    await expect(canvas).toHaveAttribute('data-potager','blender');
    await expect(p.locator('#build-panel')).toBeHidden();
    await p.screenshot({path:info.outputPath('02-potager-vide-portrait.png')});
    await camp(p);
    await p.getByRole('button',{name:/1 baie → 4 baies/}).tap();
    await expect(p.locator('.camp-card')).toContainText('Baies ·');
    await expect(p.getByRole('button',{name:/Baies · /})).toBeDisabled();
    await p.locator('#close-book').tap();
    await p.screenshot({path:info.outputPath('03-potager-baies-pousse-portrait.png')});
    const save=restore(await current(p))!;
    const bed=save.buildings.find(b=>b.kind==='jardin')!;
    expect(bed.batch?.job).toBe('fruit');
    expect(save.bag.baies).toBe(3);
    const start=save.t;
    // Avance la vraie simulation dans un carnet neuf, sans écrire dans une partie en cours.
    while(production(bed,save.t)!.remaining>0 && save.t-start<98) step(save,1/30,{x:0,z:0});
    expect(production(bed,save.t)?.remaining).toBe(0);
    ripeSave=serialize(save);
  });
  const land=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await inContext(land,async(p)=>{
    await resume(p,ripeSave);
    await expect(p.locator('canvas')).toHaveAttribute('data-potager','blender',{timeout:14000});
    await p.screenshot({path:info.outputPath('04-potager-baies-mures-paysage.png')});
    await camp(p);
    await p.getByRole('button',{name:'Baies · Récupérer ×4'}).tap();
    const save=restore(await current(p))!;
    expect(save.bag.baies).toBe(7);
    expect(save.buildings.filter(b=>b.kind==='jardin')).toHaveLength(1);
    expect(save.buildings.find(b=>b.kind==='jardin')?.batch).toBeUndefined();
  });
});

test('panne GLB sur potager ancien : pause sûre sans dépense, retry puis vraie culture du lin',async({page},info)=>{
  test.setTimeout(55000);
  const {s,here}=fixture();
  expect(place(s,'jardin',here.p,0).ok).toBeTruthy();
  let requests=0;
  await page.route(url,r=>{requests++;return r.abort();});
  await page.setViewportSize({width:844,height:390});
  await resume(page,serialize(s));
  await expect.poll(()=>requests).toBe(1);
  const canvas=page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-potager','indisponible');
  await expect(page.locator('#construction-model-warning')).toContainText('indisponible');
  await expect(page.locator('#resume')).toBeDisabled();
  const frozen=await current(page);expect(restore(frozen)!.buildings[0].batch).toBeUndefined();
  expect(restore(frozen)!.bag).toEqual(s.bag);
  await page.screenshot({path:info.outputPath('05-potager-pause-indisponible-paysage.png')});
  await expect(page.locator('#models-status')).toContainText('Potager · indisponible');
  await page.unroute(url);
  await page.locator('#retry-models').click();
  await expect(canvas).toHaveAttribute('data-potager','blender',{timeout:14000});
  await expect(page.locator('#models-status')).toContainText('Potager · Blender');
  await expect(page.locator('#resume')).toBeEnabled();expect(await current(page)).toBe(frozen);
  await page.locator('#resume').click();
  await camp(page);
  await page.getByRole('button',{name:/1 fibre → 5 fibres/}).click();
  await expect(page.locator('.camp-card')).toContainText('Lin ·');
  await page.locator('#close-book').click();
  const planted=restore(await current(page))!;expect(planted.buildings[0].batch?.job).toBe('lin');
  expect(planted.bag.fibre).toBe(s.bag.fibre-1);
  await page.screenshot({path:info.outputPath('06-potager-lin-pousse-paysage.png')});
  const save=restore(await current(page))!;
  const bed=save.buildings[0];
  const start=save.t;
  while(production(bed,save.t)!.remaining>0 && save.t-start<83) step(save,1/30,{x:0,z:0});
  expect(production(bed,save.t)?.remaining).toBe(0);
  // Même partie, rouverte via un second contexte : le stockage n’est jamais réécrit à chaud.
  const second=await page.context().browser()!.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  await inContext(second,async(p)=>{
    await resume(p,serialize(save));
    await expect(p.locator('canvas')).toHaveAttribute('data-potager','blender',{timeout:14000});
    await p.screenshot({path:info.outputPath('07-potager-lin-mur-portrait.png')});
    await camp(p);
    await expect(p.getByRole('button',{name:'Lin · Récupérer ×5'})).toBeEnabled();
  });
});
