import {createHash} from 'node:crypto';
import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',asset=/\/assets\/ateliers-ameliorations-[^?]+\.glb(?:\?.*)?$/;
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
function camp(owned:boolean){const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3});s.axe=true;s.atelier={...stock(s),planche:20,corde:20,...(owned?{bench2:true as const}:{})};s.bag={bois:12,pierre:20,fibre:20,baies:6};
 s.buildings.push({id:'pose-1',kind:'mur',x:-9,z:17,a:0,...(owned?{braced:true as const}:{})},{id:'pose-2',kind:'etabli',x:-11,z:15,a:0},{id:'pose-3',kind:'scierie',x:-7,z:15,a:0,...(owned?{improved:true as const}:{})},{id:'pose-4',kind:'jardin',x:-9,z:12,a:0,...(owned?{improved:true as const}:{})});return s;}
test('bâtis complets II : quatre remplacements simultanés, reprise et productions',async({page},info)=>{
 test.setTimeout(90000);const s=camp(true);s.buildings[2].batch={job:'sciage',start:s.t};s.buildings[3].batch={job:'fruit',start:s.t};
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const pack=page.waitForResponse(r=>asset.test(r.url())&&r.ok());await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);const scene=page.locator('#scene');
 await expect(scene).toHaveAttribute('data-station-upgrades','blender');const actual=await (await pack).body();expect(actual.length).toBe(818108);expect(createHash('sha256').update(actual).digest('hex')).toBe('129289e317cd225755a77ab30b89e7edc2be20ed747efffe268e37b0e148f2b2');
 for(const name of ['mur','etabli','scierie','jardin'])await expect(scene).toHaveAttribute('data-station-upgrade-'+name,'1|0|0');
 await expect(scene).toHaveAttribute('data-scierie-lame','active');await page.screenshot({path:info.outputPath('quatre-batis-II-production-mobile.png')});
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();await expect(page.locator('.camp-card progress')).toHaveCount(2);
 const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(saved.buildings[2].batch?.job).toBe('sciage');expect(saved.buildings[3].batch?.job).toBe('fruit');
});
test('pack indisponible : vrai bâti ancien, achat neuf bloqué puis rétabli sans dépense ni perte',async({page})=>{
 test.setTimeout(90000);const s=camp(false);s.buildings[0].braced=true;s.buildings[2].improved=true;s.buildings[3].improved=true;
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 let attempts=0,retry='';await page.route(asset,r=>{if(++attempts===1)return r.abort();retry=r.request().url();return r.continue();});
 await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);const scene=page.locator('#scene');
 await expect(scene).toHaveAttribute('data-station-upgrades','indisponible');for(const name of ['mur','scierie','jardin'])await expect(scene).toHaveAttribute('data-station-upgrade-'+name,'0|1|0');
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();const buy=page.locator('[data-recipe="bench2"]');await expect(buy).toBeDisabled();await expect(buy).toContainText('Bâti amélioré 3D indisponible');
 await page.locator('#close-book').tap();await page.locator('#pause').tap();await expect(page.locator('#models-status')).toContainText('anciens modèles Blender provisoires');
 const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect((await read()).atelier).toMatchObject({planche:20,corde:20});expect((await read()).buildings[0].braced).toBe(true);
 await page.locator('#retry-models').tap();await expect(scene).toHaveAttribute('data-station-upgrades','blender');expect(new URL(retry).searchParams.get('retry')).toBe('2');expect(attempts).toBe(2);
 await page.locator('#resume').tap();for(const name of ['mur','scierie','jardin'])await expect(scene).toHaveAttribute('data-station-upgrade-'+name,'1|0|0');
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();await expect(buy).toBeEnabled();await buy.tap();await expect(buy).toHaveText('Équipé');await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-station-upgrade-etabli','1|0|0');
 expect((await read()).atelier).toMatchObject({planche:16,corde:18,bench2:true});
});

