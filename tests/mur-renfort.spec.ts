import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test} from '@playwright/test';
import {newWorld,place,serialize,restore,stock} from '../src/world.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('acheter le renfort depuis le carnet Camp puis reprendre le même mur',async({page})=>{
 test.setTimeout(120000);
 const s=newWorld(118),key='duskvarn-v1-1';Object.assign(s.player,{x:-9,z:14.3});
 s.bag={bois:6,pierre:0,fibre:2,baies:0};expect(place(s,'mur',{x:-9,z:17},0).ok).toBe(true);
 s.atelier={...stock(s),planche:3,corde:1};s.buildings.push({id:'pose-2',kind:'etabli',x:-11,z:15,a:0});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const camp=async()=>{await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();};
 const ready=async()=>{
   const view=page.locator('#scene');
   await expect(view).toHaveAttribute('data-rivage','blender',{timeout:14000});
   await page.locator('#continue').tap();await waitRefugeReady(page);
   await expect(view).toHaveAttribute('data-mur','blender',{timeout:14000});
   await expect(view).toHaveAttribute('data-bench','blender',{timeout:14000});
   await expect(view).toHaveAttribute('data-construction-bois','blender',{timeout:14000});
   await expect(page.locator('#pause-panel')).toBeHidden();
 };
 await page.goto('/');await ready();await camp();
 const button=page.getByRole('button',{name:'Renforcer · 2 planches + 1 corde'});
 await expect(button).toBeEnabled();await button.tap();
 await expect(page.getByText(/^Mur II n°/)).toBeVisible();await expect(button).toHaveCount(0);
 await page.reload();await ready();await camp();await expect(page.getByText(/^Mur II n°/)).toBeVisible();
 const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 expect(saved.buildings[0]).toMatchObject({kind:'mur',x:-9,z:17,a:0,braced:true});
 expect(saved.atelier).toMatchObject({planche:1,corde:0});
});
