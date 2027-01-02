import {test,expect,type Page,type Locator} from '@playwright/test';
import * as W from '../src/world.ts';
import {avancer} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1';
function fixture(kind:'jardin'|'scierie'){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:50,pierre:20,fibre:20,baies:4};
 s.atelier={...W.stock(s),planche:3,corde:2};
 if(kind==='jardin')expect(W.place(s,'etabli',{x:-7.5,z:20},3*Math.PI/2).ok).toBe(true);
 expect(W.place(s,kind,{x:-9,z:17},0).ok).toBe(true);const station=s.buildings.at(-1)!;
 expect(W.manage(s,station.id,kind==='jardin'?'lin':'sciage').ok).toBe(true);avancer(s,76);expect(W.production(station,s.t)?.remaining).toBe(0);
 expect(W.place(s,kind==='jardin'?'porte':'mur',{x:-9,z:18.5},0).ok).toBe(true);return {s,station,barrier:s.buildings.at(-1)!};
}
const read=async(p:Page)=>W.restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function tap(p:Page,l:Locator){
 await expect(l).toBeVisible();await l.scrollIntoViewIfNeeded();const b=(await l.boundingBox())!;
 expect(await l.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);})).toBe(true);
 await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
}
for(const [kind,viewport] of [['scierie',{width:320,height:568}],['jardin',{width:844,height:390}]] as const){
 test.describe(kind,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('lot réel derrière une paroi : refus explicite puis seul retrait payé possible après accès',async({page},info)=>{
  test.setTimeout(120000);const {s,station,barrier}=fixture(kind);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});
  await page.goto('/');await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await tap(page,page.locator('#continue'));
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:45000});
  await expect(scene).toHaveAttribute(kind==='jardin'?'data-potager':'data-scierie','blender',{timeout:45000});
  const openCamp=async()=>{await tap(page,page.locator('#craft'));await tap(page,page.getByRole('button',{name:'Camp',exact:true}));};
  await openCamp();
  const card=page.locator('[data-camp-owner="'+station.id+'"]'),collect=card.getByRole('button',{name:kind==='jardin'?'Lin · Récupérer ×5':'Débit · Récupérer ×3',exact:true});
  await expect(card).toContainText('Une paroi bloque '+(kind==='jardin'?'le potager':'la scierie')+'. Fais le tour ou ouvre la porte.');
  await expect(collect).toBeDisabled();await expect(card.getByRole('button',{name:/Abandonner le lot/})).toBeDisabled();
  if(kind==='scierie')await expect(card.locator('[data-sawmill-preview]')).toBeDisabled();else await expect(card.getByRole('button',{name:/Retirer puis relancer/})).toBeDisabled();
  expect((await read(page)).bag).toEqual(s.bag);expect((await read(page)).buildings).toEqual(s.buildings);
  await page.screenshot({path:info.outputPath('lot-bloque.png')});
  if(kind==='scierie'){
    const wall=page.locator('[data-camp-owner="'+barrier.id+'"]');await tap(page,wall.getByText('Démontage',{exact:true}));await tap(page,wall.getByRole('button',{name:/Démonter/}));await tap(page,wall.getByRole('button',{name:/Confirmer/}));
    await expect.poll(async()=>(await read(page)).buildings.some(b=>b.id===barrier.id)).toBe(false);
  }else{
    await tap(page,page.locator('#close-book'));await expect(page.locator('#gather')).toHaveAccessibleName('Ouvrir la porte');await tap(page,page.locator('#gather'));await expect(scene).toHaveAttribute('data-portes','0|1');await openCamp();
  }
  await expect(card).not.toContainText('Une paroi bloque');
  await expect(collect).toBeEnabled();const before=await read(page);await tap(page,collect);
  await expect.poll(async()=>{const x=await read(page);return kind==='jardin'?x.bag.fibre:W.stock(x).planche;}).toBe((kind==='jardin'?before.bag.fibre:W.stock(before).planche)+(kind==='jardin'?5:3));
  expect((await read(page)).buildings.find(b=>b.id===station.id)?.batch).toBeUndefined();await expect(collect).toBeHidden();
  await page.screenshot({path:info.outputPath('lot-retire.png')});
 });
 });
}
