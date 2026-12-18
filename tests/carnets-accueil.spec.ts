import {readFileSync} from 'node:fs';
import {test,expect} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';

const key='duskvarn-v1-';
const saves=[42,77,91].map(seed=>{
  const s=newWorld(seed);
  s.axe=true;
  return serialize(s);
});
// Partie créée avec newWorld et serialize de la version 0.1.8 (5eaafa4).
saves[2]=readFileSync(new URL('./fixtures/carnet-0.1.8.json',import.meta.url),'utf8').trim();
test.use({viewport:{width:360,height:720},hasTouch:true,isMobile:true});
test.beforeEach(async({page})=>{
  await page.addInitScript(({key,saves})=>{
    if(localStorage.getItem('prepared'))return;
    localStorage.setItem('prepared','1');
    saves.forEach((raw,i)=>{
      localStorage.setItem(key+(i+1),raw);
      localStorage.setItem(key+(i+1)+'-backup',raw);
    });
  },{key,saves});
});

test('trois carnets pleins, suppression ciblée puis nouvelle partie',async({page},info)=>{
  await page.goto('/');
  await page.locator('#seed').fill('123');
  await page.screenshot({path:info.outputPath('accueil.png')});
  await page.locator('#start').tap();
  const second=page.locator('#carnet-list section').nth(1);
  await expect(second).toContainText('Graine 77');
  await page.screenshot({path:info.outputPath('carnets.png')});
  const exported=page.waitForEvent('download');
  await second.getByText('Exporter').tap();
  expect(readFileSync(await (await exported).path(),'utf8')).toBe(saves[1]);
  await second.getByText('Supprimer').tap();
  await page.getByText('Annuler',{exact:true}).tap();
  await expect(second).toContainText('Graine 77');
  await second.getByText('Supprimer').tap();
  await page.getByText('Confirmer la suppression').tap();
  await expect(page.locator('#carnets')).not.toBeVisible();
  expect(await page.evaluate(k=>[k,k+'-backup'].map(i=>localStorage.getItem(i)),key+'2')).toEqual([null,null]);
  await page.reload();
  await page.locator('#seed').fill('123');
  await page.locator('#start').tap();
  await expect(page.locator('#intro')).toBeHidden();
  const raw=await page.evaluate(k=>[1,2,3].map(i=>localStorage.getItem(k+i)),key);
  expect(raw[0]).toBe(saves[0]);
  expect(raw[2]).toBe(saves[2]);
  expect(JSON.parse(raw[1]!).seed).toBe(123);
});

test('reprise du troisième carnet et rechargement du décor après une coupure',async({page},info)=>{
  await page.route('**/rivage*.glb',route=>route.abort(),{times:1});
  await page.goto('/');
  await page.locator('#manage-saves').tap();
  await page.locator('#carnet-list section').last().getByText('Reprendre').tap();
  await expect(page.locator('canvas[data-hero="blender"][data-axe="blender"]')).toBeVisible({timeout:18000});
  await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('3');
  await expect(page.locator('#models-status')).toContainText('Décor 3D · secours');
  await page.locator('#retry-models').tap();
  await expect(page.locator('#models-status')).toContainText('Décor 3D · Blender');
  await expect(page.locator('#retry-models')).toBeHidden();
  await page.screenshot({path:info.outputPath('pause.png')});
});
