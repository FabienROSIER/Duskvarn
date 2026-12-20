import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Object3D,Vector3} from 'three';
import {makeCarreletBlender,makeContrepoidsBlender} from '../src/carrelet-blender.ts';

if(!globalThis.ProgressEvent) Object.defineProperty(globalThis,'ProgressEvent',{value:class extends Event {constructor(type:string, init?:object){super(type);Object.assign(this,init);}}});

const asset=async(name:string)=>'data:model/gltf-binary;base64,'+
  (await readFile(new URL('../src/assets/'+name+'.glb',import.meta.url))).toString('base64');

test('exports réels: vide même filet abaissé; pose et coulisse après montage seulement',async()=>{
  // Three parse les vrais JPEG/GLB sans exiger WebGL en Node.
  const globals=globalThis as any;
  const before=globals.createImageBitmap;
  globals.self=globals;
  const sizes:number[]=[];
  globals.createImageBitmap=async(blob:Blob)=>{sizes.push(blob.size);return {width:512,height:256}};
  try{
    const c=await asset('carrelet-goulet'),w=await asset('contrepoids-goulet');
    const view=await makeCarreletBlender(c,w);
    const rig={bras:view.scene.getObjectByName('Bras')!,filet:view.scene.getObjectByName('Filet')!,seat:view.scene.getObjectByName('PoseBloc')!}; const weight=rig.seat.children[0];
    assert.ok(rig); assert.equal(weight.visible,false);
    view.scene.position.set(1,2,3);view.scene.rotation.y=.8;
    const root=new Object3D();root.add(view.scene);
    view.pose(1,false);
    assert.equal(weight.visible,false);
    assert.deepEqual(view.scene.position.toArray(),[1,2,3]);
    assert.equal(view.scene.rotation.y,.8);
    assert.ok(Math.abs(rig.bras.rotation.x-.35)<1e-8);
    assert.ok(Math.abs(rig.filet.getWorldQuaternion(rig.filet.quaternion.clone()).angleTo(view.scene.quaternion))<1e-7);
    const edgeCenter=rig.filet.localToWorld(new Vector3(0,-1,0));
    const local=view.scene.worldToLocal(edgeCenter);
    assert.ok(Math.abs(local.y+.34326)<.00001);
    assert.ok(Math.abs(local.z-4.65146)<.00001);
    view.pose(1,true);
    assert.equal(weight.visible,true);
    const down=weight.position.y;
    view.pose(0,true);
    assert.equal(rig.bras.rotation.x,-.23);
    assert.ok(weight.position.y<down);
    view.pose(NaN,false);
    assert.equal(weight.visible,false);
    assert.equal(rig.bras.rotation.x,-.23);
    let disposed=0;
    (rig.bras as any).material.addEventListener('dispose',()=>disposed++);
    view.dispose();view.dispose(); view.pose(1,true);
    assert.equal(weight.visible,false);
    assert.equal(disposed,1);
    const portable=await makeContrepoidsBlender(w);
    assert.equal(portable.scene.getObjectByName('Bloc')?.visible,true);
    portable.dispose();
    assert.equal(sizes.length,3); assert.ok(sizes.every(n=>n>1000&&n<25000));
  }finally{globals.createImageBitmap=before; delete globals.self;}
});

test('export du carrelet ne peut pas servir de poids',async()=>{
  const globals=globalThis as any;const before=globals.createImageBitmap;
  globals.self=globals;globals.createImageBitmap=async()=>({width:512,height:256});
  try{await assert.rejects(makeContrepoidsBlender(await asset('carrelet-goulet')),/contrepoids/i);}
  finally{globals.createImageBitmap=before;delete globals.self;}
});
