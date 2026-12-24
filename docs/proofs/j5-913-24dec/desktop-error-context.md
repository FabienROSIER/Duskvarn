# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: approvisionnement-ui.spec.ts >> appoint 1280×720 >> choix explicites, aperçu pur, annuler/recette/fermeture brûlent le ticket, paiement unique natif
- Location: tests/approvisionnement-ui.spec.ts:22:2

# Error details

```
Error: expect(locator).toBeInViewport() failed

Locator:  locator('#local-supply-planche-confirm')
Expected: in viewport
Received: viewport ratio 0.99609375
Timeout:  8000ms

Call log:
  - Expect "toBeInViewport" locator('#local-supply-planche-confirm') with timeout 8000ms
  - waiting for locator('#local-supply-planche-confirm')
    12 × locator resolved to <button type="button" id="local-supply-planche-confirm" aria-describedby="local-supply-planche-status">Confirmer</button>
       - unexpected value "viewport ratio 0.99609375"

```

```yaml
- button "Confirmer"
```

# Test source

```ts
  1  | import {expect,test,type Page,type Locator} from '@playwright/test';
  2  | import {newWorld,stock,place,transferCrate,serialize,restore,type State} from '../src/world.ts';
  3  | import {waitRefugeReady} from './refuge-ready.ts';
  4  | const key='duskvarn-v1-1';
  5  | function camp(door?:'porte'|'mur'){
  6  |  const s=newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};
  7  |  expect(place(s,'etabli',door?{x:-7.5,z:20}:{x:-9,z:17},door?3*Math.PI/2:0).ok).toBe(true);expect(place(s,'casier',door?{x:-9,z:17}:{x:-7,z:18},0).ok).toBe(true);
  8  |  for(const [k,n] of [['bois',3],['pierre',1],['fibre',2]] as const)for(let i=0;i<n;i++)expect(transferCrate(s,'pose-2',k,'deposit').ok).toBe(true);
  9  |  if(door)expect(place(s,door,{x:-9,z:18.5},0).ok).toBe(true);s.bag={bois:1,pierre:4,fibre:0,baies:3};return s;
  10 | }
  11 | function onFloor(){const s=newWorld(42);Object.assign(s.player,{x:-21,z:8.5});s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:3};s.atelier={...stock(s),bench2:true};expect(place(s,'etabli',{x:-19,z:8.5},3*Math.PI/2).ok).toBe(true);expect(place(s,'caillebotis',{x:-21,z:6.5},0).ok).toBe(true);const floor=s.buildings[1];expect(place(s,'casier',floor,0,false,false,{kind:'floor',ids:[floor.id]}).ok).toBe(true);expect(transferCrate(s,'pose-3','bois','deposit').ok).toBe(true);s.bag.bois=1;return s;}
  12 | const raw=(page:Page)=>page.evaluate(k=>localStorage.getItem(k)!,key),read=async(page:Page)=>restore(await raw(page))!;
  13 | const controls=(page:Page,recipe:'planche'|'corde')=>({toggle:page.locator(`[data-local-supply="${recipe}"]`),panel:page.locator('#local-supply-'+recipe),bench:page.locator(`#local-supply-${recipe}-bench`),crate:page.locator(`#local-supply-${recipe}-crate`),preview:page.locator(`#local-supply-${recipe}-preview`),confirm:page.locator(`#local-supply-${recipe}-confirm`),cancel:page.locator(`#local-supply-${recipe}-cancel`),status:page.locator(`#local-supply-${recipe}-status`)});
  14 | const tab=(page:Page,label:string)=>page.locator('#workshop').getByRole('button',{name:label,exact:true});
  15 | async function boot(page:Page,s:State){await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);}
  16 | async function open(page:Page,s:State){const scene=page.locator('#scene');if(s.buildings.some(b=>b.kind==='etabli'))await expect(scene).toHaveAttribute(s.atelier?.bench2?'data-ateliers':'data-bench','blender',{timeout:14000});if(s.buildings.some(b=>b.kind==='casier'))await expect(scene).toHaveAttribute('data-casier','blender',{timeout:14000});await expect(page.locator('#craft')).toBeEnabled({timeout:14000});await page.locator('#craft').tap();await tab(page,'Outils').tap();}
  17 | async function choose(page:Page,id:'planche'|'corde',crate='pose-2',keyboard=false){const a=controls(page,id);if(keyboard){await a.toggle.focus();await a.toggle.press('Enter');}else await a.toggle.tap();await expect(a.panel).toBeVisible();await expect(a.bench).toHaveValue('');await expect(a.crate).toHaveValue('');await expect(a.preview).toBeDisabled();await expect(a.confirm).toBeDisabled();
  18 |  if(keyboard){await a.bench.focus();await a.bench.press('ArrowDown');await a.crate.focus();await a.crate.press('ArrowDown');}else{await a.bench.selectOption('pose-1');await a.crate.selectOption(crate);}await expect(a.bench).toHaveValue('pose-1');await expect(a.crate).toHaveValue(crate);await expect(a.preview).toBeEnabled();await expect(a.confirm).toBeDisabled();return a;}
  19 | async function size(e:Locator){const b=await e.boundingBox();expect(b).not.toBeNull();expect(b!.width).toBeGreaterThanOrEqual(44);expect(b!.height).toBeGreaterThanOrEqual(44);}
  20 | for(const viewport of [{width:320,height:480},{width:1280,height:720}])test.describe(`appoint ${viewport.width}×${viewport.height}`,()=>{
  21 |  test.use({viewport,hasTouch:true,isMobile:viewport.width===320,deviceScaleFactor:1,reducedMotion:'reduce'});
  22 |  test('choix explicites, aperçu pur, annuler/recette/fermeture brûlent le ticket, paiement unique natif',async({page},info)=>{
  23 |   test.setTimeout(120000);const s=camp();await boot(page,s);await open(page,s);const before=await raw(page),keyboard=viewport.width>380;
  24 |   await expect(page.locator('[data-recipe=planche]')).toBeDisabled();await expect(page.locator('[data-local-supply]')).toHaveCount(2);
  25 |   let a=await choose(page,'planche','pose-2',keyboard);for(const el of [a.toggle,a.bench,a.crate,a.preview,a.confirm,a.cancel])await size(el);
  26 |   if(keyboard){await a.preview.focus();await a.preview.press('Enter');}else await a.preview.tap();await expect(a.status).toContainText('1 bois du sac + 1 bois du Casier n°2 → 1 planche · Établi n°1');await expect(a.confirm).toBeEnabled();await expect(a.confirm).toBeFocused();expect(await raw(page)).toBe(before);
> 27 |   await a.confirm.scrollIntoViewIfNeeded();await expect(a.confirm).toBeInViewport({ratio:1});await expect(a.cancel).toBeInViewport({ratio:1});await page.screenshot({path:info.outputPath('appoint-planche-'+viewport.width+'.png')});await a.cancel.tap();await expect(a.panel).toBeHidden();expect(await raw(page)).toBe(before);
     |                                                                    ^ Error: expect(locator).toBeInViewport() failed
  28 |   a=await choose(page,'planche','pose-2',keyboard);await a.preview.tap();await tab(page,'Camp').tap();await tab(page,'Outils').tap();await expect(a.panel).toBeHidden();expect(await raw(page)).toBe(before);
  29 |   a=await choose(page,'planche','pose-2',keyboard);await a.preview.tap();await page.keyboard.press('Escape');await expect(page.locator('#workshop')).toBeHidden();await open(page,s);await expect(a.panel).toBeHidden();
  30 |   a=await choose(page,'planche','pose-2',keyboard);await a.preview.tap();if(keyboard)await a.confirm.press('Enter');else await a.confirm.tap();await expect(a.panel).toBeHidden();const paid=await read(page);expect(paid.bag.bois).toBe(0);expect(paid.buildings[1].crate).toEqual({bois:2,pierre:1,fibre:2});expect(stock(paid).planche).toBe(1);
  31 |   const b=await choose(page,'corde','pose-2',keyboard);await b.preview.tap();await expect(b.status).toContainText('0 fibre du sac + 2 fibre du Casier n°2 → 1 corde');await b.confirm.tap();const after=await read(page);expect(after.buildings[1].crate).toEqual({bois:2,pierre:1,fibre:0});expect(stock(after).corde).toBe(1);expect(stock(after).planche).toBe(1);expect(after.bag.pierre).toBe(s.bag.pierre);
  32 |   await page.locator('#close-book').tap();await page.locator('#pause').tap();await page.reload();await page.locator('#continue').tap();await open(page,s);await expect(b.panel).toBeHidden();expect(stock(await read(page)).corde).toBe(1);
  33 |  });
  34 | });
  35 | test.describe('appoint réel gardé',()=>{
  36 |  test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  37 |  test('porte réellement fermée refuse, vraie ouverture puis nouvel aperçu et paiement',async({page},info)=>{
  38 |   test.setTimeout(120000); // Two full book/preview cycles + real door gesture under cloud SwiftShader; no retry.
  39 |   const s=camp('porte');await boot(page,s);await open(page,s);const before=await raw(page),a=await choose(page,'planche');await a.preview.tap();await expect(a.status).toContainText('Aucun accès court libre au casier');await expect(a.confirm).toBeDisabled();expect(await raw(page)).toBe(before);await page.screenshot({path:info.outputPath('porte-appoint-refus.png')});
  40 |   await page.locator('#close-book').tap();await expect(page.locator('#gather')).toContainText('Ouvrir');await page.locator('#gather').tap();expect((await read(page)).buildings[2].doorOpen).toBe(true);await open(page,s);const b=await choose(page,'planche');await b.preview.tap();await expect(b.confirm).toBeEnabled();await b.confirm.tap();expect(stock(await read(page)).planche).toBe(1);
  41 |  });
  42 |  test('stock préparé plein refuse, sans débit',async({page},info)=>{
  43 |   const s=camp();s.atelier={...stock(s),planche:99};await boot(page,s);await open(page,s);const before=await raw(page),a=await choose(page,'planche');await a.preview.tap();await expect(a.status).toContainText('Stock plein');await expect(a.confirm).toBeDisabled();expect(await raw(page)).toBe(before);await page.screenshot({path:info.outputPath('appoint-plein.png')});
  44 |  });
  45 |  test('mur permanent : refus explicite et aucun débit',async({page})=>{
  46 |   const s=camp('mur');await boot(page,s);await open(page,s);const before=await raw(page),a=await choose(page,'planche');await a.preview.tap();await expect(a.status).toContainText('Aucun accès court libre au casier');await expect(a.confirm).toBeDisabled();expect(await raw(page)).toBe(before);
  47 |  });
  48 |  test('vrai casier porté : transport du plancher arrêté, reprise réelle obligatoire, puis appoint',async({page},info)=>{
  49 |   test.setTimeout(90000);const s=onFloor(),asset=/\/assets\/Ateliers-[^?]+\.glb(?:\?.*)?$/;let calls=0;
  50 |   await page.route(asset,r=>++calls===1?r.abort():r.continue());await boot(page,s);const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-ateliers','indisponible',{timeout:14000});await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#construction-model-warning')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();const blocked=await read(page);expect(blocked.bag).toEqual(s.bag);expect(blocked.buildings).toEqual(s.buildings);expect(stock(blocked).planche).toBe(0);
  51 |   await page.locator('#retry-construction').tap();await expect(scene).toHaveAttribute('data-ateliers','blender',{timeout:14000});await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();await open(page,s);const a=await choose(page,'planche','pose-3');await a.preview.tap();await expect(a.confirm).toBeEnabled();await page.screenshot({path:info.outputPath('appoint-plancher-apres-retry.png')});await a.confirm.tap();const saved=await read(page);expect(saved.buildings[2].support).toEqual(s.buildings[2].support);expect(saved.bag.bois).toBe(0);expect(stock(saved).planche).toBe(1);expect(calls).toBe(2);
  52 |  });
  53 |  test('fabrication ordinaire sans poste ni casier reste la voie par défaut',async({page})=>{
  54 |   const s=newWorld(42);s.axe=true;s.bag.bois=2;s.bag.fibre=2;await boot(page,s);await open(page,s);await expect(page.locator('[data-local-supply]')).toHaveCount(0);await page.locator('[data-recipe=planche]').tap();await page.locator('[data-recipe=corde]').tap();const saved=await read(page);expect(stock(saved).planche).toBe(1);expect(stock(saved).corde).toBe(1);expect(saved.buildings).toEqual([]);
  55 |  });
  56 | });
  57 | 
```