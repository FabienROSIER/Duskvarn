import {expect,test} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';
import {lisiereSite} from '../src/bete-lisiere.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('collerette, contact puis retrait de la Bête de lisière au toucher',async({page},info)=>{
 test.setTimeout(120000);
 const s=newWorld(42),key='duskvarn-v1-1';s.t=930;s.dawn=true;Object.assign(s.player,lisiereSite(s)!);
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await expect(page.locator('#scene')).toHaveAttribute('data-lisiere','blender',{timeout:20000});await page.locator('#continue').tap();
 await expect(page.locator('#notice').and(page.getByText('La Bête de lisière hérisse sa collerette. Ne t’approche pas.',{exact:true}))).toBeVisible({timeout:20000});
 await expect(page.locator('#notice').and(page.getByText(/La Bête de lisière pince, puis se replie./))).toBeVisible({timeout:20000});
 await page.screenshot({path:info.outputPath('lisiere-compacte.png')});
 await page.locator('#attack').tap();
 await expect(page.locator('#notice').and(page.getByText('La Bête de lisière se cache sous les racines.',{exact:true}))).toBeVisible();
 await expect(page.locator('#scene')).toHaveAttribute('data-lisiere-visible','false');
 await expect(page.locator('#scene')).toHaveAttribute('data-lisiere-roseaux','normaux');
});
