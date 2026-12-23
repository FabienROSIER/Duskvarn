import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Group,MeshStandardMaterial,Matrix4} from 'three';
import {makeWorkbench} from '../src/etabli-blender.ts';
import {makeAteliers} from '../src/ateliers-blender.ts';
import {atelierVariant,mountAtelierPart} from '../src/ateliers-display.ts';
const art=new URL('../art/da-public-2212/etabli-reprise/',import.meta.url);
const bytes=readFileSync(new URL('../src/assets/etabli.glb',import.meta.url)),size=bytes.readUInt32LE(12);
const d=JSON.parse(bytes.subarray(20,20+size).toString()),bin=bytes.subarray(28+size),p=d.meshes[0].primitives[0],a=p.attributes;
const h=(v:Buffer)=>createHash('sha256').update(v).digest('hex');
function block(i:number){const accessor=d.accessors[i],v=d.bufferViews[accessor.bufferView];assert.equal(accessor.byteOffset??0,0);assert.equal(v.byteStride,undefined);return bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength);}
test('Établi I repris : vraie sculpture des outils, planche préalable et atlas original réellement incorporé',()=>{
 assert.notEqual(h(block(a.POSITION)),'4cf4143b871959041b0018f7c90bfb6fb898806593315bc85f8c002056077340');
 assert.notEqual(h(block(a.NORMAL)),'c3186173212a3d015c4ce041695268c82497145c1ce6ee8d77137acd1c23788e');
 assert.equal(h(readFileSync(new URL('planche-originale.svg',art))),'ab43c2db20123118921b94e0fc0ce22244673dae618530ab95f2dd7a8421fc47');
 assert(existsSync(new URL('Etabli-Reprise.blend',art)));assert(existsSync(new URL('textures/albedo.png',art)));
 const im=d.images[0],v=d.bufferViews[im.bufferView];assert.equal(h(bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength)),h(readFileSync(new URL('textures/albedo.jpg',art))));
 assert(bytes.length<=175080);
});
test('Établi I repris : enveloppe, pivot, UV, triangles de table/planches et budget historique invariant',()=>{
 assert.deepEqual(d.nodes,[{mesh:0,name:'Workbench'}]);
 assert.equal(d.meshes.length,1);assert.equal(d.meshes[0].primitives.length,1);assert.equal(d.materials.length,1);assert.equal(d.images.length,1);
 assert.equal(d.skins?.length??0,0);assert.equal(d.animations?.length??0,0);assert.equal(d.accessors[p.indices].count,4860);assert.equal(d.accessors[a.POSITION].count,2974);
 assert.deepEqual(d.accessors[a.POSITION].min,[-1.0530661344528198,-.1179492175579071,-.5002858638763428]);
 assert.deepEqual(d.accessors[a.POSITION].max,[1.1419999599456787,1.3209999799728394,.5067784190177917]);
 // The actual sculpted non-planar tool quads can change export diagonals.
 // Keep source UV islands exactly (the same multiset of corner pairs), and
 // enforce ordered position/normal/UV triangle payload of untouched table
 // and prepared boards independently of vertex numbering in the GLB.
 const uv=block(a.TEXCOORD_0),pos=block(a.POSITION),nor=block(a.NORMAL),idx=block(p.indices),corners:string[]=[];
 for(let i=0;i<uv.length;i+=8)corners.push(uv.subarray(i,i+8).toString('hex'));
 assert.equal(h(Buffer.from(corners.sort().join(''))),'5cd8de70de921bb41bb0495c7846f27958bcb572b0aaf69243e316f1aefb22fa');
 const tris=(start:number,end:number)=>{const raw:Buffer[]=[];for(let t=start;t<end;t++)for(let j=0;j<3;j++){const i=idx.readUInt16LE((t*3+j)*2);raw.push(pos.subarray(i*12,i*12+12),nor.subarray(i*12,i*12+12),uv.subarray(i*8,i*8+8));}return h(Buffer.concat(raw));};
 assert.equal(tris(0,712),'371c9a1bf7d95735bd53b981c4f14d9e5d4760040c71e51bcc1fbc73eaf3b415');
 assert.equal(tris(976,1096),'47e9c021d88b3ff4a255577e055874db8f11d4172ae8e891c02e5b4a38062389');
 for(let i=0;i<idx.length;i+=2)assert(idx.readUInt16LE(i)<2974);
});
test('véritables modèles I et II : même pivot de pose/aperçu, II et caillebotis non remplacés',async t=>{
 Object.assign(globalThis,{self:globalThis,ProgressEvent:Event,createImageBitmap:async()=>({width:768,height:384})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const packBytes=readFileSync(new URL('../art/da-public-2212/ateliers/Ateliers.glb',import.meta.url));assert.equal(h(packBytes),'68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738');
 const url=(v:Buffer)=>'data:model/gltf-binary;base64,'+v.toString('base64');
 const bench=await makeWorkbench(url(bytes)),pack=await makeAteliers(url(packBytes));t.after(()=>{bench.dispose();pack.dispose();});
 const model=bench.model;assert.equal(model.name,'Workbench');assert.equal(model.geometry.index!.count,4860);
 const parts={bench:model,pack:pack.model};
 assert.equal(atelierVariant('etabli',false,parts).part,model);assert.equal(atelierVariant('etabli',true,parts).part,pack.model.WorkbenchII);
 assert.equal(atelierVariant('etabli',true,{bench:model}).label,'I provisoire');assert.equal(atelierVariant('caillebotis',true,parts).part,pack.model.Caillebotis);
 const solidRoot=new Group(),ghostRoot=new Group(),validity=new MeshStandardMaterial();
 for(const root of [solidRoot,ghostRoot]){root.position.set(3,.2,-9);root.rotation.y=Math.PI/4;}
 const solid=mountAtelierPart(solidRoot,undefined,model)!,ghost=mountAtelierPart(ghostRoot,undefined,model,validity)!;
 solidRoot.updateMatrixWorld(true);ghostRoot.updateMatrixWorld(true);
 assert.equal(solid.geometry,model.geometry);assert.equal(ghost.geometry,model.geometry);assert.equal(ghost.material,validity);assert.equal(solid.material,model.material);
 assert(solid.matrix.equals(new Matrix4()));assert(ghost.matrixWorld.equals(solid.matrixWorld));
 validity.dispose();
});
