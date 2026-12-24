import {expect,test,type Page,type TestInfo} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
async function scenario(page:Page,info:TestInfo,width:number){
 test.setTimeout(120000);
 const s=newWorld(118),key='duskvarn-v1-1';Object.assign(s.player,{x:-9,z:14.2,a:0});
 s.bag={bois:8,pierre:2,fibre:0,baies:0};s.atelier={...stock(s),bench2:true};
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await page.locator('#continue').tap();
 await expect(page.locator('#scene')).toHaveAttribute('data-hero','blender',{timeout:30000});
 await page.locator('#build').tap();
 await page.locator('#build-deck').tap();
 const scene=page.locator('#scene');
 await expect(scene).toHaveAttribute('data-caillebotis-preview','blender');
 await expect(scene).toHaveAttribute('data-atelier-preview-variant','caillebotis');
 await expect(page.locator('#build-help-text')).toContainText('25 %');
 await page.screenshot({path:info.outputPath('caillebotis-avant-'+width+'.png')});
 await expect(page.locator('#build-placement-status')).toContainText('3 bois · 1 pierre · Pose possible');
 await page.locator('#place').tap();await expect(page.locator('#build-panel')).toBeHidden();
 await page.reload();await page.locator('#continue').tap();
 await expect(scene).toHaveAttribute('data-ateliers-rendus','0|0|0|0|1',{timeout:30000});
 await page.screenshot({path:info.outputPath('caillebotis-repris-'+width+'.png')});
 const restored=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 expect(restored.bag).toMatchObject({bois:5,pierre:1});
 expect(restored.buildings[0]).toMatchObject({kind:'caillebotis',x:-9,z:17});
}
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
// Exact historical ID; same strengthened assertions as the additional landscape case.
test('construire un caillebotis II en tactile et le reprendre',async({page},info)=>scenario(page,info,320));
test.describe('844×390',()=>{
 test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('construire un caillebotis II en tactile et le reprendre',async({page},info)=>scenario(page,info,844));
});
