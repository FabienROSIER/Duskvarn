import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeWinchRivage as make} from '../src/treuil-rivage-baked.ts';
import {Mesh,type BufferGeometry} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
test('treuil, voile suspendue et caisse sont les trois vrais maillages Blender synchrones, disponibles avant transport',async()=>{
 const actual=make();
 for(const name of ['winch','sail','cargo'] as const){
  const mesh=scene.getObjectByName(name);assert.ok(mesh instanceof Mesh);const expected=mesh.geometry,g=actual[name];
  for(const a of ['position','normal','color']){
   const v=g.getAttribute(a),source=expected.getAttribute(a);assert.equal(v.itemSize,source.itemSize);assert.equal(v.normalized,source.normalized);assert.equal(v.array.constructor,source.array.constructor);
   assert.ok(Buffer.from(v.array.buffer,v.array.byteOffset,v.array.byteLength).equals(Buffer.from(source.array.buffer,source.array.byteOffset,source.array.byteLength)),name+' '+a);
  }
  assert.deepEqual(g.index!.array,expected.index!.array);g.computeBoundingBox();expected.computeBoundingBox();assert.deepEqual(g.boundingBox,expected.boundingBox);
 }
 assert.deepEqual(Object.values(actual).map(x=>x.index!.count/3),[1338,1328,488]);
});

test('les trois vrais volumes ne sont jamais reconstruits par le loader Rivage',()=>{
 const render=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.match(render,/stele:makeStele\(\),\.\.\.makeWinchRivage\(\)/);
 const targets=render.match(/const models=\{([\s\S]*?)\};/)?.[1]??'';assert.match(targets,/\.\.\.networkParts/);assert.doesNotMatch(targets,/\bbasket\s*:/);assert.doesNotMatch(targets,/\.\.\.dock|\b(winch|sail|cargo):/);
 assert.match(render,/canvas\.dataset\.treuilRivage='rivage'/);assert.doesNotMatch(render,/dataset\.treuilRivage='secours'/);
});
