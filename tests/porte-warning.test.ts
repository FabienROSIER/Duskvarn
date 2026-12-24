import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {newWorld,place,joinWall,canPlace,serialize,restore,act} from '../src/world.ts';
import {doorPlacementAdvice} from '../src/porte-warning.ts';
import {doorWitnessAssets} from '../src/porte-temoins.ts';
const wall={x:-16.3,z:13,a:0},worst={x:-15,z:11.7,a:3*Math.PI/2},other={...worst,a:Math.PI/2};
function fixture(){const s=newWorld(118);Object.assign(s.player,{x:-14.4,z:15.8});Object.assign(s.bag,{bois:100,pierre:30,fibre:30});assert.ok(place(s,'etabli',{x:-14.8,z:14.7},0).ok);return s;}
test('témoins liés aux vrais binaires, jamais au substitut',()=>{for(const [f,hash] of Object.entries(doorWitnessAssets))assert.equal(createHash('sha256').update(readFileSync(new URL('../src/assets/'+f,import.meta.url))).digest('hex'),hash);});
test('porte neuve, vrai L : avertissement et pivot même centre, légal et sans mutation',()=>{
 const s=fixture();assert.ok(place(s,'mur',wall,wall.a).ok);const raw=serialize(s);
 assert.ok(canPlace(s,'porte',worst,worst.a).ok);const a=doorPlacementAdvice(s,'porte',worst);assert.ok(a?.warning);assert.ok(a?.pivot);assert.equal(a.pivot.x,worst.x);assert.equal(a.pivot.z,worst.z);assert.equal(a.pivot.a,other.a);assert.ok(canPlace(s,'porte',a.pivot,a.pivot.a).ok);assert.equal(doorPlacementAdvice(s,'porte',other),null);assert.equal(serialize(s),raw);
});
test('ordre inverse, porte ancienne fermée ou ouverte ; aucun veto ni mutation historique',()=>{
 for(const open of [false,true]){const s=fixture();assert.ok(place(s,'porte',worst,worst.a).ok);if(open){Object.assign(s.player,{x:-16.2,z:11.7});assert.ok(act(s).ok);Object.assign(s.player,{x:-14.4,z:15.8});}
 const raw=serialize(s);const t=restore(raw)!;assert.ok(doorPlacementAdvice(t,'mur',wall)?.warning);assert.equal(doorPlacementAdvice(t,'mur',wall)?.pivot,null);assert.equal(serialize(t),raw);assert.ok(place(t,'mur',wall,wall.a).ok);assert.equal(serialize(restore(serialize(t))!),serialize(t));}
});
test('enceinte avec deux retours : ne suggère pas le pivot sans certificat libre',()=>{
 const s=fixture();assert.ok(place(s,'mur',wall,wall.a).ok);assert.ok(place(s,'mur',{x:-16.3,z:10.4},0).ok);assert.ok(place(s,'mur',{x:-17.6,z:11.7},Math.PI/2).ok);
 const raw=serialize(s);const a=doorPlacementAdvice(s,'porte',worst);assert.ok(a?.warning);assert.equal(a?.pivot,null);assert.equal(serialize(s),raw);assert.ok(canPlace(s,'porte',worst,worst.a).ok);
});
test('autres angles et pose hors portée : ne pas inventer un conflit',()=>{
 const s=fixture();assert.ok(place(s,'mur',wall,wall.a).ok);const raw=serialize(s);
 for(const a of [0,Math.PI]){const p=joinWall(s,{x:-13.7,z:13},a);assert.equal(doorPlacementAdvice(s,'porte',{...p,a}),null);}
 assert.equal(doorPlacementAdvice(s,'porte',{x:500,z:500,a:0}),null);assert.equal(serialize(s),raw);
});
test('coins miroir 90°, 135°, 180° : aucune alerte lointaine inventée',()=>{
 const s=newWorld(118);Object.assign(s.player,{x:-14.4,z:15.8});Object.assign(s.bag,{bois:100,pierre:30,fibre:30});assert.ok(place(s,'etabli',{x:-13,z:15.6},0).ok);assert.ok(place(s,'mur',wall,wall.a).ok);const raw=serialize(s);
 for(const t of [Math.PI/4,-Math.PI/4,0,Math.PI/2])for(const a of [t,t+Math.PI]){
  const p=joinWall(s,{x:-15+1.3*Math.cos(t),z:13+1.3*Math.sin(t)},a);assert.ok(canPlace(s,'porte',p,a).ok);assert.equal(doorPlacementAdvice(s,'porte',{...p,a}),null);
 }
 assert.equal(serialize(s),raw);
});
test('les couples témoins correspondent directement à des triangles des GLB exportés',async()=>{
 const {doorWitnessPairs}=await import('../src/porte-temoins.ts');
 function triangles(f:string,name:string){
  const b=readFileSync(new URL('../src/assets/'+f,import.meta.url)),len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len).toString()),binary=28+len;
  const mesh=j.meshes[j.nodes.find((n:any)=>n.name===name).mesh].primitives[0];
  const accessor=(n:number)=>{const a=j.accessors[n],v=j.bufferViews[a.bufferView];return {a,v,base:binary+(v.byteOffset??0)+(a.byteOffset??0)};};
  const {a:pa,v:pv,base:po}=accessor(mesh.attributes.POSITION),{a:ia,base:io}=accessor(mesh.indices);
  assert.equal(pa.componentType,5126);assert.ok(ia.componentType===5123||ia.componentType===5125);
  const vertices=Array.from({length:pa.count},(_,i)=>[0,4,8].map(k=>b.readFloatLE(po+i*(pv.byteStride??12)+k)));
  const idx=(i:number)=>ia.componentType===5123?b.readUInt16LE(io+i*2):b.readUInt32LE(io+i*4);
  return Array.from({length:ia.count/3},(_,i)=>[0,1,2].map(k=>vertices[idx(i*3+k)]));
 }
 const actual=[triangles('mur.glb','Wall'),triangles('construction-bois.glb','DoorLeaf')];
 for(const pair of doorWitnessPairs)for(const i of [0,1])assert.ok(actual[i].some(tri=>pair[i].every(p=>tri.some(q=>p.every((x,k)=>Math.abs(x-q[k])<1e-6)))),'chaque triangle témoin existe dans le maillage original');
});
