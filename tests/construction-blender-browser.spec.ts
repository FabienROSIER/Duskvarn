import {waitRefugeReady} from './refuge-ready.ts';
import {test,expect,type Page,type Route} from '@playwright/test';
import {newWorld,place,serialize,restore,stock,manage} from '../src/world.ts';
const key='duskvarn-v1-1',asset=/\/assets\/construction-bois-[^?]+\.glb(?:\?.*)?$/;
const scene=(p:Page)=>p.locator('#scene');
async function clock(page:Page){
  const now=new Date('2026-12-22T06:00:00Z');
  await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
}
async function setSaves(page:Page,raw:string,other?:string){
  await page.addInitScript(({key,raw,other})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(other&&!localStorage.getItem('duskvarn-v1-2'))localStorage.setItem('duskvarn-v1-2',other);},{key,raw,other});
}
const read=async(page:Page)=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
function doorWorld(){
  const s=newWorld(42),p={x:s.player.x+3,z:s.player.z};
  Object.assign(s.bag,{bois:60,pierre:20,fibre:20});expect(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok).toBe(true);
  expect(place(s,'porte',p,0).ok).toBe(true);Object.assign(s.player,{x:p.x,z:p.z-1.1,a:0});return s;
}
function wallWorld(){
  const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3,a:0});s.bag={bois:6,pierre:0,fibre:2,baies:0};
  expect(place(s,'mur',{x:-9,z:17},0).ok).toBe(true);
  s.atelier={...stock(s),planche:3,corde:1};s.buildings.push({id:'pose-2',kind:'etabli',x:-11,z:15,a:0});return s;
}
async function start(page:Page,s:ReturnType<typeof newWorld>){
  await setSaves(page,serialize(s));await clock(page);await page.goto('/');
  await expect(scene(page)).toHaveAttribute('data-construction-bois','blender',{timeout:20000});
  if(s.buildings.some(b=>b.kind==='mur')){
    // Un Mur I déjà posé exige au moins un vrai panneau avant la reprise.
    await expect(scene(page)).toHaveAttribute('data-rivage','blender',{timeout:14000});
  }
  await page.locator('#continue').tap();await page.clock.runFor(120);
}
for(const [width,height] of [[320,480],[844,390]])test.describe(`Construction Blender ${width}×${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('porte réellement montée, charnière native ouverte et reprise, fermeture',async({page},info)=>{
   const s=doorWorld();await start(page,s);const canvas=scene(page),act=page.locator('#gather');
   await expect(canvas).toHaveAttribute('data-portes','1|0');await expect(act).toContainText('Ouvrir');
   await page.screenshot({path:info.outputPath('porte-fermee.png')});
   await act.tap();await page.clock.runFor(140);
   await expect(canvas).toHaveAttribute('data-portes','0|1');await expect(act).toContainText('Fermer');
   expect((await read(page)).buildings.at(-1)?.doorOpen).toBe(true);
   await page.screenshot({path:info.outputPath('porte-ouverte.png')});
   await page.reload();await expect(canvas).toHaveAttribute('data-construction-bois','blender',{timeout:20000});
   await page.locator('#continue').tap();await page.clock.runFor(120);await expect(canvas).toHaveAttribute('data-portes','0|1');
   await act.tap();await page.clock.runFor(140);await expect(canvas).toHaveAttribute('data-portes','1|0');expect((await read(page)).buildings.at(-1)?.doorOpen).toBeUndefined();
 });
 test('Mur I vrai puis renfort II même pose, paiement unique, reprise',async({page},info)=>{
   const s=wallWorld(),canvas=scene(page);await start(page,s);await expect(canvas).toHaveAttribute('data-mur','blender',{timeout:20000});
   await waitRefugeReady(page,true);
   await expect(canvas).toHaveAttribute('data-bench','blender',{timeout:14000});
   await page.clock.runFor(100);await expect(page.locator('#pause-panel')).toBeHidden();await expect(canvas).toHaveAttribute('data-mur-i-i','0');
   await page.screenshot({path:info.outputPath('mur-i.png')});
   await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
   await page.getByRole('button',{name:'Renforcer · 2 planches + 1 corde'}).tap();await expect(page.getByText(/^Mur II n°/)).toBeVisible();
   await page.locator('#close-book').tap();await page.clock.runFor(140);
   await expect(canvas).toHaveAttribute('data-mur-i-i','1');
   const after=await read(page);expect(after.buildings[0]).toEqual({...s.buildings[0],braced:true});expect(after.atelier).toMatchObject({planche:1,corde:0});
   await page.screenshot({path:info.outputPath('mur-ii.png')});
   await page.reload();await expect(canvas).toHaveAttribute('data-construction-bois','blender',{timeout:20000});await page.locator('#continue').tap();await page.clock.runFor(120);
   await expect(canvas).toHaveAttribute('data-mur-i-i','1');expect((await read(page)).buildings[0]).toEqual(after.buildings[0]);
 });
});
test.describe('Transport construction',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('porte ancienne : pause sûre pendant transport suspendu, retry distinct, réponse tardive, reprise délibérée',async({page},info)=>{
  const raw=serialize(doorWorld()),other=serialize(newWorld(233));await setSaves(page,raw,other);await clock(page);
  let parked:Route|undefined;const retries:string[]=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(asset,async r=>{const url=new URL(r.request().url());if(!url.searchParams.has('retry')){parked=r;return;}retries.push(url.href);await r.continue();});
  await page.goto('/');const canvas=scene(page);await expect.poll(()=>!!parked).toBe(true);
  await page.locator('#continue').tap();await page.clock.runFor(150);await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();
  const before=await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  await page.clock.fastForward(12500);await page.clock.runFor(150);
  await expect(canvas).toHaveAttribute('data-construction-bois','indisponible');await expect(page.locator('#construction-model-warning')).toContainText('obstacle invisible');
  await expect(page.locator('#retry-construction')).toBeInViewport();await expect(canvas).toHaveAttribute('data-portes','0|0');
  expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(before);
  await page.screenshot({path:info.outputPath('pause-porte-indisponible.png')});
  const exporting=page.waitForEvent('download');await page.locator('#export').tap();await exporting;
  await page.locator('#return-title').tap();await page.clock.runFor(100);
  await page.locator('#manage-saves').tap();await page.locator('#carnet-list section').nth(1).getByRole('button',{name:'Reprendre'}).tap();await page.clock.runFor(120);
  await expect(page.locator('#pause-panel')).toBeHidden();
  await page.locator('#pause').tap();await page.locator('#return-title').tap();await page.locator('#manage-saves').tap();await page.locator('#carnet-list section').first().getByRole('button',{name:'Reprendre'}).tap();await page.clock.runFor(100);
  await page.locator('#retry-construction').tap();await expect(canvas).toHaveAttribute('data-construction-bois','blender',{timeout:20000});await page.clock.runFor(130);
  expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
  await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#resume')).toBeEnabled();await expect(canvas).toHaveAttribute('data-portes','1|0');
  const original=parked!.request().url(),responded=page.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await page.clock.runFor(150);
  expect(errors).toEqual([]);expect((await read(page)).buildings).toEqual(doorWorld().buildings);
  await page.locator('#resume').tap();await page.clock.runFor(120);await expect(page.locator('#pause-panel')).toBeHidden();
  await page.locator('#gather').tap();await page.clock.runFor(120);await expect(canvas).toHaveAttribute('data-portes','0|1');
 });
 test('Mur II ancien reste jouable avec vrai Mur I temporaire et explicite, puis réessai sans dépense',async({page})=>{
  const s=wallWorld();expect(manage(s,s.buildings[0].id,'brace').ok).toBe(true);
  await page.route(asset,r=>r.abort());await setSaves(page,serialize(s));await clock(page);await page.goto('/');
  const canvas=scene(page);await expect(canvas).toHaveAttribute('data-construction-bois','indisponible');
  await page.locator('#continue').tap();await page.clock.runFor(150);await expect(canvas).toHaveAttribute('data-mur','blender',{timeout:20000});
  await page.clock.runFor(150);await expect(canvas).toHaveAttribute('data-mur-i-i-temporaire','1');
  // Si Mur I a chargé après la première frame, le garde a explicitement mis en pause.
  if(await page.locator('#pause-panel').isHidden())await page.locator('#pause').tap();
  await expect(page.locator('#pause-panel')).toBeVisible();
  const beforeFrame=await read(page);
  // Pause arrête la simulation, pas le rafraîchissement des vrais modèles.
  // Donner deux frames au statut après le toucher sur cette horloge pilotée.
  await page.clock.runFor(34);
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  expect(serialize(await read(page))).toBe(serialize(beforeFrame));
  await expect(page.locator('#resume')).toBeEnabled();await expect(page.locator('#models-status')).toContainText('Mur II affiché provisoirement en Mur I');
  await page.unroute(asset);await page.locator('#retry-models').tap();await expect(canvas).toHaveAttribute('data-construction-bois','blender',{timeout:20000});await page.clock.runFor(130);
  await expect(canvas).toHaveAttribute('data-mur-i-i','1');await expect(canvas).toHaveAttribute('data-mur-i-i-temporaire','0');
  expect((await read(page)).buildings).toEqual(s.buildings);expect((await read(page)).atelier).toEqual(s.atelier);
 });
});
test.describe('Aucun paiement sans modèle de construction',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('porte neuve : refus explicite sans débit, vrai fantôme après retry, pose payée une seule fois',async({page},info)=>{
   const s=newWorld(42);s.player.a=Math.PI/2;Object.assign(s.bag,{bois:60,pierre:20,fibre:20});
   expect(place(s,'etabli',{x:s.player.x,z:s.player.z-3},0).ok).toBe(true);
   await page.route(asset,r=>r.abort());await setSaves(page,serialize(s));await clock(page);await page.goto('/');
   const canvas=scene(page);await expect(canvas).toHaveAttribute('data-construction-bois','indisponible');
   await page.locator('#continue').tap();await page.clock.runFor(100);
   await expect(canvas).toHaveAttribute('data-bench','blender',{timeout:14000});
   await page.clock.runFor(160);await expect(page.locator('#build')).toBeEnabled();await page.locator('#build').tap();await page.locator('[data-build=porte]').tap();await page.clock.runFor(150);
   await expect(page.locator('#build-placement-status')).toContainText('Modèle 3D indisponible');await expect(canvas).toHaveAttribute('data-porte-preview','indisponible');
   // Même si le bouton n'est pas activable, le raccourci de pose ne peut pas débiter.
   await page.keyboard.press('e');await page.clock.runFor(100);expect((await read(page)).buildings).toEqual(s.buildings);expect((await read(page)).bag).toEqual(s.bag);
   await page.locator('#pause').tap();await page.clock.runFor(150);await page.unroute(asset);await page.locator('#retry-models').tap();
   await expect(canvas).toHaveAttribute('data-construction-bois','blender',{timeout:20000});await page.clock.runFor(150);await page.locator('#resume').tap();await page.clock.runFor(150);
   await expect(canvas).toHaveAttribute('data-porte-preview','blender');await expect(page.locator('#build-placement-status')).toContainText('Pose possible');
   await page.screenshot({path:info.outputPath('porte-fantome-blender.png')});await page.locator('#place').tap();await page.clock.runFor(150);
   const saved=await read(page);expect(saved.buildings.filter(b=>b.kind==='porte')).toHaveLength(1);expect(saved.bag.bois).toBe(s.bag.bois-4);expect(saved.bag.fibre).toBe(s.bag.fibre-1);
 });
 test('renfort neuf : Mur I vrai reste utilisable, paiement refusé sans GLB puis réussi au retour',async({page})=>{
   const s=wallWorld(),canvas=scene(page);await page.route(asset,r=>r.abort());await setSaves(page,serialize(s));await clock(page);await page.goto('/');
   await expect(canvas).toHaveAttribute('data-construction-bois','indisponible');
   await expect(canvas).toHaveAttribute('data-rivage','blender',{timeout:14000});
   await page.locator('#continue').tap();await page.clock.runFor(150);await expect(canvas).toHaveAttribute('data-mur','blender');
   await waitRefugeReady(page,true);
   await expect(canvas).toHaveAttribute('data-bench','blender',{timeout:14000});
   await page.clock.runFor(160);await expect(page.locator('#pause-panel')).toBeHidden();await expect(page.locator('#craft')).toBeEnabled();
   const camp=async()=>{await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();};
   await camp();const brace=page.locator('[data-station-owner="pose-1"][data-station-upgrade-action="brace"]'),visual=page.locator('[data-station-visual="pose-1"]');await expect(brace).toHaveAttribute('data-station-native-disabled','non');await expect(brace).toHaveText('Renforcer · 2 planches + 1 corde · Modèle 3D indisponible · réessaie depuis Pause.');await expect(brace).toBeDisabled();await expect(visual).toHaveAttribute('data-visual','base');await expect(visual).toHaveText('Niveau acquis I · modèle I Blender monté');await expect(canvas).toHaveAttribute('data-station-upgrades','blender');await brace.scrollIntoViewIfNeeded();const bounds=await brace.boundingBox();expect(bounds).not.toBeNull();const x=bounds!.x+bounds!.width/2,y=bounds!.y+bounds!.height/2;expect(await brace.evaluate((el,{x,y})=>{const top=document.elementFromPoint(x,y);return top===el||!!top&&el.contains(top);},{x,y})).toBe(true);await page.touchscreen.tap(x,y);await page.clock.runFor(100);await expect(brace).toBeDisabled();await expect(visual).toHaveAttribute('data-visual','base');
   const blocked=await read(page);expect(blocked.buildings).toEqual(s.buildings);expect(blocked.atelier).toEqual(s.atelier);expect(blocked.bag).toEqual(s.bag);
   await page.locator('#close-book').tap();await page.locator('#pause').tap();await page.clock.runFor(150);await page.unroute(asset);const response=page.waitForResponse(r=>asset.test(r.url())&&new URL(r.url()).searchParams.get('retry')==='2'&&r.ok());await page.locator('#retry-models').tap();await response;await expect(canvas).toHaveAttribute('data-construction-bois','blender');await page.clock.runFor(120);await page.locator('#resume').tap();
   await camp();await expect(canvas).toHaveAttribute('data-station-upgrades','blender');await expect(brace).toHaveAttribute('data-station-native-disabled','non');await expect(brace).toHaveText('Renforcer · 2 planches + 1 corde');await expect(brace).toBeEnabled();await expect(visual).toHaveAttribute('data-visual','base');const beforeBuy=await read(page);expect(beforeBuy.buildings).toEqual(s.buildings);expect(beforeBuy.atelier).toEqual(s.atelier);expect(beforeBuy.bag).toEqual(s.bag);await brace.tap();await page.clock.runFor(140);await expect(page.getByText(/^Mur II n°/)).toBeVisible();await expect(visual).toHaveAttribute('data-visual','nouveau');await expect(visual).toHaveText('Niveau acquis II · modèle II Blender monté');
   await page.locator('#close-book').tap();await page.clock.runFor(140);await expect(canvas).toHaveAttribute('data-station-upgrade-mur','1|0|0');await expect(canvas).toHaveAttribute('data-mur-i-i','1');const after=await read(page);expect(after.buildings).toEqual([{...s.buildings[0],braced:true},...s.buildings.slice(1)]);expect(after.atelier).toEqual({...s.atelier,planche:1,corde:0});expect(after.bag).toEqual(s.bag);
 });
 test('joueur traverse la porte ouverte puis ferme de l’autre côté ; reprise fermée',async({page},info)=>{
   const s=doorWorld(),p=s.buildings.at(-1)!;await start(page,s);const canvas=scene(page);
   await page.locator('#gather').tap();await page.clock.runFor(120);await expect(canvas).toHaveAttribute('data-portes','0|1');
   await page.keyboard.down('s');await page.clock.runFor(500);await page.keyboard.up('s');
   await page.locator('#pause').tap();await page.clock.runFor(100);
   const crossed=await read(page);expect(crossed.player.z).toBeGreaterThan(p.z+.5);expect(crossed.player.z).toBeLessThan(p.z+2.6);
   await page.locator('#resume').tap();await page.clock.runFor(120);await expect(page.locator('#gather')).toContainText('Fermer');await page.locator('#gather').tap();await page.clock.runFor(120);
   await expect(canvas).toHaveAttribute('data-portes','1|0');expect((await read(page)).buildings.at(-1)?.doorOpen).toBeUndefined();
   await page.screenshot({path:info.outputPath('porte-fermee-autre-cote.png')});
   await page.reload();await expect(canvas).toHaveAttribute('data-construction-bois','blender');await page.locator('#continue').tap();await page.clock.runFor(120);
   await expect(canvas).toHaveAttribute('data-portes','1|0');expect((await read(page)).player.z).toBeGreaterThan(p.z+.5);
 });
});
