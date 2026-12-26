import {createHash} from 'node:crypto';
import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
const key='duskvarn-v1-1',asset=/\/assets\/heros-lisibilite-v2-[^?]+\.glb(?:\?.*)?$/;
const expected='9923d9181663e8878a758140b47a3e186313edaff26d0bdf24c6d0479d0179f0';
for(const viewport of [{width:320,height:480},{width:844,height:390}])test('Haches Blender V3 : vrai pack chargé, trois niveaux et reprise '+viewport.width+'×'+viewport.height,async({browser},info)=>{
 test.setTimeout(120000);
 const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce',deviceScaleFactor:1});
 try{
  const p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  // Synthetic financed starting state. Both upgrade transactions below are real UI purchases.
  const s=newWorld(42);s.t=450;s.axe=true;s.atelier={...stock(s),planche:20,corde:20,cape:true,bench2:true};
  s.bag={bois:8,pierre:20,fibre:20,baies:0};s.buildings.push({id:'pose-1',kind:'etabli',x:s.player.x+1,z:s.player.z,a:0});
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  const pack=p.waitForResponse(r=>asset.test(r.url())&&r.ok());
  await p.goto('/');await p.locator('#continue').tap();const scene=p.locator('#scene');
  await expect(scene).toHaveAttribute('data-hero-upgrades','blender');
  const bytes=await (await pack).body();expect(bytes.length).toBe(190864);
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(expected);
  const shot=async(name:string)=>{await expect(scene).toHaveAttribute('data-gesture','none');await scene.screenshot({path:info.outputPath(name+'.png'),scale:'css'});};
  await expect(scene).toHaveAttribute('data-axe-version','base');await shot('hache-base');
  const book=async()=>{await p.locator('#craft').tap();await p.getByRole('button',{name:'Établi',exact:true}).tap();};
  await book();const lame=p.locator('[data-recipe="lame"]');await expect(lame).toBeEnabled();await lame.tap();await p.locator('#close-book').tap();
  await expect(scene).toHaveAttribute('data-axe-version','Hache1');await shot('hache-I');
  await book();const axe2=p.locator('[data-recipe="axe2"]');await expect(axe2).toBeEnabled();await axe2.tap();await expect(axe2).toHaveText('Équipé');await p.locator('#close-book').tap();
  await expect(scene).toHaveAttribute('data-axe-version','Hache2');await shot('hache-II');
  const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect((await read()).atelier).toMatchObject({lame:true,axe2:true,cape:true});
  await p.reload();await p.locator('#continue').tap();await expect(scene).toHaveAttribute('data-axe-version','Hache2');await shot('hache-II-reprise');
  expect((await read()).atelier).toMatchObject({lame:true,axe2:true,cape:true});
  expect(errors).toEqual([]);
 }finally{await c.close();}
});
