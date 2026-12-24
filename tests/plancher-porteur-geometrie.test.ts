import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {frame} from '../src/solides.ts';
import {SQUARE_WALK_SURFACE,SLAT_BANDS,crateContact,floorSurface,supportFor,validateSupportGraph} from '../src/construction-support.ts';
const ground=()=>2;
const floor={id:'pose-1',kind:'caillebotis',x:10,z:12,a:0,floorBearing:true as const};
const crate={id:'pose-2',kind:'casier',x:10,z:12,a:0,support:{floors:['pose-1']}};
function faces(path:string,hash:string,mesh:number,y:number){
 const b=readFileSync(new URL('../'+path,import.meta.url));
 assert.equal(createHash('sha256').update(b).digest('hex'),hash);
 const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString()),data=b.subarray(28+n);
 const node=j.nodes.find((v:any)=>v.mesh===mesh);
 assert.deepEqual(node.translation??[0,0,0],[0,0,0]); assert.deepEqual(node.rotation??[0,0,0,1],[0,0,0,1]); assert.deepEqual(node.scale??[1,1,1],[1,1,1]);
 const p=j.meshes[mesh].primitives[0];
 function read(i:number){const a=j.accessors[i],v=j.bufferViews[a.bufferView],off=(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??(a.type==='VEC3'?12:a.componentType===5125?4:2);return Array.from({length:a.count},(_,k)=>{const s=off+k*stride;return a.type==='VEC3'?[data.readFloatLE(s),data.readFloatLE(s+4),data.readFloatLE(s+8)]:[a.componentType===5125?data.readUInt32LE(s):data.readUInt16LE(s)];});}
 const vs=read(p.attributes.POSITION),ids=read(p.indices).flat();
 return Array.from({length:ids.length/3},(_,k)=>ids.slice(k*3,k*3+3).map(i=>vs[i])).filter(t=>t.every(v=>Math.abs(v[1]-y)<1e-6));
}
test('surface et patins proviennent des vraies faces horizontales des GLB',()=>{
 const top=faces('art/da-public-2212/ateliers/Ateliers.glb','68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738',1,.1124);
 const bands=[...new Set(top.map(t=>[Math.min(...t.map(v=>v[2])),Math.max(...t.map(v=>v[2]))].map(n=>n.toFixed(5)).join(',')))].sort((a,b)=>parseFloat(a)-parseFloat(b));
 assert.equal(top.length,16);assert.deepEqual(SLAT_BANDS.map(b=>b.map(n=>n.toFixed(5)).join(',')),bands);
 assert.equal(SQUARE_WALK_SURFACE.maxX,.749); assert.equal(SQUARE_WALK_SURFACE.minZ,-.71535);
 const bottom=faces('src/assets/casier.glb','1d390d0f0e26e17bf564ccbf743659cd8112d75ac609c3e36e9669c1bee8bdf4',0,0);
 assert.equal(bottom.length,12);assert.ok(crateContact(crate,floor).every(v=>v.area>.05&&v.bands>=3));
});
test('surface réelle orientée et encastrement complet, pas carré logique',()=>{
 for(const a of [0,Math.PI/4,Math.PI/2,3*Math.PI/4,-Math.PI/4,Math.PI]){
   const f={...floor,a},local=frame(f,-a),pose=(x:number,z:number)=>{const p=local.normal(x,z);return {...crate,x:f.x+p.x,z:f.z+p.z,a};};
   assert.equal(floorSurface(f,ground)?.level,2.1124);
   assert.equal(supportFor('casier',pose(.190,0),[f],ground,['pose-1']).ok,true);
   assert.equal(supportFor('casier',pose(.192,0),[f],ground,['pose-1']).ok,false);
   assert.equal(supportFor('casier',pose(0,.312),[f],ground,['pose-1']).ok,false);
   assert.equal(supportFor('casier',pose(0,0),[{...f,angleSol:60}],ground,['pose-1']).ok,false);
 }
});
test('graphe ordonné ou non, sec, pente stricte et pas de données étrangères',()=>{
 assert.equal(validateSupportGraph([crate,floor],ground),true);
 assert.equal(validateSupportGraph([crate,{...floor,floorBearing:undefined}],ground),false);
 assert.equal(validateSupportGraph([{...crate,support:{floors:['pose-1'],y:99}},floor],ground),false);
 assert.equal(validateSupportGraph([{...crate,support:{floors:['pose-1','pose-1']}},floor],ground),false);
 assert.equal(validateSupportGraph([crate,floor],(x)=>x>10.2?2.1:2),false);
 assert.equal(validateSupportGraph([crate,floor],()=>.35),false);
});
