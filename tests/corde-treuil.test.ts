import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Matrix4,Quaternion,Vector3,Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
test('la corde visible est un segment Blender exact, UV/atlas, pivot Z et ancrages historiques',async()=>{
 const render=readFileSync(new URL('../src/render.ts',import.meta.url),'utf8');
 assert.ok(!render.includes('BoxGeometry(.035,.035,1)'),'la corde est encore une boite procédurale');
 const {makeCordeTreuil}=await import('../src/corde-treuil-baked.ts');
 const {geometry,material}=makeCordeTreuil();
 const bytes=readFileSync(new URL('../src/assets/corde-treuil.glb',import.meta.url));
 const g=globalThis as any,previous={createImageBitmap:g.createImageBitmap,self:g.self};g.self=g;g.createImageBitmap=async()=>({width:64,height:64});
 try{
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');const expected=scene.getObjectByName('CordeTreuil');assert.ok(expected instanceof Mesh);assert.ok(material.map);
  const n=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+n).toString('utf8')),v=json.bufferViews[json.images[0].bufferView];
  assert.deepEqual(bytes.subarray(28+n+v.byteOffset,28+n+v.byteOffset+v.byteLength),readFileSync(new URL('../art/da-public-2212/corde-treuil/textures/atlas.png',import.meta.url)));
  assert.equal(createHash('sha256').update(material.map.image.data).digest('hex'),'a132a65de2da90f7899a02880481054361837213a4ff519608a04385b3ef8368');
  for(const name of ['position','normal','uv']){
   assert.deepEqual(geometry.getAttribute(name).array,expected.geometry.getAttribute(name).array,name);
  }
  assert.deepEqual(geometry.index!.array,expected.geometry.index!.array);
  geometry.computeBoundingBox();const {min,max}=geometry.boundingBox!;assert.deepEqual(min.toArray().map(x=>+x.toFixed(5)),[-.0175,-.0175,-.5]);assert.deepEqual(max.toArray().map(x=>+x.toFixed(5)),[.0175,.0175,.5]);
  for(const p of [0,.5,1]){
   const a=new Vector3(0,1.62,.65),b=new Vector3(.10+Math.sin(p*4)*.11,.12+Math.sin(p*Math.PI)*.57+.60,7.8-7.5*p);
   const m=new Matrix4().compose(a.clone().lerp(b,.5),new Quaternion().setFromUnitVectors(new Vector3(0,0,1),b.clone().sub(a).normalize()),new Vector3(1,1,a.distanceTo(b)));
   assert.ok(new Vector3(0,0,-.5).applyMatrix4(m).distanceTo(a)<1e-8);assert.ok(new Vector3(0,0,.5).applyMatrix4(m).distanceTo(b)<1e-8);
  }
 }finally{if(previous.self===undefined)delete g.self;else g.self=previous.self;if(previous.createImageBitmap===undefined)delete g.createImageBitmap;else g.createImageBitmap=previous.createImageBitmap;geometry.dispose();material.map?.dispose();material.dispose();}
});
