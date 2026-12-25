import {expect,test,type Locator} from '@playwright/test';
import {returnLot} from './relais-lots-fixture.ts';
import {restore,production} from '../src/world.ts';
const key='duskvarn-v1-1';
async function hit44(target:Locator){
 await target.scrollIntoViewIfNeeded();await expect(target).toBeInViewport({ratio:1});
 const actual=await target.evaluate(el=>{const r=el.getBoundingClientRect();
 return {w:r.width,h:r.height,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};});
 expect(actual.w).toBeGreaterThanOrEqual(44);expect(actual.h).toBeGreaterThanOrEqual(44);expect(actual.hit).toBe(true);
}
async function readable(line:Locator){
 await line.scrollIntoViewIfNeeded();await expect(line).toBeInViewport({ratio:1});
 expect(await line.evaluate(el=>{
  const b=el.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(el);
  return [...range.getClientRects()].every(r=>r.width>0&&r.height>0&&r.left>=b.left-.5&&r.right<=b.right+.5&&r.top>=b.top-.5&&r.bottom<=b.bottom+.5&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight);
 })).toBe(true);
}
for(const [seed,viewport,stage] of [[42,{width:320,height:480},'pending'],[233,{width:844,height:390},'mature']] as const)test.describe('Lot relais '+stage+' '+viewport.width+'×'+viewport.height,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('facultatif Atlas, état réel du lot, commandes et carnet intacts',async({page},info)=>{
  test.setTimeout(80000);
  const r=returnLot(seed),raw=r[stage],initial=restore(raw)!;
  const remaining=production(initial.buildings.find(b=>b.id===r.id)!,initial.t)!.remaining;
  expect(stage==='pending'?remaining>0:remaining===0).toBe(true);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await page.goto('/');await page.locator('#continue').tap();
  const embark=page.locator('#gather'),book=page.locator('#map-panel');
  await expect(embark).toHaveAccessibleName('Embarquer vers le Goulet noir');
  await page.locator('#map-open').tap();await expect(book).toBeVisible();
  const report=book.locator('#map-relays'),summary=report.locator('summary'),line=report.locator('[data-relay=shoal] [data-relay-lot=sciage]');
  await expect(report).toBeHidden();await book.locator('#map-view').tap();await expect(report).toBeVisible();
  await expect(line).toBeHidden();await hit44(summary);
  const saved=await page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup')],key);
  await summary.tap();await expect(report).toHaveAttribute('open','');
  await expect(line).toHaveCount(1);await expect(report.locator('[data-relay=home] [data-relay-lot]')).toHaveCount(0);
  if(stage==='mature')await expect(line).toHaveText('Lot mûr · Débit · 3 planches · Retrait sur place, selon place disponible.');
  else{
   await expect(line).toHaveText(/^Lot en cours · Débit · 3 planches · \d+ s jeu$/);
   const seconds=Number((await line.textContent())?.match(/(\d+) s jeu$/)?.[1]);
   expect(seconds).toBeGreaterThan(0);expect(seconds).toBeLessThanOrEqual(Math.ceil(remaining));
  }
  await readable(line);
  expect(await book.locator('.chart-sheet').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({path:info.outputPath('relais-lot.png')});
  await hit44(summary);await summary.tap();await expect(line).toBeHidden();
  await expect(report).not.toHaveAttribute('open','');
  await hit44(book.locator('#map-shoal'));await book.locator('#map-shoal').tap();await expect(report).toBeHidden();
  await expect(line).toHaveCount(0);await book.locator('#map-view').tap();
  await expect(report).toBeVisible();await expect(line).toBeHidden();
  await expect(report.locator('button')).toHaveCount(0);
  const after=await page.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return [localStorage.getItem(key),localStorage.getItem(key+'-backup')];},key);
  expect(after).toEqual(saved);
  await hit44(book.locator('#map-close'));await book.locator('#map-close').tap();
  await expect(embark).toHaveAccessibleName('Embarquer vers le Goulet noir');await embark.tap();
  await page.locator('#map-open').tap();await expect(report).toBeHidden();await expect(line).toHaveCount(0);
  expect(errors).toEqual([]);
 });
});
