import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const keys=['trunk','crown','stump','logs','rocks','reeds','berry','grass','shingle','basalt','bent'] as const;
const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
test('ressources et décor : géométries Rivage Blender synchrones au premier rendu, octets identiques au GLB',async()=>{
 const source=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.ok(source.includes('rivageBakedGeometry('),'le rendu initial utilise encore des proxies Clay');
 const {rivageBakedGeometry}=await import('../src/rivage-resources-baked.ts');
 for(const key of keys){
  const mesh=scene.getObjectByName(key);assert.ok(mesh instanceof Mesh);
  const actual=rivageBakedGeometry(key),expected=mesh.geometry;
  for(const name of ['position','normal','color']){
   const a=actual.getAttribute(name),b=expected.getAttribute(name);
   assert.equal(a.itemSize,b.itemSize,key+'/'+name);assert.equal(a.normalized,b.normalized,key+'/'+name);
   assert.deepEqual(a.array,b.array,key+'/'+name);
  }
  assert.deepEqual(actual.index!.array,expected.index!.array,key+'/index');
  actual.dispose();
 }
});

test('GLB résiduel runtime : les onze ressources synchrones ne sont plus transférées deux fois et les autres maillages restent identiques',async()=>{
 const loader=readFileSync(new URL('../src/rivage-blender.ts',import.meta.url),'utf8');
 assert.ok(loader.includes('rivage-restant.glb'),'le GLB réseau duplique encore les pièces synchrones');
 const compact=readFileSync(new URL('../src/assets/rivage-restant.glb',import.meta.url));
 assert.ok(compact.length<raw.length-190000);
 const res=await new GLTFLoader().parseAsync(Uint8Array.from(compact).buffer,'');
 for(const a of scene.children){
  if(keys.includes(a.name as typeof keys[number])){assert.equal(res.scene.getObjectByName(a.name),undefined);continue;}
  const b=res.scene.getObjectByName(a.name);assert.ok(a instanceof Mesh&&b instanceof Mesh,a.name);
  assert.deepEqual(b.position.toArray(),a.position.toArray());assert.deepEqual(b.quaternion.toArray(),a.quaternion.toArray());assert.deepEqual(b.scale.toArray(),a.scale.toArray());
  for(const name of ['position','normal','color']){
   const x=a.geometry.getAttribute(name),y=b.geometry.getAttribute(name);assert.equal(x.itemSize,y.itemSize);assert.equal(x.normalized,y.normalized);assert.deepEqual(x.array,y.array,a.name+'/'+name);
  }
  assert.deepEqual(a.geometry.index!.array,b.geometry.index!.array,a.name+'/index');
 }
 assert.equal(res.scene.children.length,scene.children.length-keys.length);
});
