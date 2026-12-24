import {expect,test,type Page} from '@playwright/test';import {waitRefugeReady} from './refuge-ready.ts';
import {assemble,canPlace,dist,newWorld,place,restore,serialize,transferCrate,type State} from '../src/world.ts';

const key='duskvarn-v1-1';
function picState(where:'près'|'loin'|'Goulet'='près'){
  const s=newWorld(42);s.t=1055;s.axe=s.dawn=s.shoalVisited=s.visits.ruins=true;
  const r=s.nodes.find(n=>n.id==='start-3')!;
  Object.assign(s.player,{x:r.x+1.45,z:r.z});
  s.bag={bois:40,pierre:20,fibre:20,baies:0};
  expect(place(s,'etabli',{x:-2,z:14},0).ok).toBe(true);
  const home={...s.player};
  if(where==='Goulet'){
    s.region='shoal';s.nav={version:1,dock:'shoal',mode:'moored'};
    Object.assign(s.player,{x:s.shoal.plateau.x,z:s.shoal.plateau.z});
    let target: {x:number;z:number}|undefined;
    for(let i=0;i<16&&!target;i++){
      const p={x:s.player.x+Math.cos(i*Math.PI/8)*2,z:s.player.z+Math.sin(i*Math.PI/8)*2};
      if(canPlace(s,'casier',p,0).ok)target=p;
    }
    expect(target).toBeDefined();expect(place(s,'casier',target!,0).ok).toBe(true);
  }else expect(place(s,'casier',{x:-.5,z:12},0).ok).toBe(true);
  for(const k of ['pierre','pierre','pierre','bois','bois','fibre'] as const)expect(transferCrate(s,'pose-2',k,'deposit').ok).toBe(true);
  s.region='home';s.nav={version:1,dock:'home',mode:'moored'};Object.assign(s.player,home);
  // Le potager reste proche (1,61 m), mais dégage le casier de 3,27 cm avec les empreintes réelles.
  if(where==='près')expect(place(s,'jardin',{x:s.player.x-.15,z:s.player.z+1.6},0).ok).toBe(true);
  if(where==='loin')Object.assign(s.player,{x:-4.3,z:14});
  s.atelier={planche:3,corde:1,pic:false,cape:false,lame:false};
  s.bag={bois:3,pierre:0,fibre:1,baies:0};
  return s;
}
function capeState(){
  const s=newWorld(233);s.t=915;s.axe=s.dawn=s.visits.ruins=true;
  Object.assign(s.player,{x:52.4,z:2.14});s.bag={bois:40,pierre:30,fibre:20,baies:0};
  expect(place(s,'etabli',{x:51,z:.5},0).ok).toBe(true);
  expect(place(s,'casier',{x:53,z:.4},0).ok).toBe(true);
  expect(transferCrate(s,'pose-2','fibre','deposit').ok).toBe(true);
  expect(transferCrate(s,'pose-2','pierre','deposit').ok).toBe(true);
  s.bag={bois:5,pierre:2,fibre:5,baies:0};
  expect(assemble(s,'corde').ok).toBe(true);expect(assemble(s,'corde').ok).toBe(true);
  return s;
}
async function boot(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  await p.locator('#continue').tap();await waitRecipeModels(p,s);
  await p.locator('#craft').tap();
  await tab(p,'Établi').tap();
}
const tab=(p:Page,name:string)=>p.locator('#workshop').getByRole('button',{name,exact:true});
const recipe=(p:Page,id:string)=>p.locator('[data-recipe="'+id+'"]');
const shortcut=(p:Page,id:string)=>recipe(p,id).locator('xpath=ancestor::article').getByRole('button',{name:/Voir le casier/});
const bytes=(p:Page)=>p.evaluate(key=>localStorage.getItem(key)!,key);
const read=async(p:Page)=>restore(await bytes(p))!;

