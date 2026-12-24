import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {contour} from '../src/jonctions.ts';
import {newWorld,restore,serialize,stock} from '../src/world.ts';
import {createAtelierAssetSlot,atelierAssetBarrier} from '../src/ateliers-display.ts';
import {constructionRetryUrl} from '../src/construction-blender.ts';
const input=new URL('../src/assets/caillebotis-triangles.glb',import.meta.url);
function rig(){
  const raw=readFileSync(input), length=raw.readUInt32LE(12), j=JSON.parse(raw.toString('utf8',20,20+length)),bin=28+length;
  const root=new T.Group(),material=new T.MeshStandardMaterial({map:new T.Texture()});
  for(const node of j.nodes){
    const g=new T.BufferGeometry(),p=j.meshes[node.mesh].primitives[0];
    for(const [name,attr] of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']] as const){
      const a=j.accessors[p.attributes[attr]],v=j.bufferViews[a.bufferView],stride=name==='uv'?2:3;
      assert.equal(a.componentType,5126);
      const data=new Float32Array(a.count*stride),base=bin+(v.byteOffset??0)+(a.byteOffset??0);
      for(let i=0;i<data.length;i++)data[i]=raw.readFloatLE(base+4*i);
      g.setAttribute(name,new T.BufferAttribute(data,stride));
    }
    const a=j.accessors[p.indices],v=j.bufferViews[a.bufferView],base=bin+(v.byteOffset??0)+(a.byteOffset??0);
    const indices=Uint32Array.from({length:a.count},(_,i)=>a.componentType===5123?raw.readUInt16LE(base+i*2):raw.readUInt32LE(base+i*4));
    g.setIndex(new T.BufferAttribute(indices,1));
    const mesh=new T.Mesh(g,material);mesh.name=node.name;root.add(mesh);
  }
  return {root,raw,j};
}
const near=(x:number,y:number)=>Math.abs(x-y)<1e-6;
test('trois vrais objets Blender ; toute la plage historique, rotations et symétries, matière et géométrie partagées',async()=>{
  const {root,raw,j}=rig();
  assert.equal(createHash('sha256').update(raw).digest('hex'),'cb54791961951ada20e00904dcd5ffec2c2e3320bbbba176665a5f56faf6104f');
  assert.equal(j.materials.length,1);assert.equal(j.images.length,1);
  const {selectTrianglePack,mountTriangle,triangleVariant}=await import('../src/caillebotis-triangles.ts');
  const pack=selectTrianglePack(root);assert.ok(pack);
  const originals=Object.values(pack).map(p=>Array.from(p.geometry.attributes.position.array));
  const preview=new T.Group(),placed=new T.Group(),ghostMaterial=new T.MeshBasicMaterial();
  let ghost:T.Mesh|undefined,solid:T.Mesh|undefined;
  for(let angle=40;angle<=140;angle++)for(const a of [0,.47,-.47,Math.PI/2,-Math.PI/2,Math.PI]){
    const variant=triangleVariant(pack,angle);assert.ok(variant);
    const expected=angle<=67?45:angle<=112?90:135;
    assert.equal(variant.part.name,'Caillebotis'+expected);
    if(angle===expected)assert.deepEqual(variant.scale,[1,1,1]);
    placed.position.set(13,2,-9);placed.rotation.y=a;
    preview.position.copy(placed.position).add(new T.Vector3(0,.028,0));preview.rotation.y=a;
    solid=mountTriangle(placed,solid,variant);ghost=mountTriangle(preview,ghost,variant,ghostMaterial);
    assert.ok(solid&&ghost);assert.equal(solid.geometry,variant.part.geometry);assert.equal(ghost.geometry,solid.geometry);
    assert.equal(solid.material,variant.part.material);assert.equal(ghost.material,ghostMaterial);
    assert.equal(placed.children.length,1);assert.equal(preview.children.length,1);
    placed.updateMatrixWorld(true);preview.updateMatrixWorld(true);
    const corners=contour({kind:'caillebotis',x:13,z:-9,a,angleSol:angle});
    const positions=solid.geometry.attributes.position;
    const points=Array.from({length:positions.count},(_,i)=>solid!.localToWorld(new T.Vector3().fromBufferAttribute(positions,i)));
    for(const p of points)for(let i=0;i<3;i++){
      const u=corners[i],v=corners[(i+1)%3];assert.ok((v.x-u.x)*(p.z-u.z)-(v.z-u.z)*(p.x-u.x)>=-1e-6);
    }
    for(const c of corners)assert.ok(points.some(p=>near(p.x,c.x)&&near(p.z,c.z)));
    assert.equal(solid.scale.y,1);assert.equal(ghost.scale.y,1);
    const v=new T.Vector3().fromBufferAttribute(positions,0);const p=solid.localToWorld(v.clone()),q=ghost.localToWorld(v.clone());
    assert.ok(near(q.x,p.x)&&near(q.z,p.z)&&near(q.y-p.y,.028));
  }
  assert.deepEqual(Object.values(pack).map(p=>Array.from(p.geometry.attributes.position.array)),originals);
  assert.equal(triangleVariant(pack,141),undefined);assert.equal(triangleVariant(undefined,90),undefined);
  assert.equal(mountTriangle(placed,solid,undefined),undefined);assert.equal(placed.children.length,0);
  pack.Caillebotis90.rotation.y=.1;assert.equal(selectTrianglePack(root),null);
});
test('barrière de proximité seulement ; le carnet conserve son angle et ne dépend pas du modèle carré',()=>{
  const s=newWorld(42);s.atelier={...stock(s),bench2:true};s.buildings.push({id:'pose-1',kind:'caillebotis',x:s.spawn.x,z:s.spawn.z+2.6,a:Math.PI/4,angleSol:73});s.serial=1;
  const bytes=serialize(s),old=restore(bytes)!;
  assert.equal(old.buildings[0].angleSol,73);
  assert.equal(atelierAssetBarrier(old,{bench:true,pack:true,casier:true,triangles:false},false),true);
  assert.equal(atelierAssetBarrier(old,{bench:false,pack:false,casier:false,triangles:true},false),false);
  assert.equal(atelierAssetBarrier(old,{bench:true,pack:true,casier:true,triangles:false},true),false);
  const x=old.player.x;old.player.x+=9;assert.equal(atelierAssetBarrier(old,{bench:true,pack:true,casier:true,triangles:false},false),false);
  old.player.x=x;assert.equal(serialize(old),bytes);
});
test('délai, reprise manuelle avec URL distincte, résolution tardive détruite',async()=>{
  const states:string[]=[],urls:string[]=[],resolvers:Array<(v:{dispose():void})=>void>=[];let drops=0;
  const slot=createAtelierAssetSlot(n=>{urls.push(constructionRetryUrl('https://example.test/caillebotis-triangles.glb',n));return new Promise(r=>resolvers.push(r));},s=>states.push(s),6);
  await slot.request();assert.equal(slot.status(),'indisponible');await slot.request();assert.equal(urls.length,1);
  const next=slot.request(true);await Promise.resolve();resolvers[0]({dispose:()=>drops++});resolvers[1]({dispose:()=>drops++});await next;
  assert.equal(slot.status(),'blender');assert.equal(urls[1],'https://example.test/caillebotis-triangles.glb?retry=2');
  slot.dispose();slot.dispose();assert.equal(drops,2);assert.deepEqual(states,['chargement','indisponible','chargement','blender']);
});
