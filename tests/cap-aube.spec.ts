import {waitVestigesReady} from './vestiges-ready.ts';
import {expect,test} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';

test('après avoir lu la stèle sans hache, la fabrication reste possible sans que le cap impose un outil ou un voyage',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}});
  try{
    const page=await ctx.newPage(),s=newWorld(42),key='duskvarn-v1-1';
    s.t=908;s.dawn=true;
    Object.assign(s.player,s.ruins);
    Object.assign(s.bag,{bois:2,pierre:2,fibre:1});
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await page.goto('/');await page.locator('#continue').tap();await waitVestigesReady(page);
    const cap=page.locator('#objective');
    await expect(cap).toHaveText('Ruines · stèle brisée');
    await expect(page.locator('#gather')).toHaveAccessibleName('Lire la stèle brisée');
    await page.locator('#gather').tap();
    await expect(cap).toHaveText('Première aube · rivage libre');
    await page.screenshot({path:info.outputPath('libre-apres-la-stele.png')});
    await page.locator('#craft').tap();
    await page.locator('[data-recipe="axe"]').tap();
    await page.locator('#close-book').tap();
    await expect(cap).toContainText('Première aube · rivage libre');
    expect((await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),key)).axe).toBe(true);
    await page.reload();await page.locator('#continue').tap();await waitVestigesReady(page);
    await expect(cap).toContainText('Première aube · rivage libre');
  }finally{await ctx.close();}
});
