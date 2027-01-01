import {readFileSync} from 'node:fs';
import {test,expect,type Locator} from '@playwright/test';
const name='duskvarn-v1-1';
const a=readFileSync(new URL('./fixtures/carnets-historiques/v2-mer.json',import.meta.url),'utf8');
const b=readFileSync(new URL('./fixtures/carnets-historiques/v3-cable.json',import.meta.url),'utf8');
for(const [width,height,touch] of [[1280,720,false],[320,568,true]] as const)test('deux mondes historiques : préserver, exporter et copier sans écraser '+width+'×'+height,async({browser})=>{
 const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true});
 const page=await context.newPage();const gesture=(l:Locator)=>touch?l.tap():l.click();const raw=touch?b:a,backup=touch?a:b;
 try{
  await page.addInitScript(({name,raw,backup})=>{if(localStorage.getItem('cross-seed-fixture'))return;localStorage.setItem('cross-seed-fixture','1');localStorage.setItem(name,raw);localStorage.setItem(name+'-backup',backup);},{name,raw,backup});
  await page.goto('/?carnets=historiques');
  const pair=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],name);
  await expect(page.locator('#continue')).toBeHidden();await gesture(page.locator('#manage-saves'));
  const first=page.locator('#carnet-list section').first(),second=page.locator('#carnet-list section').nth(1);
  await expect(first).toContainText('Deux versions à préserver');await expect(first).toContainText('mondes différents');await expect(first.getByRole('button',{name:'Reprendre'})).toHaveCount(0);
  await expect(first).toContainText('graine '+JSON.parse(raw).seed);await expect(first).toContainText('graine '+JSON.parse(backup).seed);
  for(const [role,expected] of [['principal',raw],['secours',backup]] as const){
   const download=page.waitForEvent('download');await gesture(first.getByRole('button',{name:'Exporter '+role}));
   expect(readFileSync(await (await download).path(),'utf8')).toBe(expected);
  }
  expect(await pair()).toEqual([raw,backup]);
  await gesture(first.getByRole('button',{name:'Copier secours'}));await expect(second).toContainText('Graine '+JSON.parse(backup).seed);
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-2'))).toBe(backup);
  expect(await pair()).toEqual([raw,backup]);await page.reload();await gesture(page.locator('#manage-saves'));
  await expect(first).toContainText('Deux versions à préserver');await expect(second).toContainText('Graine '+JSON.parse(backup).seed);expect(await pair()).toEqual([raw,backup]);
 }finally{await context.close();}
});
