import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3,Mesh} from 'three';
import {makeCableRig} from '../src/cable-visual.ts';
import {cablePose} from '../src/cable.ts';
import {newWorld,worldCableRoute} from '../src/world.ts';

function access(name:string){
  const b=readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url));
  return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
}
const cargoBounds=[
  [[-.38844,-.05315,-.28030],[-.03156,.13315,.02030]],
  [[.03409,-.05874,-.31956],[.34591,.13874,.05956]],
  [[-.35289,-.01332,-.04139],[-.06711,.19532,.32139]],
  [[.01286,-.01891,-.07059],[.36714,.20091,.35059]],
];
const close=(a:number,b:number)=>Math.abs(a-b)<.000015;
test('le vrai export bac tient dans les mêmes gabarits et garde les quatre pierres à leur place',()=>{
  const newAsset=access('bac-cable'),old=access('rivage');
  const src=old.nodes.find((n:any)=>n.name==='basket'), op=old.meshes[src.mesh].primitives[0];
  const oldBounds=old.accessors[op.attributes.POSITION],names=['Basket','Stone1','Stone2','Stone3','Stone4'];
  assert.equal(newAsset.nodes.length,5);assert.equal(newAsset.meshes.length,5);
  assert.equal(newAsset.materials.length,1);assert.equal(newAsset.images.length,1);
  let tri=0;
  for(const [i,name] of names.entries()){
    const n=newAsset.nodes.find((x:any)=>x.name===name);assert.ok(n);
    assert.deepEqual(n.translation??[0,0,0],[0,0,0]);
    assert.deepEqual(n.rotation??[0,0,0,1],[0,0,0,1]);assert.deepEqual(n.scale??[1,1,1],[1,1,1]);
    const mesh=newAsset.meshes[n.mesh];assert.equal(mesh.primitives.length,1);
    const p=mesh.primitives[0];assert.equal(p.material,0);
    const position=newAsset.accessors[p.attributes.POSITION];
    assert.equal(newAsset.accessors[p.attributes.TEXCOORD_0].count,position.count);
    assert.equal(newAsset.accessors[p.attributes.NORMAL].count,position.count);
    tri+=newAsset.accessors[p.indices].count/3;
    if(i===0){
      assert.ok(position.min.every((x:number,j:number)=>x>=oldBounds.min[j]-.000015),JSON.stringify(position.min));
      assert.ok(position.max.every((x:number,j:number)=>x<=oldBounds.max[j]+.000015),JSON.stringify(position.max));
      assert.ok(position.max[1]>=.685&&position.min[1]<=-.258);
    }else{
      const [lo,hi]=cargoBounds[i-1];
      assert.ok(position.min.every((x:number,j:number)=>close(x,lo[j])),name+JSON.stringify(position.min));
      assert.ok(position.max.every((x:number,j:number)=>close(x,hi[j])),name+JSON.stringify(position.max));
    }
  }
  assert.ok(tri<=832,tri.toString());
});
test('les quantités réelles déterminent exactement les objets Blender visibles sans déplacer le pivot ni les stations',async t=>{
  const {makeCableBasket}=await import('../src/bac-cable-blender.ts'),{makeCableStations}=await import('../src/stations-blender.ts'),{makeCableTether}=await import('../src/tether-goulet-blender.ts');
  Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});
  t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
  const url=(name:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url)).toString('base64');
  const bac=await makeCableBasket(url('bac-cable')),station=await makeCableStations(url('stations-cable')),tether=await makeCableTether(url('cable-goulet'));
  const route=worldCableRoute(newWorld(42)),rig=makeCableRig(route),group=rig.root.getObjectByName('Bac du Goulet')!,oldYaw=group.rotation.y;
  let borrowedDisposed=0;for(const m of [...Object.values(bac.model),...Object.values(station.model),tether.model])m.geometry.addEventListener('dispose',()=>borrowedDisposed++);
  try{
    rig.update(cablePose(route,{phase:'reception',load:4}));assert.equal(group.children.length,0);assert.equal(group.visible,false);
    assert.ok(rig.setStations(station.model));rig.setBasket(bac.model);rig.setTether(tether.model);
    for(let i=0;i<=4;i++){
      const c=i?{phase:'reception' as const,load:i}:{phase:'retour' as const,elapsed:.1,braked:false};const p=cablePose(route,c);
      rig.update(p,c.phase);assert.equal(group.visible,true);assert.equal(group.rotation.y,oldYaw);assert.deepEqual(group.position,new Vector3(p.x,p.y,p.z));
      assert.equal(group.children.filter(o=>o instanceof Mesh&&o.visible).length,1+i);
      assert.ok(group.children.every(o=>o instanceof Mesh&&Object.values(bac.model).some(m=>m.geometry===o.geometry)));
    }
    rig.update(cablePose(route,{phase:'aReparer'}),'aReparer');assert.equal(group.visible,false);
    const replacement=makeCableRig(route);replacement.setBasket(bac.model);replacement.setStations(station.model);replacement.setTether(tether.model);replacement.dispose();assert.equal(borrowedDisposed,0);
  }finally{rig.dispose();assert.equal(borrowedDisposed,0);bac.dispose();station.dispose();tether.dispose();}
});

test('la reconstruction libère le bâti assemblé et les buffers d’instances, jamais les 11 pièces Blender empruntées',async t=>{
 const {makeCableBasket}=await import('../src/bac-cable-blender.ts'),{makeCableStations}=await import('../src/stations-blender.ts'),{makeCableTether}=await import('../src/tether-goulet-blender.ts');
 Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const url=(name:string)=>'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+name+'.glb',import.meta.url)).toString('base64');
 const bac=await makeCableBasket(url('bac-cable')),station=await makeCableStations(url('stations-cable')),tether=await makeCableTether(url('cable-goulet')),route=worldCableRoute(newWorld(42));
 const borrowed=new Set([...Object.values(bac.model),...Object.values(station.model),tether.model].map(p=>p.geometry));let releases=0;for(const g of borrowed)g.addEventListener('dispose',()=>releases++);
 for(let i=0;i<2;i++){const rig=makeCableRig(route);rig.setStations(station.model);rig.setBasket(bac.model);rig.setTether(tether.model);let owned=0,disposed=0;rig.root.traverse(o=>{if(o instanceof Mesh&&!borrowed.has(o.geometry)){owned++;o.geometry.addEventListener('dispose',()=>disposed++);}});assert.equal(owned,1);rig.dispose();assert.equal(disposed,owned);assert.equal(releases,0);}
 bac.dispose();station.dispose();tether.dispose();assert.equal(releases,borrowed.size);
});