test.describe('portrait',()=>{
  test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('un pic sans pierre gagne le retrait réel du casier masqué plus bas, sans dépense',async({page:p},info)=>{
    await boot(p,picState());
    await expect(recipe(p,'pic')).toBeDisabled();
    await expect(shortcut(p,'lame')).toHaveCount(0); // 4 pierres requises, seulement 3 au casier.
    await expect(shortcut(p,'cape')).toHaveCount(0); // Une corde ne se retire pas du casier.
    // Témoin : l'entrée générique dans Camp laisse la cible hors fenêtre.
    await tab(p,'Camp').tap();
    const stock=p.getByRole('button',{name:'Retirer 1 pierre',exact:true});
    await expect(stock).not.toBeInViewport();
    await tab(p,'Établi').tap();
    await p.screenshot({path:info.outputPath('01-recette-pic.png')});
    const before=await bytes(p),link=shortcut(p,'pic');
    await expect(link).toBeVisible({timeout:2400});
    await link.tap();
    await expect(p.locator('#workshop')).toBeVisible();
    await expect(tab(p,'Camp')).toHaveAttribute('aria-pressed','true');
    await expect(stock).toBeInViewport({ratio:1});await expect(stock).toBeFocused();
    expect(await bytes(p)).toBe(before);
    await p.screenshot({path:info.outputPath('02-casier-cible.png')});
    for(let i=0;i<3;i++)await stock.tap();
    await tab(p,'Établi').tap();
    await expect(recipe(p,'pic')).toBeEnabled();await expect(recipe(p,'lame')).toBeDisabled();
    await expect(shortcut(p,'pic')).toHaveCount(0);
    await recipe(p,'pic').tap();
    const end=await read(p);
    expect(end.atelier?.pic).toBe(true);expect(end.bag.pierre).toBe(0);
    expect(end.buildings.find(o=>o.kind==='casier')?.crate).toEqual({bois:2,pierre:0,fibre:1});
  });
  for(const where of ['loin','Goulet'] as const)test('aucun raccourci vers le stock '+where,async({page:p})=>{
    await boot(p,picState(where));
    await expect(recipe(p,'pic')).toBeDisabled();
    await expect(shortcut(p,'pic')).toHaveCount(0);
  });
});

test.describe('paysage',()=>{
  test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  test('une cape à une fibre du stock trouve le bon geste dans le même carnet',async({page:p},info)=>{
    await boot(p,capeState());
    await expect(recipe(p,'cape')).toBeDisabled();
    await expect(shortcut(p,'pic')).toHaveCount(0); // La planche n'est pas stockable.
    await p.screenshot({path:info.outputPath('01-recette-cape.png')});
    const before=await bytes(p),link=shortcut(p,'cape');
    await expect(link).toBeVisible({timeout:2400});
    await link.tap();
    const stock=p.getByRole('button',{name:'Retirer 1 fibre',exact:true});
    await expect(stock).toBeFocused();await expect(stock).toBeInViewport({ratio:1});
    expect(await bytes(p)).toBe(before);
    await p.screenshot({path:info.outputPath('02-casier-cible.png')});
    await stock.tap();await tab(p,'Établi').tap();
    await expect(recipe(p,'cape')).toBeEnabled();await recipe(p,'cape').tap();
    expect((await read(p)).atelier?.cape).toBe(true);
    expect((await read(p)).buildings.find(o=>o.kind==='casier')?.crate?.pierre).toBe(1);
  });
});

test('clavier : le lien est atteignable et place le focus sur le bon retrait',async({page:p})=>{
  const s=picState();
  await p.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').click();
  await expect(p.locator('#scene')).toHaveAttribute('data-bench','blender',{timeout:14000});
  await expect(p.locator('#scene')).toHaveAttribute('data-casier','blender',{timeout:14000});
  await expect(p.locator('#craft')).toBeEnabled();await p.keyboard.press('f');
  await expect(p.locator('#workshop')).toBeVisible();
  await p.keyboard.press('Tab');await p.keyboard.press('Tab');await expect(tab(p,'Établi')).toBeFocused();
  await p.keyboard.press('Enter');const link=shortcut(p,'pic');
  for(let i=0;i<12&&!await link.evaluate(el=>document.activeElement===el);i++)await p.keyboard.press('Tab');
  await expect(link).toBeFocused();
  await p.keyboard.press('Enter');
  const stone=p.getByRole('button',{name:'Retirer 1 pierre',exact:true});
  await expect(stone).toBeFocused();
  const before=await read(p);expect(before.bag.pierre).toBe(0);
  await p.keyboard.press('Enter');
  expect((await read(p)).bag.pierre).toBe(1);
});

// Await the authentic local models that gate the native folio. The distant stock is still distant.
async function waitRecipeModels(p:Page,s:State){
  const scene=p.locator('#scene');
  if(dist(s.player,s.shelter)<=7)await waitRefugeReady(p);
  await expect(scene).toHaveAttribute('data-bench','blender');
  if(s.buildings.some(b=>b.kind==='casier'&&dist(b,s.player)<=6))await expect(scene).toHaveAttribute('data-casier','blender');
  if(s.buildings.some(b=>b.kind==='jardin'&&dist(b,s.player)<=6))await expect(scene).toHaveAttribute('data-potager','blender');
  await expect(p.locator('#pause-panel')).toBeHidden();
  await expect(p.locator('#craft')).toBeEnabled();
}
