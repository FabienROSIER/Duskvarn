import {expect,test,type Page,type Locator} from '@playwright/test';
import {newWorld,stock,place,transferCrate,serialize,restore,type State} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1';
function camp(door?:'porte'|'mur'){
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};
 expect(place(s,'etabli',door?{x:-7.5,z:20}:{x:-9,z:17},door?3*Math.PI/2:0).ok).toBe(true);expect(place(s,'casier',door?{x:-9,z:17}:{x:-7,z:18},0).ok).toBe(true);
 for(const [k,n] of [['bois',3],['pierre',1],['fibre',2]] as const)for(let i=0;i<n;i++)expect(transferCrate(s,'pose-2',k,'deposit').ok).toBe(true);
 if(door)expect(place(s,door,{x:-9,z:18.5},0).ok).toBe(true);s.bag={bois:1,pierre:4,fibre:0,baies:3};return s;
}
function onFloor(){const s=newWorld(42);Object.assign(s.player,{x:-21,z:8.5});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:3};s.atelier={...stock(s),bench2:true};expect(place(s,'etabli',{x:-19,z:8.5},3*Math.PI/2).ok).toBe(true);expect(place(s,'caillebotis',{x:-21,z:6.5},0).ok).toBe(true);const floor=s.buildings[1];expect(place(s,'casier',floor,0,false,false,{kind:'floor',ids:[floor.id]}).ok).toBe(true);expect(transferCrate(s,'pose-3','bois','deposit').ok).toBe(true);s.bag.bois=1;return s;}
const raw=(page:Page)=>page.evaluate(k=>localStorage.getItem(k)!,key),read=async(page:Page)=>restore(await raw(page))!;
const controls=(page:Page,recipe:'planche'|'corde')=>({toggle:page.locator(`[data-local-supply="${recipe}"]`),panel:page.locator('#local-supply-'+recipe),bench:page.locator(`#local-supply-${recipe}-bench`),crate:page.locator(`#local-supply-${recipe}-crate`),preview:page.locator(`#local-supply-${recipe}-preview`),confirm:page.locator(`#local-supply-${recipe}-confirm`),cancel:page.locator(`#local-supply-${recipe}-cancel`),status:page.locator(`#local-supply-${recipe}-status`)});
const tab=(page:Page,label:string)=>page.locator('#workshop').getByRole('button',{name:label,exact:true});
async function boot(page:Page,s:State){await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);}
async function open(page:Page,s:State){const scene=page.locator('#scene');if(s.buildings.some(b=>b.kind==='etabli'))await expect(scene).toHaveAttribute(s.atelier?.bench2?'data-ateliers':'data-bench','blender',{timeout:14000});if(s.buildings.some(b=>b.kind==='casier'))await expect(scene).toHaveAttribute('data-casier','blender',{timeout:14000});await expect(page.locator('#craft')).toBeEnabled({timeout:14000});await page.locator('#craft').tap();await tab(page,'Outils').tap();}
// Each locator.press focuses its target before delivering the real browser key event.
// Independent read-only checks share an observation phase instead of serial renderer round trips.
async function choose(page:Page,id:'planche'|'corde',crate='pose-2',keyboard=false){const a=controls(page,id);if(keyboard)await a.toggle.press('Enter');else await a.toggle.tap();await expect(a.panel).toBeVisible();await Promise.all([expect(a.bench).toHaveValue(''),expect(a.crate).toHaveValue(''),expect(a.preview).toBeDisabled(),expect(a.confirm).toBeDisabled()]);
 if(keyboard){await a.bench.press('ArrowDown');await a.crate.press('ArrowDown');}else{await a.bench.selectOption('pose-1');await a.crate.selectOption(crate);}await Promise.all([expect(a.bench).toHaveValue('pose-1'),expect(a.crate).toHaveValue(crate),expect(a.preview).toBeEnabled(),expect(a.confirm).toBeDisabled()]);return a;}
