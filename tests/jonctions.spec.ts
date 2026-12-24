import {test,expect} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('angle lié en portrait, retour libre puis pose et reprise',async({page},info)=>{
  test.setTimeout(120000);
  const s=newWorld(118);
  Object.assign(s.player,{x:-9,z:14.2,a:0});
  s.bag={bois:8,pierre:2,fibre:0,baies:0};
  s.axe=true;s.atelier={...stock(s),bench2:true,lame:true,axe2:true};
  s.serial=2;
  s.buildings=[
    {id:'pose-1',kind:'mur',x:-8.2,z:16.5,a:0,braced:true},
    {id:'pose-2',kind:'mur',x:-9.5,z:17.8,a:Math.PI/2}
  ];
  const key='duskvarn-v1-1';
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  const glb=page.waitForResponse(r=>r.url().includes('caillebotis-triangles-')&&r.ok(),{timeout:60000});
  await page.goto('/');await page.locator('#continue').tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-mur-i-i','1',{timeout:30000});
  await expect(page.locator('#scene')).toHaveAttribute('data-station-upgrade-mur','1|0|0',{timeout:30000});
  await page.locator('#build').tap();await page.locator('#build-deck').tap();
  await expect(page.locator('#build-placement-status')).toContainText('Angle 90°',{timeout:30000});
  await glb;
  await expect(page.locator('#scene')).toHaveAttribute('data-atelier-preview-variant','Caillebotis90');
  await page.locator('#snap').tap();
  await expect(page.locator('#build-placement-status')).toContainText('occupé');
  await page.locator('#snap').tap();
  await page.screenshot({path:info.outputPath('angle.png')});
  await page.locator('#place').tap();
  await expect(page.locator('#build-panel')).toBeHidden();
  await page.reload();await page.locator('#continue').tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-ateliers-rendus','0|0|0|0|1',{timeout:30000});
  await expect(page.locator('#scene')).toHaveAttribute('data-caillebotis-triangles-rendus','90:Caillebotis90');
  const save=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(save.buildings[2].angleSol).toBe(90);
});

test('triangle Blender indisponible : aperçu et paiement bloqués, reprise distincte sans perte',async({page})=>{
  test.setTimeout(120000);
  const s=newWorld(118),key='duskvarn-v1-1';Object.assign(s.player,{x:-9,z:14.2,a:0});
  s.bag={bois:8,pierre:2,fibre:0,baies:0};s.axe=true;s.atelier={...stock(s),bench2:true};s.serial=2;
  s.buildings=[{id:'pose-1',kind:'mur',x:-8.2,z:16.5,a:0},{id:'pose-2',kind:'mur',x:-9.5,z:17.8,a:Math.PI/2}];
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  let attempts=0,retry='';
  await page.route(/\/assets\/caillebotis-triangles-[^?]+\.glb(?:\?.*)?$/,r=>{if(++attempts===1)return r.abort();retry=r.request().url();return r.continue();});
  await page.goto('/');await page.locator('#continue').tap();
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-mur',/^(blender|rivage)$/,{timeout:30000});
  await page.locator('#build').tap();await page.locator('#build-deck').tap();
  await expect(scene).toHaveAttribute('data-caillebotis-triangles','indisponible');
  await expect(scene).toHaveAttribute('data-atelier-preview-variant','aucun');
  await expect(page.locator('#place')).toBeDisabled();await expect(page.locator('#build-placement-status')).toContainText('Modèle 3D indisponible');
  await expect(page.locator('#pause-panel')).toBeHidden();
  await page.locator('#pause').tap();
  await expect(page.locator('#models-status')).toContainText('Caillebotis triangulaires · indisponible');
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect((await read()).bag).toEqual(s.bag);expect((await read()).buildings).toHaveLength(2);
  await page.locator('#retry-models').tap();await expect(scene).toHaveAttribute('data-caillebotis-triangles','blender',{timeout:30000});
  expect(new URL(retry).searchParams.get('retry')).toBe('2');expect(attempts).toBe(2);
  await page.locator('#resume').tap();await expect(page.locator('#build-placement-status')).toContainText('Angle 90°');
  await expect(scene).toHaveAttribute('data-atelier-preview-variant','Caillebotis90');
  await page.locator('#place').tap();await expect(page.locator('#build-panel')).toBeHidden();
  await expect(scene).toHaveAttribute('data-caillebotis-triangles-rendus','90:Caillebotis90');
  await expect.poll(async()=>[(await read()).bag.bois,(await read()).bag.pierre,(await read()).buildings.length]).toEqual([5,1,3]);
});