test('achat Établi II attend aussi le pack historique réellement validé',async({page})=>{
 test.setTimeout(90000);const s=camp(false);s.serial=4;
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 let attempts=0,retry='',reject!:()=>void;const held=new Promise<void>(r=>reject=r);
 await page.route(/\/assets\/Ateliers-[^?]+\.glb(?:\?.*)?$/,async r=>{if(++attempts===1){await held;return r.abort();}retry=r.request().url();return r.continue();});
 const scene=page.locator('#scene');await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);
 await expect(scene).toHaveAttribute('data-bench','blender',{timeout:30000});await expect(scene).toHaveAttribute('data-station-upgrades','blender');
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();const buy=page.locator('[data-recipe="bench2"]');
 try{
   await expect(buy).toBeDisabled();await expect(scene).toHaveAttribute('data-ateliers','chargement');await expect(buy).toContainText('Établi II 3D en chargement');
 }finally{reject();}
 await expect(scene).toHaveAttribute('data-ateliers','indisponible');await expect(buy).toBeDisabled();await expect(buy).toContainText('Établi II 3D indisponible');
 await page.locator('#close-book').tap();await page.locator('#pause').tap();await expect(page.locator('#models-status')).toContainText('Établi II et caillebotis · indisponible');
 const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect((await read()).atelier).toMatchObject({planche:20,corde:20});expect((await read()).atelier?.bench2).not.toBe(true);expect((await read()).bag).toEqual(s.bag);
 await page.locator('#retry-models').tap();await expect(scene).toHaveAttribute('data-ateliers','blender',{timeout:30000});expect(new URL(retry).searchParams.get('retry')).toBe('2');expect(attempts).toBe(2);
 await page.locator('#resume').tap();await page.locator('#craft').tap();await page.getByRole('button',{name:'Établi',exact:true}).tap();await expect(buy).toBeEnabled();await buy.tap();await expect(buy).toHaveText('Équipé');await page.locator('#close-book').tap();
 await expect(scene).toHaveAttribute('data-station-upgrade-etabli','1|0|0');await expect(scene).toHaveAttribute('data-ateliers-rendus','0|1|0|0|0');
 expect((await read()).atelier).toMatchObject({planche:16,corde:18,bench2:true});expect((await read()).bag.pierre).toBe(s.bag.pierre-5);
});

test('cartes : vrai niveau acquis vs ancien modèle, retry de la carte sans débit ni freeze du pack optionnel',async({page})=>{
 test.setTimeout(90000);const s=camp(true);s.serial=4;
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 let attempts=0,retry='';await page.route(asset,r=>{if(++attempts===1)return r.abort();retry=r.request().url();return r.continue();});
 await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);const scene=page.locator('#scene');
 await expect(scene).toHaveAttribute('data-station-upgrades','indisponible');
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
 const label=(id:string)=>page.locator('[data-station-visual="'+id+'"]');
 await expect(label('pose-1')).toContainText('Niveau acquis II · modèle II historique provisoire');
 await expect(label('pose-2')).toContainText('Niveau acquis II · modèle II historique provisoire');
 await expect(label('pose-3')).toContainText('Niveau acquis II · modèle I provisoire');
 await expect(label('pose-4')).toContainText('Niveau acquis II · modèle I provisoire');
 const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 expect((await read()).atelier).toMatchObject({planche:20,corde:20,bench2:true});
 await page.locator('[data-station-retry="pose-3"]').tap();
 await expect(scene).toHaveAttribute('data-station-upgrades','blender');expect(new URL(retry).searchParams.get('retry')).toBe('2');
 for(const id of ['pose-1','pose-2','pose-3','pose-4'])await expect(label(id)).toHaveText('Niveau acquis II · modèle II Blender monté');
 await expect(page.locator('[data-station-retry="pose-3"]')).toBeHidden();
 expect((await read()).atelier).toMatchObject({planche:20,corde:20,bench2:true});expect((await read()).buildings.map(b=>[b.id,b.improved,b.braced])).toEqual(s.buildings.map(b=>[b.id,b.improved,b.braced]));
});

test('achat neuf local : pack absent refuser brace/improve, retry de carte puis seul ID choisi débité',async({page})=>{
 test.setTimeout(90000);const s=camp(false);s.serial=4;
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 let attempts=0;await page.route(asset,r=>++attempts===1?r.abort():r.continue());
 await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);
 const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-station-upgrades','indisponible');
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
 const buy=page.locator('[data-station-owner="pose-3"][data-station-upgrade-action="improve"]');
 await expect(buy).toBeDisabled();await expect(page.locator('[data-station-owner="pose-1"][data-station-upgrade-action="brace"]')).toBeDisabled();
 const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 expect((await read()).atelier).toMatchObject({planche:20,corde:20});expect((await read()).buildings[2].improved).not.toBe(true);
 await page.locator('[data-station-retry="pose-3"]').tap();await expect(scene).toHaveAttribute('data-station-upgrades','blender');
 await expect(buy).toBeEnabled();await buy.tap();await expect(page.locator('[data-station-visual="pose-3"]')).toHaveText('Niveau acquis II · modèle II Blender monté');
 const after=await read();expect(after.atelier).toMatchObject({planche:18,corde:19});expect(after.buildings[2].improved).toBe(true);expect(after.buildings[3].improved).not.toBe(true);
});
