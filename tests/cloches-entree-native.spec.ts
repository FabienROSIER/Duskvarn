import {test,expect} from '@playwright/test';
import {newWorld,serialize,restore} from '../src/world.ts';
import {clochesSession,readClochesSession,saveClochesSession,poseClochesSession,stepClochesSession,interactClochesSession,whereClochesSession,nomsExcursion} from '../src/cloches-session.ts';
import {waitInPlace} from './stationary-clock.ts';

test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const key='duskvarn-v1-1';
function legacy(seed=42){
 const q=newWorld(seed);
 q.t=1040;q.dawn=q.shoalVisited=true;q.region='shoal';q.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(q.player,q.chart.docks.shoal.land);
 return q;
}
function sailed(approach=false,seed=42){
 const q=legacy(seed),dock=q.chart.docks.shoal,x=110+(seed%2===0?0:4);
 let session=clochesSession(q);
 if(!interactClochesSession(session).ok)throw Error('départ Goulet impossible');
 function row(p:{x:number;z:number}){
  for(let i=0;i<8000;i++){
   const h=poseClochesSession(session),dx=p.x-h.x,dz=p.z-h.z,L=Math.hypot(dx,dz);
   if(L<.87&&Math.abs(h.speed)<.35)return;
   const a=Math.atan2(dx,dz)-h.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
   session=stepClochesSession(session,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
  }
  throw Error('route moteur de la fixture bloquée');
 }
 [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:40},{x,z:40},{x,z:46}].forEach(row);
 if(interactClochesSession(session).why!=='Tu prends la passe.')throw Error('le passage volontaire doit être disponible en eau commune');
 if(whereClochesSession(session).kind!=='cloches-sea')throw Error('le navigateur doit tester une reprise en eau réelle');
 if(approach)[{x:x-4.1,z:48.2},{x:x-3.1,z:54.9},{x,z:57.3}].forEach(row);
 return saveClochesSession(session);
}

test('ancien carnet : départ du Goulet depuis les vrais contrôles',async({page})=>{
 const initial=serialize(legacy());
 await page.addInitScript(({key,initial})=>{if(!localStorage.getItem(key))localStorage.setItem(key,initial);},{key,initial});
 await page.goto('/');await page.locator('#continue').tap();
 await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
 await page.locator('#gather').tap();
 await expect(page.locator('body')).toHaveClass(/aboard/);
 await page.locator('#pause').tap();
 const raw=await page.evaluate(k=>localStorage.getItem(k)!,key);
 expect(restore(raw)?.nav.mode).toBe('sailing');
 expect(JSON.parse(raw).requires).toBeUndefined();
});

test('entrée du jeu : la session de reprise Cloches doit réellement être reconnue',async({page})=>{
 const initial=sailed(),backup=serialize(legacy());
 await page.addInitScript(({key,initial,backup})=>{
  if(localStorage.getItem(key))return;
  localStorage.setItem(key,initial);localStorage.setItem(key+'-backup',backup);
 },{key,initial,backup});
 await page.goto('/');await page.locator('#manage-saves').tap();
 const row=page.locator('#carnet-list section').first();
 await expect(row.getByRole('button',{name:'Reprendre'})).toBeVisible({timeout:1600});
 await row.getByRole('button',{name:'Reprendre'}).tap();
 await expect(page.locator('body')).toHaveClass(/aboard/);
 const saved=await page.evaluate(k=>localStorage.getItem(k)!,key);
 expect(JSON.parse(saved).requires).toEqual(['cloches-nav.v1']);
 expect(JSON.parse(saved).cloches.excursion.region).toBe('sea');
});


test('accoster et rembarquer aux Cloches depuis une approche moteur sauvegardée',async({page},info)=>{
  test.setTimeout(80000);
  const initial=sailed(true);
  await page.addInitScript(({key,initial})=>{if(!localStorage.getItem(key))localStorage.setItem(key,initial);},{key,initial});
  await page.goto('/');await page.locator('#continue').tap();
  await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');
  await page.locator('#gather').tap();
  const read=async()=>readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(whereClochesSession(await read())).toEqual({kind:'land',region:'cloches',dock:'cloches-anse'});
  await page.screenshot({path:info.outputPath('cloches-quai-natif.png')});
  await page.locator('#pause').tap();await page.reload();await page.locator('#continue').tap();
  await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');
  await page.locator('#gather').tap();
  expect(whereClochesSession(await read())).toEqual({kind:'cloches-sea',lastDock:'cloches-anse'});
  await expect(page.locator('#scene')).toHaveAttribute('data-geste-cloches','ramer');
});

test('le seul secours v7 s’exporte, se reprend puis se réimporte sans revenir à l’ancien quai',async({page})=>{
  const backup=sailed(),initial=serialize(legacy());
  expect(JSON.parse(backup).version).toBe(7);
  await page.addInitScript(({key,initial,backup})=>{
    if(localStorage.getItem(key))return;
    localStorage.setItem(key,initial);localStorage.setItem(key+'-backup',backup);
  },{key,initial,backup});
  await page.goto('/');await page.locator('#manage-saves').tap();
  const slot=page.locator('#carnet-list section').first();
  const exported=page.waitForEvent('download');
  await slot.getByRole('button',{name:'Exporter'}).tap();
  const stream=await (await exported).createReadStream();
  const chunks:Buffer[]=[];for await(const chunk of stream!)chunks.push(Buffer.from(chunk));
  const content=Buffer.concat(chunks);
  expect(content.toString()).toBe(backup);
  await page.locator('#carnet-import').setInputFiles({name:'cloches.json',mimeType:'application/json',buffer:content});
  await expect(page.locator('#carnet-list section').nth(1).getByRole('button',{name:'Reprendre'})).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-2'))).toBe(backup);
  await slot.getByRole('button',{name:'Reprendre'}).tap();
  await expect(page.locator('#objective')).toHaveText('En mer · au large du Goulet');
  await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender');
  await expect.poll(async()=>JSON.parse(await page.evaluate(k=>localStorage.getItem(k)!,key)).version).toBe(7);
  expect(await page.evaluate(k=>localStorage.getItem(k+'-backup'),key)).toBe(backup);
});

