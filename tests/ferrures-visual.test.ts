import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {makeFoursBlender} from '../src/fours-blender.ts';
async function actualFours(){const g=globalThis as any,old={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};g.self=g;g.ProgressEvent??=class extends Event{constructor(type:string,init:object={}){super(type);Object.assign(this,init);}};g.createImageBitmap=async()=>({width:512,height:384});
 try{return await makeFoursBlender('data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/fours-cloches.glb',import.meta.url)).toString('base64'));}finally{for(const k of Object.keys(old))if((old as any)[k]===undefined)delete g[k];else g[k]=(old as any)[k];}}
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
test('un seul batch par pièce et par état, aucune ressource visible à titre et cache sans mutation',async()=>{
 const stage=new T.Group(),batch=makeFerrureBatch(stage,'https://fixture.invalid/model.glb',()=>actualFours());
 const before=JSON.stringify(foot);batch.set([],[],true,'empty');assert.equal(stage.children.length,0);assert.deepEqual(batch.counts(),{placedCount:0,previewCount:0});
 batch.set([foot,{...foot,length:0}],[foot],true,'a');assert.equal(stage.children.length,0);assert.equal(await batch.ready(),true);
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
test('un asset invalide ne laisse aucun pied visible, le titre vide ne déclenche aucun chargement',async()=>{
 const stage=new T.Group();let calls=0;
 const batch=makeFerrureBatch(stage,'local.glb',async()=>{calls++;throw Error('fixture GLB');});
 batch.set([],[],true,'title');assert.equal(calls,0);batch.set([foot],[],true,'foot');assert.equal(await batch.ready(),false);assert.equal(calls,1);
 assert.equal(batch.status(),'indisponible');assert.equal(stage.children.some(m=>m.visible),false);batch.dispose();
});
test('ressource arrivée après dispose : libérée une seule fois sans réafficher',async()=>{
 const stage=new T.Group();let release=0,resolve!: (v:any)=>void;
 const batch=makeFerrureBatch(stage,'local.glb',()=>new Promise(r=>resolve=r));
 batch.set([foot],[],true,'foot');const ready=batch.ready();await Promise.resolve();batch.dispose();
 resolve({model:{},dispose:()=>release++});assert.equal(await ready,false);assert.equal(release,1);assert.equal(stage.children.length,0);
});

test('remplacement par le GLB validé conserve instances, matrices et tint de prévisualisation',async()=>{
 const stage=new T.Group(),asset=await actualFours(),stem=asset.model.FootStem,plate=asset.model.FootPlate;
 let release=0;stem.geometry.addEventListener('dispose',()=>release++);
 const batch=makeFerrureBatch(stage,'fixture.glb',async()=>asset);batch.set([foot],[foot],false,'placed');
 assert.equal(stage.children.length,0);assert.equal(await batch.ready(),true);assert.equal(batch.status(),'blender');
 const m=stage.children as T.InstancedMesh[],matrix=new T.Matrix4();m[0].getMatrixAt(0,matrix);
 assert.equal(m[0].geometry,stem.geometry);assert.equal(m[1].geometry,plate.geometry);assert.equal(m[2].geometry,stem.geometry);
 assert.deepEqual(matrix.elements,ferrureMatrices(foot)!.stem.elements.map(Math.fround));assert.equal((m[2].material as T.MeshBasicMaterial).color.getHex(),0xe37c6c);
 batch.set([],[],true,'title');assert.ok(m.every(x=>!x.visible&&x.count===0));batch.dispose();assert.equal(release,1);
});

test('en panne aucune ferrure procédurale visible ni signal de pied placé',async()=>{
 const stage=new T.Group(),batch=makeFerrureBatch(stage,'https://fixture.invalid/model.glb',async()=>{throw Error('refus');});
 batch.set([foot],[foot],true,'plan');await batch.ready();
 assert.equal(stage.children.some(m=>m.visible),false);assert.deepEqual(batch.counts(),{placedCount:0,previewCount:0});batch.dispose();
});
test('les anciens murs ferrés gardent une barrière locale sans déplacement, hors zone libre',async()=>{
 const {fixtureMurFerrure}=await import('./fours-fixture.ts');const {placeFerrure,ferrureAssetBarrier}=await import('../src/fours.ts') as any;
 const {saveClochesSession}=await import('../src/cloches-session.ts');assert.ok(ferrureAssetBarrier,'garde ferrures absente');
 const q=fixtureMurFerrure(42),s=q.session;assert.ok(placeFerrure(s,q.point,q.orientation).ok);const old=saveClochesSession(s);
 assert.equal(ferrureAssetBarrier(s,false),true);assert.equal(ferrureAssetBarrier(s,true),false);assert.equal(saveClochesSession(s),old);
 s.world.player.x=q.point.x+6.01;s.world.player.z=q.point.z;assert.equal(ferrureAssetBarrier(s,false),false);
 Object.assign(s.world.player,q.point);s.world.region='home';assert.equal(ferrureAssetBarrier(s,false),false);
});


test('retry distinct : les matrices choisies pendant la panne montent une seule fois après vrai GLB',async()=>{
 const stage=new T.Group(),calls:string[]=[];const batch=makeFerrureBatch(stage,'https://fixture.invalid/model.glb',async url=>{calls.push(url);if(calls.length===1)throw Error('refus');return actualFours();});
 batch.set([foot],[foot],true,'initial');assert.equal(await batch.ready(),false);
 batch.set([],[{...foot,length:.31}],false,'correction');assert.equal(stage.children.length,0);
 const ready=batch.retry();assert.equal(await ready,true);assert.equal(batch.status(),'blender');assert.equal(calls.length,2);assert.equal(new URL(calls[1]).searchParams.get('retry'),'2');
 assert.deepEqual(batch.counts(),{placedCount:0,previewCount:1});const m=stage.children[2] as T.InstancedMesh,matrix=new T.Matrix4();m.getMatrixAt(0,matrix);
 assert.deepEqual(matrix.elements,ferrureMatrices({...foot,length:.31})!.stem.elements.map(Math.fround));batch.dispose();
});
