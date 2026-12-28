import {expect, test, type BrowserContext, type Page} from '@playwright/test';
import {canPlace, newWorld, place, manage, production, restore, serialize, step} from '../src/world.ts';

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
    await p.getByRole('button',{name:/3 bois → 3 planche/}).tap();await p.locator('[data-sawmill-confirm]').tap();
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
test('GLB refusé : aucune pose ni débit sans modèle, vraie scierie en mouvement réduit après retry',async({page},info)=>{
  // Deux traces GitHub (#219) passent toutes les assertions de refus/retry, mais
  // les vrais clics SwiftShader à 3,1–3,6 s épuisent 55 s avant le camp.
  // Budget par phase, sans modifier les délais des attentes ni les gestes.
  test.setTimeout(80000);
  const {s}=fixture();
  let requests=0;
  await page.route(url,r=>{requests++;return r.abort();});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1024,height:668});
  const canvas=page.locator('canvas');
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await test.step('Refus GLB, sauvegarde intacte et vrai réessai',async()=>{
    await resume(page,serialize(s));
    await page.locator('#build').click();
    await page.locator('[data-build=scierie]').click();
    await expect.poll(()=>requests).toBe(1);
    await expect(canvas).toHaveAttribute('data-scierie-preview','indisponible');
    await page.locator('#rotate').click();
    const before=restore(await current(page))!;await page.locator('#place').click();
    const refused=restore(await current(page))!;
    expect(refused.buildings).toEqual(before.buildings);expect(refused.bag).toEqual(before.bag);
    await page.locator('#cancel-build').click();await page.locator('#pause').click();
    await expect(page.locator('#models-status')).toContainText('Scierie · indisponible');
    const frozen=await current(page);await page.unroute(url);
    await page.locator('#retry-models').click();
    await expect(canvas).toHaveAttribute('data-scierie','blender',{timeout:14000});
    expect(await current(page)).toBe(frozen);await page.locator('#resume').click();
  },{timeout:45000});
  await test.step('Construction et débit réel en mouvement réduit',async()=>{
    await page.locator('#build').click();await page.locator('[data-build=scierie]').click();await page.locator('#rotate').click();
    await page.locator('#place').click();await expect(page.locator('#build-panel')).toBeHidden();
    await camp(page);await page.getByRole('button',{name:/3 bois → 3 planche/}).click();await page.locator('[data-sawmill-confirm]').click();
    await expect(page.getByRole('button',{name:/Débit · /})).toBeDisabled();
    await page.locator('#close-book').click();await expect(canvas).toHaveAttribute('data-scierie-lame','immobile');
    const after=restore(await current(page))!;expect(after.buildings[0].batch?.job).toBe('sciage');expect(after.bag.bois).toBe(17);
  },{timeout:35000});
  // La capture de preuve reste dans le budget global, après les assertions métier.
  await page.screenshot({path:info.outputPath('05-scierie-retry-reduit-pc.png')});
  expect(errors).toEqual([]);
});

test('scierie active ancienne dont le GLB est suspendu : timeout, carnet gelé, retry et lot intact',async({page})=>{
  const {s,here}=fixture();expect(place(s,'scierie',here.p,0).ok).toBe(true);
  expect(manage(s,s.buildings[0].id,'sciage').ok).toBe(true);const batch=s.buildings[0].batch;
  let parked:()=>void=()=>{};const gate=new Promise<void>(r=>parked=r);
  const requests:string[]=[];
  await page.clock.install({time:new Date('2026-12-20T08:00:00Z')});
  await page.route(/\/scierie-[^/]+\.glb(?:\?[^/]*)?$/,async r=>{
    const requestUrl=r.request().url();requests.push(requestUrl);
    if(!new URL(requestUrl).searchParams.has('retry'))await gate;
    await r.continue();
  });
  await resume(page,serialize(s));const canvas=page.locator('canvas');await expect.poll(()=>requests.length).toBe(1);
  const frozen=await current(page);await page.clock.fastForward(12500);
  await expect(canvas).toHaveAttribute('data-scierie','indisponible');await expect(page.locator('#resume')).toBeDisabled();
  expect(await current(page)).toBe(frozen);await page.locator('#retry-construction').click();
  await expect(canvas).toHaveAttribute('data-scierie','blender',{timeout:14000});
  expect(requests.length).toBe(2);expect(new URL(requests[1]).searchParams.get('retry')).toBe('2');
  const late=page.waitForResponse(r=>r.url()===requests[0]);parked();await late;
  await expect(page.locator('#resume')).toBeEnabled();expect(await current(page)).toBe(frozen);
  await page.locator('#resume').click();expect(restore(await current(page))!.buildings[0].batch).toEqual(batch);
});
