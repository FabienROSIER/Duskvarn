import {test,expect,type Page,type Locator} from '@playwright/test';
import {newWorld,place,canPlace,serialize,restore,costText,costs} from '../src/world.ts';
import {readFileSync} from 'node:fs';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',asset=/\/assets\/mur-fenetre-i-[^?]+\.glb(?:\?.*)?$/;
function camp(withWindow=false){
 const s=newWorld(42);Object.assign(s.player,{a:0});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:0};
 expect(place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok).toBe(true);
 const p={x:Math.round(s.player.x),z:Math.round(s.player.z+2.8)};
 expect(canPlace(s,'fenetre',p,0).ok).toBe(true);
 if(withWindow)expect(place(s,'fenetre',p,0).ok).toBe(true);
 return {s,p};
}
const read=async(page:Page)=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
async function saves(page:Page,raw:string,backup?:string){
 await page.addInitScript(({key,raw,backup})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(backup&&!localStorage.getItem(key+'-backup'))localStorage.setItem(key+'-backup',backup);},{key,raw,backup});
}
async function hitTarget(e:Locator){
 await e.scrollIntoViewIfNeeded();
 await expect(e).toBeInViewport({ratio:1});
 const hit=await e.evaluate(node=>{const r=node.getBoundingClientRect();return {w:r.width,h:r.height,
  visible:[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].every(([x,y])=>node.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)))};});
 expect(hit.w).toBeGreaterThanOrEqual(44);expect(hit.h).toBeGreaterThanOrEqual(44);expect(hit.visible).toBe(true);
}
for(const [width,height,touch] of [[320,480,true],[844,390,true],[1280,720,false]] as const)test.describe(`Fenêtre I ${width}×${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
 test('plan natif, aperçu réel, refus sans débit, pose et démontage exacts',async({page},info)=>{
  test.setTimeout(120000);
  const {s,p}=camp(),activate=(l:Locator)=>touch?l.tap():l.click(),canvas=page.locator('#scene');
  let fail=width===320;const requests:string[]=[];
  await page.route(asset,r=>{requests.push(r.request().url());return fail?r.abort():r.continue();});
  await saves(page,serialize(s));await page.goto('/');await activate(page.locator('#continue'));await waitRefugeReady(page);
  await expect(canvas).toHaveAttribute('data-bench','blender',{timeout:14000});
  if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled();await activate(page.locator('#resume'));}
  await activate(page.locator('#build'));
  const catalogue=page.locator('#build-catalogue'),card=page.getByRole('button',{name:'Mur à fenêtre I',exact:true});
  await expect(catalogue).toBeVisible();await page.locator('#build-family-jump').selectOption('parois');
  await hitTarget(card);expect(costs.fenetre).toEqual({bois:4,pierre:0,fibre:1,baies:0});expect(costText(costs.fenetre)).toBe('4 bois · 1 fibre');await expect(card.locator('[data-build-cost]')).toHaveText(costText(costs.fenetre));await expect(card.locator('use')).toHaveAttribute('href','#plan-fenetre');
  await activate(card);await expect(page.locator('#snap')).toBeVisible();
  if(fail){
   await expect(canvas).toHaveAttribute('data-fenetre','indisponible');await expect(page.locator('#place')).toBeDisabled();
   await page.keyboard.press('e');
   await expect(page.locator('#notice')).toBeVisible();
   await expect(page.locator('#notice')).toHaveText(/^(Modèle 3D|Mur à fenêtre I : modèle) indisponible · réessaie depuis Pause\.$/i);
   const denied=await read(page);expect(denied.bag).toEqual(s.bag);expect(denied.buildings).toEqual(s.buildings);
   fail=false;await activate(page.locator('#pause'));await expect(page.locator('#retry-models')).toBeVisible();await activate(page.locator('#retry-models'));
   await expect(canvas).toHaveAttribute('data-fenetre','blender',{timeout:20000});await activate(page.locator('#resume'));
   expect(requests.some(url=>new URL(url).searchParams.get('retry')==='2')).toBe(true);
  }
  await expect(canvas).toHaveAttribute('data-fenetre-preview','blender');
  await expect(page.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
  if(width===320){
   // Observe at the first valid preview, not after the passive notice TTL.
   const current=await page.locator('#notice').evaluate(e=>({hidden:(e as HTMLElement).hidden,text:e.textContent??''}));
   expect(current.hidden||!(/^(Modèle 3D|Mur à fenêtre I : modèle) indisponible · réessaie depuis Pause\.$/i).test(current.text),JSON.stringify(current)).toBe(true);
  }
  await page.screenshot({path:info.outputPath('fenetre-aperçu.png')});
  await activate(page.locator('#place'));await expect(canvas).toHaveAttribute('data-fenetre-rendus','1');
  const owned=(await read(page)).buildings.find(b=>b.kind==='fenetre');expect(owned).toMatchObject({...p,a:0});
  expect((await read(page)).bag).toEqual({...s.bag,bois:s.bag.bois-4,fibre:s.bag.fibre-1});
  expect(JSON.parse((await canvas.getAttribute('data-fenetre-poses'))!)).toEqual([expect.objectContaining({id:owned!.id,...p,a:0})]);
  await page.screenshot({path:info.outputPath('fenetre-posée.png')});
  await activate(page.locator('#craft'));await activate(page.getByRole('button',{name:'Camp',exact:true}));
  const campCard=page.locator('.camp-card').filter({hasText:'Mur à fenêtre I n° '+owned!.id.slice(5)});
  await expect(campCard).toHaveCount(1);await expect(campCard.locator('use')).toHaveAttribute('href','#plan-fenetre');
  await activate(campCard.locator('summary').filter({hasText:'Démontage'}));
  const remove=campCard.getByRole('button',{name:/Démonter/});await expect(remove).toContainText(costText(costs.fenetre));await activate(remove);
  const confirm=campCard.getByRole('button',{name:/Confirmer/});await expect(confirm).toContainText(costText(costs.fenetre));await activate(confirm);
  await expect(canvas).toHaveAttribute('data-fenetre-rendus','0');const refunded=await read(page);expect(refunded.bag).toEqual(s.bag);expect(refunded.buildings).toEqual(s.buildings);
 });
});
test('carnet fenêtre : vrai modèle absent bloque entrée, retry puis montage exact avant reprise, les deux originaux intacts',async({page},info)=>{
 test.setTimeout(120000);
 const {s}=camp(true),raw=serialize(s),backup=serialize(camp().s),canvas=page.locator('#scene');let fail=true;const urls:string[]=[];
 await page.route(asset,r=>{urls.push(r.request().url());return fail?r.abort():r.continue();});await saves(page,raw,backup);
 await page.addInitScript(({raw,backup})=>{if(!localStorage.getItem('duskvarn-v1-2')){localStorage.setItem('duskvarn-v1-2',backup);localStorage.setItem('duskvarn-v1-2-backup',raw);}},{raw,backup});
 await page.goto('/');
 await expect(canvas).toHaveAttribute('data-fenetre','indisponible',{timeout:20000});
 await expect(page.locator('#continue')).toBeHidden();await expect(page.locator('#hero-entry-status')).toContainText('Mur à fenêtre I');
 await expect(page.locator('#hero-entry-retry')).toBeVisible();
 const copies=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup'),localStorage.getItem('duskvarn-v1-2'),localStorage.getItem('duskvarn-v1-2-backup'),localStorage.getItem('duskvarn-v1-3'),localStorage.getItem('duskvarn-v1-3-backup')],key);
 const original=[raw,backup,backup,raw,null,null];expect(await copies()).toEqual(original);
 await page.locator('#manage-saves').click();await expect(page.locator('#carnet-list').getByRole('button',{name:'Reprendre'})).toHaveCount(0);
 await page.locator('#carnet-import').setInputFiles({name:'fenetre.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await expect(page.locator('#carnet-message')).toContainText('Aucun carnet n’a été écrit');
 expect(await copies()).toEqual(original);await page.locator('#close-carnets').click();
 await expect(canvas).toHaveAttribute('data-fenetre','indisponible');
 await page.screenshot({path:info.outputPath('fenetre-carnet-indisponible.png')});
 fail=false;await page.locator('#hero-entry-retry').click();await expect(canvas).toHaveAttribute('data-fenetre','blender',{timeout:20000});
 await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').click();
 await expect(page.locator('#pause-panel')).toBeVisible();await expect(canvas).toHaveAttribute('data-fenetre-rendus','1');
 await expect(canvas).toHaveAttribute('data-fenetre-mounted',/.+/);await expect(page.locator('#resume')).toBeEnabled();
 expect(await copies()).toEqual(original);expect(urls.some(url=>new URL(url).searchParams.has('retry'))).toBe(true);
 const downloading=page.waitForEvent('download');await page.locator('#export').click();const downloaded=await downloading;
 const exportPath=await downloaded.path();expect(exportPath).toBeTruthy();expect(readFileSync(exportPath!,'utf8')).toBe(raw);
 expect(await copies()).toEqual(original);
 await page.screenshot({path:info.outputPath('fenetre-carnet-remonté.png')});
 await page.locator('#resume').click();await expect(page.locator('#pause-panel')).toBeHidden();
 const after=await read(page);expect(after.buildings).toEqual(s.buildings);expect(after.bag).toEqual(s.bag);
});


test('vrai secours sélectionné et import prêt : montage avant reprise, export original et aucune rotation prématurée',async({page},info)=>{
 test.setTimeout(120000);
 const {s}=camp(true),raw=serialize(s),bad='{"broken":true}',canvas=page.locator('#scene');
 let release!:()=>void;const gate=new Promise<void>(r=>{release=r;});
 await page.route(asset,async r=>{await gate;await r.continue();});
 await saves(page,bad,raw);await page.goto('/');
 await expect(canvas).toHaveAttribute('data-fenetre','chargement');await expect(page.locator('#continue')).toBeHidden();
 const copies=(id:string)=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],'duskvarn-v1-'+id);
 expect(await copies('1')).toEqual([bad,raw]);release();
 await expect(canvas).toHaveAttribute('data-fenetre','blender',{timeout:20000});
 await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').click();
 await expect(page.locator('#pause-panel')).toBeVisible();await expect(canvas).toHaveAttribute('data-fenetre-mounted',/.+/);await expect(page.locator('#resume')).toBeEnabled();
 expect(await copies('1')).toEqual([bad,raw]);
 async function exported(){const download=page.waitForEvent('download');await page.locator('#export').click();const file=await (await download).path();expect(file).toBeTruthy();expect(readFileSync(file!,'utf8')).toBe(raw);}
 await exported();expect(await copies('1')).toEqual([bad,raw]);
 await page.screenshot({path:info.outputPath('fenetre-secours-remonté.png')});
 // Deliberate leave after real mounting; a canonical save may now occur in slot1.
 await page.locator('#return-title').click();await page.locator('#manage-saves').click();
 await page.locator('#carnet-import').setInputFiles({name:'fenetre-ready.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await expect(page.locator('#carnet-message')).toContainText('Partie importée dans le carnet 2');
 expect(await copies('2')).toEqual([raw,null]);
 await page.locator('#carnet-list section').nth(1).getByRole('button',{name:'Reprendre',exact:true}).click();
 await expect(page.locator('#pause-panel')).toBeVisible();await expect(canvas).toHaveAttribute('data-fenetre-rendus','1');await expect(canvas).toHaveAttribute('data-fenetre-mounted',/.+/);await expect(page.locator('#resume')).toBeEnabled();
 expect(await copies('2')).toEqual([raw,null]);await exported();expect(await copies('2')).toEqual([raw,null]);
 await page.screenshot({path:info.outputPath('fenetre-import-remonté.png')});
 await page.locator('#resume').click();await expect(page.locator('#pause-panel')).toBeHidden();
 const restored=restore((await copies('2'))[0]!)!;expect(restored.buildings).toEqual(s.buildings);expect(restored.bag).toEqual(s.bag);
});
