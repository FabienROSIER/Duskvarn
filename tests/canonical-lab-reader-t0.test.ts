import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {installAlpineImageShim} from './alpine-image-shim.ts';
import {inspectHeroUpgradePack} from '../src/hero-upgrade-native.ts';
const api=async()=>{const m=await import('../src/canonical-lab-assets.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('canonical-lab-assets.ts'))return null;throw e;});assert.ok(m,'actual canonical GLTF reader required');return m;};
const files={hero:'naufrage.glb',boat:'canot.glb',axe:'hache.glb',upgrades:'heros-lisibilite-v2.glb',pic:'pic-carrier.glb',cape:'cape-doublee.glb'} as const;type Key=keyof typeof files;
const bytes=(k:Key)=>readFileSync(new URL('../src/assets/'+files[k],import.meta.url));
const urlOf=(b:Buffer)=>'data:model/gltf-binary;base64,'+b.toString('base64');
const data=(k:Key)=>urlOf(bytes(k)),urls=Object.fromEntries(Object.keys(files).map(k=>[k,data(k as Key)]));
const eventually=async(f:()=>boolean)=>{for(let i=0;i<100&&!f();i++)await new Promise(r=>setTimeout(r,5));assert.ok(f());};
test('real canonical reader verifies all six current .137 exact GLBs, real embedded images, rejects wrong bytes and mutated source mesh, retires only owned resources once',async()=>{const m=await api(),shim=installAlpineImageShim(),reader=m.createCanonicalLabReader({urls});try{assert.ok(m.isCanonicalLabReader(reader));assert.equal(m.isCanonicalLabReader({...reader}),false);
 for(const k of Object.keys(files) as Key[]){const start=shim.images.length,scene=await reader.load(k,data(k));assert.ok(reader.valid(scene,k,true));if(k==='upgrades')assert.ok(inspectHeroUpgradePack(scene),'.137 strict authored pack');assert.equal(reader.valid(scene.clone(),k,true),false);const other=k==='hero'?'boat':'hero';assert.equal(reader.valid(scene,other,true),false);assert.ok(shim.images.length>start);let mesh:T.Mesh|undefined;scene.traverse(o=>{if(!mesh&&o instanceof T.Mesh)mesh=o;});assert.ok(mesh);const uv=mesh.geometry.getAttribute('uv'),old=uv.getX(0);uv.setX(0,old+.01);assert.equal(reader.valid(scene,k,true),false);uv.setX(0,old);assert.ok(reader.valid(scene,k,true));const material=mesh.material;assert.ok(material instanceof T.MeshStandardMaterial);const roughness=material.roughness;material.roughness=roughness+.01;assert.equal(reader.valid(scene,k,false),false);material.roughness=roughness;assert.ok(reader.valid(scene,k,true));const texture=material.map;assert.ok(texture);const offset=texture.offset.x;texture.offset.x=offset+.01;assert.equal(reader.valid(scene,k,false),false);texture.offset.x=offset;assert.ok(reader.valid(scene,k,true));const original=mesh.geometry,foreign=new T.BufferGeometry(),foreignMaterial=new T.MeshStandardMaterial();let d1=0,d2=0,d3=0,d4=0,d5=0;original.addEventListener('dispose',()=>d1++);foreign.addEventListener('dispose',()=>d2++);material.addEventListener('dispose',()=>d3++);foreignMaterial.addEventListener('dispose',()=>d4++);texture.addEventListener('dispose',()=>d5++);mesh.geometry=foreign;mesh.material=foreignMaterial;assert.equal(reader.valid(scene,k,false),false);reader.dispose(scene);reader.dispose(scene);assert.equal(d1,1);assert.equal(d2,0);assert.equal(d3,1);assert.equal(d4,0);assert.equal(d5,1);assert.equal(reader.valid(scene,k,true),false);assert.ok(shim.images.slice(start).every(x=>x.closed===1));foreign.dispose();foreignMaterial.dispose();}
 const wrong=m.createCanonicalLabReader({urls:{hero:data('boat')}}),before=shim.images.length;await assert.rejects(wrong.load('hero',data('hero')),/attest|SHA|hash/i);assert.equal(shim.images.length,before);
 }finally{shim.restore();}});
test('actual canonical GLTF late parse is bounded and closes only its decoded image on expiry',async()=>{const m=await api(),shim=installAlpineImageShim(),delay=shim.deferNext(),reader=m.createCanonicalLabReader({urls,timeout:80});try{const p=reader.load('cape',data('cape'));await delay.reached;await assert.rejects(p,/délai|annul|timeout/i);delay.release();await eventually(()=>shim.images.some(x=>x.closed===1));assert.ok(shim.images.every(x=>x.closed===1));}finally{delay.release();shim.restore();}});
test('old B1 pack remains refused before image decode, despite authentic historical model',async()=>{const m=await api(),shim=installAlpineImageShim(),reader=m.createCanonicalLabReader();let accepted:T.Object3D|undefined;try{
 const old=readFileSync(new URL('../src/assets/heros-ameliorations.glb',import.meta.url));const before=shim.images.length;
 await assert.rejects(reader.load('upgrades',urlOf(old)).then(scene=>{accepted=scene;}),/attest|SHA|hash/i);assert.equal(shim.images.length,before);
 }finally{if(accepted)reader.dispose(accepted);shim.restore();}});
test('same-length edited .137 pack is rejected before image decode',async()=>{const m=await api(),shim=installAlpineImageShim(),reader=m.createCanonicalLabReader();try{
 const edited=Buffer.from(bytes('upgrades'));edited[edited.length-1]^=1;assert.equal(edited.length,bytes('upgrades').length);const before=shim.images.length;
 await assert.rejects(reader.load('upgrades',urlOf(edited)),/attest|SHA|hash/i);assert.equal(shim.images.length,before);
 }finally{shim.restore();}});
test('animation returned by real decoder is refused before proof and retires the actual decoded scene once',async()=>{
 const m=await api(),shim=installAlpineImageShim(),reader=m.createCanonicalLabReader();const originalParse=GLTFLoader.prototype.parseAsync;let decoded:T.Object3D|undefined,geometryDisposals=0,materialDisposals=0;
 // Diagnostic-only fault: preserve real GLTFLoader geometry/images; perturb only
 // the parse result animation count after the actual decode of authentic bytes.
 GLTFLoader.prototype.parseAsync=async function(data,path){const result=await originalParse.call(this,data,path);decoded=result.scene;const mesh=decoded.getObjectByName('CapeDoublee') as T.Mesh;assert.ok(mesh instanceof T.Mesh);mesh.geometry.addEventListener('dispose',()=>geometryDisposals++);(mesh.material as T.Material).addEventListener('dispose',()=>materialDisposals++);result.animations.push(new T.AnimationClip('unexpected diagnostic animation',1,[]));return result;};
 try{await assert.rejects(reader.load('cape',data('cape')),/animation/i);assert.ok(decoded);assert.equal(reader.valid(decoded,'cape',true),false);assert.deepEqual(reader.sourceMeshes(decoded),[]);reader.dispose(decoded);assert.equal(geometryDisposals,1);assert.equal(materialDisposals,1);assert.equal(shim.images.length,1);assert.equal(shim.images[0].closed,1);}
 finally{if(decoded&&reader.valid(decoded,'cape',false))reader.dispose(decoded);GLTFLoader.prototype.parseAsync=originalParse;shim.restore();}
});
