import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {selectFours,foursParts} from '../src/fours-modele.ts';
const bytes=readFileSync(new URL('../src/assets/fours-cloches.glb',import.meta.url));
const len=bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,20+len));
function read(i:number){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],n=({SCALAR:1,VEC2:2,VEC3:3} as Record<string,number>)[a.type];
  const size=a.componentType===5123?2:4,read=a.componentType===5126?'readFloatLE':a.componentType===5123?'readUInt16LE':'readUInt32LE';
  const base=28+len+(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??n*size;
  return Array.from({length:a.count},(_,j)=>Array.from({length:n},(_,k)=>bytes[read](base+j*stride+k*size)));
}
function fixture(){
  const scene=new T.Scene(),atlas=new T.Texture(),mat=new T.MeshStandardMaterial({map:atlas});
  for(const node of doc.nodes){
    const p=doc.meshes[node.mesh].primitives[0],g=new T.BufferGeometry();
    for(const [a,i] of [['position',p.attributes.POSITION],['normal',p.attributes.NORMAL],['uv',p.attributes.TEXCOORD_0]] as const){
      const values=read(i);g.setAttribute(a,new T.Float32BufferAttribute(values.flat(),values[0].length));
    }
    g.setIndex(read(p.indices).flat());
    const m=new T.Mesh(g,mat);m.name=node.name;scene.add(m);
  }
  return scene;
}
test('les quatorze maillages Blender des Fours ont un seul atlas, des pivots identités et des empreintes prévues',()=>{
  assert.equal(doc.nodes.length,14);assert.equal(doc.meshes.length,14);assert.equal(doc.materials.length,1);assert.equal(doc.images.length,1);
  assert.deepEqual(Object.keys(foursParts).sort(),doc.nodes.map((n:any)=>n.name).sort());
  assert.equal(doc.materials[0].pbrMetallicRoughness.baseColorTexture.index,0);assert.equal(doc.materials[0].emissiveTexture,undefined);
  let cost=0;
  for(const n of doc.nodes){
    assert.deepEqual(n.translation??[0,0,0],[0,0,0]);assert.deepEqual(n.rotation??[0,0,0,1],[0,0,0,1]);assert.deepEqual(n.scale??[1,1,1],[1,1,1]);
    const mesh=doc.meshes[n.mesh];assert.equal(mesh.primitives.length,1);
    const p=mesh.primitives[0];assert.equal(p.material,0);
    const pos=read(p.attributes.POSITION),uv=read(p.attributes.TEXCOORD_0),normal=read(p.attributes.NORMAL);
    assert.ok(uv.every(uv=>uv.every(x=>Number.isFinite(x)&&x>0&&x<1)));
    assert.equal(pos.length,uv.length);assert.equal(pos.length,normal.length);
    cost+=doc.accessors[p.indices].count/3;
  }
  assert.ok(cost<3000);
  assert.ok(selectFours(fixture()));
});
test('refuse chaque pièce déplacée/manquante/dupliquée, texture étrangère, UV ou géométrie invalide',()=>{
  for(const invalid of ['pivot','manquant','dupliqué','texture','uv','taille','triangle','nan']){
    const scene=fixture(),m=scene.getObjectByName('FootStem') as T.Mesh;
    if(invalid==='pivot')m.position.y=.12;
    if(invalid==='manquant')m.removeFromParent();
    if(invalid==='dupliqué')scene.add(m.clone());
    if(invalid==='texture')m.material=(m.material as T.Material).clone();
    if(invalid==='uv')m.geometry.deleteAttribute('uv');
    if(invalid==='taille')m.geometry.scale(1,1.3,1);
    if(invalid==='triangle')m.geometry.setIndex([0,1,2]);
    if(invalid==='nan')m.geometry.getAttribute('position').setX(0,NaN);
    assert.equal(selectFours(scene),null,invalid);
  }
});
test('la plaque de sabot a le plan de contact y=0 et la tige croît exactement de 0 à 1 m',()=>{
  const models=selectFours(fixture())!;
  const plate=models.FootPlate.geometry.boundingBox!,stem=models.FootStem.geometry.boundingBox!;
  assert.ok(Math.abs(plate.min.y)<1e-6&&Math.abs(stem.min.y)<1e-6);
  assert.ok(Math.abs(stem.max.y-1)<1e-6);assert.ok(Math.abs(plate.max.x-plate.min.x-.18)<1e-6);
  assert.ok(Math.abs(plate.max.z-plate.min.z-.18)<1e-6);
  const materials=models.WorkHot.material;assert.equal(materials,models.WorkCold.material);
  assert.deepEqual(models.WorkHot.geometry.getAttribute('position').array,models.WorkCold.geometry.getAttribute('position').array);
  assert.notDeepEqual(models.WorkHot.geometry.getAttribute('uv').array,models.WorkCold.geometry.getAttribute('uv').array);
  assert.ok(models.ShelterFixed.geometry.boundingBox!.max.y>2.05);
  assert.ok(models.ShelterFixed.geometry.boundingBox!.min.y<-.45);
});
