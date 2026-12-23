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
