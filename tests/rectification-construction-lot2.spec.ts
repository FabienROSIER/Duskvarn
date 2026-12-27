import {test,expect,type Page} from '@playwright/test';
import * as W from '../src/world.ts';
const key='duskvarn-v1-1';
const rich=(seed:number)=>{const s=W.newWorld(seed);s.bag={bois:100,pierre:100,fibre:80,baies:0};s.axe=true;return s;};
async function boot(p:Page,s:W.State,touch=false){
 await p.addInitScript(({key,bytes})=>{if(!localStorage.getItem(key))localStorage.setItem(key,bytes)},{key,bytes:W.serialize(s)});
 await p.goto('/');if(touch)await p.locator('#continue').tap();else await p.locator('#continue').click();
 await expect(p.locator('#scene')).toHaveAttribute('data-hero','blender',{timeout:30000});
 await expect(p.locator('#scene')).toHaveAttribute('data-rivage','blender',{timeout:30000});
 if(await p.locator('#pause-panel').isVisible()){if(touch)await p.locator('#resume').tap();else await p.locator('#resume').click();}
}
const read=async(p:Page)=>W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key),{j6LiveLabCodec:true})!;
async function unchanged(p:Page,s:W.State){const next=await read(p);expect(next.bag).toEqual(s.bag);expect(next.atelier).toEqual(s.atelier);expect(next.serial).toEqual(s.serial);expect(next.buildings).toEqual(s.buildings);}
async function refuse(p:Page,s:W.State,why:RegExp,touch=false){
 const status=p.locator('#build-placement-status');await expect(status).toHaveAttribute('data-valid','false');await expect(status).toContainText(why);
 const confirm=p.locator('#place');await expect(confirm).toBeEnabled();if(touch)await confirm.tap();else await confirm.click();await expect(p.locator('#build-panel')).toBeVisible();await expect(status).toContainText(why);await unchanged(p,s);
}
test.use({viewport:{width:1280,height:720},reducedMotion:'reduce'});
for(const [kind,name] of [['jardin','potager'],['scierie','scierie']] as const)test('C01 '+kind+' : aperçu orienté rouge et aucun paiement',async({page},info)=>{
 test.setTimeout(120000);const s=rich(118);Object.assign(s.player,{x:-35,z:-26.8,a:0});W.discover(s);await boot(page,s);
 await page.locator('#build').click();await page.locator('[data-build="'+kind+'"]').click();const snap=page.locator('#snap');if(await snap.getAttribute('aria-pressed')==='true')await snap.click();
 await expect(page.locator('#scene')).toHaveAttribute('data-'+name+'-preview','blender',{timeout:30000});
 await refuse(page,s,/Terrain trop incliné/);await page.screenshot({path:info.outputPath('pente-refus.png')});
 await page.locator('#rotate').click();await refuse(page,s,/Terrain trop incliné/);
 if(kind==='scierie'){await page.locator('#rotate').click();await expect(page.locator('#build-placement-status')).toHaveAttribute('data-valid','true');await page.locator('#place').click();await expect(page.locator('#build-panel')).toBeHidden();const paid=await read(page);expect(paid.buildings).toHaveLength(1);expect(paid.buildings[0]).toMatchObject({kind:'scierie',x:-35,z:-24,a:Math.PI/2});expect(paid.bag.bois).toBe(100-W.costs.scierie.bois);await page.screenshot({path:info.outputPath('scierie-orientee.png')});}
});
test('C02 porte existante : mur lié en conflit refusé, carnet inchangé',async({page},info)=>{
 test.setTimeout(120000);const s=rich(42);Object.assign(s.player,{x:-32,z:10});expect(W.place(s,'etabli',{x:-29.4,z:9.6},0).ok).toBe(true);expect(W.place(s,'porte',{x:-32,z:8},0).ok).toBe(true);
 Object.assign(s.player,{x:-33,z:9.8,a:Math.PI});W.discover(s);await boot(page,s);await expect(page.locator('#scene')).toHaveAttribute('data-construction-bois','blender',{timeout:30000});
 await page.locator('#build').click();await page.locator('[data-build=mur]').click();const snap=page.locator('#snap');if(await snap.getAttribute('aria-pressed')!=='true')await snap.click();await page.locator('#rotate').click();await page.locator('#rotate').click();
 await refuse(page,s,/battant de la porte/);await page.screenshot({path:info.outputPath('battant-refus.png')});await page.locator('#cancel-build').click();
});
test('C03 rocher actif : vraie pose refusée et stock intact',async({page},info)=>{
 test.setTimeout(120000);const s=rich(6),n=s.nodes.find(n=>n.id==='wild-47')!;s.atelier={...W.stock(s),bench2:true};Object.assign(s.player,{x:n.x+2.8,z:n.z,a:-Math.PI/2});W.discover(s);expect(W.canPlace(s,'caillebotis',{x:Math.round(n.x),z:Math.round(n.z)},0).why).toMatch(/rocher/i);
 await boot(page,s);await page.locator('#build').click();await page.locator('#build-deck').click();await expect(page.locator('#scene')).toHaveAttribute('data-caillebotis-preview','blender',{timeout:30000});
 await refuse(page,s,/Rocher sur l’emplacement/);await page.screenshot({path:info.outputPath('rocher-refus.png')});
});
test('C03 carnet historique : activation réelle refusée, ancien plancher démontable',async({page},info)=>{
 test.setTimeout(120000);const s=rich(6),n=s.nodes.find(n=>n.id==='wild-47')!;s.atelier={...W.stock(s),bench2:true};Object.assign(s.player,{x:n.x+2,z:n.z,a:-Math.PI/2});s.serial=1;s.buildings=[{id:'pose-1',kind:'caillebotis',x:n.x,z:n.z,a:0}];W.discover(s);
 await boot(page,s);await expect(page.locator('#scene')).toHaveAttribute('data-ateliers','blender',{timeout:30000});await page.locator('#craft').click();await page.locator('#workshop').getByRole('button',{name:'Camp',exact:true}).click();
 const card=page.locator('[data-camp-owner=pose-1]');await card.getByRole('button',{name:'Activer comme plancher porteur',exact:true}).click();await expect(page.locator('#book-note')).toContainText('Rocher sur le plancher.');await unchanged(page,s);await page.screenshot({path:info.outputPath('activation-refusee.png')});
 await card.locator('summary').filter({hasText:'Démontage'}).click();await card.getByRole('button',{name:/Démonter/}).click();await card.getByRole('button',{name:/Confirmer/}).click();await expect(card).toHaveCount(0);const after=await read(page);expect(after.buildings).toHaveLength(0);expect(after.bag.bois).toBe(s.bag.bois+3);expect(after.bag.pierre).toBe(s.bag.pierre+1);
});

test.describe('C03 portrait tactile',()=>{
 test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 test('le rocher interdit réellement le paiement au doigt',async({page},info)=>{
  test.setTimeout(120000);const s=rich(6),n=s.nodes.find(n=>n.id==='wild-47')!;s.atelier={...W.stock(s),bench2:true};
  Object.assign(s.player,{x:n.x+2.8,z:n.z,a:-Math.PI/2});W.discover(s);await boot(page,s,true);
  await page.locator('#build').tap();await page.locator('#build-deck').tap();await expect(page.locator('#scene')).toHaveAttribute('data-caillebotis-preview','blender',{timeout:30000});
  await refuse(page,s,/Rocher sur l’emplacement/,true);await page.screenshot({path:info.outputPath('rocher-refus-portrait.png')});
 });
});
