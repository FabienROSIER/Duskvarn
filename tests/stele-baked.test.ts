import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeStele} from '../src/stele-baked.ts';
const raw=readFileSync(new URL('../src/assets/rivage.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
const expected=scene.getObjectByName('stele');assert.ok(expected instanceof Mesh);
test('la stèle synchrone est le vrai maillage Blender original avant toute requête du Rivage',async()=>{
 const g=makeStele(),want=expected.geometry;
 for(const a of ['position','normal','color']){
  const actual=g.getAttribute(a),source=want.getAttribute(a);
  assert.equal(actual.itemSize,source.itemSize);assert.equal(actual.normalized,source.normalized);
  assert.equal(actual.array.constructor,source.array.constructor);
  assert.ok(Buffer.from(actual.array.buffer,actual.array.byteOffset,actual.array.byteLength).equals(Buffer.from(source.array.buffer,source.array.byteOffset,source.array.byteLength)),a);
 }
 assert.deepEqual(g.index!.array,want.index!.array);
 g.computeBoundingBox();want.computeBoundingBox();assert.deepEqual(g.boundingBox,want.boundingBox);assert.equal(g.index!.count/3,680);
 g.dispose();
});

test('la stèle n’est pas reconstruite par le loader Rivage',()=>{
 const render=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.match(render,/stele:makeStele\(\)/);assert.doesNotMatch(render,/stele\.shape\(/);const targets=render.match(/const models=\{([\s\S]*?)\};/)?.[1]??'';assert.match(targets,/\.\.\.networkParts/);assert.doesNotMatch(targets,/\bbasket\s*:/);assert.doesNotMatch(targets,/\.\.\.dock|\bstele:/);
});
