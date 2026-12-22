import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {newWorld,restore,serialize} from '../src/world.ts';
const input=new URL('../art/da-public-2212/ateliers/Ateliers.glb',import.meta.url);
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
test('Ateliers : vrai GLB source, UV et pivots, même géométrie pour pose et aperçu',async()=>{
  const {root,raw,j}=rig();
  assert.equal(createHash('sha256').update(raw).digest('hex'),'68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738');
  assert.equal(j.materials.length,1);assert.equal(j.images.length,1);
  const {selectAtelierPack}=await import('../src/ateliers-blender.ts');
  const {mountAtelierPart}=await import('../src/ateliers-display.ts');
  const g=selectAtelierPack(root);assert.ok(g);
  assert.equal(g.WorkbenchII.geometry.index?.count,1932*3);assert.equal(g.Caillebotis.geometry.index?.count,456*3);
  assert.equal(g.WorkbenchII.material,g.Caillebotis.material);
  for(const p of [g.WorkbenchII,g.Caillebotis]){
    const object=new T.Group(),preview=new T.Group(),validity=new T.MeshStandardMaterial();
    object.position.set(1,2,3);object.rotation.y=Math.PI/4;preview.rotation.y=object.rotation.y;preview.position.copy(object.position).add(new T.Vector3(0,.028,0));
    const solid=mountAtelierPart(object,undefined,p),ghost=mountAtelierPart(preview,undefined,p,validity);
    assert.ok(solid&&ghost);assert.equal(solid.geometry,p.geometry);assert.equal(ghost.geometry,p.geometry);
    assert.equal(solid.material,p.material);assert.equal(ghost.material,validity);
    object.updateMatrixWorld(true);preview.updateMatrixWorld(true);
    const v=new T.Vector3(.6,.11,-.5);
    assert.ok(Math.abs(ghost.localToWorld(v.clone()).y-solid.localToWorld(v.clone()).y-.028)<1e-8);
  }
  g.Caillebotis.position.y=.2;assert.equal(selectAtelierPack(root),null);
});
test('II global, secours I réel et barrière de proximité sans mutation d’un carnet historique',async()=>{
  const {atelierVariant,atelierAssetBarrier}=await import('../src/ateliers-display.ts');
  const {root}=rig();const {selectAtelierPack}=await import('../src/ateliers-blender.ts');const pack=selectAtelierPack(root)!;
  const source=pack.WorkbenchII.clone();source.name='Workbench';
  assert.equal(atelierVariant('etabli',false,{bench:source,pack}).label,'I');
  assert.equal(atelierVariant('etabli',true,{bench:source,pack}).label,'II');
  assert.equal(atelierVariant('etabli',true,{bench:source}).part,source);
  assert.equal(atelierVariant('etabli',true,{bench:source}).label,'I provisoire');
  assert.equal(atelierVariant('caillebotis',true,{bench:source}).part,undefined);
  const s=newWorld(42);s.buildings.push({id:'pose-1',kind:'etabli',x:s.spawn.x,z:s.spawn.z+2.6,a:Math.PI/4});s.serial=1;
  const bytes=serialize(s),old=restore(bytes)!;
  assert.equal(serialize(old),bytes);
  assert.equal(atelierAssetBarrier(old,{bench:false,pack:false,casier:false},false),true);
  assert.equal(atelierAssetBarrier(old,{bench:true,pack:false,casier:false},false),false);
  assert.equal(atelierAssetBarrier(old,{bench:false,pack:false,casier:false},true),false);
  const originalX=old.player.x;old.player.x+=9;assert.equal(atelierAssetBarrier(old,{bench:false,pack:false,casier:false},false),false);
  old.player.x=originalX;assert.equal(serialize(old),bytes);
});
test('transport : délai, URL de nouvelle tentative, late dispose et sortie sûre',async()=>{
  const {createAtelierAssetSlot}=await import('../src/ateliers-display.ts');
  const {constructionRetryUrl}=await import('../src/construction-blender.ts');
  const urls:string[]=[],states:string[]=[];let late:(a:{dispose():void})=>void=()=>{},drops=0;
  let replay:(a:{dispose():void})=>void=()=>{};
  const slot=createAtelierAssetSlot((n)=>{urls.push(constructionRetryUrl('https://example.test/ateliers.glb',n));
    return new Promise(r=>{if(n===1)late=r;else replay=r;});
  },s=>states.push(s),6);
  await slot.request();assert.equal(slot.status(),'indisponible');
  await slot.request();assert.equal(urls.length,1);
  const next=slot.request(true);await Promise.resolve();late({dispose:()=>drops++});replay({dispose:()=>drops++});await next;
  assert.equal(slot.status(),'blender');assert.equal(urls[1],'https://example.test/ateliers.glb?retry=2');
  slot.dispose();slot.dispose();assert.equal(drops,2);
  assert.deepEqual(states,['chargement','indisponible','chargement','blender']);
});
