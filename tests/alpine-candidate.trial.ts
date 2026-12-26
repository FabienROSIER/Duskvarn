import {expect,test} from '@playwright/test';
import {makeTrialOrdinaryGate} from './alpine-trial-fixture.ts';
test('Compiled candidate without query offers only explicit native north route from the actual ordinary owner',async({browser})=>{
 const raw=makeTrialOrdinaryGate(),ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage();try{
  await page.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},raw);await page.goto('/');
  await page.locator('#continue').tap();const entry=page.getByRole('button',{name:'Vers la Dent Blanche · expédition LAB'});await expect(entry).toBeVisible();await expect(page.locator('#alpine-overlay')).toBeHidden();await entry.tap();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');
 }finally{await ctx.close();}
});
