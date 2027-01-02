import {test,expect,type Page,type Locator} from '@playwright/test';
import * as W from '../src/world.ts';
const key='duskvarn-v1-1';
function camp(big:boolean){
 // Synthetic starting purse/stance, all 55 buildings actually purchased through native placement.
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:500,pierre:500,fibre:500,baies:0};s.atelier={...W.stock(s),bench2:true};
 for(const [kind,x,z] of [['scierie',-10.75,17.75],['casier',-11.5,20],['etabli',-7.5,21]] as const)expect(W.place(s,kind,{x,z},0).ok).toBe(true);
 if(big)for(let r=.9;r<8.9;r+=.4)for(let a=0;a<Math.PI*2;a+=Math.PI/16){if(s.buildings.length>=55)break;const p={x:s.player.x+r*Math.cos(a),z:s.player.z+r*Math.sin(a)};if(W.place(s,'caillebotis',p,0).ok)continue;W.place(s,'mur',p,Math.PI/2);}
 expect(s.buildings).toHaveLength(big?55:3);const raw=W.serialize(s);expect(W.serialize(W.restore(raw)!)).toBe(raw);expect(W.stationPartitionReason(s,s.buildings[0])).toBe('');return s;
}
const read=async(p:Page)=>W.restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function tap(p:Page,l:Locator){await expect(l).toBeVisible();await l.scrollIntoViewIfNeeded();const b=(await l.boundingBox())!;expect(await l.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);})).toBe(true);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);}
async function boot(p:Page,s:W.State){await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});await p.goto('/');await expect(p.locator('#continue')).toBeEnabled({timeout:45000});await tap(p,p.locator('#continue'));const scene=p.locator('#scene');await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:45000});await expect(scene).toHaveAttribute('data-scierie','blender',{timeout:45000});await tap(p,p.locator('#craft'));await tap(p,p.getByRole('button',{name:'Camp',exact:true}));}
const metrics=(p:Page)=>p.locator('#recipes').evaluate(e=>{const card=e.querySelector('[data-camp-owner="pose-1"]')!;return {scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,targetY:card.getBoundingClientRect().top-e.getBoundingClientRect().top+e.scrollTop,cardCount:e.querySelectorAll('.camp-card').length};});
for(const viewport of [{width:320,height:568},{width:844,height:390}])test.describe(viewport.width+'×'+viewport.height,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('camp de 55 ouvrages : retrouver la scierie et agir sans parcourir le catalogue entier',async({page},info)=>{
  test.setTimeout(150000);const s=camp(true);await boot(page,s);const before=await read(page),list=page.locator('#recipes'),cards=list.locator('.camp-card'),filter=list.getByRole('combobox',{name:'Filtrer les ouvrages'});
  await expect(cards).toHaveCount(55);const base=await metrics(page);console.log('[camp-filtre avant]',JSON.stringify(base));await page.screenshot({path:info.outputPath('camp-55.png')});
  await expect(filter).toBeVisible();await expect(filter).toHaveValue('all');await expect(filter.locator('option')).toHaveText(['Tous (55)','Ateliers (2)','Rangement (1)','Parois (25)','Sols et abris (27)']);
  await filter.selectOption('work');await expect(cards).toHaveCount(2);await expect(filter).toBeFocused();const compact=await metrics(page);console.log('[camp-filtre ateliers]',JSON.stringify(compact));expect(compact.scrollHeight).toBeLessThan(base.scrollHeight/3);expect(compact.targetY).toBeLessThan(base.targetY);
  const box=(await filter.boundingBox())!;expect(box.height).toBeGreaterThanOrEqual(44);expect(box.x+box.width).toBeLessThanOrEqual(viewport.width);await page.screenshot({path:info.outputPath('camp-ateliers.png')});
  const baseFont=await filter.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));const rootFont=await page.locator('html').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));await page.evaluate(n=>document.documentElement.style.fontSize=n*2+'px',rootFont);await filter.scrollIntoViewIfNeeded();await expect(filter).toBeInViewport({ratio:1});expect(await filter.evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(baseFont*1.99);await filter.selectOption('storage');await expect(cards).toHaveCount(1);await expect(cards.first()).toHaveAttribute('data-camp-owner','pose-2');await filter.selectOption('work');await expect(cards).toHaveCount(2);await page.screenshot({path:info.outputPath('camp-filtre-200.png')});await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  expect((await read(page)).buildings).toEqual(before.buildings);expect((await read(page)).bag).toEqual(before.bag);
  const saw=list.locator('[data-camp-owner="pose-1"]');const preview=saw.locator('[data-sawmill-preview]'),confirm=saw.locator('[data-sawmill-confirm]');await expect(preview).toBeEnabled({timeout:45000});await tap(page,preview);await expect(confirm).toBeVisible();
  // Changing the filter abandons any unconfirmed quote; it cannot buy anything.
  await filter.selectOption('walls');await expect(cards).toHaveCount(25);expect((await read(page)).bag).toEqual(before.bag);await filter.selectOption('work');await expect(confirm).toBeHidden();await tap(page,preview);await tap(page,confirm);await expect(filter).toHaveValue('work');await expect(cards).toHaveCount(2);
  const after=await read(page);expect(after.bag.bois).toBe(before.bag.bois-3);expect(after.buildings[0].batch?.job).toBe('sciage');expect(after.serial).toBe(before.serial);
  await tap(page,page.locator('#close-book'));await tap(page,page.locator('#craft'));await expect(filter).toHaveValue('all');await expect(cards).toHaveCount(55);await tap(page,page.locator('#close-book'));
  await page.reload();await tap(page,page.locator('#continue'));expect((await read(page)).buildings[0].batch?.job).toBe('sciage');expect((await read(page)).bag).toEqual(after.bag);
 });
});
test('petit camp : aucun filtre encombrant, les trois cartes historiques restent visibles',async({browser})=>{const context=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});try{const p=await context.newPage();await boot(p,camp(false));await expect(p.locator('#recipes .camp-card')).toHaveCount(3);await expect(p.locator('#camp-filter')).toHaveCount(0);}finally{await context.close();}});