for(const seed of [42,233])test('Atlas Cloches : titre et position distincts au premier débarquement '+seed,async({page},info)=>{
  test.setTimeout(80000);
  const initial=sailed(true,seed);
  await page.addInitScript(({key,initial})=>{if(!localStorage.getItem(key))localStorage.setItem(key,initial);},{key,initial});
  // Let the real GLBs mount at a stationary approach, without charging software
  // renderer wall-clock stalls against the app's transport deadline.
  const now=new Date('2026-12-22T06:00:00Z');
  await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
  await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
  const scene=page.locator('#scene');
  await expect.poll(async()=>{await waitInPlace(page,80);return [await scene.getAttribute('data-quai-cloches'),await scene.getAttribute('data-calcaire-modele'),await scene.getAttribute('data-canot')];},{timeout:12000}).toEqual(['blender','blender','blender']);
  await expect(scene).toHaveAttribute('data-quai-cloches-count','1');
  await expect(scene).toHaveAttribute('data-calcaire-lame','1');
  await expect(page.locator('#objective')).toHaveText('En mer · au large du Goulet');
  await expect(page.locator('#map-open')).toBeDisabled();
  await page.locator('#pause').tap();await waitInPlace(page,150);
  await page.getByText('Modèles 3D',{exact:true}).tap();
  const session=readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(session.seen).toBeUndefined();
  expect(nomsExcursion(session)).toEqual({marker:'En mer · au large du Goulet',modeles:'Relief du large et canot'});
  await expect(page.locator('#models-status')).toHaveText('Relief du large et canot — Canot · Blender — Quai du mouillage · Blender — Décor 3D local · chargé');
  await expect(page.locator('#retry-models')).toBeHidden();
  await page.clock.resume();
  await page.locator('#resume').tap();
  await page.locator('#gather').tap();
  await page.locator('#map-open').tap();
  const raw=await page.evaluate(k=>localStorage.getItem(k)!,key);
  const svg=page.locator('#map-svg'),marks=svg.locator('[data-repere="joueur"]');
  await expect(svg).toHaveAttribute('data-view','archipelago');
  const label=svg.getByText('Cloches creuses',{exact:true}),quai=svg.locator('[data-mouillage="cloches"]'),direction=svg.locator('.chart-you');
  await expect(label).toBeVisible();await expect(quai).toBeVisible();await expect(marks).toBeVisible();
  const a=await label.boundingBox(),b=await marks.boundingBox(),c=await direction.boundingBox(),d=await quai.boundingBox(),chart=await svg.boundingBox();
  expect(a&&b&&c&&d&&chart).toBeTruthy();
  expect(a!.y).toBeGreaterThan(Math.max(b!.y+b!.height,c!.y+c!.height,d!.y+d!.height));
  expect(a!.y+a!.height).toBeLessThan(chart!.y+chart!.height);
  const anchor=await marks.getAttribute('cx'),quaiAnchor=await quai.getAttribute('cx');
  await page.locator('#map-shoal').tap();await expect(marks).toHaveCount(0);
  await page.locator('#map-home').tap();await expect(marks).toHaveCount(0);
  await page.locator('#map-view').tap();await expect(marks).toHaveAttribute('cx',anchor!);await expect(quai).toHaveAttribute('cx',quaiAnchor!);
  expect(await page.evaluate(k=>localStorage.getItem(k)!,key)).toBe(raw);
  await page.screenshot({path:info.outputPath('atlas-cloches-compact.png')});
});

test('l’Agir local engage les Cloches sans changer pose ni l’ancien carnet avant le geste',async({page})=>{
 test.setTimeout(80000);
 const backup=serialize(legacy()),initial=sailed(false);
 // Real motor approach from Goulet; reverse only its canonical, pre-button snapshot.
 const state=readClochesSession(initial)!;
 const before=serialize(state.world),pose=poseClochesSession(state);
 expect(JSON.parse(before).version).toBe(5);
 expect(JSON.parse(initial).version).toBe(7);
 await page.addInitScript(({key,before,backup})=>{
   if(localStorage.getItem(key))return;
   localStorage.setItem(key,before);localStorage.setItem(key+'-backup',backup);
 },{key,before,backup});
 const now=new Date('2026-12-20T08:00:00Z');
 await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');
 const tap=async(sel:string)=>{const a=(await page.locator(sel).boundingBox())!;expect(a).not.toBeNull();await page.touchscreen.tap(a.x+a.width/2,a.y+a.height/2);};
 await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await page.clock.runFor(16);await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender');
 await expect(page.locator('#gather')).toHaveAccessibleName('Prendre la passe');
 await expect(page.locator('#gather')).toHaveClass(/primary/);
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(before);
 await tap('#map-open');
 await expect(page.locator('#map-svg').locator('[data-island="cloches"]')).toHaveCount(0);
 await tap('#map-close');
 await tap('#gather');
 const after=readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 expect(whereClochesSession(after).kind).toBe('cloches-sea');
 expect(poseClochesSession(after)).toEqual(pose);
 expect(serialize(after.world)).toBe(before);
 await expect(page.locator('#objective')).toHaveText('En mer · au large du Goulet');
 expect(JSON.parse(await page.evaluate(k=>localStorage.getItem(k)!,key)).version).toBe(7);
});
