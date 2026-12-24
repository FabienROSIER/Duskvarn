import {expect,test,type Page,type Route} from '@playwright/test';
import {newWorld,stock,serialize,restore,place,constructionGround,production} from '../src/world.ts';
import {canopySocketFits} from '../src/construction-auvent.ts';
import {waitRefugeReady} from './refuge-ready.ts';
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const key='duskvarn-v1-1',asset=/\/assets\/auvent-travail-[^?]+\.glb(?:\?.*)?$/;
function fixture(){const s=newWorld(118);s.t=450;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};s.atelier={...stock(s),planche:20,corde:20,bench2:true};Object.assign(s.player,{x:-9,z:19.8,a:Math.PI});return s;}
async function boot(page:Page,raw:string,paused=false){await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});if(paused){const now=new Date('2026-12-24T05:30:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));}await page.goto('/');await page.locator('#continue').tap();if(paused)await page.clock.runFor(150);}
const read=async(page:Page)=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
const pick=async(page:Page,kind:'auvent'|'scierie')=>{await page.locator('#build').tap();await page.locator('[data-build="'+kind+'"]').tap();await expect(page.locator('#scene')).toHaveAttribute('data-'+kind+'-preview','blender',{timeout:14000});};
for(const first of ['auvent','scierie'] as const)test('tactile : '+first+' puis ancrage réel du second, passage et scierie active',async({browser},info)=>{
 test.setTimeout(120000);const c=await browser.newContext({viewport:first==='auvent'?{width:320,height:480}:{width:844,height:390},hasTouch:true,isMobile:true});
 try{
  const page=await c.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const s=fixture();await boot(page,serialize(s));await waitRefugeReady(page);
  const scene=page.locator('#scene'),placement=page.locator('#build-placement-status');const second=first==='auvent'?'scierie':'auvent';
  await pick(page,first);await expect(placement).toHaveAttribute('data-valid','true');await expect(placement).toHaveAttribute('data-canopy-socket','');await page.locator('#place').tap();await expect(page.locator('#build-panel')).toBeHidden();
  if(first==='auvent')await expect(scene).toHaveAttribute('data-auvent-rendus','1');
  await pick(page,second);await expect(placement).toHaveAttribute('data-valid','true');await expect(placement).toHaveAttribute('data-canopy-socket','pose-1');await expect(placement).toContainText('Ancrage scierie–auvent aligné');
  await page.screenshot({path:info.outputPath('apercu-ancrage-'+first+'.png')});await page.locator('#place').tap();await expect(page.locator('#build-panel')).toBeHidden();await expect(scene).toHaveAttribute('data-auvent-rendus','1');
  const placed=await read(page),cover=placed.buildings.find(b=>b.kind==='auvent')!,saw=placed.buildings.find(b=>b.kind==='scierie')!;
  expect(canopySocketFits(cover,saw,(x,z)=>constructionGround(placed,x,z))).toBe(true);expect(placed.bag).toEqual({bois:88,pierre:96,fibre:94,baies:30});
  await page.screenshot({path:info.outputPath('pose-auvent-'+first+'.png')});
  // Vrai joystick : remonter le couloir avant, sans déplacer l'ouvrage ni éditer le carnet.
  const box=(await page.locator('#joystick').boundingBox())!,input=await c.newCDPSession(page);await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2-24,id:1}]});await page.waitForTimeout(430);await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();await page.getByRole('button',{name:/3 bois → 3 planche/}).tap();await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-scierie-lame','active');await expect(scene).toHaveAttribute('data-auvent-scierie-voiles','1');
  const working=await read(page);expect(working.player.z).toBeLessThan(placed.player.z-.25);expect(Math.abs(working.player.x-cover.x)).toBeLessThan(.65);expect(working.bag.bois).toBe(85);expect(working.buildings.find(b=>b.kind==='scierie')?.batch?.job).toBe('sciage');expect(production(working.buildings.find(b=>b.kind==='scierie')!,working.t)!.remaining).toBeLessThanOrEqual(45);
  await page.screenshot({path:info.outputPath('debit-sous-auvent-'+first+'.png')});
  if(first==='scierie'){
   await page.locator('#camera-right').tap();await page.locator('#camera-right').tap();await page.waitForTimeout(500);
   await expect(scene).toHaveAttribute('data-auvent-rendus','1');await expect(scene).toHaveAttribute('data-auvent-scierie-voiles','1');await page.screenshot({path:info.outputPath('debit-sous-auvent-vue-laterale.png')});
   await page.locator('#camera-left').tap();await page.locator('#camera-left').tap();await page.waitForTimeout(500);
   const away=(await page.locator('#joystick').boundingBox())!;await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:away.x+away.width/2+10,y:away.y+away.height/2+24,id:2}]});
   try{await expect(scene).toHaveAttribute('data-auvent-scierie-voiles','0',{timeout:10000});}finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   await expect(scene).toHaveAttribute('data-auvent-scierie-voiles','0');await expect(scene).toHaveAttribute('data-auvent-voiles','0');await page.screenshot({path:info.outputPath('auvent-opaque-hors-portee.png')});
  }
  await page.reload();await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-auvent-rendus','1');expect((await read(page)).buildings.find(b=>b.kind==='auvent')).toEqual(cover);expect(errors).toEqual([]);
 }finally{await c.close();}
});
test('GLB auvent refusé : construction neuve sans dépense, retry distinct',async({page})=>{
 test.setTimeout(80000);const s=fixture();let attempts=0,retry='';await page.route(asset,r=>{if(++attempts===1)return r.abort();retry=r.request().url();return r.continue();});
 await boot(page,serialize(s));await waitRefugeReady(page);const scene=page.locator('#scene');await page.locator('#build').tap();await page.locator('#build-auvent').tap();await expect(scene).toHaveAttribute('data-auvent-preview','indisponible');await expect(page.locator('#place')).toBeDisabled();await expect(page.locator('#build-placement-status')).toContainText('Modèle 3D indisponible');
 let saved=await read(page);expect(saved.bag).toEqual(s.bag);expect(saved.buildings).toEqual([]);expect(JSON.parse(serialize(saved)).requires??[]).not.toContain('construction-work-canopy.v1');
 await page.locator('#cancel-build').tap();await page.locator('#pause').tap();await expect(page.locator('#models-status')).toContainText('Auvent de travail · indisponible');await page.locator('#retry-models').tap();await expect(scene).toHaveAttribute('data-auvent','blender');expect(new URL(retry).searchParams.get('retry')).toBe('2');expect(attempts).toBe(2);
 await page.locator('#resume').tap();await pick(page,'auvent');await page.locator('#place').tap();await expect(scene).toHaveAttribute('data-auvent-rendus','1');saved=await read(page);expect(saved.bag.bois).toBe(94);expect(saved.bag.fibre).toBe(96);
});
test('auvent possédé : pieds jamais invisibles en jeu, timeout et reprise du même carnet',async({page})=>{
 test.setTimeout(80000);const s=fixture();expect(place(s,'auvent',{x:-9,z:17},0).ok).toBe(true);const raw=serialize(s);let parked:Route|undefined;const retries:string[]=[];
 await page.route(asset,r=>{const url=new URL(r.request().url());if(!url.searchParams.has('retry')){parked=r;return;}retries.push(url.href);return r.continue();});
 await boot(page,raw,true);const scene=page.locator('#scene');await expect.poll(()=>!!parked).toBe(true);const before=await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
 await page.clock.fastForward(12500);await page.clock.runFor(160);await expect(scene).toHaveAttribute('data-auvent','indisponible');await expect(scene).toHaveAttribute('data-auvent-rendus','0');await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();await expect(page.locator('#construction-model-warning')).toContainText('pieds invisibles');
 expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(before);
 await page.locator('#retry-construction').tap();await expect(scene).toHaveAttribute('data-auvent','blender');await page.clock.runFor(150);await expect(scene).toHaveAttribute('data-auvent-rendus','1');await expect(page.locator('#resume')).toBeEnabled();expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
 await parked!.continue();await page.clock.runFor(120);await expect(scene).toHaveAttribute('data-auvent-rendus','1');expect((await read(page)).buildings).toEqual(s.buildings);expect((await read(page)).bag).toEqual(s.bag);
 await page.locator('#resume').tap();await page.clock.runFor(120);await expect(page.locator('#pause-panel')).toBeHidden();
});
