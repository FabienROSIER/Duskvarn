import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeFoursScene} from '../src/fours-visual.ts';
const sites={latte:{x:1,z:2},tas:{x:3,z:4},four:{x:5,z:6},enclume:{x:7,z:8},abri:{x:9,z:10}};
const initial={latteTaken:false,rawLeft:3,work:null,kits:0,shelterInstalled:false,hearthLit:false,walls:[]} as const;
test('le rendu connaît les postes et états visibles sans modifier le carnet ni afficher un sabot porté',async()=>{
  const scene=makeFoursScene((x,z)=>x+z,sites,'');
  const get=(name:string)=>scene.group.getObjectByName(name)!;
  await scene.ready;assert.equal(scene.status(),'secours');
  assert.equal(get('Furnace').position.x,5);assert.equal(get('Furnace').position.y,11);assert.equal(get('Furnace').position.z,6);
  assert.equal(get('WorkCold').position.y,11+1.23);assert.equal(get('WorkHot').position.y,15+.82);
  assert.equal(get('HearthOld').position.y,19);assert.equal(get('Pair'),undefined);assert.equal(get('FootStem'),undefined);
  assert.equal(get('Iron1').visible,true);assert.equal(get('Iron2').visible,true);assert.equal(get('Iron3').visible,true);
  assert.equal(get('ShelterBroken').visible,true);assert.equal(get('ShelterFixed').visible,false);assert.equal(get('ForgeFlame').visible,false);
  const bytes=JSON.stringify(initial);scene.sync(initial);assert.equal(JSON.stringify(initial),bytes);
  scene.sync({...initial,latteTaken:true,rawLeft:2,work:'cold'});
  assert.equal(get('Slat').visible,false);assert.equal(get('Iron3').visible,false);
  assert.equal(get('WorkCold').visible,true);assert.equal(get('WorkHot').visible,false);
  scene.sync({...initial,latteTaken:true,rawLeft:2,work:'prepared'});
  assert.equal(get('WorkCold').visible,false);assert.equal(get('WorkHot').visible,true);
  scene.sync({...initial,latteTaken:true,rawLeft:1,shelterInstalled:true,hearthLit:false,kits:1});
  assert.equal(get('Iron1').visible,true);assert.equal(get('Iron2').visible,false);assert.equal(get('WorkHot').visible,false);
  assert.equal(get('ShelterBroken').visible,false);assert.equal(get('ShelterFixed').visible,true);assert.equal(get('ForgeFlame').visible,false);
  scene.sync({...initial,shelterInstalled:true,hearthLit:true});
  assert.equal(get('ForgeFlame').visible,true);
  scene.sync({...initial,shelterInstalled:false,hearthLit:true});
  assert.equal(get('ForgeFlame').visible,false);
  scene.dispose();scene.dispose();assert.equal(scene.group.children.length,0);
});
test('le refus d’asset garde un secours visible et n’empêche pas sa destruction',async()=>{
  // FileLoader notifies progress through the browser's ProgressEvent. Node lacks it.
  if(typeof globalThis.ProgressEvent==='undefined')Object.defineProperty(globalThis,'ProgressEvent',{value:class extends Event{constructor(type:string,init:object={}){super(type);Object.assign(this,init);}},configurable:true});
  const scene=makeFoursScene(()=>1,sites,'data:application/octet-stream;base64,AAAA');
  assert.equal(await scene.ready,false);assert.equal(scene.status(),'secours');
  assert.ok(scene.group.getObjectByName('Furnace'));scene.dispose();
  const early=makeFoursScene(()=>1,sites,'data:application/octet-stream;base64,AAAA');
  early.dispose();assert.equal(await early.ready,false);assert.equal(early.group.children.length,0);
});
