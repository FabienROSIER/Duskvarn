import {test,expect} from '@playwright/test';
import {islandToWorld,newWorld,serialize,restore} from '../src/world.ts';
const key='duskvarn-v1-1';
for(const [choice,x,z] of [['passerelle',0,36.4],['ponton',0,34.85]] as const)test('A5 real '+choice+' action opens a choice without altering the save',async({page})=>{
 const s=newWorld(42);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(s.player,islandToWorld(42,'shoal',{x,z}),{temp:85});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await page.locator('#continue').click();
 await expect(page.locator('#scene')).toHaveAttribute('data-aulnaie-ouvrages','blender');
 await expect(page.locator('#gather')).toBeEnabled();
 await page.locator('#gather').click();
 await expect(page.locator('#finale-dialog')).toBeVisible();
 const raw=await page.evaluate(k=>localStorage.getItem(k)!,key);
 const after=restore(raw)!;expect(after.veillemerPassage).toBeUndefined();expect(after.veillemerPonton).toBeUndefined();
});
