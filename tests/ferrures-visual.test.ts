import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {ferrureMatrices,makeFerrureBatch} from '../src/ferrures-visual.ts';
const normal={x:-.3,y:.8,z:.5},foot=Object.freeze({x:3,z:-5,ground:2,delta:.72,length:.5,normal:Object.freeze(normal)});
const up=new T.Vector3(0,1,0);
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
test('la tige verticale rejoint exactement le pied du poteau, et sa plaque épouse le sol',()=>{
 const m=ferrureMatrices(foot)!;assert.ok(m);
 const a=new T.Vector3(0,0,0).applyMatrix4(m.stem),b=new T.Vector3(0,1,0).applyMatrix4(m.stem);
 assert.deepEqual(a.toArray(),[3,2,-5]);assert.deepEqual(b.toArray(),[3,2.5,-5]);
 const norm=new T.Vector3(normal.x,normal.y,normal.z).normalize();
 const c=new T.Vector3(0,0,0).applyMatrix4(m.plate),n=up.clone().transformDirection(m.plate);
 assert.ok(n.distanceTo(norm)<1e-6);assert.ok(c.distanceTo(new T.Vector3(3,2,-5).addScaledVector(norm,-.006))<1e-6);
 assert.ok(near(new T.Vector3(0,.07,0).applyMatrix4(m.plate).distanceTo(c),.07));
 assert.ok(!ferrureMatrices({...foot,length:0}));assert.ok(!ferrureMatrices({...foot,ground:.35}));assert.ok(!ferrureMatrices({...foot,normal:{x:0,y:-1,z:0}}));
 const tiny=ferrureMatrices({...foot,length:.02})!;const p=new T.Vector3(0,0,0).applyMatrix4(tiny.plate),q=new T.Vector3(0,.07,0).applyMatrix4(tiny.plate);assert.ok(near(p.distanceTo(q),.02));
});
test('un seul batch par pièce et par état, aucune ressource visible à titre et cache sans mutation',()=>{
 const stage=new T.Group(),batch=makeFerrureBatch(stage,'');
 const before=JSON.stringify(foot);batch.set([],[],true,'empty');assert.equal(stage.children.length,0);assert.deepEqual(batch.counts(),{placedCount:0,previewCount:0});
 batch.set([foot,{...foot,length:0}],[foot],true,'a');
 const meshes=stage.children as T.InstancedMesh[];assert.equal(meshes.length,4);assert.deepEqual(batch.counts(),{placedCount:1,previewCount:1});assert.ok(meshes.every(m=>m.visible&&m.count===1));
 const preview=meshes.find(m=>m.name==='Ferrures aperçu · tige')!;assert.equal((preview.material as T.MeshBasicMaterial).color.getHex(),0x58d9a8);
 const versions=meshes.map(m=>m.instanceMatrix.version);
 batch.set([{...foot},{...foot,length:0}],[{...foot}],true,'a');assert.deepEqual(meshes.map(m=>m.instanceMatrix.version),versions);
 batch.set([foot],[foot],false,'b');assert.equal((preview.material as T.MeshBasicMaterial).color.getHex(),0xe37c6c);
 batch.set(Array.from({length:6},()=>foot),Array.from({length:2},()=>foot),true,'budget');assert.equal(stage.children.length,4);assert.deepEqual(meshes.map(m=>m.count),[6,6,2,2]);assert.deepEqual(batch.counts(),{placedCount:6,previewCount:2});
 batch.set([],[],true,'title');assert.ok(meshes.every(m=>!m.visible&&m.count===0));assert.deepEqual(batch.counts(),{placedCount:0,previewCount:0});
 assert.equal(JSON.stringify(foot),before);
 batch.dispose();assert.equal(stage.children.length,0);
});
test('un asset invalide laisse les pieds visibles, le titre vide ne déclenche aucun chargement',async()=>{
 const stage=new T.Group();let calls=0;
 const batch=makeFerrureBatch(stage,'local.glb',async()=>{calls++;throw Error('fixture GLB');});
 batch.set([],[],true,'title');assert.equal(calls,0);batch.set([foot],[],true,'foot');assert.equal(await batch.ready(),false);assert.equal(calls,1);
 assert.equal(batch.status(),'secours');assert.ok(stage.children.some(m=>m.visible));batch.dispose();
});
test('ressource arrivée après dispose : libérée une seule fois sans réafficher',async()=>{
 const stage=new T.Group();let release=0,resolve!: (v:any)=>void;
 const batch=makeFerrureBatch(stage,'local.glb',()=>new Promise(r=>resolve=r));
 batch.set([foot],[],true,'foot');const ready=batch.ready();batch.dispose();
 resolve({model:{},dispose:()=>release++});assert.equal(await ready,false);assert.equal(release,1);assert.equal(stage.children.length,0);
});

test('remplacement par le GLB validé conserve instances, matrices et tint de prévisualisation',async()=>{
 const stage=new T.Group(),stem=new T.Mesh(new T.BoxGeometry(.18,1,.17).translate(0,.5,0),new T.MeshStandardMaterial()),plate=new T.Mesh(new T.BoxGeometry(.18,.07,.18).translate(0,.035,0),stem.material);
 let release=0;const loaded={model:{FootStem:stem,FootPlate:plate},dispose(){release++;stem.geometry.dispose();plate.geometry.dispose();stem.material.dispose();}};
 const batch=makeFerrureBatch(stage,'fixture.glb',async()=>loaded as any);batch.set([foot],[foot],false,'placed');
 const m=stage.children as T.InstancedMesh[],fallback=m[0].geometry,before=m[0].instanceMatrix.array.slice();let removed=0;fallback.addEventListener('dispose',()=>removed++);
 assert.equal(await batch.ready(),true);assert.equal(batch.status(),'blender');assert.equal(m[0].geometry,stem.geometry);assert.equal(m[1].geometry,plate.geometry);assert.equal(m[2].geometry,stem.geometry);
 assert.deepEqual(m[0].instanceMatrix.array,before);assert.equal((m[2].material as T.MeshBasicMaterial).color.getHex(),0xe37c6c);assert.equal(removed,1);
 batch.set([],[],true,'title');assert.ok(m.every(x=>!x.visible&&x.count===0));batch.dispose();assert.equal(release,1);
});
