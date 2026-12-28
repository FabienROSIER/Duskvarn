import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,type State} from '../src/world.ts';

const key='duskvarn-v1-1';
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
async function resume(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  await p.locator('#continue').click();
}
const benchTab=(p:Page)=>p.locator('#workshop').getByRole('button',{name:'Établi',exact:true});
const planLink=(p:Page)=>p.getByRole('button',{name:'Voir le plan de l’établi'});
function scenario(){
  const s=newWorld(42);s.axe=true;Object.assign(s.bag,{bois:2,pierre:2,fibre:1});
  return s;
}
test('PC : du carnet au plan de l’établi sans dépenser ni placer',async({page},info)=>{
  await resume(page,scenario());
  await page.keyboard.press('f');
  await expect(page.locator('#close-book')).toBeFocused();
  await page.keyboard.press('Tab');await page.keyboard.press('Tab');await expect(benchTab(page)).toBeFocused();
  await page.keyboard.press('Enter');
  const before=await read(page);
  await expect(planLink(page)).toBeVisible();
  await expect(page.locator('#book-note')).toContainText('5 bois · 2 pierres · 2 fibres');
  await expect(page.locator('#book-note')).toContainText('3 bois · 1 fibre');
  await page.screenshot({path:info.outputPath('lien-plan-etabli-pc.png')});
  for(const name of ['Survie','Camp']){await page.keyboard.press('Tab');await expect(page.locator('#workshop').getByRole('button',{name,exact:true})).toBeFocused();}
  // Le navigateur peut donner une étape de tabulation à la liste devenue défilable.
  await page.keyboard.press('Tab');
  const recipeScroll=page.locator('#recipes');
  if(await recipeScroll.evaluate(node=>document.activeElement===node)){
    expect(await recipeScroll.evaluate(node=>node.scrollHeight>node.clientHeight)).toBe(true);
    await page.keyboard.press('Tab');
  }
  await expect(planLink(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#workshop')).toBeHidden();
  const planButton=page.locator('[data-build="etabli"]');
  await expect(planButton).toBeFocused();
  await expect(planButton).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#build-placement-status')).toContainText('5 bois · 2 pierres · 2 fibres');
  await expect(page.locator('#build-placement-status')).toContainText('3 bois · 1 fibre');
  await expect(page.locator('#scene')).toHaveAttribute('data-bench-preview','blender');
  await page.screenshot({path:info.outputPath('plan-etabli-pc.png')});
  await page.keyboard.press('Escape');
  await expect(page.locator('#build-panel')).toBeHidden();
  await expect(page.locator('#pause-panel')).toBeHidden();
  await expect(page.locator('#build')).toBeFocused();
  await page.locator('#pause').click();
  const after=await read(page);
  expect(after.bag).toEqual(before.bag);expect(after.buildings).toEqual(before.buildings);
});
test('tactile : ouvre la vraie silhouette et garde le refus rouge si le sac est incomplet',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage();await resume(p,scenario());await p.locator('#craft').tap();await benchTab(p).tap();
    const before=await read(p);
    await expect(planLink(p)).toBeInViewport({ratio:1});await p.screenshot({path:info.outputPath('lien-plan-etabli-320.png')});
    await planLink(p).tap();await expect(p.locator('#workshop')).toBeHidden();
    await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','false');
    await expect(p.locator('#scene')).toHaveAttribute('data-bench-preview','blender');
    await expect(p.locator('[data-build="etabli"]')).toHaveAttribute('aria-pressed','true');
    await expect(p.locator('#place')).toBeInViewport({ratio:1});
    await p.screenshot({path:info.outputPath('plan-etabli-320.png')});
    await p.locator('#cancel-build').tap();await expect(p.locator('#build-panel')).toBeHidden();
    await p.locator('#pause').tap();
    const after=await read(p);expect(after.bag).toEqual(before.bag);expect(after.buildings).toEqual([]);
  }finally{await c.close();}
});
test('portrait court : le vrai raccourci Établi ouvre directement la pose compacte sans paiement',async({browser})=>{
 const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage();await resume(p,scenario());await p.locator('#craft').tap();await benchTab(p).tap();const before=await read(p);
  await expect(planLink(p)).toBeVisible();await planLink(p).tap();await expect(p.locator('#workshop')).toBeHidden();
  await expect(p.locator('#build-catalogue')).toBeHidden();await expect(p.locator('#build-selected-name')).toHaveText('Établi');await expect(p.locator('#change-build-plan')).toBeFocused();
  await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','false');await expect(p.locator('#scene')).toHaveAttribute('data-bench-preview','blender');await expect(p.locator('#place')).toBeInViewport({ratio:1});
  await p.keyboard.press('Escape');await expect(p.locator('#build-panel')).toBeHidden();await p.locator('#pause').tap();const after=await read(p);expect(after.bag).toEqual(before.bag);expect(after.buildings).toEqual(before.buildings);
 }finally{await c.close();}
});
test('ne propose pas de construire un autre établi si un premier existe loin sur cette rive',async({page})=>{
  const s=scenario();
  s.buildings.push({id:'pose-1',kind:'etabli',x:s.shelter.x,z:s.shelter.z,a:0});s.serial=1;
  await resume(page,s);
  const loaded=await read(page);expect(loaded.buildings).toHaveLength(1);
  await page.locator('#craft').click();await benchTab(page).click();
  await expect(planLink(page)).toBeHidden();
  await expect(page.locator('#station')).toHaveText('Travail à la main');
  await expect(page.locator('#book-note')).toContainText('3,5 m');
});

test('un établi sur l’autre rive ne masque pas le plan local',async({page})=>{
  const s=scenario();s.shoalVisited=true;s.dawn=s.visits.ruins=true;
  s.buildings.push({id:'pose-1',kind:'etabli',x:s.shoal.reserve.x,z:s.shoal.reserve.z,a:0});s.serial=1;
  await resume(page,s);
  const loaded=await read(page);expect(loaded.region).toBe('home');expect(loaded.buildings).toHaveLength(1);
  await page.locator('#craft').click();await benchTab(page).click();
  await expect(planLink(page)).toBeVisible();
});
test('matériaux prêts : la pose exige encore une confirmation distincte',async({page})=>{
  const s=scenario();Object.assign(s.bag,{bois:5,pierre:2,fibre:2});
  await resume(page,s);
  await page.locator('#craft').click();await benchTab(page).click();
  await expect(page.locator('#book-note')).toContainText('Matériel dans le sac');
  await planLink(page).click();
  await expect(page.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
  await expect(page.locator('#inventory')).toContainText('Bois 5 · Pierre 2 · Fibre 2');
  const before=await read(page);expect(before.buildings).toEqual([]);
  await page.locator('#place').click();
  await expect(page.locator('#build-panel')).toBeHidden();
  const after=await read(page);
  expect(after.buildings.map(b=>b.kind)).toEqual(['etabli']);
  expect(after.bag).toEqual({bois:0,pierre:0,fibre:0,baies:0});
});
