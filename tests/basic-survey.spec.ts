import {expect,test} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';
import {readClochesSession} from '../src/cloches-session.ts';
for(const [width,height] of [[320,480],[844,390]])test(`Repères simples avant le canot ${width}x${height}`,async({browser})=>{
 const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{
  const p=await c.newPage(),key='duskvarn-v1-1',s=newWorld(42);
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').tap();await p.locator('#build').tap();if(width===320)await p.locator('#change-build-plan').tap();const open=p.getByRole('button',{name:'Repères'});await expect(open).toBeInViewport({ratio:1});await open.tap();await expect(p.locator('#survey-panel')).toBeVisible();await expect(p.locator('#chalk-draw')).toBeEnabled();await p.locator('#chalk-draw').tap();await expect(p.locator('#scene')).toHaveAttribute('data-chalk-marks','1');
  await p.locator('#survey-close').tap();await p.locator('#pause').tap();const raw=await p.evaluate(k=>localStorage.getItem(k)!,key),after=readClochesSession(raw)!;expect(after.world.bag).toEqual(s.bag);expect(after.arpentage?.basic).toBe(true);
  await p.reload();await p.locator('#continue').tap();await expect(p.locator('#scene')).toHaveAttribute('data-chalk-marks','1');await p.locator('#build').tap();if(width===320)await p.locator('#change-build-plan').tap();await p.getByRole('button',{name:'Repères'}).tap();await p.locator('#chalk-erase').tap();await expect(p.locator('#scene')).toHaveAttribute('data-chalk-marks','0');
 }finally{await c.close();}
});
