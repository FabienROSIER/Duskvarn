import {expect,test,type Page,type Route} from '@playwright/test';
import {newWorld,stock,serialize,restore,place,manage,constructionGround,production} from '../src/world.ts';
import {canopySocketFits} from '../src/construction-auvent.ts';
import {waitRefugeReady} from './refuge-ready.ts';
test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
const key='duskvarn-v1-1',asset=/\/assets\/auvent-travail-[^?]+\.glb(?:\?.*)?$/;
function fixture(){const s=newWorld(118);s.t=450;s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:30};s.atelier={...stock(s),planche:20,corde:20,bench2:true};Object.assign(s.player,{x:-9,z:19.8,a:Math.PI});return s;}
async function boot(page:Page,raw:string,paused=false){await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});if(paused){const now=new Date('2026-12-24T05:30:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));}await page.goto('/');await page.locator('#continue').tap();if(paused)await page.clock.runFor(150);}
const read=async(page:Page)=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
const pick=async(page:Page,kind:'auvent'|'scierie')=>{await page.locator('#build').tap();await page.locator('[data-build="'+kind+'"]').tap();await expect(page.locator('#scene')).toHaveAttribute('data-'+kind+'-preview','blender',{timeout:14000});await expect(page.locator('#build-help-text')).toContainText(kind==='auvent'?'Coupe la pluie sous la toile. Au sec, tu reprends lentement de la chaleur. Aucun feu fourni. Scierie bien alignée : durée du nouveau débit −10 %, fixée au lancement du lot.':'bien aligné, il réduit de 10 % la durée du nouveau débit, fixée au lancement.');};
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
  await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();await expect(page.getByRole('button',{name:/3 bois → 3 planche/})).toContainText('40,5 s · sous auvent (−10%)');await page.getByRole('button',{name:/3 bois → 3 planche/}).tap();await page.locator('[data-sawmill-confirm]').tap();await expect(page.getByText(/Lot commencé sous auvent · durée −10% verrouillée/)).toBeVisible();await page.locator('#close-book').tap();await expect(scene).toHaveAttribute('data-scierie-lame','active');await expect(scene).toHaveAttribute('data-auvent-scierie-voiles','1');
  const working=await read(page);expect(working.player.z).toBeLessThan(placed.player.z-.25);expect(Math.abs(working.player.x-cover.x)).toBeLessThan(.65);expect(working.bag.bois).toBe(85);expect(working.buildings.find(b=>b.kind==='scierie')?.batch?.job).toBe('sciage');expect(working.buildings.find(b=>b.kind==='scierie')?.batch?.covered).toBe(true);expect(production(working.buildings.find(b=>b.kind==='scierie')!,working.t)!.remaining).toBeLessThanOrEqual(40.5);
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

test('débit aligné : transport coupé ne démarre ni ne prélève, retry réel puis durée annoncée',async({page},info)=>{
 test.setTimeout(80000);const s=fixture();expect(place(s,'auvent',{x:-9,z:17},0).ok).toBe(true);expect(place(s,'scierie',{x:-9,z:16.55},0).ok).toBe(true);
 let attempt=0,retry='';await page.route(asset,r=>{if(++attempt===1)return r.abort();retry=r.request().url();return r.continue();});
 await boot(page,serialize(s));const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-auvent','indisponible');
 await expect(page.locator('#resume')).toBeDisabled();const before=await read(page);expect(before.bag).toEqual(s.bag);expect(before.buildings).toEqual(s.buildings);
 await page.locator('#retry-construction').tap();await expect(scene).toHaveAttribute('data-auvent','blender');await expect(scene).toHaveAttribute('data-auvent-rendus','1');
 expect(new URL(retry).searchParams.get('retry')).toBe('2');await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();
 await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
 const button=page.getByRole('button',{name:/3 bois → 3 planche/});await expect(button).toContainText('40,5 s · sous auvent (−10%)');await page.screenshot({path:info.outputPath('debit-40-5.png')});
 await button.tap();await page.locator('[data-sawmill-confirm]').tap();const after=await read(page);expect(after.bag.bois).toBe(s.bag.bois-3);expect(after.buildings[1].batch?.covered).toBe(true);
 await expect(page.getByText(/Lot commencé sous auvent · durée −10% verrouillée/)).toBeVisible();
});

for(const covered of [true,false])test('vrai chronomètre du débit II '+(covered?'aligné sous auvent':'extérieur historique')+' sans accélération',async({browser},info)=>{
 // Real SwiftShader time can be several times slower than simulation.
 test.setTimeout(180000);const c=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
 try{
  const page=await c.newPage(),s=fixture(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  if(covered)expect(place(s,'auvent',{x:-9,z:17},0).ok).toBe(true);
  expect(place(s,'scierie',{x:-9,z:16.55},0).ok).toBe(true);
  const beforeSaw=s.buildings.find(b=>b.kind==='scierie')!;expect(manage(s,beforeSaw.id,'improve').ok).toBe(true);
  await boot(page,serialize(s));await waitRefugeReady(page);
  const scene=page.locator('#scene');if(covered)await expect(scene).toHaveAttribute('data-auvent-rendus','1');
  await page.locator('#craft').click();await page.getByRole('button',{name:'Camp',exact:true}).click();
  const button=page.getByRole('button',{name:/3 bois → 3 planche/});
  const expected=covered?20.25:22.5;
  await expect(button).toContainText(covered?'20,25 s · sous auvent (−10%)':'22,5 s');
  await button.click();const wallStart=Date.now();await page.locator('[data-sawmill-confirm]').click();
  const initial=await read(page),started=initial.buildings.find(b=>b.id===beforeSaw.id)!;
  expect(started.batch?.covered).toBe(covered?true:undefined);
  expect(initial.bag.bois).toBe(s.bag.bois-3);const start=started.batch!.start;
  expect(production(started,initial.t)?.remaining).toBe(expected);
  await page.locator('#close-book').click();
  // The actual ready-station action is derived from the live native
  // production remainder, not the periodically persisted copy. Never
  // accelerate time or edit a state after boot. On slow cloud WebGL the
  // next four-second simulation autosave can lag the ready action.
  const readyAction=page.locator('#gather');
  await expect(readyAction).toHaveAttribute('aria-label','Retirer 3 planches de la scierie',{timeout:130000});
  await expect(readyAction).toBeEnabled();
  const wallReady=Date.now();
  // A confirmed normal save must persist the completed, not-yet-collected lot.
  await page.locator('#pause').click();
  await expect(page.locator('#pause-panel')).toBeVisible();
  await page.locator('#save').click();
  await expect(page.locator('#pause-feedback')).toContainText('Partie enregistrée');
  const ready=await read(page),readySaw=ready.buildings.find(b=>b.id===beforeSaw.id)!;
  const elapsed=ready.t-start;expect(elapsed).toBeGreaterThanOrEqual(expected);
  expect(readySaw.batch?.start).toBe(start);expect(readySaw.batch?.covered).toBe(covered?true:undefined);
  expect(production(readySaw,ready.t)?.remaining).toBe(0);
  expect(ready.bag).toEqual(initial.bag);expect(ready.atelier?.planche).toBe(s.atelier!.planche);
  info.annotations.push({type:'temps mesuré',description:'simulation enregistrée '+elapsed.toFixed(2)+' s · temps réel jusqu’au vrai geste '+((wallReady-wallStart)/1000).toFixed(2)+' s'});
  await page.locator('#resume').click();
  await page.locator('#craft').click();await page.getByRole('button',{name:'Camp',exact:true}).click();
  const collect=page.getByRole('button',{name:/Récupérer ×3/});await expect(collect).toBeEnabled();await page.screenshot({path:info.outputPath('debit-mur-'+(covered?'couvert':'exterieur')+'.png')});
  await collect.click();const after=await read(page);expect(after.atelier?.planche).toBe(s.atelier!.planche+3);expect(after.bag).toEqual(initial.bag);
  expect(after.buildings.find(b=>b.id===beforeSaw.id)?.batch).toBeUndefined();await expect(collect).toHaveCount(0);expect(errors).toEqual([]);
 }finally{await c.close();}
});
