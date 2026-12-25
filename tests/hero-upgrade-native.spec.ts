import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
const key='duskvarn-v1-1';
const asset=/\/assets\/heros-lisibilite-v2-[^?]+\.glb(?:\?.*)?$/;
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
function state(){const s=newWorld(42);s.axe=true;s.atelier={...stock(s),planche:20,corde:20,pic:true,lame:false,cape:true,bench2:true};s.bag={bois:8,pierre:20,fibre:20,baies:0};s.buildings.push({id:'pose-1',kind:'etabli',x:s.player.x+1,z:s.player.z,a:0});return s;}
test('carnet natif : base, tranchant, puis modèles complets II persistants',async({page},info)=>{
 test.setTimeout(100000);const s=state();s.t=450;await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const errors:string[]=[],packs:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/\/assets\/heros-(?:ameliorations|lisibilite)-[^?]+\.glb/.test(r.url()))packs.push(r.url());});const scene=page.locator('#scene');
 await page.goto('/');await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-hero-upgrades','blender');
 await expect(scene).toHaveAttribute('data-axe-version','base');await expect(scene).toHaveAttribute('data-pic-version','base');await expect(scene).toHaveAttribute('data-cape-version','base');
 await expect(scene).toHaveAttribute('data-gesture','none');await page.screenshot({path:info.outputPath('equipement-base-mobile.png')});
 const book=async()=>{await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();};
 await book();await page.locator('[data-recipe="lame"]').tap();await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-axe-version','Hache1');
 await expect(scene).toHaveAttribute('data-gesture','none');await page.screenshot({path:info.outputPath('tranchant-renforce-mobile.png')});
 await book();for(const id of ['axe2','pick2','jacket2']){const card=page.locator('[data-recipe="'+id+'"]');await expect(card).toBeEnabled();await card.tap();await expect(card).toHaveText('Équipé');}
 await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-axe-version','Hache2');await expect(scene).toHaveAttribute('data-pic-version','Pic');await expect(scene).toHaveAttribute('data-cape-version','Veste');
 await expect(scene).toHaveAttribute('data-pic-visible','non');await expect(scene).toHaveAttribute('data-gesture','none');await page.screenshot({path:info.outputPath('equipement-II-mobile.png')});
 await page.reload();await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-axe-version','Hache2');await expect(scene).toHaveAttribute('data-pic-version','Pic');await expect(scene).toHaveAttribute('data-cape-version','Veste');
 expect(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))?.atelier).toMatchObject({lame:true,axe2:true,pick2:true,jacket2:true});expect(errors).toEqual([]);expect(packs.length).toBeGreaterThan(0);expect(packs.every(u=>asset.test(u))).toBe(true);
});
test('panne du pack : carnet et gestes intacts, seuls achats visuels attendent, retry unique',async({page})=>{
 test.setTimeout(80000);const s=state();Object.assign(s.atelier!,{lame:true,pick2:true,jacket2:true});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 let attempts=0,retry='';await page.route(asset,r=>{if(++attempts===1)return r.abort();retry=r.request().url();return r.continue();});
 const scene=page.locator('#scene');await page.goto('/');await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-hero-upgrades','indisponible');
 await expect(scene).toHaveAttribute('data-axe-version','base');await expect(scene).toHaveAttribute('data-pic-version','base');await expect(scene).toHaveAttribute('data-cape-version','base');
 await expect(page.locator('#attack')).toBeEnabled();await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();
 const axe2=page.locator('[data-recipe="axe2"]');await expect(axe2).toBeDisabled();await expect(axe2).toContainText('Équipement 3D indisponible');
 await page.locator('#close-book').tap();await page.locator('#pause').tap();await expect(page.locator('#models-status')).toContainText('modèle de base provisoire');
 const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect((await read()).atelier).toMatchObject({lame:true,pick2:true,jacket2:true,planche:20,corde:20});expect((await read()).atelier?.axe2).not.toBe(true);
 await page.locator('#retry-models').tap();await expect(scene).toHaveAttribute('data-hero-upgrades','blender');expect(new URL(retry).searchParams.get('retry')).toBe('2');expect(attempts).toBe(2);
 await page.locator('#resume').tap();await expect(scene).toHaveAttribute('data-axe-version','Hache1');await expect(scene).toHaveAttribute('data-pic-version','Pic');await expect(scene).toHaveAttribute('data-cape-version','Veste');
 expect((await read()).atelier).toMatchObject({lame:true,pick2:true,jacket2:true,planche:20,corde:20});
});

for(const transport of ['abort','held'] as const)test('hache améliorée possédée : transport de base '+transport+' ne bloque ni reprise ni geste réel',async({page},info)=>{
 test.setTimeout(80000);const s=newWorld(42);s.axe=true;s.atelier={...stock(s),lame:true,...(transport==='held'?{bench2:true as const,axe2:true as const}:{})};
 const pin=s.nodes.find(n=>n.id==='wild-10')!;pin.left=1;Object.assign(s.player,{x:pin.x,z:pin.z-1.36,a:0});
 const base=/\/assets\/hache-[^?]+\.glb(?:\?.*)?$/;let parked:import('@playwright/test').Route|undefined;
 await page.route(base,r=>{if(transport==='abort')return r.abort();parked=r;});
 await page.addInitScript(({key,raw})=>{localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.clock.install();await page.goto('/');const scene=page.locator('#scene');
 await expect(scene).toHaveAttribute('data-hero-upgrades','blender');
 await expect(scene).toHaveAttribute('data-axe-model',transport==='abort'?'indisponible':'chargement');
 await expect(page.locator('#continue')).toBeEnabled();await expect(page.locator('#hero-entry-status')).toBeHidden();
 await page.locator('#continue').tap();await page.clock.runFor(250);
 await expect(scene).toHaveAttribute('data-axe','blender');await expect(scene).toHaveAttribute('data-axe-version',transport==='held'?'Hache2':'Hache1');
 await expect(page.locator('#axe-model-warning')).toBeHidden();await expect(page.locator('#attack')).toBeEnabled();await expect(page.locator('#gather')).toBeEnabled();
 await page.screenshot({path:info.outputPath('hache-amelioree-'+transport+'.png')});
 await page.locator('#gather').tap();await page.clock.runFor(200);await page.locator('#pause').tap();
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key);
 const result=await read();expect(result.bag.bois).toBe(s.bag.bois+1);expect(result.delta['wild-10']).toBe(0);expect(result.axe).toBe(true);expect(result.atelier.lame).toBe(true);
 if(parked){await parked.abort();await expect(scene).toHaveAttribute('data-axe-model','indisponible');await expect(scene).toHaveAttribute('data-axe','blender');}
 await page.locator('#resume').tap();await page.clock.runFor(200);await expect(scene).toHaveAttribute('data-axe-version',transport==='held'?'Hache2':'Hache1');
 await expect(page.locator('#attack')).toBeEnabled();await page.locator('#attack').tap();await page.clock.runFor(120);await expect(scene).toHaveAttribute('data-gesture','slash');
});
