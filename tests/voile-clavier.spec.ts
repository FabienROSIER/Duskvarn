import {resumeSailStance} from './sail-browser-fixture.ts';
import {test,expect,type Page} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';

const key='duskvarn-v1-1';
async function arriverAuQuai(page:Page,seed:number){
  const s=matinSansHache(seed);
  marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
  marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').click();
  await expect(page.locator('#scene')).toHaveAttribute('data-rivage','blender');
  const opener=page.getByRole('button',{name:'Choisir la voile',exact:true});
  await expect(page.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');
  await expect(opener).toBeEnabled();await opener.focus();await page.keyboard.press('Space');
  const dialog=page.getByRole('dialog',{name:'Le toit ou le treuil'});
  await expect(dialog).toBeVisible();
  return {opener,dialog};
}
async function reprendre(page:Page){
  return restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
}
test('Tab ne quitte pas les trois choix de la voile',async({page})=>{
  const {dialog}=await arriverAuQuai(page,42);
  const premier=dialog.locator('[data-choice="toit"]'),second=dialog.locator('[data-choice="treuil"]'),fin=dialog.locator('#cancel-choice');
  await expect(premier).toBeFocused();
  await page.keyboard.press('Shift+Tab');await expect(fin).toBeFocused();
  await page.keyboard.press('Tab');await expect(premier).toBeFocused();
  await page.keyboard.press('Tab');await expect(second).toBeFocused();
  await page.keyboard.press('Tab');await expect(fin).toBeFocused();
  await page.keyboard.press('Tab');await expect(premier).toBeFocused();
});
test('quitter le choix rend le focus à la voile, pas au canot',async({page})=>{
  const {dialog,opener}=await arriverAuQuai(page,233);
  const avant=await reprendre(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();await expect(opener).toBeFocused();
  await page.keyboard.press('Space');await expect(dialog).toBeVisible();
  await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();await expect(opener).toBeFocused();
  const apres=await reprendre(page);
  expect(apres.nav.mode).toBe('moored');expect(apres.choice).toBeNull();expect(apres.bag).toEqual(avant.bag);
  // Sortir du dialogue autorise à nouveau le vrai raccourci de navigation.
  await page.keyboard.press('e');await expect(page.locator('#objective')).toContainText('En mer');
});

test('au premier jour, le bouton d’action reprend le focus après report puis après le vrai choix',async({page})=>{
  const s=newWorld(42);
  marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').click();
  const gather=page.locator('#gather'),dialog=page.getByRole('dialog',{name:'Le toit ou le treuil'});
  await page.keyboard.press('e');await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');await expect(dialog).toBeHidden();await expect(gather).toBeFocused();
  await page.keyboard.press('e');await expect(dialog).toBeVisible();
  await page.keyboard.press('Enter');await expect(dialog).toBeHidden();await expect(gather).toBeFocused();
  const r=await reprendre(page);
  expect(r.choice).toBe('toit');expect(r.cargo).toBe('absent');expect(r.sailCarried).toBe(true);expect(r.buildings.map(b=>b.kind)).toEqual([]);
  expect(r.bag).toEqual(s.bag);expect(r.nav.mode).toBe('moored');expect(r.dawn).toBe(false);expect(r.axe).toBe(false);
  await resumeSailStance(page,r,{x:r.shelter.x,z:r.shelter.z+3.3});await expect(gather).toHaveAccessibleName('Tendre la toile au refuge');
  await page.keyboard.press('e');const installed=await reprendre(page);expect(installed.sailCarried).toBeUndefined();expect(installed.buildings).toMatchObject([{kind:'toit',x:r.shelter.x,z:r.shelter.z,a:0}]);expect(installed.bag).toEqual(r.bag);expect(installed.serial).toBe(r.serial+1);
});
