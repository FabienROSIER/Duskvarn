import {test,expect} from '@playwright/test';
import {newWorld,place,serialize,restore,stock} from '../src/world.ts';
const key='duskvarn-v1-1';
function fixture(){
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});
 s.bag={bois:20,pierre:20,fibre:20,baies:0};s.atelier={...stock(s),bench2:true};
 if(!place(s,'mur',{x:-9,z:17},0).ok)throw Error('fixture invalid');
 Object.assign(s.player,{x:-6,z:14.2,a:0});s.bag={bois:0,pierre:0,fibre:0,baies:0};return s;
}
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('portrait court : choix compact, trois commandes tactiles, ancrage et refus non masqués',async({page},info)=>{
 test.setTimeout(120000);
 const s=fixture();
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await page.locator('#continue').tap();
 await expect(page.locator('#scene')).toHaveAttribute('data-mur','blender',{timeout:30000});
 await page.locator('#build').tap();
 const panel=page.locator('#build-panel'),catalogue=page.locator('#build-catalogue'),toggle=page.locator('#change-build-plan');
 await expect(catalogue).toBeVisible();await expect(toggle).toHaveAttribute('aria-expanded','true');
 const opened=await panel.boundingBox();expect(opened).not.toBeNull();
 // Keep an exact inventory: the three elevated plans, the new window and the ten historical plans coexist.
 const expected=['caillebotis','j2-kit','j2-ramp','j2-extension','mur','porte','fenetre','toit','auvent','etabli','scierie','jardin','casier','feu'];
 await expect(catalogue.locator('[data-build]')).toHaveCount(expected.length);
 expect(await catalogue.locator('[data-build]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-build')))).toEqual(expected);
 for(const kind of expected.filter(kind=>kind!=='j2-extension'))await expect(catalogue.locator(`[data-build="${kind}"]`)).toBeVisible();
 await expect(catalogue.locator('[data-build="j2-ramp"]')).toBeDisabled();
 await expect(catalogue.locator('[data-build="j2-extension"]')).toBeHidden();
 await catalogue.locator('[data-build="mur"]').tap();
 await expect(catalogue).toBeHidden();await expect(toggle).toHaveText('Changer de plan');
 await expect(toggle).toHaveAttribute('aria-expanded','false');
 await expect(page.locator('#build-selected-name')).toHaveText('Mur');
 await expect(page.locator('#build-anchor-status')).toContainText('pose refusée');
 await expect(page.locator('#build-placement-status')).toContainText('Il faut');
 const compact=await panel.boundingBox();expect(compact).not.toBeNull();
 expect(compact!.height).toBeLessThan(opened!.height);
 for(const id of ['snap','rotate','place','change-build-plan']){
   const b=await page.locator('#'+id).boundingBox();expect(b,id+' accessible').not.toBeNull();
   expect(b!.height).toBeGreaterThanOrEqual(44);expect(b!.width).toBeGreaterThanOrEqual(44);
 }
 const placeButton=page.locator('#place');await expect(placeButton).not.toHaveClass(/primary/);
 expect(await placeButton.evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe('rgb(239, 190, 114)');
 await placeButton.tap();await expect(page.locator('#notice')).toBeVisible();
 await expect.poll(async()=>{const p=await panel.boundingBox(),n=await page.locator('#notice').boundingBox();return p&&n?Math.round(p.y-(n.y+n.height)):-1000;}).toBeGreaterThanOrEqual(2);
 const saved=restore((await page.evaluate(k=>localStorage.getItem(k),key))!)!;expect(saved.buildings).toEqual(s.buildings);expect(saved.bag).toEqual(s.bag);
 await page.screenshot({path:info.outputPath('compact-refus-320.png')});
 await toggle.tap();await expect(catalogue).toBeVisible();await expect(toggle).toHaveAttribute('aria-expanded','true');
 await catalogue.locator('[data-build="etabli"]').tap();await expect(catalogue).toBeHidden();await expect(page.locator('#build-selected-name')).toHaveText('Établi II');await expect(page.locator('#build-selected-icon')).toHaveAttribute('href','#plan-etabli2');
 await page.locator('#cancel-build').tap();await page.locator('#build').tap();await expect(catalogue).toBeVisible();
});
test('paysage : catalogue et contrôles historiques restent visibles après sélection',async({page})=>{
 await page.setViewportSize({width:844,height:390});
 const s=fixture();await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await page.locator('#continue').tap();
 await expect(page.locator('#scene')).toHaveAttribute('data-mur','blender',{timeout:30000});
 await page.locator('#build').tap();await page.locator('[data-build="mur"]').tap();
 await expect(page.locator('#build-catalogue')).toBeVisible();await expect(page.locator('#change-build-plan')).toBeHidden();
});
