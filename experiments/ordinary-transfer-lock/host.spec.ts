import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {readClochesSession,saveClochesSession,interactClochesSession,poseClochesSession} from '../../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession} from '../../src/expedition-session.ts';
import {nativeDentPassage} from '../../src/expedition-dent.ts';import {dentIsland} from '../../src/dent-terrain.ts';import {dist} from '../../src/world.ts';
const key='duskvarn-v1-1',fixture=JSON.parse(readFileSync(new URL('../expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
let gateRaw:string;
function actualNorthGate(){if(gateRaw)return gateRaw;const c=readClochesSession(fixture.backup)!;expect(c).toBeTruthy();const s=expeditionSession(c),w=c.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 expect(interactClochesSession(c).ok).toBe(true);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(c),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}expect(reached).toBe(true);
 }
 for(let i=0;i<120&&Math.abs(poseClochesSession(c).speed)>.05;i++)stepExpeditionSession(s,1/60,{steer:0,throttle:0});
 expect(nativeDentPassage(s)).toBe(true);return gateRaw=saveClochesSession(c);
}
async function boot(page:Page,touch=false){const raw=actualNorthGate();await page.addInitScript(({key,raw})=>{
  localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',raw);
  // Observation only: the app is not given a clock, renderer or gameplay setter.
  const w=window as any,originalContext=HTMLCanvasElement.prototype.getContext,originalRAF=window.requestAnimationFrame;
  w.__labContexts=new Set();w.__labFrames=new Set();
  HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...rest:any[]){const result=(originalContext as any).call(this,type,...rest);if(this.id==='scene'&&type.startsWith('webgl')&&result)w.__labContexts.add(result);return result;} as any;
  window.requestAnimationFrame=function(cb){if(cb.name==='frame')w.__labFrames.add(cb);return originalRAF.call(window,cb);};
 },{key,raw});await page.goto('/');
 const act=(id:string)=>touch?page.locator(id).tap():page.locator(id).click();await expect(page.locator('#continue')).toBeEnabled({timeout:30000});await act('#continue');await expect(page.locator('#scene')).toHaveAttribute('data-hero','blender',{timeout:30000});await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:30000});
 if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled({timeout:30000});await act('#resume');}await expect(page.locator('#pause-panel')).toBeHidden();
}
/** Test-only observer imports the genuine dev entry already loaded by index.html.
 * It does not expose a game-state setter. No Dent model is loaded or owner installed. */
async function prepare(page:Page){return page.evaluate(async()=>{
 const paths=['/src/main.ts','/src/expedition-ordinary-checkpoint.ts','/src/expedition-dent-store.ts','/src/cloches-session.ts'];const [main,coordinator,store,codec]=await Promise.all(paths.map(p=>import(p)));
 const host=main.ordinaryDentCheckpointHost,owner=host.current();if(!owner)throw Error('canonical owner absent');const repo=store.makeDentLabRepository(store.createDentLabIndexedDriver()),controller=coordinator.createOrdinaryDentCheckpoint(host,repo);
 const read=()=>({time:owner.session.world.t,raw:codec.saveClochesSession(owner.session),generation:owner.writer.ackGeneration(),pairs:['1','2','3'].map(id=>[localStorage.getItem('duskvarn-v1-'+id),localStorage.getItem('duskvarn-v1-'+id+'-backup')]),sameOwner:host.current()?.epoch===owner.epoch,status:main.ordinaryDentTransferStatus(),contexts:(window as any).__labContexts.size,frameCallbacks:(window as any).__labFrames.size});
 const before=read(),offer=controller.offer();if(!offer)throw Error('true north gate offer unavailable');offer.cancel();const after=read();
 const w=window as any;w.__labTransfer={host,owner,repo,controller,read,requested:false,result:null};return {before,after};
 });}
async function beginDeferredModel(page:Page){const before=await page.evaluate(()=>{const lab=(window as any).__labTransfer,t=lab.controller.offer();if(!t)throw Error('native gate ticket unavailable');let resolve!:(accepted:boolean)=>void;const wait=new Promise<boolean>(r=>resolve=r);lab.resolveModel=resolve;const before=lab.read();lab.promise=t.confirm(true,'dent-1',async()=>{lab.requested=true;return wait;});return before;});await expect.poll(()=>page.evaluate(()=>Boolean((window as any).__labTransfer.requested)),{timeout:30000}).toBe(true);return before;}
const observation=(page:Page)=>page.evaluate(()=>(window as any).__labTransfer.read());
async function frames(page:Page,n=15){await page.evaluate(n=>new Promise<void>(resolve=>{let i=0;function observe(){if(++i>=n)resolve();else requestAnimationFrame(observe);}requestAnimationFrame(observe);}),n);}
async function finish(page:Page,models:boolean){return page.evaluate(async models=>{const lab=(window as any).__labTransfer;lab.resolveModel(models);const result=await lab.promise;return {kind:result.kind,attempted:result.checkpointAttempted,checkpointed:result.checkpointed,sourceFrozen:result.sourceFrozen,rows:(await lab.repo.list()).length,status:lab.read().status};},models);}

