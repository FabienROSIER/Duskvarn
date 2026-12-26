import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {makeJ6MassifCrossFixture} from './j6-massif-cross-fixture.ts';
import {installAlpineImageShim} from './alpine-image-shim.ts';
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {createMassifTargetAdoption} from '../src/expedition-massif-adoption.ts';
import {createJ6LiveRenderLab} from '../src/construction-j6-live-render-lab.ts';
import {makeMassifChantierLabRepository} from '../src/expedition-massif-store.ts';
import type {ExpeditionAtomicView,ExpeditionRecord} from '../src/expedition-dent-store.ts';
import {readNativeMassifChantierSave,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {stock} from '../src/world.ts';
const modelUrl=(file:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+file,import.meta.url)).toString('base64');

test('genuine J6 V2 D/L/B/H paid, native Rivage→Goulet→Dent→Massif camp/cape and back, sealed codec and fresh owner admission',async()=>{
 const f=await makeJ6MassifCrossFixture();assert.ok(f.steps>1000);
 const shim=installAlpineImageShim(),stage=new T.Scene(),j6=createJ6LiveRenderLab(stage,{dl:modelUrl('construction-j6-dl.glb'),bh:modelUrl('construction-j6-bh.glb')});
 let enabled=true,armed=false,reads=0,allReads=0,writes=0,stored:ExpeditionRecord|undefined;
 const provider=()=>enabled&&j6.authenticated()?{j6LiveLabCodec:true as const}:{};
 const repo=makeMassifChantierLabRepository({async run<V>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<V>){return fn({get:async id=>{allReads++;if(armed&&++reads===2)enabled=false;return stored?.id===id?structuredClone(stored):undefined;},all:async()=>stored?[structuredClone(stored)]:[],insert:async row=>{writes++;assert.equal(stored,undefined);stored=structuredClone(row);},put:async row=>{writes++;stored=structuredClone(row);}});}},provider);
 const disposals=new Set<()=>void>();
 async function attempt(onRequest?:()=>void){const rig=await canonicalTestRig(),host=createCanonicalAlpineHost({...rig,requestModels(){onRequest?.();rig.requestModels();}},{timeout:30000}),adoption=createMassifTargetAdoption(repo,host,{codec:provider,timeout:30000});const release=()=>{if(!disposals.delete(release))return;adoption.close();host.dispose();rig.dispose();};disposals.add(release);return {rig,host,adoption,release};}
 try{
  assert.ok(await j6.load());assert.equal(j6.authenticated(),true);
  assert.deepEqual(await repo.importCopy(JSON.stringify({format:'duskvarn-massif-chantier-pair.v1',record:f.row}),true),f.row);const originalWrites=writes;
  const first=await attempt();
  // Revoke capability exactly after the first validated pair's second native
  // get (before canonical preflight), without changing sealed bytes or models.
  armed=true;assert.equal(await first.adoption.open(f.row,true),null);armed=false;assert.equal(reads>=2,true);assert.equal(enabled,false);assert.equal(j6.authenticated(),true);assert.equal(first.adoption.current(),null);assert.equal(first.rig.witnessCount(),0);assert.equal(writes,originalWrites);assert.deepEqual(await repo.get(f.row.id),f.row);
  enabled=true;
  // Count actual world serializer outputs, not the cheap complete-owner stamp.
  // Baseline on the real paid crossed row: 51 serializations/6 repo reads.
  // The new preactivation guard preserves all six reads and every pair SHA
  // requalification while avoiding the repeated native serializer in guards.
  const stringify=JSON.stringify;let serializers=0;const start=performance.now(),readStart=allReads;
  JSON.stringify=function(value:unknown,...args:unknown[]){const v=value as Record<string,unknown>|null;if(v&&typeof v==='object'&&Object.hasOwn(v,'generator')&&Object.hasOwn(v,'version')&&(v.j6 as {version?:number}|undefined)?.version===2)serializers++;return Reflect.apply(stringify,JSON,[value,...args]);} as typeof JSON.stringify;
  let owner:Awaited<ReturnType<typeof first.adoption.open>>;try{owner=await first.adoption.open(f.row,true);}finally{JSON.stringify=stringify;}
  console.log('Massif paid J6 exact preflight',JSON.stringify({serializers,repoReads:allReads-readStart,ms:Math.round(performance.now()-start)}));
  assert.ok(owner);assert.equal(allReads-readStart,6);assert.ok(serializers<=32,`redundant native serialization: ${serializers}`);assert.ok(first.host.draw(owner.runtime,0));assert.ok(first.adoption.activate(owner,true));assert.ok(owner.runtime.actionReady());
  // CPU rig uses authentic hero/boat meshes and actual J6 assets; WebGL
  // paidDrawn is asserted separately by the union browser candidate.
  const w=owner.session.cloches.world;assert.ok(j6.sync(w));assert.equal(stage.children.length,1);assert.equal(JSON.stringify(w.j6?.references),f.refs);assert.equal(w.serial,f.serial);assert.deepEqual(w.bag,f.bag);assert.deepEqual(stock(w),f.atelier);assert.equal(saveExpedition(owner.session),f.row.primary);assert.equal(writes,originalWrites);assert.deepEqual(await repo.get(f.row.id),f.row);
  // The real active owner keeps the existing observed-mutation retirement.
  const t=w.t;w.t+=.125;assert.equal(owner.runtime.actionReady(),false);w.t=t;assert.equal(owner.runtime.actionReady(),false);assert.equal(writes,originalWrites);assert.deepEqual(await repo.get(f.row.id),f.row);first.release();
  // An independent authentic model-preflight attempt. Capture its real full
  // session stamp and mutate that exact owner before model proof completes.
  let mutationObserved=false,mutationTarget:ExpeditionSession|undefined,mutationBefore=0;
  const mutated=await attempt(()=>{if(mutationTarget&&!mutationObserved){mutationObserved=true;mutationBefore=mutationTarget.cloches.world.t;mutationTarget.cloches.world.t+=.25;}});
  JSON.stringify=function(value:unknown,...args:unknown[]){const candidate=value as ExpeditionSession|undefined;if(candidate?.cloches?.world?.j6?.version===2&&candidate.massif&&!mutationTarget)mutationTarget=candidate;return Reflect.apply(stringify,JSON,[value,...args]);} as typeof JSON.stringify;
  try{assert.equal(await mutated.adoption.open(f.row,true),null);assert.ok(mutationObserved&&mutationTarget);mutationTarget.cloches.world.t=mutationBefore;}
  finally{JSON.stringify=stringify;}
  assert.equal(mutated.adoption.current(),null);assert.equal(mutated.rig.witnessCount(),0);assert.equal(writes,originalWrites);assert.deepEqual(await repo.get(f.row.id),f.row);mutated.release();
  // A competing native save starts during actual model preparation. It must
  // finish (not lose its CAS) and the stale installation must fail closed.
  const competing=readNativeMassifChantierSave(f.row.primary,provider);assert.equal(competing.kind,'composite');assert.ok('session'in competing);stepExpeditionSession(competing.session,.25,{steer:0,throttle:0});const rivalRaw=saveExpedition(competing.session);let rival:Promise<ExpeditionRecord>|undefined;
  const raced=await attempt(()=>{if(!rival)rival=repo.save(f.row,rivalRaw);});const stale=await raced.adoption.open(f.row,true);
  assert.ok(rival);const newer=await rival;assert.equal(stale,null);assert.equal(raced.adoption.current(),null);assert.equal(raced.rig.witnessCount(),0);assert.equal(newer.revision,f.row.revision+1);assert.equal(newer.backup,f.row.primary);assert.equal(writes,originalWrites+1);assert.deepEqual(await repo.get(f.row.id),newer);raced.release();
  // A fresh title/render authority is the explicit recovery path after a
  // canceled paid-model preflight. The same bytes must remain playable.
  const recovered=await attempt(),current=await recovered.adoption.open(newer,true);assert.ok(current);assert.ok(recovered.host.draw(current.runtime,0));assert.ok(recovered.adoption.activate(current,true));assert.ok(current.runtime.actionReady());const rw=current.session.cloches.world;assert.equal(JSON.stringify(rw.j6?.references),f.refs);assert.equal(rw.serial,f.serial);assert.deepEqual(rw.bag,f.bag);assert.deepEqual(stock(rw),f.atelier);assert.equal(saveExpedition(current.session),newer.primary);assert.equal(writes,originalWrites+1);assert.deepEqual(await repo.get(f.row.id),newer);recovered.release();
 }finally{for(const dispose of disposals)dispose();j6.dispose();shim.restore();}
});
