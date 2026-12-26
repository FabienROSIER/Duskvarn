import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {makeBlenderFend} from '../src/fend-sel-blender.ts';
import {worldHeight} from '../src/world.ts';
test('real authored Fend-Sel sampled full and reduced poses fit conservative native J6 height',async t=>{
 Object.assign(globalThis,{self:globalThis,ProgressEvent:Event,createImageBitmap:async()=>({width:512,height:512})});
 t.after(()=>{Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'createImageBitmap');});
 const b=readFileSync(new URL('../src/assets/fend-sel.glb',import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),'cf9a1af88360848af36cb2927d293e8d53edd5fbe35c6eb786a6f58c93960f2d');
 const a=await makeBlenderFend('data:model/gltf-binary;base64,'+b.toString('base64'));t.after(()=>a.dispose());let skin:T.SkinnedMesh|undefined;a.scene.traverse(o=>{if(o instanceof T.SkinnedMesh)skin=o;});assert.ok(skin);const mesh=skin as T.SkinnedMesh;
 let max=-Infinity,n=0;const q=new T.Vector3(),root=new T.Group();root.add(a.scene);
 for(const seed of [42,233])for(const reduced of [true,false])for(const dir of [0,Math.PI/2,Math.PI]){a.update.reset();root.position.set(1,0,-20);root.rotation.y=dir;const ground=(x:number,z:number)=>worldHeight(seed,x,z);for(const [phase,count,speed] of [['traque',60,2],['alerte',64,0],['charge',42,7.9],['fuite',82,1.6]] as const)for(let k=0;k<count;k++){const d=1/60;root.position.x+=Math.sin(dir)*d*speed;root.position.z+=Math.cos(dir)*d*speed;root.position.y=ground(root.position.x,root.position.z)+.026;root.updateMatrixWorld(true);a.update(phase,k*d,reduced,{dt:d,ground});root.updateMatrixWorld(true);for(let i=0;i<mesh.geometry.getAttribute('position').count;i++){mesh.getVertexPosition(i,q).applyMatrix4(mesh.matrixWorld);max=Math.max(max,q.y-root.position.y+.026);n++;}}}
 assert.equal(n,12707520);assert.ok(max>1.8&&max<2.1);console.log('actual Fend J6 sampled vertical extent',JSON.stringify({n,max,margin:2.1-max}));
});
