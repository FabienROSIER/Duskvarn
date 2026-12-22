import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('acheter le palier II puis spécialiser trois outils depuis le carnet',async({page},info)=>{
 test.setTimeout(120000);
 const s=newWorld(42),key='duskvarn-v1-1';s.axe=true;s.atelier={...stock(s),planche:20,corde:20,pic:true,lame:true,cape:true};s.bag={bois:0,pierre:20,fibre:20,baies:0};
 s.buildings.push({id:'pose-1',kind:'etabli',x:s.player.x+1,z:s.player.z,a:0});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const bench=async()=>{await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();};
 const scene=page.locator('#scene');
 await page.goto('/');await page.locator('#continue').tap();
 await expect(scene).toHaveAttribute('data-ateliers-rendus','1|0|0|0|0');await bench();
 await expect(page.locator('[data-recipe="axe2"]')).toBeDisabled();
 for(const id of ['bench2','axe2','pick2','jacket2']){const card=page.locator('[data-recipe="'+id+'"]');await expect(card).toBeEnabled();await card.tap();await expect(card).toHaveText('Équipé');}
 await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-ateliers-rendus','0|1|0|0|0');
 await page.screenshot({path:info.outputPath('atelier-ii-face-320.png')});
 await page.reload();await page.locator('#continue').tap();
 await expect(scene).toHaveAttribute('data-ateliers-rendus','0|1|0|0|0');await bench();await expect(page.locator('#station')).toHaveText('Établi II accessible');
 expect(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))?.atelier).toMatchObject({planche:11,corde:14,bench2:true,axe2:true,pick2:true,jacket2:true});
});
test('un Établi II existant reste utilisable avec le vrai I provisoire puis récupère son modèle',async({page})=>{
 test.setTimeout(80000);
 const s=newWorld(42),key='duskvarn-v1-1';s.atelier={...stock(s),bench2:true};
 s.buildings.push({id:'pose-1',kind:'etabli',x:s.player.x+1,z:s.player.z,a:0},{id:'pose-2',kind:'etabli',x:s.player.x+4,z:s.player.z,a:1});
 const raw=serialize(s);
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 let attempts=0,retryUrl='';
 await page.route(/\/Ateliers-[^/]+\.glb(?:\?.*)?$/,route=>{
   if(++attempts===1)return route.abort();
   retryUrl=route.request().url();
   return route.continue();
 });
 const scene=page.locator('#scene');
 await page.goto('/');await page.locator('#continue').tap();
 await expect(scene).toHaveAttribute('data-ateliers','indisponible');
 await expect(scene).toHaveAttribute('data-ateliers-rendus','0|0|2|0|0');
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();
 await expect(page.locator('#station')).toHaveText('Établi II accessible');
 await page.locator('#close-book').tap();await page.locator('#pause').tap();
 await expect(page.locator('#models-status')).toContainText('Établi I Blender provisoire');
 await page.locator('#retry-models').tap();
 await expect(scene).toHaveAttribute('data-ateliers','blender',{timeout:14000});
 expect(new URL(retryUrl).searchParams.get('retry')).toBe('2');
 await page.locator('#resume').tap();
 await expect(scene).toHaveAttribute('data-ateliers-rendus','0|2|0|0|0');
 expect(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))?.atelier?.bench2).toBe(true);
});
