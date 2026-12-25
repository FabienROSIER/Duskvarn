import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Mesh,MeshPhysicalMaterial,DataTexture,Matrix4} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeReserveBasalteBaked} from '../src/reserve-basalte-baked.ts';
const raw=readFileSync(new URL('../src/assets/reserve-basalte.glb',import.meta.url));
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
test('réserve vraie dédiée synchrone : tous accessors/authored UV, atlas JPEG source, PBR exact au GLTFLoader',async()=>{
 assert.equal(hash(raw),'041210b9e473e24e93d3324c72ca29b078e8459602cd66f7be87515d4fd25f1d');
 const gltfLen=raw.readUInt32LE(12),json=JSON.parse(raw.subarray(20,20+gltfLen).toString()),v=json.bufferViews[json.images[0].bufferView];
 const jpg=raw.subarray(28+gltfLen+v.byteOffset,28+gltfLen+v.byteOffset+v.byteLength);
 assert.deepEqual(jpg,readFileSync(new URL('../art/reserve-basalte/textures/basalte-web.jpg',import.meta.url)));
 const g=globalThis as any,prior={self:g.self,createImageBitmap:g.createImageBitmap};g.self=g;
 let decoded=0;g.createImageBitmap=async(blob:Blob)=>{assert.deepEqual(new Uint8Array(await blob.arrayBuffer()),new Uint8Array(jpg));decoded++;return {width:288,height:192};};
 const baked=makeReserveBasalteBaked();
 try{
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
  const m=scene.getObjectByName('ReserveBasalte');assert.ok(m instanceof Mesh&&m.material instanceof MeshPhysicalMaterial);assert.equal(decoded,1);
  assert.ok(baked instanceof Mesh&&baked.material instanceof MeshPhysicalMaterial&&baked.material.map instanceof DataTexture);
  assert.equal(baked.name,m.name);
  for(const key of ['position','normal','uv']){assert.deepEqual(baked.geometry.getAttribute(key).array,m.geometry.getAttribute(key).array,key);assert.equal(baked.geometry.getAttribute(key).itemSize,m.geometry.getAttribute(key).itemSize);}
  assert.deepEqual(baked.geometry.index!.array,m.geometry.index!.array);assert.equal(baked.geometry.index!.count,816);
  baked.updateMatrixWorld(true);m.updateMatrixWorld(true);assert.deepEqual(baked.matrixWorld.toArray(),m.matrixWorld.toArray());assert.deepEqual(baked.matrixWorld.toArray(),new Matrix4().toArray());
  for(const k of ['name','roughness','metalness','side','specularIntensity','ior','opacity','transparent','vertexColors','depthWrite'] as const)assert.equal(baked.material[k],m.material[k],k);
  assert.deepEqual(baked.material.color.toArray(),m.material.color.toArray());assert.deepEqual(baked.material.specularColor.toArray(),m.material.specularColor.toArray());
  const a=baked.material.map,e=m.material.map!;assert.equal(a.image.width,288);assert.equal(a.image.height,192);
  for(const k of ['name','wrapS','wrapT','magFilter','minFilter','colorSpace','flipY','generateMipmaps','mapping','format','type','unpackAlignment','channel','anisotropy','premultiplyAlpha'] as const)assert.equal(a[k],e[k],k);
  assert.equal(hash(a.image.data),'2ef8262ab5870ad33eb5dd8387c2b844832cccc60d8e498f139a630fe8ebbf94');
  baked.geometry.computeBoundingBox();m.geometry.computeBoundingBox();assert.deepEqual(baked.geometry.boundingBox,m.geometry.boundingBox);
  assert.ok(baked.geometry.boundingBox!.max.x-baked.geometry.boundingBox!.min.x>3.3,'pas le tas générique rocks');
 }finally{if(prior.self===undefined)delete g.self;else g.self=prior.self;if(prior.createImageBitmap===undefined)delete g.createImageBitmap;else g.createImageBitmap=prior.createImageBitmap;baked.material.map?.dispose();baked.material.dispose();baked.geometry.dispose();}
});
test('aucune ressource générique n’est substituée à la réserve, même en cas de panne GLB',()=>{
 const render=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.match(render,/shoreFox=makeReserveBasalteBaked\(\)/);
 assert.doesNotMatch(render,/shoreFox=mesh\(foliage\.rocks\)|shoreFox\.geometry=model\.parts\.rocks\.geometry/);
 assert.match(render,/shoreFox\.position\.set\(s\.shoal\.reserve\.x,worldHeight\(s\.seed,s\.shoal\.reserve\.x,s\.shoal\.reserve\.z\),s\.shoal\.reserve\.z\)/);
 assert.match(render,/shoreFox\.visible=s\.shoal\.reserve\.left>0&&detail==='visite'/);
});
test('relève réseau : refuse un GLB au même nom mais matière altérée',async()=>{
 const {makeReserveBasalte}=await import('../src/reserve-basalte-blender.ts');
 const changed=Buffer.from(raw),old='0.9200000166893005',at=changed.indexOf(old);assert.ok(at>=0);
 changed.write('0.8200000166893005',at);
 const g=globalThis as any,prev={self:g.self,createImageBitmap:g.createImageBitmap,ProgressEvent:g.ProgressEvent};g.self=g;g.ProgressEvent??=class ProgressEvent extends Event{constructor(type:string,init:object){super(type);Object.assign(this,init);}};g.createImageBitmap=async()=>({width:288,height:192});
 try{
  await assert.rejects(makeReserveBasalte('data:model/gltf-binary;base64,'+changed.toString('base64')),/empreinte/);
  const a=await makeReserveBasalte('data:model/gltf-binary;base64,'+raw.toString('base64'));assert.equal(a.model.name,'ReserveBasalte');a.dispose();
 }finally{if(prev.self===undefined)delete g.self;else g.self=prev.self;if(prev.createImageBitmap===undefined)delete g.createImageBitmap;else g.createImageBitmap=prev.createImageBitmap;if(prev.ProgressEvent===undefined)delete g.ProgressEvent;else g.ProgressEvent=prev.ProgressEvent;}
});
