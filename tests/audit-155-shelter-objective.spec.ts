import {test, expect} from '@playwright/test';
import {choose,installSail,place,serialize,warmth} from '../src/world.ts';
import {bouche,hacheEtMateriaux,jusqua,marcher,sousRoche} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1';
for(const mobile of [false,true])test(`le titre distingue toit distant et vrai foyer abrité (${mobile?'mobile':'PC'})`,async({browser})=>{
 const s=hacheEtMateriaux(true);marcher(s,s.rack,2.2);expect(choose(s,'toit').ok).toBe(true);sousRoche(s);expect(installSail(s).ok).toBe(true);
 const site=bouche(s,4.6);marcher(s,site,.43);expect(place(s,'feu',site,0).ok).toBe(true);jusqua(s,610.025);
 expect(warmth(s)).toEqual({covered:false,fire:false});
 const uncovered=serialize(s);expect(place(s,'toit',site,0).ok).toBe(true);expect(warmth(s)).toEqual({covered:true,fire:true});
 const covered=serialize(s);
 for(const [raw,title] of [[uncovered,'Foyer exposé · protège-le de la pluie'],[covered,'Camp abrité · feu prêt pour la nuit']]){
  const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile});
  try{
   const page=await ctx.newPage();await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
   await page.goto('/');if(mobile)await page.locator('#continue').tap();else await page.locator('#continue').click();
   await expect(page.locator('#scene')).toHaveAttribute('data-hero','blender',{timeout:20000});
   await expect(page.locator('#objective')).toHaveText(title);
  }finally{await ctx.close();}
 }
});
