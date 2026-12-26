import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {readClochesSession,saveClochesSession,presentationCloches,whereClochesSession} from '../src/cloches-session.ts';
import {clochesIsland} from '../src/cloches-island-trial.ts';
import {forgeWarmth,forgeAction} from '../src/fours.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1',fixture=readFileSync(new URL('./fixtures/fours-abri-neutre.v9.json',import.meta.url),'utf8').trim();
function loadFixture(camp:boolean){
 // Historical native v9 fixture, with explicit synthetic weather/vitals for reproducibility.
 // No runtime setters after load; actual engine advances by the normal browser loop.
 const s=readClochesSession(fixture)!;s.world.t=1540;s.world.player.hp=96;s.world.player.temp=27;
 if(camp)s.world.bag.bois=1;
 else s.excursion!.foot={...clochesIsland(s.world.seed).dock.land};
 const raw=saveClochesSession(s),read=readClochesSession(raw)!;expect(saveClochesSession(read)).toBe(raw);return {raw,s:read};
}
const read=async(page:Page)=>readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
async function start(page:Page,raw:string){
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const now=new Date('2026-12-26T08:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap();await waitInPlace(page,160);
}
async function pauseAndRead(page:Page){await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();return read(page);}
for(const [width,height] of [[320,480],[844,390]])test.describe('Aide thermique aux Cloches '+width+'×'+height,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('pluie froide à quai : information honnête et vie réellement diminuée, rembarquement reste proposé',async({page},info)=>{
  test.setTimeout(80000);const {raw,s}=loadFixture(false);expect(forgeWarmth(s)).toEqual({covered:false,fire:false});expect(presentationCloches(s)?.action).toBe(true);
  await start(page,raw);const hint=page.locator('#hint'),scene=page.locator('#scene'),act=page.locator('#gather');
  await expect.poll(async()=>{await waitInPlace(page,80);return scene.getAttribute('data-quai-cloches');},{timeout:14000}).toBe('blender');
  await expect(hint).toContainText('Froid · pluie · à découvert');await expect(hint).not.toContainText('Au sec');await expect(hint).toBeInViewport({ratio:1});
  await expect(act).toHaveAccessibleName('Rembarquer');await expect(act).toBeEnabled();await expect(page.locator('#sheltered')).toBeHidden();
  await page.screenshot({path:info.outputPath('pluie-avant.png')});await waitInPlace(page,5000);
  await expect(hint).toContainText('Froid · pluie · à découvert');await expect(act).toHaveAccessibleName('Rembarquer');
  await page.screenshot({path:info.outputPath('pluie-apres.png')});const next=await pauseAndRead(page);
  expect(next.world.player.hp).toBeLessThan(s.world.player.hp);expect(next.world.player.temp).toBeLessThan(14);expect(next.world.bag).toEqual(s.world.bag);expect(next.world.died).toBe(s.world.died);
  expect(next.excursion?.foot).toEqual(s.excursion?.foot);expect(whereClochesSession(next)).toEqual({kind:'land',region:'cloches',dock:'cloches-anse'});expect(next.ferrage).toEqual(s.ferrage);
 });
 test('abri véritable : annonce à couvert, vrai geste Allumer et chaleur retrouvée sans autre coût',async({page},info)=>{
  test.setTimeout(80000);const {raw,s}=loadFixture(true);expect(forgeWarmth(s)).toEqual({covered:true,fire:false});expect(forgeAction(s)).toMatchObject({kind:'light',ready:true});
  await start(page,raw);const hint=page.locator('#hint'),scene=page.locator('#scene'),act=page.locator('#gather');
  await expect.poll(async()=>{await waitInPlace(page,80);return scene.getAttribute('data-fours-modele');},{timeout:14000}).toBe('blender');
  // Model status is published in draw, after the HUD sample. The test clock
  // is paused: give the actual next 130 ms HUD cadence time to see the model.
  await waitInPlace(page,160);
  await expect(hint).toContainText('Froid · à couvert');await expect(hint).toContainText('Allumer l’ancien foyer · 1 bois');await expect(hint).toBeInViewport({ratio:1});await expect(act).toHaveAccessibleName('Allumer');await expect(act).toBeEnabled();await expect(page.locator('#sheltered small')).toHaveText('À couvert');
  await page.screenshot({path:info.outputPath('abri-avant.png')});await act.tap();await waitInPlace(page,2500);
  await expect(page.locator('#sheltered small')).toHaveText('Foyer abrité');await expect(hint).toContainText('Foyer abrité · canot au quai');await expect(hint).not.toContainText('Froid');await expect(hint).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('abri-apres.png')});const next=await pauseAndRead(page);
  expect(next.world.player.temp).toBeGreaterThan(35);expect(next.world.player.hp).toBeGreaterThanOrEqual(s.world.player.hp);expect(next.world.bag).toEqual({...s.world.bag,bois:0});expect(next.excursion?.foot).toEqual(s.excursion?.foot);expect(forgeWarmth(next)).toEqual({covered:true,fire:true});expect(next.ferrage).toEqual({...s.ferrage,hearthLit:true});
  const saved=saveClochesSession(next);await page.reload();await expect(page.locator('#continue')).toBeVisible();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(saved);
 });
});
