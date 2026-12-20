import {test,type TestContext} from 'node:test';
import {actionPose,harvestGesture,type Gesture} from '../src/hero-action.ts';
import {makeSkiff,animateSkiff} from '../src/skiff-visual.ts';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from 'three';
import {makeBlenderHero} from '../src/heros-blender.ts';

async function loadHero(t:TestContext){
  // Exercise the shipped skeleton in Node. Stand in for browser loading APIs.
  Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:1,height:1})});
  t.after(()=>{Reflect.deleteProperty(globalThis,'ProgressEvent');Reflect.deleteProperty(globalThis,'self');Reflect.deleteProperty(globalThis,'createImageBitmap');});
  const data=readFileSync(new URL('../src/assets/naufrage.glb',import.meta.url));
  return makeBlenderHero('data:model/gltf-binary;base64,'+data.toString('base64'),()=>0,new Group());
}

test('le Naufragé balance les bras à contre-pied et retrouve une pose détendue',async t=>{
  const hero=await loadHero(t);
  const pos=(name:string)=>hero.scene.getObjectByName(name)!.getWorldPosition(new Vector3()).sub(hero.scene.position);
  function frame(z:number,speed:number,reduced=false){
    hero.scene.position.set(0,.032,z);
    hero.update({x:0,y:0,z,heading:0,zone:'home',dt:1/60,speed,reduced,armed:false,elapsed:z/4.7});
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

test('le geste de récolte distingue un pin, du bois mort et une plante',()=>{
  const pin={id:'pin',x:0,z:0,left:1,max:5,kind:'bois'} as const;
  assert.equal(harvestGesture(pin,true),'chop');
  assert.equal(harvestGesture(pin,false),'pluck');
  assert.equal(harvestGesture({...pin,max:3},true),'pickup');
  assert.equal(harvestGesture({...pin,kind:'pierre'},true),'pickup');
  assert.equal(harvestGesture({...pin,kind:'pierre'},true,true),'mine');
  assert.equal(harvestGesture(pin,true,true),'chop');
  assert.equal(harvestGesture({...pin,kind:'fibre'},true),'pluck');
});

const base={x:0,y:0,z:0,heading:0,zone:'home',dt:1/60,speed:0,reduced:false,armed:false,elapsed:0};
test('les gestes déplacent la paume et rendent le squelette à sa pose de repos',async t=>{
  const hero=await loadHero(t);
  const pos=(n='Grip_R')=>hero.scene.getObjectByName(n)!.getWorldPosition(new Vector3());
  function at(kind:Gesture,time:number){
    hero.update({...base,action:actionPose({kind,start:0},time)});
    return pos();
  }
  const rest=at('use',1);
  assert.ok(at('chop',.2).y>1.7);
  assert.ok(at('chop',.36).z>.8);
  assert.ok(at('pickup',.38).y<.39);
  assert.ok(at('punch',.23).z>.7);
  assert.ok(at('eat',.4).distanceTo(pos('Head'))<.34);
  for(const kind of ['punch','slash','use','chop','mine','pickup','pluck','build','eat','craft'] as const){
    assert.ok(at(kind,.24).distanceTo(rest)>.15,kind);
    assert.ok(at(kind,1).distanceTo(rest)<1e-5,kind);
  }
  assert.ok(actionPose({kind:'pickup',start:0},.36,true)!.drop<.15);
  const mine=actionPose({kind:'mine',start:0},.375)!;
  assert.equal(mine.showAxe,false);
  assert.ok(actionPose({kind:'mine',start:0},.375,true)!.lean<mine.lean);
  assert.equal(actionPose({kind:'mine',start:0},.74),undefined);
  assert.ok(at('mine',.195).y>1.55);
  assert.ok(at('mine',.375).y<at('mine',.195).y);
});

test('en canot, les deux paumes suivent les avirons en marche avant et arrière',async t=>{
  const hero=await loadHero(t),boat=makeSkiff();
  let max=0;
  boat.group.rotation.y=1.2;
  boat.group.position.set(12,0,-9);
  hero.scene.rotation.y=1.2;
  for(let i=0;i<600;i++){
    animateSkiff(boat,i/60,i<260?5:i<540?-3:0,0);
    hero.scene.position.copy(boat.group.position);
    hero.update({...base,seat:boat.group,oars:boat.oars,stroke:boat.stroke});
    for(const [index,name] of ['Grip_R','Grip_L'].entries()){
      const grip=hero.scene.getObjectByName(name)!.getWorldPosition(new Vector3());
      const handle=boat.oars[index].localToWorld(new Vector3(index?-.27:.27,0,0));
      max=Math.max(max,grip.distanceTo(handle));
    }
  }
  assert.ok(max<.025,'écart maximal en mètres '+max);
});
