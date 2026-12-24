import {test,expect} from '@playwright/test';
import {newWorld,place,serialize,restore,canPlace,joinWall} from '../src/world.ts';
const key='duskvarn-v1-1';
test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
for(const [name,x,z,blocked] of [['ancré',-6,14.2,false],['sans ancrage',-4,13.2,false],['refusé',-6,14.2,true]] as const)test('mode Lié '+name+' : vrai statut, bouton et coût',async({page},info)=>{
 test.setTimeout(120000);
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.bag={bois:20,pierre:20,fibre:20,baies:0};
 expect(place(s,'mur',{x:-9,z:17},0).ok).toBe(true);
 Object.assign(s.player,{x,z,a:0});
 if(blocked)s.bag={bois:0,pierre:0,fibre:0,baies:0};
 const raw={x:Math.round(x),z:Math.round(z+2.8)},expected=joinWall(s,raw,0);
 expect(canPlace(s,'mur',expected,0).ok).toBe(!blocked);
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await page.locator('#continue').tap();
 await expect(page.locator('#scene')).toHaveAttribute('data-mur','blender',{timeout:30000});
 await page.locator('#build').tap();await page.locator('[data-build="mur"]').tap();
 const badge=page.locator('#build-anchor-status'),button=page.locator('#place');
 await expect(page.locator('#snap')).toHaveText('Lié');
 await expect(badge).toHaveAttribute('data-anchor',blocked?'refuse':name==='ancré'?'confirme':'aucun');
 if(blocked){
   await expect(badge).toContainText('pose refusée');await expect(button).not.toHaveClass(/primary/);
   await expect(button).toBeEnabled();await button.tap();
   await expect(page.locator('#build-placement-status')).toContainText('Il faut');
   const restored=restore((await page.evaluate(k=>localStorage.getItem(k),key))!)!;
   expect(restored.buildings).toEqual(s.buildings);expect(restored.bag).toEqual(s.bag);
 }else{
   await expect(badge).toContainText(name==='ancré'?'Ancrage confirmé':'aucun ancrage');
   await expect(button).toHaveClass(/primary/);await button.tap();
   const restored=restore((await page.evaluate(k=>localStorage.getItem(k),key))!)!;
   expect(restored.buildings[1]).toMatchObject({...expected,a:0});
   expect(restored.bag.bois).toBe(s.bag.bois-3);expect(restored.bag.fibre).toBe(s.bag.fibre-1);
 }
 await page.screenshot({path:info.outputPath('ancrage-'+name+'.png')});
});
