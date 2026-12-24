import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {makeShoalVisual} from '../src/shoal-visual.ts';
import {rivageBakedGeometry} from '../src/rivage-resources-baked.ts';

const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
const jsonLen=raw.readUInt32LE(12),gltf=JSON.parse(raw.subarray(20,20+jsonLen).toString());
const bin=raw.subarray(28+jsonLen);
const sha=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
function glbAccessor(name:'basalt'|'bent',key:string){
 const mesh=gltf.meshes.find((m:{name:string})=>m.name===name);
 assert.ok(mesh);const primitive=mesh.primitives[0];
 const a=gltf.accessors[key==='index'?primitive.indices:primitive.attributes[key]],v=gltf.bufferViews[a.bufferView];
 assert.equal(a.byteOffset??0,0);assert.equal(v.byteStride,undefined);
 return {a,bytes:bin.subarray(v.byteOffset,v.byteOffset+v.byteLength)};
}
function batch(group:T.Group,name:string){
 const m=group.getObjectByName(name);
 assert.ok(m instanceof T.InstancedMesh,name);
 return m;
}
const names=['Basalte ébréché','Herbes couchées vers le sud'] as const;
const keys=['basalt','bent'] as const;
function exactGeometry(actual:T.BufferGeometry,name:'basalt'|'bent'){
 for(const [attr,key] of [['position','POSITION'],['normal','NORMAL'],['color','COLOR_0'],['index','index']]){
   const a=attr==='index'?actual.index:actual.getAttribute(attr),expected=glbAccessor(name,key);
   assert.ok(a instanceof T.BufferAttribute);
   assert.equal(a.count,expected.a.count,attr+' exact Blender count');
   assert.equal(a.normalized,!!expected.a.normalized,attr+' exact Blender normalization');
   assert.equal(sha(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)),sha(expected.bytes),attr+' exact Blender accessor');
 }
}
test('Goulet : l’appel de visite sans injection monte exclusivement les vrais accessors Blender',()=>{
 // A return to procedural CylinderGeometry / hand-created tuft, even with the same bounds
 // and triangle budget, must fail against independent original Rivage GLB bytes.
 const g=makeShoalVisual(42,'visite');
 for(let i=0;i<keys.length;i++)exactGeometry(batch(g,names[i]).geometry,keys[i]);
});
test('Goulet : une paire authentique explicite garde exactement les placements du défaut',()=>{
 const original={basalt:rivageBakedGeometry('basalt'),bent:rivageBakedGeometry('bent')};
 const direct=makeShoalVisual(233,'visite',original),implicit=makeShoalVisual(233,'visite');
 for(let i=0;i<names.length;i++){
  assert.equal(batch(direct,names[i]).geometry,original[keys[i]],'retain exact borrowed geometry');
  assert.deepEqual(batch(direct,names[i]).instanceMatrix.array,batch(implicit,names[i]).instanceMatrix.array);
 }
});
test('Goulet : une paire manquante ou géométrie fausse ne rend aucun décor physique, le relief reste',()=>{
 const original={basalt:rivageBakedGeometry('basalt'),bent:rivageBakedGeometry('bent')};
 const proxy=new T.BoxGeometry(1,1,1);
 const corrupt=original.bent.clone();const pos=corrupt.getAttribute('position');pos.setX(0,pos.getX(0)+.001);
 const bad=[{basalt:proxy,bent:original.bent},{basalt:original.basalt} as unknown as typeof original,{basalt:original.basalt,bent:corrupt}];
 for(const models of bad){
  const group=makeShoalVisual(233,'visite',models);
  assert.ok(group.getObjectByName('Goulet noir / relief') instanceof T.Mesh);
  for(const name of names)assert.equal(Boolean(group.getObjectByName(name)),false,name);
 }
 proxy.dispose();corrupt.dispose();
});

test('Goulet : les géométries du défaut ont un propriétaire par vue et ne peuvent pas corrompre une future visite',()=>{
 const first=makeShoalVisual(42,'visite'),second=makeShoalVisual(42,'visite');
 const a=batch(first,names[0]).geometry,b=batch(second,names[0]).geometry;
 assert.notEqual(a,b);const pos=a.getAttribute('position');pos.setX(0,pos.getX(0)+.001);a.dispose();
 exactGeometry(b,keys[0]);
 exactGeometry(batch(makeShoalVisual(42,'visite'),names[0]).geometry,keys[0]);
});
