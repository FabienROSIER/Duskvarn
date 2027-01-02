import {test,expect,type Page,type Locator} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
import {hacheEtMateriaux} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1',portrait={width:320,height:480},landscape={width:844,height:390};
test.use({viewport:portrait,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
async function start(p:Page,raw:string){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await p.goto('/');await expect(p.locator('#continue')).toBeEnabled({timeout:45000});await p.locator('#continue').tap();
 for(const [attribute,value] of [['data-rivage','blender'],['data-hero','blender']] as const)await expect(p.locator('#scene')).toHaveAttribute(attribute,value,{timeout:45000});
}
const read=async(p:Page)=>restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function tap(p:Page,l:Locator){
 await expect(l).toBeVisible();await l.scrollIntoViewIfNeeded();
 const b=(await l.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);
 const q=await l.evaluate(e=>{const r=e.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {visible:r.top>=-.5&&r.left>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,hit:hit===e||e.contains(hit)};});
 expect(q,'vraie cible intégralement visible et touchable').toEqual({visible:true,hit:true});await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
}
test('construction : deux rotations du téléphone conservent le plan, son angle, l’aperçu et un seul paiement',async({page},info)=>{
 test.setTimeout(120000);
 // Fixture historique mur-browser : budget et pose de départ assignés pour
 // isoler la rotation d’écran; le mur n’est jamais écrit directement.
 const s=newWorld(118);Object.assign(s.player,{x:-8.92,z:14.50,a:0,temp:95});s.bag={bois:8,pierre:0,fibre:2,baies:0};s.t=519;s.dawn=false;
 await start(page,serialize(s));const view=page.locator('#scene');
 await tap(page,page.locator('#build'));await tap(page,page.locator('[data-build="mur"]'));
 await tap(page,page.locator('#rotate'));
 const pending={kind:'mur',pose:{x:-9,z:17,a:Math.PI/4},choice:'primary',parts:1};
 const verifyPreview=async()=>{
  await expect.poll(async()=>JSON.parse(await view.getAttribute('data-construction-assist-preview')??'null'),{timeout:30000}).toEqual(pending);
  await expect(view).toHaveAttribute('data-mur-preview',/^(blender|rivage)$/);
  await expect(page.locator('#place')).toBeEnabled();
  const r=await read(page);expect(r.bag).toEqual(s.bag);expect(r.buildings).toEqual(s.buildings);
 };
 await verifyPreview();await expect(page.locator('#build-catalogue')).toBeHidden();
 await page.setViewportSize(landscape);await verifyPreview();await expect(page.locator('#build-catalogue')).toBeVisible();
 await page.screenshot({path:info.outputPath('mur-paysage.png')});
 await page.setViewportSize(portrait);await verifyPreview();await expect(page.locator('#build-catalogue')).toBeHidden();
 await expect(page.locator('#build-selected-name')).toHaveText('Mur');await tap(page,page.locator('#place'));
 await expect.poll(async()=>(await read(page)).buildings.length).toBe(1);
 const r=await read(page);expect(r.buildings[0]).toMatchObject({kind:'mur',...pending.pose});expect(r.bag).toEqual({bois:5,pierre:0,fibre:1,baies:0});
 await tap(page,page.locator('#cancel-build'));await page.reload();await page.locator('#continue').tap();
 await expect(page.locator('#scene')).toHaveAttribute('data-mur','blender',{timeout:45000});
 expect((await read(page)).buildings).toEqual(r.buildings);expect((await read(page)).bag).toEqual(r.bag);
});
test('fabrication : retour portrait après rotation conserve la recette et débite la corde une seule fois',async({page},info)=>{
 test.setTimeout(120000);const s=hacheEtMateriaux(true);
 await start(page,serialize(s));await tap(page,page.locator('#craft'));
 const book=page.locator('#workshop'),recipe=page.locator('[data-recipe=corde]');
 await expect(book).toBeVisible();await expect(recipe).toBeEnabled();
 await page.setViewportSize(landscape);await expect(book).toBeVisible();await expect(recipe).toBeEnabled();
 await page.setViewportSize(portrait);await expect(book).toBeVisible();await expect(recipe).toBeEnabled();
 const before=await read(page);expect(before.bag).toEqual(s.bag);expect(before.atelier).toEqual(s.atelier);
 await tap(page,recipe);await expect.poll(async()=>(await read(page)).atelier?.corde??0).toBe((s.atelier?.corde??0)+1);
 const paid=await read(page);expect(paid.bag).toEqual({...s.bag,fibre:s.bag.fibre-2});
 await page.setViewportSize(landscape);await expect(book).toBeVisible();
 await page.screenshot({path:info.outputPath('corde-paysage.png')});
 await tap(page,page.locator('#close-book'));await expect(book).toBeHidden();
 const r=await read(page);expect(r.bag).toEqual(paid.bag);expect(r.atelier).toEqual(paid.atelier);
});
