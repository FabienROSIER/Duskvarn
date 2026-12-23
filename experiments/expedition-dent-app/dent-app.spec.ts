import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {readExpeditionSave,readNativeDentSave} from '../../src/expedition-save.ts';
import {poseNativeDent,nativeDentPassage,presentationNativeDent} from '../../src/expedition-dent.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
import {poseClochesSession} from '../../src/cloches-session.ts';
import {type ExpeditionSession} from '../../src/expedition-session.ts';
import {type ExpeditionRecord} from '../../src/expedition-dent-store.ts';
const key='duskvarn-v1-1',stageKey='duskvarn-expedition-f2-stage-1';
const originals=(p:Page)=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
const stage=(p:Page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!),stageKey);
const row=(p:Page,id='dent-legacy-1'):Promise<ExpeditionRecord|null>=>p.evaluate(async id=>{
 const {createDentLabIndexedDriver,makeDentLabRepository}=await import('/src/expedition-dent-store.ts');return makeDentLabRepository(createDentLabIndexedDriver()).get(id);
},id);
const moulin=(p:Page)=>p.evaluate(async()=>{const {createExpeditionIndexedDriver,makeExpeditionRepository}=await import('/src/expedition-store.ts');return makeExpeditionRepository(createExpeditionIndexedDriver()).get('moulin-a');});
async function resumeIfNeeded(p:Page){if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:30_000});await p.locator('#resume').click();}}
async function durable(p:Page,dent:boolean){
 await p.locator('#pause').click();await p.locator('#save').click();await expect(p.locator('#pause-feedback')).toContainText(dent?'Copie v11 enregistrée':'Copie de travail enregistrée');
 const raw=dent?(await row(p))!.primary:(await stage(p)).raw,r=dent?readNativeDentSave(raw):readExpeditionSave(raw);
 if(r.kind!=='legacy'&&r.kind!=='composite')throw Error('durable reader');
 await p.locator('#resume').click();return r.session;
}
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
async function hold(p:Page,keys:string[],ms:number){if(keys.length===1){await p.keyboard.press(keys[0],{delay:ms});return;}for(const k of keys)await p.keyboard.down(k);await p.waitForTimeout(ms);for(const k of keys)await p.keyboard.up(k);}
// Real elapsed keyboard gestures only; no page.clock, state setter, engine acceleration or route teleport.
async function sailTo(p:Page,s:ExpeditionSession,q:{x:number;z:number},dent:boolean){
 for(let i=0;i<50;i++){
  const v=dent?poseNativeDent(s):poseClochesSession(s.cloches),dx=q.x-v.x,dz=q.z-v.z,gap=Math.hypot(dx,dz);
  if(gap<1.45&&Math.abs(v.speed)<.48)return s;
  const delta=wrap(Math.atan2(dx,dz)-v.heading);
  if(gap<1.45)await p.waitForTimeout(1300);
  else if(Math.abs(delta)>.16){await hold(p,[delta>0?'ArrowLeft':'ArrowRight'],Math.max(100,Math.min(1700,Math.round(Math.abs(delta)/1.72*1000))));await p.waitForTimeout(220);}
  else{const d=Math.min(16,Math.max(.6,gap-.65)),sec=d<6.9?Math.sqrt(d/3.377):(d+1.10)/5.55;await hold(p,['ArrowUp'],Math.floor(sec*1000));await p.waitForTimeout(gap<5?1750:500);}
  s=await durable(p,dent);
 }
 throw Error('true navigation waypoint not reached '+JSON.stringify(q));
}
async function walkTo(p:Page,s:ExpeditionSession,q:{x:number;z:number}){
 for(let i=0;i<35;i++){
  const v=presentationNativeDent(s)!;const dx=q.x-v.player.x,dz=q.z-v.player.z,gap=Math.hypot(dx,dz);
  if(gap<.42)return s;
  const keys:string[]=[];if(Math.abs(dx)>.34*gap)keys.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dz)>.34*gap)keys.push(dz>0?'ArrowDown':'ArrowUp');
  await hold(p,keys,Math.max(70,Math.min(1000,Math.floor((gap-.15)/4.7*1000))));s=await durable(p,true);
 }
 throw Error('true walking waypoint not reached '+JSON.stringify(q));
}
async function openLegacy(p:Page){
 await p.goto('/experiments/expedition-dent-idb/index.html');
 const original=await p.evaluate(async k=>{
  const a=(await import('/experiments/dent-render-lab/fixtures.json')).default[0],b=(await import('/experiments/expedition-v11-store-e2/fixture.json')).default;
  // The old quay fixture was produced by real native first Goulet accostage, not by a position setter.
  localStorage.setItem(k,a.backup);localStorage.setItem(k+'-backup',b.backup);return [a.backup,b.backup];
 },key);
 await p.goto('/?dent=1');await expect(p.locator('[data-dent-resume]')).toHaveCount(0);await p.locator('#expedition-stage').click();await expect(p.locator('#intro')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:30_000});await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:30_000});await expect(p.locator('#scene')).toHaveAttribute('data-ponton-seed','42');await resumeIfNeeded(p);return original;
}
test('actual .117 LAB: native Goulet departure, explicit true passage, sea/land/return, durable reload and exact export',async({page})=>{
 await page.setViewportSize({width:844,height:390});
 const original=await openLegacy(page);
 await expect(page.locator('#gather')).toHaveAccessibleName(/Embarquer|Rembarquer/);await page.locator('#gather').click();
 let s=await durable(page,false);const w=s.cloches.world,site=dentIsland(w.seed),dock=w.chart.docks.shoal;
 expect(w.nav.mode).toBe('sailing');
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:site.center.x,z:-30}])s=await sailTo(page,s,q,false);
 expect(nativeDentPassage(s)).toBe(true);
 await expect(page.locator('#gather')).toHaveAccessibleName('Dent Blanche · créer une copie');
 await page.locator('#gather').click();await expect(page.locator('#dent-consent')).toBeVisible();expect(await row(page)).toBeNull();
 await page.locator('#dent-cancel').click();await expect(page.locator('#dent-consent')).toHaveCount(0);expect(await row(page)).toBeNull();
 await page.locator('#gather').click();await page.locator('#dent-confirm').click();await expect(page.locator('#dent-consent')).toHaveCount(0,{timeout:30_000});
 await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender',{timeout:30_000});
 await expect(page.locator('#scene')).toHaveAttribute('data-dent-hero','blender');await expect(page.locator('#scene')).toHaveAttribute('data-dent-canot','blender');
 const source=await stage(page);s=await durable(page,true);expect(s.dent?.trip?.nav.mode).toBe('sailing');expect(await originals(page)).toEqual(original);
 await page.locator('#pause').click();await page.locator('#return-title').click();await expect(page.locator('#intro')).toBeVisible();const before=await row(page);
 await page.reload();await expect(page.locator('[data-dent-resume="dent-legacy-1"]')).toBeEnabled({timeout:30_000});expect(await row(page)).toEqual(before);
 await page.locator('[data-dent-resume="dent-legacy-1"]').click();await expect(page.locator('#intro')).toBeHidden({timeout:30_000});
 await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender');await expect(page.locator('#scene')).toHaveAttribute('data-dent-canot','blender',{timeout:30_000});await resumeIfNeeded(page);
 s=await durable(page,true);s=await sailTo(page,s,site.dock.berth,true);
 await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await page.locator('#gather').click();s=await durable(page,true);
 expect(s.dent?.seen).toBe(true);expect(s.dent?.trip?.nav.mode).toBe('moored');await expect(page.locator('#scene')).toHaveAttribute('data-dent-presentation','terre');
 // Same native walk control/camera as app, move away from genuine quay then return.
 const foot=presentationNativeDent(s)!.player;await hold(page,['ArrowUp'],500);s=await durable(page,true);expect(Math.hypot(presentationNativeDent(s)!.player.x-foot.x,presentationNativeDent(s)!.player.z-foot.z)).toBeGreaterThan(.2);
 s=await walkTo(page,s,site.dock.land);
 await page.locator('#camera-right').click();await page.waitForTimeout(250);await page.locator('#camera-left').click();await page.waitForTimeout(250);
 await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');await page.locator('#gather').click();s=await durable(page,true);
 for(const q of [{x:site.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])s=await sailTo(page,s,q,true);
 await expect(page.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:30_000});await expect(page.locator('#scene')).toHaveAttribute('data-ponton-seed',String(s.cloches.world.seed));
 await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await page.locator('#gather').click();s=await durable(page,true);
 expect(s.dent?.trip).toBeUndefined();expect(s.cloches.world.region).toBe('shoal');expect(s.cloches.world.nav.mode).toBe('moored');expect(s.cloches.world.died).toBe(0);
 await expect(page.locator('body')).not.toHaveClass(/dent-excursion/);await expect(page.locator('#craft')).toBeVisible();await expect(page.locator('#build')).toBeVisible();
 await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
 const saved=await row(page),download=page.waitForEvent('download');await page.locator('#expedition-pair-export').click();const path=await (await download).path();expect(JSON.parse(await readFile(path!,'utf8')).record).toEqual(saved);
 expect(await stage(page)).toEqual(source);expect(await originals(page)).toEqual(original);
});
test('paid Moulin at real native gate: GLB refused/no Dent copy, explicit retry with authentic asset, original and E1 pair intact',async({page})=>{
 await page.setViewportSize({width:844,height:390});await page.goto('/experiments/expedition-dent-idb/index.html');
 const source=await page.evaluate(async()=>{
  const p=await import('/experiments/expedition-dent-idb/probe.ts'),old=p.seedLegacy(false),f=p.fixture,m=p.moulin();
  const a=await m.derive('moulin-a','1',localStorage,old,'primary',f.saw,f.box,true),r=p.readExpeditionSave(a.primary);if(r.kind!=='composite')throw Error('Moulin fixture');
  const gate=await m.save(a,p.gate(r.session));return {old,gate};
 });
 let attempts=0;await page.route('**/art/dent-blanche/dent-blanche.glb*',route=>++attempts===1?route.abort():route.continue());
 await page.goto('/');await page.locator('[data-expedition-resume="moulin-a"]').click();await expect(page.locator('#intro')).toBeHidden({timeout:30_000});await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:30_000});await resumeIfNeeded(page);
 await expect(page.locator('#gather')).toHaveAccessibleName('Dent Blanche · créer une copie');
 await page.locator('#gather').click();await page.locator('#dent-confirm').click();await expect(page.locator('#dent-consent')).toHaveCount(0,{timeout:30_000});
 expect(await row(page,'dent-moulin-a')).toBeNull();expect(attempts).toBe(1);
 await expect(page.locator('#gather')).toHaveAccessibleName('Dent Blanche · créer une copie');await page.locator('#gather').click();await page.locator('#dent-confirm').click();
 await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender',{timeout:30_000});expect(attempts).toBeGreaterThan(1);
 const before=await moulin(page);
 await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
 const copy=(await row(page,'dent-moulin-a'))!;expect(copy).toBeTruthy();expect(readExpeditionSave(copy.primary).kind).toBe('future');
 const a=JSON.parse(before!.primary),b=JSON.parse(copy.primary);expect(b.requires).toEqual(['dent-nav.v1','moulin-relais.v1']);expect(b.modules.moulin).toEqual(a.modules.moulin);
 expect(await moulin(page)).toEqual(before);expect(await originals(page)).toEqual([source.old.raw,source.old.backup]);
});
test('Dent HUD landscape 844×390: real quay, visible feedback/indices clear of 44px active controls and opaque contrast',async({page})=>{
 await page.setViewportSize({width:844,height:390});await page.goto('/experiments/expedition-dent-idb/index.html');
 await page.evaluate(async k=>{
  const f=(await import('/experiments/dent-render-lab/fixtures.json')).default[0],{makeDentLabRepository,createDentLabIndexedDriver}=await import('/src/expedition-dent-store.ts');
  localStorage.setItem(k,f.source);localStorage.setItem(k+'-backup',f.backup);
  // Validated native fixture travelled to the real quay; explicit real store derive and CAS, no live app setter.
  const r=makeDentLabRepository(createDentLabIndexedDriver()),row=await r.deriveLegacy('dent-layout','1',localStorage,{raw:f.source,backup:f.backup},'primary',true,()=>true);await r.save(row,f.quay);
 },key);
 await page.goto('/');await page.locator('[data-dent-resume="dent-layout"]').click();await expect(page.locator('#intro')).toBeHidden();
 await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender',{timeout:30_000});await expect(page.locator('#scene')).toHaveAttribute('data-dent-hero','blender');await expect(page.locator('#scene')).toHaveAttribute('data-dent-canot','blender');await resumeIfNeeded(page);
 await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');
 // User save creates immediate real feedback without modifying UI state or clock artificially.
 await page.locator('#pause').click();await page.locator('#save').click();await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');await page.locator('#resume').click();
 await expect(page.locator('#hint')).toBeVisible();await expect(page.locator('#notice')).toBeVisible();
 const metrics=await page.evaluate(()=>{
  const rect=(e:Element)=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  const visible=(el:Element)=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility==='visible';};
  const messages=['#notice','#hint'].map(id=>document.querySelector<HTMLElement>(id)!);
  const controls=[...document.querySelectorAll<HTMLButtonElement>('#tools button,.cameras button')].filter(b=>visible(b));
  const overlap=(a:ReturnType<typeof rect>,b:ReturnType<typeof rect>)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y));
  const inViewport=(r:ReturnType<typeof rect>)=>r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;
  const channels=(color:string)=>color.match(/[\d.]+/g)!.map(Number);
  const lum=(rgb:number[])=>rgb.slice(0,3).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
  const ratio=(el:HTMLElement)=>{const css=getComputedStyle(el),fg=channels(css.color),bg=channels(css.backgroundColor),a=lum(fg),b=lum(bg);return {solid:(bg[3]??1)===1&&css.backgroundImage==='none',ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};};
  return {controls:controls.map(el=>({id:el.id,...rect(el),enabled:!el.disabled})),messages:messages.map(el=>({id:el.id,...rect(el),overflow:el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight,...ratio(el)})),
   noIntersection:messages.every(el=>controls.every(c=>overlap(rect(el),rect(c))===0))&&overlap(rect(messages[0]),rect(messages[1]))===0,
   inside:messages.every(el=>inViewport(rect(el)))&&controls.every(el=>inViewport(rect(el))),
   documentFits:document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight};
 });
 expect(metrics.controls.map(c=>c.id).sort()).toEqual(['camera-in','camera-left','camera-out','camera-right','gather','pause'].sort());
 for(const c of metrics.controls)expect(c.width>=44&&c.height>=44&&c.enabled,c.id).toBe(true);
 for(const message of metrics.messages){expect(message.overflow,message.id).toBe(false);expect(message.solid,message.id).toBe(true);expect(message.ratio,message.id).toBeGreaterThanOrEqual(4.5);}
 expect(metrics.noIntersection).toBe(true);expect(metrics.inside).toBe(true);expect(metrics.documentFits).toBe(true);
 await page.screenshot({path:test.info().outputPath('dent-quay-844x390.png')});console.log('Dent HUD metrics',JSON.stringify(metrics));
});
test('.120 native Dent return at actual Goulet berth refuses missing real ponton, retry explicit then return',async({page})=>{
 await page.setViewportSize({width:844,height:390});await page.goto('/experiments/expedition-dent-idb/index.html');
 const original=await page.evaluate(async k=>{
  const f=(await import('/experiments/dent-render-lab/fixtures.json')).default.find((x:any)=>x.seed===317),{makeDentLabRepository,createDentLabIndexedDriver}=await import('/src/expedition-dent-store.ts');
  const {readNativeDentSave,saveExpedition}=await import('/src/expedition-save.ts'),{poseNativeDent,interactNativeDent,nativeDentDockTarget}=await import('/src/expedition-dent.ts');
  const {stepExpeditionSession}=await import('/src/expedition-session.ts'),{dentIsland}=await import('/src/dent-terrain.ts'),{pontonModelBlocker}=await import('/src/world.ts');
  localStorage.setItem(k,f.source);localStorage.setItem(k+'-backup',f.backup);
  const repo=makeDentLabRepository(createDentLabIndexedDriver()),row=await repo.deriveLegacy('dent-ponton-317','1',localStorage,{raw:f.source,backup:f.backup},'primary',true,()=>true);
  const r=readNativeDentSave(f.quay);if(r.kind!=='composite')throw Error('fixture native');const s=r.session,w=s.cloches.world,d=dentIsland(w.seed),g=w.chart.docks.shoal;
  // Fixture setup only: native navigation from authentic quay; no setter, artificial time or post-mount mutation.
  if(!interactNativeDent(s).ok)throw Error('native embark');
  for(const q of [{x:d.center.x,z:-30},{x:g.berth.x-12,z:-30},{x:g.berth.x-12,z:g.berth.z},g.berth]){
   let reached=false;for(let i=0;i<18000;i++){const v=poseNativeDent(s),dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(v.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-v.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}if(!reached)throw Error('true native fixture route incomplete');
  }
  if(nativeDentDockTarget(s)!=='goulet'||pontonModelBlocker(w,false))throw Error('actual return / stale prior fixture');
  await repo.save(row,saveExpedition(s));return [f.source,f.backup];
 },key);
 let allow=false,attempts=0;await page.route('**/src/assets/ponton-goulet.glb*',route=>{attempts++;return allow?route.continue():route.abort();});
 await page.goto('/');await page.locator('[data-dent-resume="dent-ponton-317"]').click();await expect(page.locator('#intro')).toBeHidden({timeout:30_000});
 await expect(page.locator('#scene')).toHaveAttribute('data-dent-model','blender',{timeout:30_000});await expect(page.locator('#scene')).toHaveAttribute('data-dent-canot','blender',{timeout:30_000});await resumeIfNeeded(page);
 await expect(page.locator('#scene')).toHaveAttribute('data-ponton','indisponible',{timeout:30_000});expect(attempts).toBeGreaterThan(0);
 await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await expect(page.locator('#gather')).toBeDisabled();
 await page.keyboard.press('e');await expect(page.locator('#notice')).toContainText('Ponton du Goulet');await page.locator('#pause').click();await page.locator('#save').click();
 await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');
 const before=(await row(page,'dent-ponton-317'))!,blocked=readNativeDentSave(before.primary);expect(blocked.kind).toBe('composite');if(blocked.kind!=='composite')throw Error('reader');expect(blocked.session.dent?.trip?.nav.mode).toBe('sailing');
 const retry=page.locator('#retry-models');if(!await retry.isVisible())await page.locator('#pause-panel summary').filter({hasText:'Modèles 3D'}).click();
 allow=true;await expect(retry).toBeVisible();await retry.click();await expect(page.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:30_000});await expect(page.locator('#scene')).toHaveAttribute('data-ponton-seed','317');
 await page.locator('#resume').click();await expect(page.locator('#gather')).toBeEnabled();await page.locator('#gather').click();await page.locator('#pause').click();await page.locator('#save').click();
 await expect(page.locator('#pause-feedback')).toContainText('Copie v11 enregistrée');const landed=readNativeDentSave((await row(page,'dent-ponton-317'))!.primary);
 expect(landed.kind).toBe('composite');if(landed.kind!=='composite')throw Error('reader');expect(landed.session.dent?.trip).toBeUndefined();expect(landed.session.cloches.world.nav.mode).toBe('moored');expect(landed.session.cloches.world.region).toBe('shoal');expect(await originals(page)).toEqual(original);
});
