import {readFile} from 'node:fs/promises';
import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';

test.use({viewport:{width:360,height:720},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const key='duskvarn-v1-1';
test('un ancien onglet ne révoque pas le choix ni le transport de la toile',async({context,baseURL},info)=>{
  const first=await context.newPage(),s=newWorld(42);s.axe=true;Object.assign(s.player,s.rack);
  await first.addInitScript(({key,raw})=>{if(location.protocol.startsWith('http')&&!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await first.goto(baseURL!);await first.locator('#continue').tap();await first.locator('#pause').tap();
  const next=await context.newPage();await next.goto(baseURL!);await next.locator('#continue').tap();
  await next.locator('#gather').tap();await next.locator('[data-choice="toit"]').tap();await next.locator('#pause').tap();
  const read=async()=>restore(await next.evaluate(key=>localStorage.getItem(key)!,key))!;
  expect((await read()).sailCarried).toBe(true);expect((await read()).buildings).toEqual([]);
  const copy=await next.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  await first.bringToFront();await first.locator('#save').tap();
  expect((await read()).sailCarried).toBe(true);expect((await read()).buildings).toEqual([]);
  await expect(first.locator('#save-conflict')).toContainText('exporte-la');
  const downloading=first.waitForEvent('download');await first.locator('#export').tap();
  const file=await (await downloading).path();expect(restore(await readFile(file!,'utf8'))!.choice).toBe(null);
  await first.screenshot({path:info.outputPath('partie-non-ecrasee.png')});
  await first.goto('about:blank');
  expect(await next.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(copy);
  expect((await read()).sailCarried).toBe(true);expect((await read()).buildings).toEqual([]);
});

test('après suppression dans un autre onglet, la partie ouverte peut être copiée sans recréer le carnet supprimé',async({context,baseURL})=>{
  const active=await context.newPage();await active.goto(baseURL!);await active.locator('#start').tap();await active.locator('#pause').tap();
  const seed=await active.evaluate(k=>JSON.parse(localStorage.getItem(k)!).seed as number,key);
  const other=await context.newPage();await other.goto(baseURL!);await other.locator('#manage-saves').tap();
  const row=other.locator('#carnet-list section').first();await row.getByText('Supprimer').tap();
  await other.getByText('Confirmer la suppression').tap();await active.bringToFront();await expect(active.locator('#save-conflict')).toBeVisible();
  await other.evaluate(raw=>localStorage.setItem('duskvarn-v1-3',raw),serialize(newWorld(18)));
  await active.locator('#slots').selectOption('3');await expect(active.locator('#slots')).toHaveValue('1');
  await active.locator('#import').setInputFiles({name:'autre.json',mimeType:'application/json',buffer:Buffer.from(serialize(newWorld(73)))});
  await expect(active.locator('#pause-panel')).toBeVisible();await expect(active.locator('#pause-feedback')).toContainText('reste ouverte');
  await expect(active.locator('#slots')).toHaveValue('1');
  await active.locator('#slots').selectOption('2');
  await expect(active.locator('#pause-feedback')).toContainText('Copie enregistrée');
  await expect(active.locator('#save-conflict')).toBeHidden();await active.goto('about:blank');
  const bytes=await other.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup'),localStorage.getItem('duskvarn-v1-2')],key);
  expect(bytes.slice(0,2)).toEqual([null,null]);expect(restore(bytes[2]!)?.seed).toBe(seed);
});

test('secours valide et import dans un carnet libre sans réécrire le carnet illisible',async({page})=>{
  const backup=serialize(newWorld(42)),imported=serialize(newWorld(73));
  await page.addInitScript(({key,backup})=>{
    if(localStorage.getItem('prepared'))return;localStorage.setItem('prepared','1');
    localStorage.setItem(key,'ancien endommagé');localStorage.setItem(key+'-backup',backup);
    localStorage.setItem('duskvarn-v1-2','ne pas écraser');
  },{key,backup});
  await page.goto('/');await page.locator('#continue').tap();await page.locator('#pause').tap();
  expect(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))?.seed).toBe(42);
  await page.locator('#slots').selectOption('2');await expect(page.locator('#slots')).toHaveValue('1');
  await expect(page.locator('#pause-feedback')).toContainText('illisible');
  await page.locator('#import').setInputFiles({name:'autre.json',mimeType:'application/json',buffer:Buffer.from(imported)});
  await expect(page.locator('#pause-panel')).toBeHidden();await page.locator('#pause').tap();
  await expect(page.locator('#slots')).toHaveValue('3');
  const bytes=await page.evaluate(()=>[1,2,3].map(i=>localStorage.getItem('duskvarn-v1-'+i)!));
  expect(restore(bytes[0])?.seed).toBe(42);expect(bytes[1]).toBe('ne pas écraser');expect(restore(bytes[2])?.seed).toBe(73);
});
