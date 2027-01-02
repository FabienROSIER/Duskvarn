import {test,expect,type Page,type Locator} from '@playwright/test';
import * as W from '../src/world.ts';
import {hacheEtMateriaux} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1';
function fixture(kind:'mur'|'porte'){
 if(kind==='mur'){
  const s=hacheEtMateriaux(true),o={...s.player};expect(W.place(s,'casier',{x:o.x,z:o.z+2.8},0).ok).toBe(true);
  const box=s.buildings.at(-1)!;expect(W.transferCrate(s,box.id,'bois','deposit',1).ok).toBe(true);
  expect(W.place(s,'mur',{x:o.x,z:o.z+1.3},0).ok).toBe(true);return {s,box,barrier:s.buildings.at(-1)!};
 }
 // Identical historical seed118 fixture of actually paid furniture and door.
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19.8});s.bag={bois:15,pierre:20,fibre:20,baies:0};
 expect(W.place(s,'etabli',{x:-7.5,z:20},3*Math.PI/2).ok).toBe(true);
 expect(W.place(s,'casier',{x:-9,z:17},0).ok).toBe(true);const box=s.buildings.at(-1)!;
 expect(W.transferCrate(s,box.id,'bois','deposit',3).ok).toBe(true);expect(W.place(s,'porte',{x:-9,z:18.5},0).ok).toBe(true);
 return {s,box,barrier:s.buildings.at(-1)!};
}
const read=async(p:Page)=>W.restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function tap(p:Page,l:Locator){
 await expect(l).toBeVisible();await l.scrollIntoViewIfNeeded();const b=(await l.boundingBox())!;
 const hit=await l.evaluate(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);});
 expect(hit,'vrai point touchable').toBe(true);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
}
for(const [kind,viewport] of [['mur',{width:320,height:568}],['porte',{width:844,height:390}]] as const){
 test.describe(kind,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('casier derrière une paroi : indication, commandes bloquées, véritable accès rétabli',async({page},info)=>{
  test.setTimeout(120000);const {s,box,barrier}=fixture(kind);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});
  await page.goto('/');await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await tap(page,page.locator('#continue'));
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:45000});await expect(scene).toHaveAttribute('data-casier','blender',{timeout:45000});
  if(kind==='porte')await expect(scene).toHaveAttribute('data-construction-bois','blender',{timeout:45000});else await expect(scene).toHaveAttribute('data-mur','blender',{timeout:45000});
  const openCamp=async()=>{await tap(page,page.locator('#craft'));await tap(page,page.getByRole('button',{name:'Camp',exact:true}));};
  await openCamp();
  const card=page.locator('[data-camp-owner="'+box.id+'"]'),withdraw=card.getByRole('button',{name:'Retirer 1 bois',exact:true}),deposit=card.getByRole('button',{name:'Déposer 1 fibre',exact:true});
  await expect(card).toContainText('Une paroi bloque le casier. Fais le tour ou ouvre la porte.');
  await expect(withdraw).toBeDisabled();await expect(deposit).toBeDisabled();
  if(kind==='porte'){await expect(card.getByRole('button',{name:/Tout récupérer/})).toBeDisabled();await expect(card.locator('[data-crate-bulk="bois-withdraw"]')).toBeDisabled();}
  expect((await read(page)).bag).toEqual(s.bag);expect((await read(page)).buildings).toEqual(s.buildings);
  await page.screenshot({path:info.outputPath('casier-bloque.png')});
  if(kind==='mur'){
   const wall=page.locator('[data-camp-owner="'+barrier.id+'"]');await tap(page,wall.getByText('Démontage',{exact:true}));await tap(page,wall.getByRole('button',{name:/Démonter/}));await tap(page,wall.getByRole('button',{name:/Confirmer/}));
   await expect.poll(async()=>(await read(page)).buildings.some(b=>b.id===barrier.id)).toBe(false);
  }else{
   await tap(page,page.locator('#close-book'));await expect(page.locator('#gather')).toHaveAccessibleName('Ouvrir la porte');await tap(page,page.locator('#gather'));await expect(scene).toHaveAttribute('data-portes','0|1');await openCamp();
  }
  await expect(card).not.toContainText('Une paroi bloque le casier.');
  await expect(withdraw).toBeEnabled();await expect(deposit).toBeEnabled();
  const before=await read(page);
  await tap(page,kind==='porte'?card.getByRole('button',{name:/Tout récupérer/}):withdraw);
  await expect.poll(async()=>(await read(page)).bag.bois).toBe(before.bag.bois+(kind==='porte'?3:1));await expect(card).toContainText('0 / 12 matériaux gardés');
  const after=await read(page);expect(after.buildings.find(b=>b.id===box.id)?.crate).toBeUndefined();expect(after.bag.fibre).toBe(before.bag.fibre);
  await page.screenshot({path:info.outputPath('casier-accessible.png')});
 });
 });
}
