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
import {saveExpedition} from '../src/expedition-save.ts';
import {stock} from '../src/world.ts';
const modelUrl=(file:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+file,import.meta.url)).toString('base64');

test('genuine J6 V2 D/L/B/H paid, native Rivage→Goulet→Dent→Massif camp/cape and back, sealed codec and fresh owner admission',async()=>{
 const f=await makeJ6MassifCrossFixture();assert.ok(f.steps>1000);
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),stage=new T.Scene(),j6=createJ6LiveRenderLab(stage,{dl:modelUrl('construction-j6-dl.glb'),bh:modelUrl('construction-j6-bh.glb')});
 const host=createCanonicalAlpineHost(rig,{timeout:30000});let enabled=true,armed=false,reads=0,writes=0,stored:ExpeditionRecord|undefined;
 const provider=()=>enabled&&j6.authenticated()?{j6LiveLabCodec:true as const}:{};
 const repo=makeMassifChantierLabRepository({async run<V>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<V>){return fn({get:async id=>{if(armed&&++reads===2)enabled=false;return stored?.id===id?structuredClone(stored):undefined;},all:async()=>stored?[structuredClone(stored)]:[],insert:async row=>{writes++;assert.equal(stored,undefined);stored=structuredClone(row);},put:async row=>{writes++;stored=structuredClone(row);}});}},provider);
 const adoption=createMassifTargetAdoption(repo,host,{codec:provider,timeout:30000});
 try{
  assert.ok(await j6.load());assert.equal(j6.authenticated(),true);
  assert.deepEqual(await repo.importCopy(JSON.stringify({format:'duskvarn-massif-chantier-pair.v1',record:f.row}),true),f.row);const originalWrites=writes;
  // Revoke capability exactly after the first validated pair's second native
  // get (before canonical preflight), without changing sealed bytes or models.
  armed=true;assert.equal(await adoption.open(f.row,true),null);armed=false;assert.equal(reads>=2,true);assert.equal(enabled,false);assert.equal(j6.authenticated(),true);assert.equal(adoption.current(),null);assert.equal(rig.witnessCount(),0);assert.equal(writes,originalWrites);assert.deepEqual(await repo.get(f.row.id),f.row);
  enabled=true;const owner=await adoption.open(f.row,true);assert.ok(owner);assert.ok(host.draw(owner.runtime,0));assert.ok(adoption.activate(owner,true));assert.ok(owner.runtime.actionReady());
  // CPU rig uses authentic hero/boat meshes and actual J6 assets; WebGL
  // paidDrawn is asserted separately by the union browser candidate.
  const w=owner.session.cloches.world;assert.ok(j6.sync(w));assert.equal(stage.children.length,1);assert.equal(JSON.stringify(w.j6?.references),f.refs);assert.equal(w.serial,f.serial);assert.deepEqual(w.bag,f.bag);assert.deepEqual(stock(w),f.atelier);assert.equal(saveExpedition(owner.session),f.row.primary);assert.equal(writes,originalWrites);assert.deepEqual(await repo.get(f.row.id),f.row);
 }finally{adoption.close();host.dispose();j6.dispose();rig.dispose();shim.restore();}
});
