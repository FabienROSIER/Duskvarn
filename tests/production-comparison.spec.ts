import {expect,test} from '@playwright/test';
import {createHash} from 'node:crypto';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',asset=/\/assets\/ateliers-ameliorations-[^?]+\.glb(?:\?.*)?$/;
const photo=(kind:string)=>new RegExp('/assets/comparatif-'+kind+'-[^?]+\\.jpg(?:\\?.*)?$');
for(const [width,height] of [[320,480],[844,390]])test.describe(`${width}×${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('Potager et Scierie I / II : comparatifs authentiques lazy, panne puis achats séparés exacts',async({page},info)=>{
  test.setTimeout(90000);
  const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3});s.axe=true;s.atelier={...stock(s),planche:20,corde:20};s.bag={bois:12,pierre:20,fibre:20,baies:6};
  s.buildings.push({id:'pose-1',kind:'mur',x:-9,z:17,a:0},{id:'pose-2',kind:'etabli',x:-11,z:15,a:0},{id:'pose-3',kind:'scierie',x:-7,z:15,a:0},{id:'pose-4',kind:'jardin',x:-9,z:12,a:0});s.serial=4;
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  let attempts=0;const photos={jardin:0,scierie:0,mur:0};await page.route(asset,r=>++attempts===1?r.abort():r.continue());
  page.on('request',r=>{for(const k of ['jardin','scierie','mur'] as const)if(photo(k).test(r.url()))photos[k]++;});
  await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-station-upgrades','indisponible');await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!,before=await read();
  const card=(id:string)=>page.locator(`[data-camp-owner="${id}"]`),buy=(id:string)=>card(id).locator('[data-station-upgrade-action="improve"]');
  expect(photos).toEqual({jardin:0,scierie:0,mur:0});await expect(card('pose-1').locator('[data-mur-compare]')).toBeVisible();await expect(card('pose-1').locator('.mur-compare-panel img')).toHaveCount(0);
  for(const [kind,id,label,sha] of [['scierie','pose-3','Scierie','7dab4dac9a9e516e00f34a92085b671f04f13149ed82f771af8d6d51a9648718'],['jardin','pose-4','Potager','ff09a86462563ec40fb52fd1933ee184116bb6bdfa4419ac34dba105a9d5e4ff']] as const){
   const toggle=card(id).locator('[data-production-compare]'),panel=card(id).locator('.production-compare-panel');
   await expect(toggle).toBeEnabled();await expect(buy(id)).toBeDisabled();await expect(panel).toBeHidden();await expect(panel.locator('img')).toHaveCount(0);expect(photos[kind]).toBe(0);
   await toggle.scrollIntoViewIfNeeded();const box=(await toggle.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
   expect(await toggle.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
   const response=page.waitForResponse(r=>photo(kind).test(r.url())&&r.ok());await toggle.tap();const imgResponse=await response;expect(createHash('sha256').update(await imgResponse.body()).digest('hex')).toBe(sha);
   await expect(toggle).toHaveAttribute('aria-expanded','true');const fig=panel.locator('figure'),img=fig.locator('img');
   await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth===1040&&e.naturalHeight===540)).toBe(true);
   await expect(img).toHaveAttribute('alt',new RegExp(label+' I.*'+label+' II'));await expect(fig.locator('figcaption')).toContainText('pas un ouvrage posé');
   await expect(fig.locator('.mur-compare-names')).toHaveText(label+' I'+label+' II');
   await fig.scrollIntoViewIfNeeded();
   if(width===844){const r=await fig.evaluate(e=>{const clip=e.closest('#recipes')!.getBoundingClientRect(),b=e.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(e.querySelector('figcaption')!);return {top:clip.top,bottom:clip.bottom,y:b.top,end:b.bottom,width:b.width,lines:Array.from(range.getClientRects()).map(r=>({top:r.top,bottom:r.bottom}))};});expect(r.width).toBeLessThanOrEqual(360);expect(r.y).toBeGreaterThanOrEqual(r.top);expect(r.end).toBeLessThanOrEqual(r.bottom);for(const l of r.lines){expect(l.top).toBeGreaterThanOrEqual(r.top);expect(l.bottom).toBeLessThanOrEqual(r.bottom);}}
   await page.screenshot({path:info.outputPath(kind+'-compare.png')});await expect(buy(id)).toBeDisabled();expect(attempts).toBe(1);expect(photos[kind]).toBe(1);expect(photos.mur).toBe(0);expect(serialize(await read())).toBe(serialize(before));
   await toggle.scrollIntoViewIfNeeded();await toggle.focus();await toggle.press('Enter');await expect(toggle).toBeFocused();await expect(panel).toBeHidden();
   await toggle.press('Enter');await expect(panel).toBeVisible();expect(photos[kind]).toBe(1);await toggle.press('Enter');
  }
  const retry=card('pose-3').locator('[data-station-retry="pose-3"]');await retry.scrollIntoViewIfNeeded();await retry.tap();await expect(scene).toHaveAttribute('data-station-upgrades','blender');await expect(buy('pose-3')).toBeEnabled();expect(serialize(await read())).toBe(serialize(before));
  for(const [id,kind,planche,corde] of [['pose-3','scierie',18,19],['pose-4','jardin',16,18]] as const){
   const prior=await read();await buy(id).scrollIntoViewIfNeeded();await buy(id).tap();await expect(card(id).locator('[data-station-visual]')).toHaveText('Niveau acquis II · modèle II Blender monté');
   await expect(card(id).locator('[data-production-compare]')).toHaveCount(0);await expect(scene).toHaveAttribute('data-station-upgrade-'+kind,'1|0|0');
   const after=await read();expect(after.atelier).toMatchObject({planche,corde});expect(after.bag).toEqual(prior.bag);expect(after.serial).toBe(prior.serial);
   expect(after.buildings.find(b=>b.id===id)?.improved).toBe(true);expect(after.buildings.filter(b=>b.id!==id)).toEqual(prior.buildings.filter(b=>b.id!==id));
   await card(id).scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(kind+'-II-monte.png')});
  }
 });
});
