import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import * as T from 'three';
import {readMassifSession,saveMassifSession} from '../src/massif.ts';
import {enableHeatStone,heatStonePresentation} from '../src/massif-pierre.ts';
import {makeMassifCombeView} from '../src/massif-combe-visual.ts';
import {makeHeatStoneView} from '../src/massif-pierre-visual.ts';
const raw=(n:number)=>readFileSync(new URL('../experiments/massif-combe/fixtures/'+n+'-quai.json',import.meta.url),'utf8');
const url=(path:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../art/'+path,import.meta.url)).toString('base64');
function shim(){const g=globalThis as any;g.self=globalThis;g.createImageBitmap=async()=>({width:256,height:256});g.ProgressEvent??=class extends Event{constructor(t:string,o:any){super(t);Object.assign(this,o);}};}
for(const seed of [42,317])test('LAB veine vraie sur gisement Blender actif '+seed,async()=>{
 shim();const s=readMassifSession(raw(seed))!,combe=makeMassifCombeView(url('massif-combe/CombeAlpine.glb')),v=makeHeatStoneView(url('massif-pierre-chauffe/PierreChauffe.glb'));
 try{await combe.ready;combe.sync(s);v.sync(s,combe.model('combe-pierre-4'));assert.equal(v.group.visible,false);assert.ok(enableHeatStone(s).ok);v.sync(s,combe.model('combe-pierre-4'));await v.ready;assert.equal(v.status(),'blender');assert.equal(v.group.visible,true);
 const p=heatStonePresentation(s)!.source!,mesh=v.group.getObjectByName('VeineFerrugineuse') as T.Mesh;
 assert.ok(mesh);assert.deepEqual(v.group.position.toArray(),[p.x,p.y,p.z]);assert.equal(v.group.getObjectByName('GaletChauffe')!.visible,false);
 const rock=combe.group.getObjectByName('combe-pierre-4')!;assert.deepEqual(rock.position.toArray(),v.group.position.toArray());
 const before=saveMassifSession(s);v.sync(s,'GisementEpuise');assert.equal(v.group.visible,false);v.sync(s,'GisementAlpin');assert.equal(v.group.visible,true);assert.equal(saveMassifSession(s),before);
 s.heatStone={kind:'carried',heat:0,charging:false};v.sync(s,'GisementAlpin');assert.equal(v.group.visible,false);v.sync(null,null);assert.equal(v.group.visible,false);
 }finally{combe.dispose();v.dispose();}
});
test('aucun proxy sans asset et retry par instance distincte',async()=>{shim();const s=readMassifSession(raw(42))!;assert.ok(enableHeatStone(s).ok);const v=makeHeatStoneView(null);await v.ready;v.sync(s,'GisementAlpin');assert.equal(v.status(),'missing');assert.equal(v.group.visible,false);v.dispose();const next=makeHeatStoneView(url('massif-pierre-chauffe/PierreChauffe.glb'));next.sync(s,'GisementAlpin');await next.ready;assert.equal(next.status(),'blender');assert.equal(next.group.visible,true);next.dispose();});
test('Galet réel au repère Grip_R : enveloppe statique ne rencontre que la main',async()=>{
 shim();const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),{inspectHeroRig}=await import('../src/heros-rig.ts');
 const load=async(path:string)=>{const a=readFileSync(new URL(path,import.meta.url));return (await new GLTFLoader().parseAsync(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength),'')).scene;};
 const hero=await load('../src/assets/naufrage.glb'),stone=await load('../art/massif-pierre-chauffe/PierreChauffe.glb');
 const rig=inspectHeroRig(hero);assert.ok(rig.ok);
 const g=stone.getObjectByName('GaletChauffe') as T.Mesh;g.geometry.computeBoundingBox();
 const box=g.geometry.boundingBox!.clone();box.translate(box.getCenter(new T.Vector3()).negate());box.expandByScalar(.005);
 const grip=rig.markers.Grip_R,P=grip.getWorldPosition(new T.Vector3()),inv=grip.getWorldQuaternion(new T.Quaternion()).invert();
 let hand=0,other=0;
 hero.traverse(o=>{if(o instanceof T.SkinnedMesh){o.skeleton.update();const pos=o.geometry.attributes.position,idx=o.geometry.index,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight;
 const verts=Array.from({length:pos.count},(_,i)=>o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld).sub(P).applyQuaternion(inv));
 const names=Array.from({length:pos.count},(_,i)=>{const w=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)],j=w.indexOf(Math.max(...w));return o.skeleton.bones[si.getComponent(i,j)].name;});
 for(let i=0;i<(idx?.count??pos.count);i+=3){const a=[0,1,2].map(j=>idx?idx.getX(i+j):i+j);if(box.intersectsTriangle(new T.Triangle(verts[a[0]],verts[a[1]],verts[a[2]]))){if(a.every(k=>names[k]==='Hand_R'))hand++;else other++;}}
 }});
 assert.ok(hand>0);assert.equal(other,0);console.log(JSON.stringify({grip: P.toArray(),hand,other,clearanceMargin:.005,pose:'rest only; no carried model mounted'}));
});
test('vrai GLB tardif libéré sans montage après délai',async()=>{
 shim();const s=readMassifSession(raw(42))!;assert.ok(enableHeatStone(s).ok);
 const real=(globalThis as any).createImageBitmap;let release!:()=>void,decoded!:()=>void,disposed!:()=>void;const hold=new Promise<void>(r=>release=r),d=new Promise<void>(r=>decoded=r),gone=new Promise<void>(r=>disposed=r);
 (globalThis as any).createImageBitmap=async()=>{decoded();await hold;return real();};
 const old=T.BufferGeometry.prototype.dispose;let count=0;T.BufferGeometry.prototype.dispose=function(){if(++count>=2)disposed();return old.call(this);};
 const v=makeHeatStoneView(url('massif-pierre-chauffe/PierreChauffe.glb'),35);
 try{v.sync(s,'GisementAlpin');await v.ready;assert.equal(v.status(),'missing');await d;release();await Promise.race([gone,new Promise((_,reject)=>setTimeout(()=>reject(Error('non libéré')),1500))]);assert.equal(v.group.visible,false);assert.equal(v.status(),'missing');}
 finally{release();(globalThis as any).createImageBitmap=real;T.BufferGeometry.prototype.dispose=old;v.dispose();}
});
