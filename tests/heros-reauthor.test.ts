import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
const bytes=readFileSync(new URL('../src/assets/naufrage.glb',import.meta.url));
const h=(v:Buffer|string)=>createHash('sha256').update(v).digest('hex');
const size=bytes.readUInt32LE(12);
const d=JSON.parse(bytes.subarray(20,20+size).toString());
const bin=bytes.subarray(28+size);
const a=d.meshes[0].primitives[0].attributes;
function block(i:number){const accessor=d.accessors[i],v=d.bufferViews[accessor.bufferView];assert.equal(accessor.byteOffset??0,0);assert.equal(v.byteStride,undefined);return bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength);}
function canon(x:any):string{return x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canon).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';}
const dir=new URL('../art/da-public-2212/naufrage-reprise/',import.meta.url);
test('Naufragé repris : vrai volume différent, même enveloppe, planche originale et asset Blender éditable',()=>{
 assert.notEqual(h(block(a.POSITION)),'973d9d7d56e456b8481f1fa945a2788232cdb252fb5f6441ef0401c7d73d29af');
 assert.notEqual(h(block(a.NORMAL)),'5bf20104b16550925cfbf13763d26599f9065391b6c4a702851deb9d679391cd');
 assert.equal(h(readFileSync(new URL('planche-originale.svg',dir))),'5393e0a445c72edacca2ceaa9e6a17cb120a7b8267dbea2be2be71b588daf75e');
 for(const file of ['Naufrage-Reprise.blend','textures/albedo.png','textures/albedo.jpg','textures/orm.png'])assert(existsSync(new URL(file,dir)),file);
 assert.deepEqual(d.accessors[a.POSITION].min,[-.6330000162124634,0,-.48899999260902405]);
 assert.deepEqual(d.accessors[a.POSITION].max,[.6330000162124634,2.3469998836517334,.3440000116825104]);
 assert(bytes.length<=400000);
 assert.equal(d.meshes.length,1);assert.equal(d.materials.length,1);assert.equal(d.images.length,2);
 for(const im of d.images){const view=d.bufferViews[im.bufferView];const embedded=bin.subarray(view.byteOffset??0,(view.byteOffset??0)+view.byteLength);const file=im.mimeType==="image/jpeg"?"albedo.jpg":"orm.png";assert.equal(h(embedded),h(readFileSync(new URL("textures/"+file,dir))));}
 assert.equal(d.accessors[d.meshes[0].primitives[0].indices].count,14532);
 assert.equal(d.accessors[a.POSITION].count,4914);assert.equal(d.animations?.length??0,0);
});
test('Naufragé repris : squelette transformé zéro, ancres, matrices inverse bind, poids, UV et indices à l’octet près',()=>{
 assert.equal(h(canon(d.nodes)),'eda4d2f953df92978829b75b773b3f152a87505af6cb0eeda46811f383b1bd06');
 assert.deepEqual(d.skins,[{inverseBindMatrices:6,joints:[19,10,0,1,5,4,3,2,9,8,7,6,14,13,12,11,18,17,16,15],name:'Naufrage_Rig'}]);
 assert.equal(h(block(6)),'a632bc9135485dc396657e15dac0684c53200fd5e4a895bbbd90a271b1b90aa8');
 assert.equal(h(block(a.JOINTS_0)),'990479a3d1139027fa6ea1417141658c2a559e539c5912e59e05d9fa2fc1c7b8');
 assert.equal(h(block(a.WEIGHTS_0)),'8772e95fa12170208e8bdca34e6cd63be365afdaf2fa4a4c9ec256af3d4df09b');
 assert.equal(h(block(a.TEXCOORD_0)),'a62f07eb52db0ae722091cd57bd855e8724a503dffddcc0f77264ca369980ea0');
 assert.equal(h(block(d.meshes[0].primitives[0].indices)),'c64b6a00199019599e64de6bab3a84511b9e497530a8e1b0dbda958fd0c52609');
 assert.equal(a.JOINTS_1,undefined);assert.equal(a.WEIGHTS_1,undefined);
 const w=block(a.WEIGHTS_0);for(let i=0;i<w.length;i+=4)assert.equal(w[i]+w[i+1]+w[i+2]+w[i+3],255);
});
