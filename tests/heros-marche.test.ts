import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {makeBlenderHero} from '../src/heros-blender.ts';

test('le Naufragé balance les bras à contre-pied et retrouve une pose détendue',async t=>{
  // Exercise the shipped skeleton in Node. Stand in for browser loading APIs.
  Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});
  t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
  const data=readFileSync(new URL('../src/assets/naufrage.glb',import.meta.url));
  const hero=await makeBlenderHero('data:model/gltf-binary;base64,'+data.toString('base64'),()=>0,new Group());
  const pos=(name:string)=>hero.scene.getObjectByName(name)!.getWorldPosition(new Vector3()).sub(hero.scene.position);
  function frame(z:number,speed:number,reduced=false){
    hero.scene.position.set(0,.032,z);
    hero.update({x:0,y:0,z,heading:0,zone:'home',dt:1/60,speed,reduced,armed:false,impact:0,elapsed:z/4.7});
  }
  frame(0,0);
  const rest=pos('Hand_L');
  assert.ok(rest.x<.47);
  let forward=0,back=0;
  for(let i=1;i<=90;i++){
    frame(4.7*i/60,4.7);
    const step=pos('Foot_L').z-pos('Foot_R').z;
    const arms=pos('Hand_L').z-pos('Hand_R').z;
    const shoulders=pos('UpperArm_L').z-pos('UpperArm_R').z;
    if(Math.abs(step)>.70){
      assert.ok(step*arms<-.25 && step*shoulders<-.035);
      if(step>0)forward++;else back++;
    }
  }
  assert.ok(forward>5&&back>5);
  for(let i=0;i<15;i++)frame(4.7*1.5,0);
  assert.ok(pos('Hand_L').distanceTo(rest)<1e-5);
  frame(7.2,4.7,true);
  assert.ok(pos('Hand_L').distanceTo(rest)<1e-5);
});
