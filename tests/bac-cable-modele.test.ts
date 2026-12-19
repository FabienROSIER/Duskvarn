import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3,Mesh,BoxGeometry,MeshStandardMaterial} from 'three';
import {makeCableRig,basketGeometry} from '../src/cable-visual.ts';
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
test('les quantités réelles déterminent exactement les objets visibles sans déplacer le pivot ni les stations',()=>{
  const route=worldCableRoute(newWorld(42)),rig=makeCableRig(route);
  const oldYaw=rig.root.getObjectByName('Bac du Goulet')!.rotation.y;
  try{
    for(let i=0;i<=4;i++){
      const c=i?{phase:'reception' as const,load:i}:{phase:'retour' as const,elapsed:.1,braked:false};
      const p=cablePose(route,c);
      rig.update(p,c.phase);
      const group=rig.root.getObjectByName('Bac du Goulet')!;
      assert.equal(group.rotation.y,oldYaw);
      assert.deepEqual(group.position,new Vector3(p.x,p.y,p.z));
      assert.equal(group.children.filter(o=>o instanceof Mesh&&o.visible).length,1+i);
    }
    rig.update(cablePose(route,{phase:'aReparer'}),'aReparer');
    assert.equal(rig.root.getObjectByName('Bac du Goulet')!.visible,false);
  }finally{rig.dispose();}
});

test('un rig reconstruit libère ses pierres de secours mais conserve les géométries partagées',()=>{
  const r=worldCableRoute(newWorld(42)),shared=basketGeometry();
  const rig=makeCableRig(r,shared);
  const old=rig.root.getObjectByName('Bac du Goulet')!.children as Mesh[];
  const disposed={shared:0,old:0,loaded:0};
  shared.addEventListener('dispose',()=>disposed.shared++);
  for(const s of old.slice(1))s.geometry.addEventListener('dispose',()=>disposed.old++);
  const geo=new BoxGeometry(1,1,1),mat=new MeshStandardMaterial(),p=new Mesh(geo,mat);
  geo.addEventListener('dispose',()=>disposed.loaded++);
  const model={Basket:p,Stone1:p,Stone2:p,Stone3:p,Stone4:p};
  rig.setBasket(model);
  rig.update(cablePose(r,{phase:'reception',load:3}));
  assert.deepEqual(old.map(x=>[x.geometry===geo,x.visible]),[[true,true],[true,true],[true,true],[true,true],[true,false]]);
  rig.dispose();
  assert.deepEqual(disposed,{shared:0,old:4,loaded:0});
  const replacement=makeCableRig(r,shared);
  replacement.setBasket(model);replacement.dispose();
  assert.deepEqual(disposed,{shared:0,old:4,loaded:0});
  geo.dispose();mat.dispose();shared.dispose();
});