test('canonical dev entry: freeze real frame/writer/inputs, stale asynchronous import refused even after thaw',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});try{const page=await ctx.newPage();await boot(page,true);
 // Start a real ordinary import in Pause; delay only the file transport in this test, then resume.
 await page.evaluate(()=>{const original=File.prototype.text;File.prototype.text=function(){if(this.name!=='transfer-stale.json')return original.call(this);const self=this;return new Promise<string>(resolve=>{(window as any).__releaseImport=async()=>resolve(await original.call(self));});};});
 await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();await page.locator('#import').setInputFiles({name:'transfer-stale.json',mimeType:'application/json',buffer:Buffer.from(actualNorthGate())});await expect.poll(()=>page.evaluate(()=>typeof (window as any).__releaseImport==='function')).toBe(true);
 await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();const normal=await prepare(page);expect(normal.after).toEqual(normal.before);expect(normal.before.status).toEqual({locked:false,quarantined:false});expect(normal.before.contexts).toBe(1);expect(normal.before.frameCallbacks).toBe(1);
 const preConfirm=await beginDeferredModel(page);const frozen=await observation(page);expect(frozen.status).toEqual({locked:true,quarantined:false});expect(frozen.generation).toBe(preConfirm.generation+1);expect(frozen.pairs[0][0]).toBe(frozen.raw);
 await page.locator('#pause').tap();for(const k of ['Escape','e','f','b','ArrowUp'])await page.keyboard.press(k);await page.touchscreen.tap(155,205);
 // These are deliberate synthetic lifecycle/selection events, not claimed browser backgrounding.
 await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('blur'));const select=document.getElementById('slots') as HTMLSelectElement;select.value='2';select.dispatchEvent(new Event('change',{bubbles:true}));for(const n of ['canot-model-status','ponton-status','cable-model-status'])document.getElementById('scene')!.dispatchEvent(new Event(n));});
 await frames(page);expect(await observation(page)).toEqual(frozen);await expect(page.locator('#slots')).toHaveValue('1');await expect(page.locator('#pause-panel')).toBeHidden();await page.screenshot({path:info.outputPath('ordinary-frozen.png')});
 // The model transport is explicitly refused. No copy; thaw exact source and real motion clock resumes.
 const out=await finish(page,false);expect(out).toEqual({kind:'refused',attempted:true,checkpointed:true,sourceFrozen:false,rows:0,status:{locked:false,quarantined:false}});await expect.poll(async()=> (await observation(page)).time).toBeGreaterThan(frozen.time);
 await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();await page.evaluate(()=> (window as any).__releaseImport());await frames(page);
 const after=await observation(page);expect(after.pairs[1]).toEqual([null,null]);expect(after.pairs[2]).toEqual([null,null]);expect(after.generation).toBeGreaterThan(frozen.generation);await page.screenshot({path:info.outputPath('ordinary-resumed.png')});
 console.log('P1c ordinary freeze evidence',JSON.stringify({beforeGeneration:preConfirm.generation,checkpointGeneration:frozen.generation,resumedGeneration:after.generation,frozenTime:frozen.time,resumedTime:after.time,contexts:frozen.contexts,frameCallbacks:frozen.frameCallbacks,staleImportBlocked:true,exactFrozenPair:true,out}));
 }finally{await ctx.close();}
});
test('canonical dev entry: real second-tab source ABA quarantines frozen owner, no target and no late save',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});try{const page=await ctx.newPage();await boot(page);const normal=await prepare(page);expect(normal.before.contexts).toBe(1);expect(normal.before.frameCallbacks).toBe(1);await beginDeferredModel(page);const frozen=await observation(page);expect(frozen.status.locked).toBe(true);
 const other=await ctx.newPage();await other.goto('/experiments/ordinary-transfer-lock/empty.html');await other.evaluate(k=>{const old=localStorage.getItem(k+'-backup')!;localStorage.setItem(k+'-backup','test other tab transient');localStorage.setItem(k+'-backup',old);},key);await other.close();
 await page.bringToFront();await expect.poll(async()=> (await observation(page)).status.quarantined).toBe(true);
 const out=await finish(page,true);expect(out.kind).toBe('refused');expect(out.checkpointed).toBe(true);expect(out.rows).toBe(0);expect(out.status).toEqual({locked:true,quarantined:true});
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await frames(page);const after=await observation(page);expect(after.time).toBe(frozen.time);expect(after.generation).toBe(frozen.generation);expect(after.raw).toBe(frozen.raw);expect(after.pairs).toEqual(frozen.pairs);expect(after.sameOwner).toBe(false);await page.screenshot({path:info.outputPath('ordinary-quarantine.png')});
 console.log('P1c ordinary ABA evidence',JSON.stringify({frozenTime:frozen.time,afterTime:after.time,frozenGeneration:frozen.generation,afterGeneration:after.generation,contexts:frozen.contexts,frameCallbacks:frozen.frameCallbacks,exactPair:true,retiredOwner:true,out}));
 }finally{await ctx.close();}
});
