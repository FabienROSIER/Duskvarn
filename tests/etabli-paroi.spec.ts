import {test,expect,type Page,type Locator} from '@playwright/test';
import * as W from '../src/world.ts';
const key='duskvarn-v1-1';
function fixture(two:boolean){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:50,pierre:20,fibre:20,baies:4};
 s.atelier={...W.stock(s),planche:6,corde:4};s.axe=true;
 expect(W.place(s,'etabli',{x:-9,z:17},0).ok).toBe(true);const hidden=s.buildings.at(-1)!;
 expect(W.place(s,'mur',{x:-9,z:18.5},0).ok).toBe(true);const wall=s.buildings.at(-1)!;
 if(two)expect(W.place(s,'etabli',{x:-12.1,z:19.8},0).ok).toBe(true);
 return {s,hidden,wall,visible:two?s.buildings.at(-1)!:hidden};
}
const read=async(p:Page)=>W.restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function tap(p:Page,l:Locator){
 await expect(l).toBeVisible();await l.scrollIntoViewIfNeeded();const b=(await l.boundingBox())!;
 expect(await l.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);})).toBe(true);
 await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
}
for(const [two,viewport] of [[false,{width:320,height:568}],[true,{width:844,height:390}]] as const){
 test.describe(two?'deux établis':'un établi',()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('vraie rénovation II uniquement sur établi accessible',async({page},info)=>{
  test.setTimeout(120000);const {s,hidden,wall,visible}=fixture(two);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});
  await page.goto('/');await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await tap(page,page.locator('#continue'));
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:45000});await expect(scene).toHaveAttribute('data-ateliers-rendus',two?'2|0|0|0|0':'1|0|0|0|0',{timeout:45000});
  await tap(page,page.locator('#craft'));await tap(page,page.getByRole('button',{name:'Établi',exact:true}));
  const pic=page.locator('[data-recipe="pic"]'),upgrade=page.locator('[data-recipe="bench2"]');
  if(!two){
    await expect(page.locator('#station')).toContainText('Une paroi bloque l’établi.');await expect(pic).toHaveText(/paroi bloque/);await expect(pic).toBeDisabled();await expect(upgrade).toBeDisabled();
    expect((await read(page)).bag).toEqual(s.bag);expect((await read(page)).atelier).toEqual(s.atelier);
    await page.screenshot({path:info.outputPath('etabli-bloque.png')});
    await tap(page,page.getByRole('button',{name:'Camp',exact:true}));
    const w=page.locator('[data-camp-owner="'+wall.id+'"]');await tap(page,w.getByText('Démontage',{exact:true}));await tap(page,w.getByRole('button',{name:/Démonter/}));await tap(page,w.getByRole('button',{name:/Confirmer/}));
    await expect.poll(async()=>(await read(page)).buildings.some(b=>b.id===wall.id)).toBe(false);await tap(page,page.getByRole('button',{name:'Établi',exact:true}));
  }
  await expect(page.locator('#station')).toHaveText('Établi accessible');await expect(pic).toBeEnabled();await tap(page,pic);await expect(pic).toHaveText('Équipé');
  await expect(upgrade).toBeEnabled({timeout:45000});await tap(page,upgrade);await expect(upgrade).toHaveText('Équipé');
  const final=await read(page);expect(final.atelier).toMatchObject({planche:1,corde:1,pic:true,bench2:true});expect(W.benchPhysicalII(final,final.buildings.find(b=>b.id===visible.id)!)).toBe(true);
  if(two)expect(W.benchPhysicalII(final,final.buildings.find(b=>b.id===hidden.id)!)).toBe(false);
  await tap(page,page.locator('#close-book'));await expect(scene).toHaveAttribute('data-ateliers-rendus',two?'1|1|0|0|0':'0|1|0|0|0',{timeout:45000});await page.reload();await tap(page,page.locator('#continue'));
  await expect(scene).toHaveAttribute('data-ateliers-rendus',two?'1|1|0|0|0':'0|1|0|0|0',{timeout:45000});expect((await read(page)).atelier).toEqual(final.atelier);
  await page.screenshot({path:info.outputPath('etabli-II.png')});
 });
 });
}
