import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Vector3,MeshStandardMaterial,SkinnedMesh} from 'three';
import {makeBlenderFend} from '../src/fend-sel-blender.ts';
const dir=new URL('../art/da-public-2212/fend-reprise/',import.meta.url);
const bytes=readFileSync(new URL('../src/assets/fend-sel.glb',import.meta.url)),size=bytes.readUInt32LE(12);
const d=JSON.parse(bytes.subarray(20,20+size).toString()),bin=bytes.subarray(28+size);
const p=d.meshes[0].primitives[0],attrs=p.attributes;
const h=(v:Buffer|string)=>createHash('sha256').update(v).digest('hex');
function block(i:number){const a=d.accessors[i],v=d.bufferViews[a.bufferView];assert.equal(a.byteOffset??0,0);assert.equal(v.byteStride,undefined);return bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength);}
function canon(x:any):string{return x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canon).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';}
test('Fend-Sel repris : vrai volume distinct, planche originale, atlas incorporé mat sans signal lumineux',()=>{
 assert.notEqual(h(block(attrs.POSITION)),'89d91c2580b7d2ec20e248aba839b8902658ba5c0d4adb69c99017f4b6a19c79');
 assert.notEqual(h(block(attrs.NORMAL)),'f3674aa23a3d45b2788e7927ec8cc2896319061b98e11df0ab9300de5173b47d');
 assert.equal(h(readFileSync(new URL('planche-originale.svg',dir))),'07cfc413c53ef7a4cd954b621dbaa7a73317bbbd7fdb130be8ee34751b719222');
 for(const name of ['Fend-Sel-Reprise.blend','textures/albedo.png','textures/albedo.jpg','textures/orm.png'])assert(existsSync(new URL(name,dir)));
 for(const im of d.images){const v=d.bufferViews[im.bufferView],f=im.mimeType==='image/jpeg'?'albedo.jpg':'orm.png';assert.equal(h(bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength)),h(readFileSync(new URL('textures/'+f,dir))));}
 assert(bytes.length<=300000);
 const m=d.materials[0];assert.equal(m.emissiveTexture,undefined);assert.deepEqual(m.emissiveFactor??[0,0,0],[0,0,0]);assert.equal(m.extensions?.KHR_materials_emissive_strength,undefined);assert.equal(m.extensions?.KHR_materials_unlit,undefined);
});
test('Fend-Sel repris : AABB, topologie, poids, joints, inverse bind matrices, UV et ancres à l’octet près',()=>{
 assert.equal(d.meshes.length,1);assert.equal(d.meshes[0].primitives.length,1);assert.equal(d.materials.length,1);assert.equal(d.images.length,2);assert.equal(d.animations?.length??0,0);
 assert.equal(d.accessors[p.indices].count,10392);assert.equal(d.accessors[attrs.POSITION].count,4270);
 assert.deepEqual(d.accessors[attrs.POSITION].min,[-1.5130000114440918,0,-.9990000128746033]);
 assert.deepEqual(d.accessors[attrs.POSITION].max,[1.5130000114440918,1.719619870185852,1.6222878694534302]);
 assert.equal(h(canon(d.nodes)),'c576aa8e8701c92a2c07bbb14b978ed22a76ce10a65337bddaea4f3bc8320682');
 assert.deepEqual(d.skins,[{inverseBindMatrices:6,joints:[24,11,0,1,2,6,5,3,4,10,9,7,8,14,13,12,17,16,15,20,19,18,23,22,21],name:'FendSel_Rig'}]);
 assert.equal(h(block(6)),'a608d79f41771583a90d6f16a277e5f58b5bb884c4af08cfd7f3ec070450132a');
 assert.equal(h(block(attrs.JOINTS_0)),'c67a9544e109574593ca1a8299eca145f0f7ea0a7dc2c31f4cc8379c70641160');
 assert.equal(h(block(attrs.WEIGHTS_0)),'a25674062f9e039d88f830ce3d72cdce865dbb23557ce979b519ff62702fc1f1');
 assert.equal(h(block(attrs.TEXCOORD_0)),'6ea29ff4c77aee766448809bb1855f2e64e45fab6b72a68e4c5fd75bcc79fde7');
 assert.equal(h(block(p.indices)),'ca827efd46f37fc9de0ee9dd649b74da82308d7e9ff1cb822589bc189fbc395b');
 const w=block(attrs.WEIGHTS_0);for(let i=0;i<w.length;i+=4)assert.equal(w[i]+w[i+1]+w[i+2]+w[i+3],255);
});
test('le vrai modèle Fend-Sel livré prend ses poses et garde ses quatre ancrages, sans émission',async t=>{
 Object.assign(globalThis,{self:globalThis,ProgressEvent:Event,createImageBitmap:async()=>({width:512,height:512})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const a=await makeBlenderFend('data:model/gltf-binary;base64,'+bytes.toString('base64'));t.after(()=>a.dispose());
 assert.equal(a.triangles,3464);
 const point=(name:string)=>a.scene.getObjectByName(name)!.getWorldPosition(new Vector3()),names=['Sole_FL','Sole_FR','Sole_BL','Sole_BR'];
 const base=names.map(point),anchor=point('Anchor'),width=point('Plate_L').distanceTo(point('Plate_R'));
 let skins=0;a.scene.traverse(ob=>{if(ob instanceof SkinnedMesh){skins++;assert(ob.material instanceof MeshStandardMaterial);assert.equal(ob.material.emissive.getHex(),0);assert.equal(ob.material.emissiveMap,null);}});assert.equal(skins,1);
 a.update('alerte',.25,true);assert(point('Plate_L').distanceTo(point('Plate_R'))>width+.15);
 for(let i=0;i<names.length;i++)assert(point(names[i]).distanceTo(base[i])<1e-7);
 for(const phase of ['charge','fuite','traque'] as const){a.update(phase,.24,true);assert(point('Anchor').distanceTo(anchor)<1e-7);for(let i=0;i<names.length;i++)assert(point(names[i]).distanceTo(base[i])<1e-7);}
 assert(Math.abs(point('Plate_L').distanceTo(point('Plate_R'))-width)<1e-7);
});
