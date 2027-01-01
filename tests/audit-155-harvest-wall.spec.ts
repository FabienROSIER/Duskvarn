import {test, expect} from '@playwright/test';
import {newWorld,place,restore,serialize} from '../src/world.ts';
const key='duskvarn-v1-1';
for(const {seed,viewport,mobile} of [
 {seed:42,viewport:{width:1280,height:720},mobile:false},
 {seed:233,viewport:{width:390,height:844},mobile:true},
])test(`un mur payé bloque la récolte et indique pourquoi (${seed}, ${mobile?'tactile':'clavier'})`,async({browser})=>{
 const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile});
 try{
  const page=await context.newPage(),s=newWorld(seed),n=s.nodes.find(n=>n.id==='start-0')!;
  s.t=1100;s.dawn=true;s.visits.ruins=true;s.player.temp=100;Object.assign(s.player,{x:n.x,z:n.z-2.4});s.bag={bois:20,pierre:20,fibre:20,baies:0};
  expect(place(s,'mur',{x:n.x,z:n.z-1.2},0).ok).toBe(true);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');
  if(mobile)await page.locator('#continue').tap();else await page.locator('#continue').click();
  await expect(page.locator('#scene')).toHaveAttribute('data-hero','blender',{timeout:20000});
  const action=page.locator('#gather');await expect(action).toHaveAccessibleName('Agir');
  await expect(page.locator('#hint')).toContainText('Une paroi bloque la récolte.');
  if(mobile)await action.tap();else await page.keyboard.press('e');
  await expect(page.locator('#notice')).toContainText('Une paroi bloque la récolte.');
  if(mobile)await page.locator('#pause').tap();else await page.locator('#pause').click();
  const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(saved.bag).toEqual(s.bag);expect(saved.nodes.find(n=>n.id==='start-0')?.left).toBe(4);
 }finally{await context.close();}
});
