import {test,expect} from '@playwright/test';
import {newWorld,place,restore,serialize} from '../src/world.ts';
const key='duskvarn-v1-1';
for(const [width,height] of [[320,480],[844,390]])test.describe(`${width}×${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('porte ouverte, reprise et fermeture par toucher',async({page})=>{
  const s=newWorld(42),p={x:s.player.x+3,z:s.player.z};
  Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
  expect(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok).toBe(true);
  expect(place(s,'porte',p,0).ok).toBe(true);
  Object.assign(s.player,{x:p.x,z:p.z-1.1});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  await page.goto('/');await page.locator('#continue').tap();
  const act=page.locator('#gather');await expect(act).toContainText('Ouvrir');
  await act.tap();await expect(act).toContainText('Fermer');expect((await read()).buildings.at(-1)?.doorOpen).toBe(true);
  await page.reload();await page.locator('#continue').tap();await expect(act).toContainText('Fermer');
  await act.tap();await expect(act).toContainText('Ouvrir');expect((await read()).buildings.at(-1)?.doorOpen).toBeUndefined();
 });
});
test('pose depuis le catalogue tactile : 4 bois et 1 fibre débités une fois',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const page=await ctx.newPage(),s=newWorld(42);
  s.player.a=Math.PI/2;Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
  expect(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok).toBe(true);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').tap();await page.locator('#build').tap();
  await page.locator('[data-build=porte]').tap();
  await expect(page.locator('#build-placement-status')).toHaveText('4 bois · 1 fibre · Pose possible');
  await page.locator('#place').tap();
  const actual=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(actual.buildings.filter(b=>b.kind==='porte')).toHaveLength(1);
  expect(actual.bag.bois).toBe(s.bag.bois-4);expect(actual.bag.fibre).toBe(s.bag.fibre-1);
 }finally{await ctx.close();}
});