async function footer(page:Page,a:ReturnType<typeof controls>,message:string){
 const note=page.locator('#book-note');await Promise.all([expect(note).toContainText(message),expect(note).toBeInViewport({ratio:1}),expect(page.locator('#workshop [role=status],#workshop [aria-live]')).toHaveCount(1),expect(note).toHaveAttribute('role','status'),expect(a.status).not.toHaveAttribute('aria-live',/.+/),expect(a.status).not.toHaveAttribute('role',/.+/),(async()=>expect(a.confirm).toHaveAttribute('aria-describedby',await a.status.getAttribute('id')??''))()]);
 expect(await note.evaluate(el=>{const b=el.getBoundingClientRect(),scroll=document.querySelector('#recipes')!.getBoundingClientRect();return b.top>=scroll.bottom-.5&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el;})).toBe(true);
}
async function sizes(...elements:Locator[]){const boxes=await Promise.all(elements.map(el=>el.boundingBox()));for(const b of boxes){expect(b).not.toBeNull();expect(b!.width).toBeGreaterThanOrEqual(44);expect(b!.height).toBeGreaterThanOrEqual(44);}}
for(const viewport of [{width:320,height:480},{width:1280,height:720}])test.describe(`appoint ${viewport.width}×${viewport.height}`,()=>{
 test.use({viewport,hasTouch:true,isMobile:viewport.width===320,deviceScaleFactor:1,reducedMotion:'reduce'});
 test('choix explicites, aperçu pur, annuler/recette/fermeture brûlent le ticket, paiement unique natif',async({page},info)=>{
  // Desktop CI traces spent ~102 s on the first keyboard/preview/cancel cycle alone.
  // Retain all three aborts in the same camp, with a bounded desktop-only budget.
  const keyboard=viewport.width>380;test.setTimeout(keyboard?210000:120000);const s=camp();await boot(page,s);await open(page,s);const before=await raw(page);
  await expect(page.locator('[data-recipe=planche]')).toBeDisabled();await expect(page.locator('[data-local-supply]')).toHaveCount(2);
  const historical=await page.locator('#book-note').textContent();let a=await choose(page,'planche','pose-2',keyboard);await footer(page,a,'Choisis les deux sources');await sizes(a.toggle,a.bench,a.crate,a.preview,a.confirm,a.cancel);
  if(keyboard)await a.preview.press('Enter');else await a.preview.tap();await Promise.all([expect(a.status).toContainText('1 bois du sac + 1 bois du Casier n°2 → 1 planche · Établi n°1'),expect(a.confirm).toBeEnabled(),expect(a.confirm).toBeFocused()]);await footer(page,a,'Aperçu prêt');expect(await raw(page)).toBe(before);
  if(keyboard)await a.confirm.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));else await a.confirm.scrollIntoViewIfNeeded();await Promise.all([expect(a.confirm).toBeInViewport({ratio:1}),expect(a.cancel).toBeInViewport({ratio:1})]);await page.screenshot({path:info.outputPath('appoint-planche-'+viewport.width+'.png')});await a.cancel.tap();await expect(a.panel).toBeHidden();await expect(page.locator('#book-note')).toHaveText(historical??'');expect(await raw(page)).toBe(before);
  a=await choose(page,'planche','pose-2',keyboard);await a.preview.tap();await tab(page,'Camp').tap();await tab(page,'Outils').tap();await expect(a.panel).toBeHidden();expect(await raw(page)).toBe(before);
  a=await choose(page,'planche','pose-2',keyboard);await a.preview.tap();await page.keyboard.press('Escape');await expect(page.locator('#workshop')).toBeHidden();await open(page,s);await expect(a.panel).toBeHidden();
  // PC: navigation/abort is independently checked; payment/reload is its own fresh-fixture test below.
  if(keyboard){const unchanged=await read(page);expect(unchanged.bag).toEqual(s.bag);expect(unchanged.buildings).toEqual(s.buildings);expect(stock(unchanged)).toEqual(stock(s));return;}
  a=await choose(page,'planche','pose-2',keyboard);await a.preview.tap();if(keyboard)await a.confirm.press('Enter');else await a.confirm.tap();await expect(a.panel).toBeHidden();const paid=await read(page);expect(paid.bag.bois).toBe(0);expect(paid.buildings[1].crate).toEqual({bois:2,pierre:1,fibre:2});expect(stock(paid).planche).toBe(1);
  const b=await choose(page,'corde','pose-2',keyboard);await b.preview.tap();await expect(b.status).toContainText('0 fibre du sac + 2 fibres du Casier n°2 → 1 corde');await b.confirm.tap();const after=await read(page);expect(after.buildings[1].crate).toEqual({bois:2,pierre:1,fibre:0});expect(stock(after).corde).toBe(1);expect(stock(after).planche).toBe(1);expect(after.bag.pierre).toBe(s.bag.pierre);
  await page.locator('#close-book').tap();await page.locator('#pause').tap();await page.reload();await page.locator('#continue').tap();await open(page,s);await expect(b.panel).toBeHidden();expect(stock(await read(page)).corde).toBe(1);
 });
 if(viewport.width>380)test('confirmer planche puis corde, paiement exact et recharge réelle',async({page})=>{
  // CI passed in 116.005 s; cloud replay reported 121.623 s including teardown.
  // Give this complete desktop payment/reload cycle a bounded margin.
  test.setTimeout(180000);const s=camp();await boot(page,s);await open(page,s);const before=await raw(page),keyboard=true;
  // Same initial native camp as the navigation test, no shared context or transition setter.
  await expect(page.locator('[data-recipe=planche]')).toBeDisabled();await expect(page.locator('[data-local-supply]')).toHaveCount(2);
  const a=await choose(page,'planche','pose-2',keyboard);await a.preview.tap();await expect(a.status).toContainText('1 bois du sac + 1 bois du Casier n°2 → 1 planche · Établi n°1');await expect(a.confirm).toBeEnabled();expect(await raw(page)).toBe(before);
  await a.confirm.press('Enter');await expect(a.panel).toBeHidden();const paid=await read(page);expect(paid.bag.bois).toBe(0);expect(paid.buildings[1].crate).toEqual({bois:2,pierre:1,fibre:2});expect(stock(paid).planche).toBe(1);
  const b=await choose(page,'corde','pose-2',keyboard);await b.preview.tap();await expect(b.status).toContainText('0 fibre du sac + 2 fibres du Casier n°2 → 1 corde');await b.confirm.tap();const after=await read(page);expect(after.buildings[1].crate).toEqual({bois:2,pierre:1,fibre:0});expect(stock(after).corde).toBe(1);expect(stock(after).planche).toBe(1);expect(after.bag.pierre).toBe(s.bag.pierre);
  await page.locator('#close-book').tap();await page.locator('#pause').tap();await page.reload();await page.locator('#continue').tap();await open(page,s);await expect(b.panel).toBeHidden();const resumed=await read(page);expect(stock(resumed).corde).toBe(1);expect(stock(resumed).planche).toBe(1);expect(resumed.bag).toEqual(after.bag);expect(resumed.buildings).toEqual(after.buildings);
 });
});
test.describe('appoint réel gardé',()=>{
 test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('porte réellement fermée refuse, vraie ouverture puis nouvel aperçu et paiement',async({page},info)=>{
  test.setTimeout(120000); // Two full book/preview cycles + real door gesture under cloud SwiftShader; no retry.
  const s=camp('porte');await boot(page,s);await open(page,s);const before=await raw(page),a=await choose(page,'planche');await a.preview.tap();await expect(a.status).toContainText('Aucun accès court libre au casier');await footer(page,a,'Aucun accès court libre au casier');await expect(a.confirm).toBeDisabled();expect(await raw(page)).toBe(before);await page.screenshot({path:info.outputPath('porte-appoint-refus.png')});
  await page.locator('#close-book').tap();await expect(page.locator('#gather')).toContainText('Ouvrir');await page.locator('#gather').tap();expect((await read(page)).buildings[2].doorOpen).toBe(true);await open(page,s);const b=await choose(page,'planche');await b.preview.tap();await expect(b.confirm).toBeEnabled();await b.confirm.tap();expect(stock(await read(page)).planche).toBe(1);
 });
 test('stock préparé plein refuse, sans débit',async({page},info)=>{
  const s=camp();s.atelier={...stock(s),planche:99};await boot(page,s);await open(page,s);const before=await raw(page),a=await choose(page,'planche');await a.preview.tap();await expect(a.status).toContainText('Stock plein');await footer(page,a,'Stock plein');await expect(a.confirm).toBeDisabled();expect(await raw(page)).toBe(before);await page.screenshot({path:info.outputPath('appoint-plein.png')});
 });
 test('mur permanent : refus explicite et aucun débit',async({page})=>{
  const s=camp('mur');await boot(page,s);await open(page,s);const before=await raw(page),a=await choose(page,'planche');await a.preview.tap();await expect(a.status).toContainText('Aucun accès court libre au casier');await footer(page,a,'Aucun accès court libre au casier');await expect(a.confirm).toBeDisabled();expect(await raw(page)).toBe(before);
 });
 test('vrai casier porté : transport du plancher arrêté, reprise réelle obligatoire, puis appoint',async({page},info)=>{
  test.setTimeout(90000);const s=onFloor(),asset=/\/assets\/Ateliers-[^?]+\.glb(?:\?.*)?$/;let calls=0;
  await page.route(asset,r=>++calls===1?r.abort():r.continue());await boot(page,s);const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-ateliers','indisponible',{timeout:14000});await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#construction-model-warning')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();const blocked=await read(page);expect(blocked.bag).toEqual(s.bag);expect(blocked.buildings).toEqual(s.buildings);expect(stock(blocked).planche).toBe(0);
  await page.locator('#retry-construction').tap();await expect(scene).toHaveAttribute('data-ateliers','blender',{timeout:14000});await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();await open(page,s);const a=await choose(page,'planche','pose-3');await a.preview.tap();await expect(a.confirm).toBeEnabled();await page.screenshot({path:info.outputPath('appoint-plancher-apres-retry.png')});await a.confirm.tap();const saved=await read(page);expect(saved.buildings[2].support).toEqual(s.buildings[2].support);expect(saved.bag.bois).toBe(0);expect(stock(saved).planche).toBe(1);expect(calls).toBe(2);
 });
 test('fabrication ordinaire sans poste ni casier reste la voie par défaut',async({page})=>{
  const s=newWorld(42);s.axe=true;s.bag.bois=2;s.bag.fibre=2;await boot(page,s);await open(page,s);await expect(page.locator('[data-local-supply]')).toHaveCount(0);await page.locator('[data-recipe=planche]').tap();await page.locator('[data-recipe=corde]').tap();const saved=await read(page);expect(stock(saved).planche).toBe(1);expect(stock(saved).corde).toBe(1);expect(saved.buildings).toEqual([]);
 });
});
