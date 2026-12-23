import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {newWorld} from '../src/world.ts';
import {pierLayout,selectPier,types} from '../src/ponton-modele.ts';
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
function fixture(){
  const scene=new T.Scene(),material=new T.MeshStandardMaterial({map:new T.Texture()});
  const meshes=Object.fromEntries(Object.entries(types).map(([name,size])=>{
    const mesh=new T.Mesh(new T.BoxGeometry(...size),material);
    mesh.name=name;scene.add(mesh);return [name,mesh];
  }));
  return {scene,meshes};
}
test('les onze planches, deux longrines et six pieux gardent exactement le placement 0.1.19 dans 33 graines',()=>{
  for(const seed of [...Array.from({length:32},(_,i)=>i),42]){
    const dock=newWorld(seed).chart.docks.shoal,{boards,stringers,piles}=pierLayout(dock);
    assert.deepEqual([boards.length,stringers.length,piles.length],[11,2,6]);
    assert.deepEqual(new Set(boards.map(b=>b.part)),new Set(['PlankA','PlankB','PlankC']));
    for(const [i,b] of boards.entries()){
      const t=(i+.5)/11;
      assert.deepEqual(b.at,[mix(dock.land.x,dock.berth.x,t),.42,mix(dock.land.z,dock.berth.z,t)]);
    }
    for(const [i,s] of stringers.entries()){
      const sign=i===0?-.65:.65;
      assert.deepEqual(s.from,[dock.land.x,.42,dock.land.z+sign]);
      assert.deepEqual(s.to,[dock.berth.x,.32,dock.berth.z+sign]);
    }
    for(const [i,p] of piles.entries()){
      const sign=i<3?-.65:.65,t=(i%3+1)/4,x=mix(dock.land.x,dock.berth.x,t),z=mix(dock.land.z,dock.berth.z,t)+sign;
      assert.deepEqual(p.from,[x,-.18,z]);
      assert.deepEqual(p.to,[x,.47,z]);
    }
  }
});
test('refuse une pièce hors de son enveloppe, un atlas différent, ou une source déplacée',()=>{
  let f=fixture();assert.ok(selectPier(f.scene));
  f=fixture();f.meshes.PlankA.geometry.translate(.024,0,0);assert.equal(selectPier(f.scene),null);
  f=fixture();f.meshes.Pile.position.y=.12;assert.equal(selectPier(f.scene),null);
  f=fixture();f.meshes.PlankC.material=f.meshes.Pile.material.clone();assert.equal(selectPier(f.scene),null);
  f=fixture();f.meshes.Stringer.geometry.deleteAttribute('uv');assert.equal(selectPier(f.scene),null);
  f=fixture();f.meshes.PlankB.geometry=new T.BoxGeometry(.57,.087,1.64,16,16,16);assert.equal(selectPier(f.scene),null);
});
test('le GLB livré comporte un atlas original et chaque pièce tient dans l’ancien volume',()=>{
  const bytes=readFileSync(new URL('../src/assets/ponton-goulet.glb',import.meta.url));
  assert.equal(bytes.subarray(0,4).toString(),'glTF');
  assert.ok(bytes.length<120000);
  const j=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
  assert.equal(j.images.length,1);
  assert.equal(j.images[0].mimeType,'image/jpeg');
  assert.equal(j.materials.length,1);
  assert.equal(j.meshes.length,5);
  for(const node of j.nodes){
    const size=types[node.name as keyof typeof types];assert.ok(size);
    assert.deepEqual(node.translation??[0,0,0],[0,0,0]);
    assert.deepEqual(node.rotation??[0,0,0,1],[0,0,0,1]);
    assert.deepEqual(node.scale??[1,1,1],[1,1,1]);
    const mesh=j.meshes[node.mesh];assert.equal(mesh.primitives.length,1);
    const p=mesh.primitives[0];
    assert.ok(p.attributes.TEXCOORD_0!==undefined);
    assert.equal(p.material,0);
    const {min,max}=j.accessors[p.attributes.POSITION];
    for(const [i,d] of size.entries()){
      assert.ok(min[i]>=-d/2-1e-5);
      assert.ok(max[i]<=d/2+1e-5);
    }
    assert.equal(j.accessors[p.indices].count/3,node.name.startsWith('Plank')?44:28);
  }
});

test('charge le vrai GLB du ponton par GLTFLoader et assemble ses seules 19 pièces Blender',async t=>{
 const {makePier,pierGeometry}=await import('../src/ponton-blender.ts');
 const bytes=readFileSync(new URL('../src/assets/ponton-goulet.glb',import.meta.url));
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const asset=await makePier('data:model/gltf-binary;base64,'+bytes.toString('base64'));
 try{for(const seed of [0,42,233]){const dock=newWorld(seed).chart.docks.shoal,g=pierGeometry(asset.model,dock);assert.equal(g.getAttribute('position').count/3,708);assert.ok(g.hasAttribute('uv'));assert.ok(g.boundingSphere&&g.boundingSphere.radius>0);g.dispose();}}
 finally{asset.dispose();}
});
