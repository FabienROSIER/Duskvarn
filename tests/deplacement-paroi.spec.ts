import {test,expect,type Page,type Locator} from '@playwright/test';
import * as W from '../src/world.ts';
const key='duskvarn-v1-1';
const read=async(p:Page)=>W.restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function tap(p:Page,l:Locator){await expect(l).toBeVisible();await l.scrollIntoViewIfNeeded();const b=(await l.boundingBox())!;expect(await l.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);})).toBe(true);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);}
for(const [kind,viewport] of [['etabli',{width:320,height:568}],['scierie',{width:844,height:390}]] as const){
 test.describe(kind,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('un atelier payé ne se déplace pas par-dessus une paroi fermée',async({page},info)=>{
  test.setTimeout(120000);const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:50,pierre:20,fibre:20,baies:0};s.atelier={...W.stock(s),bench2:true};
  expect(W.place(s,kind,{x:-9,z:17},0).ok).toBe(true);const station=s.buildings.at(-1)!;expect(W.place(s,'mur',{x:-9,z:18.5},0).ok).toBe(true);const wall=s.buildings.at(-1)!;
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});
  await page.goto('/');await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await tap(page,page.locator('#continue'));
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:45000});if(kind==='etabli')await expect(scene).toHaveAttribute('data-ateliers-rendus','1|0|0|0|0',{timeout:45000});else await expect(scene).toHaveAttribute('data-scierie','blender',{timeout:45000});
  await tap(page,page.locator('#craft'));await tap(page,page.getByRole('button',{name:'Camp',exact:true}));
  const card=page.locator('[data-camp-owner="'+station.id+'"]'),move=card.locator('[data-move-building]');await expect(card).toContainText('Une paroi bloque');await expect(move).toBeDisabled();await expect(card.locator('.move-reason')).toContainText('Une paroi bloque');
  expect((await read(page)).buildings).toEqual(s.buildings);expect((await read(page)).bag).toEqual(s.bag);await page.screenshot({path:info.outputPath('atelier-deplacement-bloque.png')});
  const w=page.locator('[data-camp-owner="'+wall.id+'"]');await tap(page,w.getByText('Démontage',{exact:true}));await tap(page,w.getByRole('button',{name:/Démonter/}));await tap(page,w.getByRole('button',{name:/Confirmer/}));
  await expect.poll(async()=>(await read(page)).buildings.some(b=>b.id===wall.id)).toBe(false);await expect(move).toBeEnabled();const before=await read(page);
  await tap(page,move);await expect(page.locator('#snap')).toHaveText('Libre');await tap(page,page.locator('#rotate'));await expect(page.locator('#place')).toBeEnabled();await expect(page.locator('#build-placement-status')).toContainText('0 matériaux');await tap(page,page.locator('#place'));await expect(page.locator('#build-panel')).toBeHidden();
  const after=await read(page);expect(after.buildings).toEqual([{...before.buildings[0],a:Math.PI/4}]);expect(after.bag).toEqual(before.bag);expect(after.serial).toBe(before.serial);expect(after.atelier).toEqual(before.atelier);await page.reload();await tap(page,page.locator('#continue'));expect((await read(page)).buildings).toEqual(after.buildings);
 });});
}
