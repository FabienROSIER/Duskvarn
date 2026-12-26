import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {planBenchAssises} from '../src/etabli-assises-v3.ts';
const pose={x:-28,z:-10,a:5*Math.PI/4};
test('real valid sloping bench has exact discrete supports, unchanged native transaction/height and old save',()=>{
 const s=W.newWorld(233);s.bag={bois:100,pierre:100,fibre:100,baies:0};s.player.x=pose.x+2.6;s.player.z=pose.z;
 assert.ok(W.canPlace(s,'etabli',pose,pose.a).ok);
 const base=W.constructionGround(s,pose.x,pose.z),terrain=(x:number,z:number)=>W.constructionGround(s,x,z);
 const plan=planBenchAssises(pose,base,terrain);assert.ok(plan.ok,plan.ok?'':plan.why);assert.ok(plan.feet.length>=1);assert.ok(plan.feet.some(f=>f.lengthIndex!==null));
 for(const f of plan.feet){assert.ok(f.maxGap<=.012);assert.ok(f.padY>=terrain(f.x,f.z)-.001);if(f.lengthIndex!==null){assert.ok(f.lengthIndex>=0&&f.lengthIndex<=40);assert.ok(f.moduleY!==null&&f.moduleY+.04+.02*f.lengthIndex>=f.legBottom+.007);}}
 const before={...s.bag};assert.ok(W.place(s,'etabli',pose,pose.a).ok);const b=s.buildings.at(-1)!;assert.equal(W.buildingBaseHeight(s,b),base);assert.equal(s.bag.bois,before.bois-5);const raw=W.serialize(s),back=W.restore(raw)!;assert.equal(W.serialize(back),raw);assert.deepEqual(planBenchAssises(b,W.buildingBaseHeight(back,b),(x,z)=>W.constructionGround(back,x,z)),plan);
});
test('flat old support already touching ground produces no new meshes; forged non-finite terrain refuses',()=>{const p={x:0,z:0,a:0};const plan=planBenchAssises(p,1,()=>1);assert.ok(plan.ok);assert.equal(plan.feet.length,0);assert.equal(planBenchAssises(p,1,()=>NaN).ok,false);});
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {makeBenchAssises,createBenchAssiseGroup,createBenchAssiseDisplay} from '../src/etabli-assises-render.ts';
const path=new URL('../src/assets/assises-etabli-v3.glb',import.meta.url),raw=readFileSync(path),url='data:model/gltf-binary;base64,'+raw.toString('base64');
Object.defineProperty(globalThis,'self',{configurable:true,value:globalThis});
Object.defineProperty(globalThis,'createImageBitmap',{configurable:true,value:async(blob:Blob)=>{const a=Buffer.from(await blob.arrayBuffer());assert.ok(['40961ee4c6a5368ab51f1cdd666ae02aa5d8ca8d42ae988240b10c228ec9a340','060255862e46c7febf91129897f7917360be5d801cd94dba4fe509f981ee276b'].includes(createHash('sha256').update(a).digest('hex')));return {width:768,height:384,close(){}};}});
test('authored 43 Blender parts, two real pad thicknesses, exact rigid axes, visible ground contact on native steep slope',async()=>{
 const p=pose,s=W.newWorld(233),g=(x:number,z:number)=>W.constructionGround(s,x,z),base=g(p.x,p.z),q=planBenchAssises(p,base,g);assert.ok(q.ok);
 const loaded=await makeBenchAssises(url);try{
 assert.equal(Object.keys(loaded.pack).length,43);assert.equal(createHash('sha256').update(raw).digest('hex'),'865419dcd78866cc00435a64ef9694f958b8d7d26a1c3bc584fc7f2ec1743e4d');
 const group=createBenchAssiseGroup(loaded.pack,p,q)!;assert.ok(group);group.updateMatrixWorld(true);
 for(const f of q.feet){const pad=group.children.find(m=>m.userData.foot===f.id&&m.name.startsWith('Patin')) as T.Mesh;assert.ok(pad);assert.deepEqual(pad.scale.toArray(),[1,1,1]);
  for(const x of [-.055,0,.055])for(const z of [-.045,0,.045]){const pt=pad.localToWorld(new T.Vector3(x,0,z)),hit=new T.Raycaster(pt.clone().add(new T.Vector3(0,-.08,0)),new T.Vector3(0,1,0),0,.15).intersectObject(pad,false)[0];assert.ok(hit);assert.ok(hit.point.distanceTo(pt)<.00001);assert.ok(pt.y-g(pt.x,pt.z)>=-.001);assert.ok(pt.y-g(pt.x,pt.z)<=.012);}
  if(f.lengthIndex!==null){const m=group.children.find(o=>o.userData.foot===f.id&&o.name.startsWith('Assise')) as T.Mesh;assert.ok(m);assert.deepEqual(m.scale.toArray(),[1,1,1]);m.geometry.computeBoundingBox();const top=m.position.y+m.geometry.boundingBox!.max.y;
   for(const asset of ['etabli.glb','ateliers-ameliorations.glb']){const b=readFileSync(new URL('../src/assets/'+asset,import.meta.url)),loadedBench=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer,'');const bench=loadedBench.scene.getObjectByName(asset==='etabli.glb'?'Workbench':'Etabli')!;assert.ok(bench);bench.position.set(p.x,base,p.z);bench.rotation.y=p.a;bench.updateMatrixWorld(true);
    const r=new T.Raycaster(new T.Vector3(f.x,f.legBottom-.04,f.z),new T.Vector3(0,1,0),0,.25).intersectObject(bench,true)[0];assert.ok(r,'actual existing wooden leg bottom');assert.ok(top>=r.point.y-.0005,'extension overlaps exact native leg bottom');}
  }
 }
 const stage=new T.Scene(),display=createBenchAssiseDisplay(stage);const first=display.mount('pose-1',loaded.pack,p,base,g);assert.ok(first.mounted);const root=stage.children[0];display.mount('pose-1',loaded.pack,p,base,g);assert.equal(stage.children[0],root);display.clear();assert.equal(stage.children.length,0);
 }finally{loaded.dispose();}
});
test('eight native seeds retain all 78,038 baseline admissible bench poses and seat 29,871 real downhill feet',()=>{
 let count=0,support=0,maxGap=0,short=0,tall=0;
 for(const seed of [0,1,7,42,77,118,233,317]){const s=W.newWorld(seed);s.bag={bois:1000,pierre:1000,fibre:1000,baies:0};const g=(x:number,z:number)=>W.constructionGround(s,x,z);
 for(let x=-38;x<=38;x+=2)for(let z=-38;z<=38;z+=2)for(let k=0;k<8;k++){const a=k*Math.PI/4,p={x,z,a};s.player.x=x+2.6;s.player.z=z;if(!W.canPlace(s,'etabli',p,a).ok)continue;count++;const q=planBenchAssises(p,g(x,z),g);assert.ok(q.ok);for(const f of q.feet){support++;maxGap=Math.max(maxGap,f.maxGap);if(f.padHeight===.056)short++;else tall++;}}}
 assert.equal(count,78038);assert.equal(support,29871);assert.equal(short,22755);assert.equal(tall,7116);assert.ok(maxGap<.001,'actual sampled native pad contact gaps below 1 mm');
});
