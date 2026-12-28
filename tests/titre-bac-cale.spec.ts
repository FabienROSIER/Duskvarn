import {expect,test,type BrowserContext,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {canPlace,constructionFromCable,dist,place,restore,serialize,worldCableRoute,worldCableStatus,type State} from '../src/world.ts';
import {marcher} from './premiere-nuit-fixture.ts';

const SAVE='duskvarn-v1-1';
const portrait={viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'} as const;
const available='Bac · pierres pour le foyer',neutral='Bac chargé à la cale';
const fixture=new URL('./fixtures/bac-halte-233.v5.json',import.meta.url);
const site={x:136,z:6},outside={x:137,z:6};
// Vraie charge envoyée depuis la réserve en Chromium après une première aube et une
// traversée. Personnage à la manivelle, quatre pierres dans le bac et zéro dans le sac.
const ready=()=>restore(readFileSync(fixture,'utf8'))!;

async function open(c:BrowserContext,s:State){
  const p=await c.newPage(),input=await c.newCDPSession(p);
  const t=new Date('2026-12-21T11:03:00Z');
  const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install({time:t});await p.clock.pauseAt(new Date(t.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
  await p.goto('/');
  const tap=async(sel:string)=>{
    const b=await p.locator(sel).boundingBox();expect(b,sel).not.toBeNull();
    const x=b!.x+b!.width/2,y=b!.y+b!.height/2;
    expect(await p.evaluate(({x,y,sel})=>!!document.elementFromPoint(x,y)?.closest(sel),{x,y,sel}),sel+' au toucher').toBe(true);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.clock.runFor(190);
  };
  const save=()=>p.evaluate(k=>localStorage.getItem(k)!,SAVE);
  const take=async()=>restore(await save())!;
  const touchDalle=async(x:number,y:number)=>{
    expect(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y})).toBe('scene');
    await p.touchscreen.tap(x,y);
    await p.clock.runFor(150);
  };
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
  // Les deux fixtures avec un potager proche bloquent légitimement le bac
  // tant que son vrai maillage n'est pas disponible. Donner ensuite une frame au HUD.
  if(s.buildings.some(b=>b.kind==='jardin'&&dist(b,s.player)<=6)){
    await expect(p.locator('#scene')).toHaveAttribute('data-potager','blender',{timeout:14000});
    await p.clock.runFor(150);
    await expect(p.locator('#pause-panel')).toBeHidden();
  }
  return {p,tap,take,touchDalle,errors};
}
// Le catalogue .128 en petit portrait sépare la recherche du plan de la visée.
// Conserver le Foyer par défaut, puis toucher son véritable bouton Réduire :
// aucune position ni coût n'est injecté et les deux dalles restent les mêmes.
async function prepareFoyer(p:Page,tap:(selector:string)=>Promise<void>){
  await tap('#build');
  const panel=p.locator('#build-panel'),toggle=p.locator('#change-build-plan');
  await expect(panel).toHaveAttribute('data-catalogue','ouvert');
  await expect(p.locator('#build-title')).toHaveText('Choisir un plan');
  await expect(p.locator('#build-selected-name')).toHaveText('Feu');
  await expect(toggle).toHaveText('Prévisualiser le feu');await expect(toggle).toHaveAttribute('aria-expanded','true');
  await expect(p.locator('#place')).toBeHidden();
  await expect(p.locator('#scene')).toHaveAttribute('data-foyer-preview','aucun');
  await tap('#change-build-plan');
  await expect(panel).toHaveAttribute('data-catalogue','compact');
  await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(toggle).toHaveText('Autres plans');
  await expect(p.locator('#build-title')).toHaveText('Bâtir au sol');
  await expect(p.locator('#build-selected-name')).toHaveText('Feu');
  await expect(p.locator('[data-build="feu"]')).toHaveAttribute('aria-pressed','true');
  await expect(p.locator('#build-catalogue')).toBeHidden();
  await expect(p.locator('#build-placement-status')).toBeVisible();await expect(p.locator('#place')).toBeVisible();
}
async function buttons(p:Page){
  return p.evaluate(()=>{
    const box=(q:string)=>{const a=document.querySelector<HTMLElement>(q)!,r=a.getBoundingClientRect();return {
      left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,
      active:a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
    };};
    return Object.fromEntries(['#objective','#pause','#cable-collect','#build','#gather','#voyage-expand'].map(q=>[q,box(q)]));
  });
}

test('la cale annonce une pose à partir du bac puis laisse poser ou récupérer, sans sas obligatoire',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext(portrait);
  try{
    const s=ready(),r=worldCableRoute(s).receiver;
    expect(dist(site,r)).toBeLessThan(3.5);expect(dist(outside,r)).toBeGreaterThan(3.5);
    expect(canPlace(s,'feu',site).ok).toBe(true);
    expect(constructionFromCable(s,'feu',site)).toBe(3);
    const {p,tap,take,touchDalle,errors}=await open(c,s);
    await expect(p.locator('#objective')).toHaveText(available);
    await expect(p.locator('#cable-collect')).toHaveText('Récupérer la charge');
    await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
    const before=await buttons(p);
    for(const q of ['#pause','#cable-collect','#build','#gather','#voyage-expand']){
      expect(before[q]).toMatchObject({active:true});expect(before[q].height).toBeGreaterThanOrEqual(44);
      expect(before[q].right).toBeLessThanOrEqual(320);expect(before[q].bottom).toBeLessThanOrEqual(480);
    }
    expect(before['#objective'].right).toBeLessThan(before['#pause'].left);
    expect(before['#objective'].height).toBeLessThan(23);
    await p.screenshot({path:info.outputPath('avant-construire-portrait.png')});
    await prepareFoyer(p,tap);
    // Deux vraies dalles de la grille, l'une juste au-delà du rayon du bac, l'autre dedans.
    await touchDalle(215,196);
    await expect(p.locator('#build-placement-status')).toContainText('Il faut 3 bois');
    await expect(p.locator('#build-placement-status')).not.toContainText('du bac');
    await touchDalle(192,198);
    await expect(p.locator('#build-placement-status')).toContainText('dont 3 du bac');
    await expect(p.locator('#scene')).toHaveAttribute('data-foyer-preview',/^(blender|rivage)$/);
    await tap('#place');
    const built=await take();
    expect(built.buildings.filter(b=>b.kind==='feu').map(b=>[b.x,b.z])).toContainEqual([136,6]);
    expect(worldCableStatus(built)).toMatchObject({auQuai:1,dansSac:0});
    await expect(p.locator('#objective')).toHaveText(neutral);
    await expect(p.locator('#notice')).toContainText('Pierres prises dans le bac.');
    await p.screenshot({path:info.outputPath('apres-foyer-portrait.png')});
    await tap('#cable-collect');
    const got=await take();
    expect(worldCableStatus(got)).toMatchObject({phase:'retour',auQuai:0,dansSac:1});
    await expect(p.locator('#cable-collect')).toBeHidden();
    await expect(p.locator('#cable-status')).toContainText('remonte à vide');
    await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
    expect(errors).toEqual([]);
  } finally {await c.close();}
});

test('la même charge n’annonce pas une pose quand ses matériaux ou la manivelle sont hors de portée',async({browser})=>{
  test.setTimeout(45_000);
  const basic=ready(),low=ready();
  expect(place(low,'mur',{x:136,z:3},0).ok).toBe(true);
  expect(place(low,'mur',{x:132,z:10},Math.PI/2).ok).toBe(true);
  expect(low.bag.bois).toBe(1);
  expect(worldCableStatus(low)).toMatchObject({station:'receiver',auQuai:4,dansSac:0});
  marcher(basic,basic.shoal.plateau,1.3);
  expect(worldCableStatus(basic)).toMatchObject({station:null,auQuai:4,dansSac:0});
  for(const [s,inReach] of [[low,true],[basic,false]] as const){
    const c=await browser.newContext(portrait);
    try{
      const {p,take,errors}=await open(c,s);
      await expect(p.locator('#objective')).toHaveText(neutral);
      if(inReach)await expect(p.locator('#cable-collect')).toBeVisible();
      else await expect(p.locator('#cable-collect')).toBeHidden();
      await expect(p.locator('#build')).toBeVisible();
      expect(worldCableStatus(await take())).toMatchObject({auQuai:4,dansSac:0});
      expect(errors).toEqual([]);
    }finally{await c.close();}
  }
});

test('si la dalle témoin est occupée, le titre reste descriptif sans annoncer une pose',async({browser})=>{
  const c=await browser.newContext(portrait);
  try {
    const s=ready(),witness={x:135,z:6};
    expect(place(s,'jardin',witness,0).ok).toBe(true);
    expect(s.bag.bois).toBe(4);
    expect(worldCableStatus(s)).toMatchObject({station:'receiver',auQuai:3,dansSac:0});
    expect(canPlace(s,'feu',witness)).toEqual({ok:false,why:'Emplacement occupé'});
    const {p}=await open(c,s);
    await expect(p.locator('#objective')).toHaveText(neutral);
    await expect(p.locator('#cable-collect')).toBeVisible();
  }finally{await c.close();}
});


test('un foyer peut prendre les trois dernières pierres sans retrait et le bac remonte vide',async({browser},info)=>{
  const c=await browser.newContext(portrait);
  try{
    const s=ready();
    // L'ancienne orientation traverse désormais la limite sèche du potager :
    // le contrôle porte sur son empreinte réelle, et le refus ne doit rien payer.
    const garden={x:132,z:7},before=serialize(s);
    const refusal={ok:false,why:'Sol trop près de l’eau'};
    expect(canPlace(s,'jardin',garden,0)).toEqual(refusal);
    expect(place(s,'jardin',garden,0)).toEqual(refusal);
    expect(serialize(s)).toBe(before);
    expect(worldCableStatus(s)).toMatchObject({phase:'reception',auQuai:4,dansSac:0});
    // Même centre et même chantier payé, mais tourné sur le sol sec.
    expect(constructionFromCable(s,'jardin',garden)).toBe(1);
    expect(place(s,'jardin',garden,Math.PI/2).ok).toBe(true);
    expect(s.bag).toEqual({bois:4,pierre:0,fibre:1,baies:0});
    expect(worldCableStatus(s)).toMatchObject({phase:'reception',auQuai:3,dansSac:0});
    expect(canPlace(s,'feu',site).ok).toBe(true);
    expect(constructionFromCable(s,'feu',site)).toBe(3);
    const {p,tap,take,touchDalle,errors}=await open(c,s);
    await expect(p.locator('#objective')).toHaveText(available);
    await expect(p.locator('#cable-collect')).toBeVisible();
    await prepareFoyer(p,tap);
    await touchDalle(192,198);
    await expect(p.locator('#build-placement-status')).toContainText('dont 3 du bac');
    await expect(p.locator('#scene')).toHaveAttribute('data-foyer-preview',/^(blender|rivage)$/);
    await tap('#place');
    const built=await take();
    expect(built.buildings.filter(b=>b.kind==='feu').map(b=>[b.x,b.z])).toContainEqual([136,6]);
    expect(worldCableStatus(built)).toMatchObject({phase:'retour',auQuai:0,dansSac:0});
    await expect(p.locator('#cable-status')).toContainText('remonte à vide');
    await expect(p.locator('#objective')).toHaveText('Goulet noir · exploration libre');
    await expect(p.locator('#cable-collect')).toBeHidden();
    await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
    await p.screenshot({path:info.outputPath('apres-derniere-charge.png')});
    expect(errors).toEqual([]);
  } finally {await c.close();}
});
