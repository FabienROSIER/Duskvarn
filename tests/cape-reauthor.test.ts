import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Bone,Mesh,MeshStandardMaterial,Matrix4,Vector3} from 'three';
import {makeBlenderHero} from '../src/heros-blender.ts';
import {actionPose} from '../src/hero-action.ts';
import {makeSkiff,animateSkiff} from '../src/skiff-visual.ts';
const dir=new URL('../art/da-public-2212/cape-reprise/',import.meta.url);
const bytes=readFileSync(new URL('../src/assets/cape-doublee.glb',import.meta.url)),size=bytes.readUInt32LE(12);
const json=JSON.parse(bytes.subarray(20,20+size).toString()),bin=bytes.subarray(28+size);
const p=json.meshes[0].primitives[0],attrs=p.attributes;
function sha(v:Buffer){return createHash('sha256').update(v).digest('hex');}
function block(i:number){const a=json.accessors[i],v=json.bufferViews[a.bufferView];assert.equal(a.byteOffset??0,0);assert.equal(v.byteStride,undefined);return bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength);}
test('cape reprise : vraie sculpture, atlas original embarqué, planche antérieure et budget maîtrisé',()=>{
 assert.notEqual(sha(block(attrs.POSITION)),'c9eef6c083fcbb4502d18b0c5fa2849a2f2d6c77c7cafd7caf17086c5b935c87');
 assert.notEqual(sha(block(attrs.NORMAL)),'2acbd30f9743f6d06033581a59e851ccc3eca9badbdc0cb397ebb31bf74fbf22');
 assert.equal(sha(readFileSync(new URL('planche-originale.svg',dir))),'87bff8572d5b0844a16aafa42bb8fc8625137c23918528f100658be6dc6fbe44');
 assert(existsSync(new URL('Cape-Reprise.blend',dir)));
 const source=readFileSync(new URL('textures/cape-atlas.jpg',dir)),im=json.images[0],v=json.bufferViews[im.bufferView];
 assert.equal(sha(bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength)),sha(source));
 assert(existsSync(new URL('textures/cape-atlas.png',dir)));
 assert(bytes.length<=30000);
});
test('cape reprise : nom, pivot identité, UV et indices historiques ; un seul mesh 672 triangles',()=>{
 assert.deepEqual(json.nodes,[{mesh:0,name:'CapeDoublee'}]);assert.equal(json.meshes.length,1);assert.equal(json.meshes[0].primitives.length,1);
 assert.equal(json.materials.length,1);assert.equal(json.images.length,1);assert.equal(json.animations?.length??0,0);assert.equal(json.skins?.length??0,0);
 assert.equal(json.accessors[p.indices].count,2016);assert.equal(json.accessors[attrs.POSITION].count,464);
 assert.equal(sha(block(attrs.TEXCOORD_0)),'c77e11004105091b2770c7eafb93e6094857c6eb77fc2cdb69c2252de86f4a8a');
 assert.equal(sha(block(p.indices)),'757b74bfb47e81550ff191191412efd536e938cf16ed6da2c458ee6097854ac1');
 const a=json.accessors[attrs.POSITION];assert(a.min[0]>=-.52&&a.max[0]<=.52);
 assert(a.min[1]>=1.43&&a.max[1]<=1.94);assert(a.min[2]>=-.29&&a.max[2]<=.34);
});
test('le vrai GLB cape suit Spine et ne change ni Grip_R, ni semelles, ni poses; aucune requête sans équipement',async t=>{
 const previousFetch=globalThis.fetch;let count=0;Object.assign(globalThis,{self:globalThis,ProgressEvent:Event,createImageBitmap:async()=>({width:256,height:128})});
 globalThis.fetch=async(input,init)=>{
   const url=typeof input==='string'?input:input instanceof URL?input.href:input.url;
   if(url.endsWith('/assets/cape-doublee.glb')){count++;return new Response(bytes);}
   return previousFetch(input,init);
 };
 t.after(()=>{globalThis.fetch=previousFetch;Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const heroUrl='data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/naufrage.glb',import.meta.url)).toString('base64');
 const a=await makeBlenderHero(heroUrl,()=>0),b=await makeBlenderHero(heroUrl,()=>0);
 t.after(()=>{a.disposeTools();b.disposeTools();});
 const base={x:0,y:0,z:0,heading:0,zone:'home',dt:1/60,speed:0,reduced:false,armed:false,elapsed:0};
 a.update({...base,equippedCape:false});assert.equal(count,0);assert.equal(a.capeVisible,false);
 a.update({...base,equippedCape:true});
 for(let n=0;n<100&&!a.scene.getObjectByName('CapeDoublee');n++)await new Promise(r=>setTimeout(r,5));
 const mesh=a.scene.getObjectByName('CapeDoublee');assert(mesh instanceof Mesh);assert(mesh.material instanceof MeshStandardMaterial&&mesh.material.map);
 assert.equal(count,1);const spine=a.scene.getObjectByName('Spine');assert(spine instanceof Bone);
 const mount=mesh.parent!.parent!;assert.equal(mount.parent,spine);assert.equal(mount.matrixAutoUpdate,false);
 const fixed=mount.matrix.clone();
 const boat=makeSkiff();animateSkiff(boat,.45,4.7,0);
 const seated={...base,seat:boat.group,oars:boat.oars,stroke:boat.stroke};
 for(const [i,frame] of [base,{...base,x:0,z:.08,elapsed:.08,speed:4.7},{...base,z:.16,elapsed:.16,speed:4.7},{...base,action:actionPose({kind:'chop',start:0},.22)},seated].entries()){
  a.update({...frame,equippedCape:true});b.update({...frame,equippedCape:false});
  a.scene.updateMatrixWorld(true);b.scene.updateMatrixWorld(true);assert(a.capeVisible);assert(mount.matrix.equals(fixed));
  const expected=new Matrix4().multiplyMatrices(spine.matrixWorld,fixed);for(let k=0;k<16;k++)assert.ok(Math.abs(mount.matrixWorld.elements[k]-expected.elements[k])<1e-7);
  for(const name of ['Grip_R','Grip_L','Sole_R','Sole_L'])assert.ok(a.scene.getObjectByName(name)!.getWorldPosition(new Vector3()).distanceTo(b.scene.getObjectByName(name)!.getWorldPosition(new Vector3()))<1e-7,'phase '+i+' '+name);
 }
 a.update({...base,equippedCape:false});assert.equal(a.capeVisible,false);assert.equal(count,1);
});
