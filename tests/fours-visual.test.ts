import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeFoursScene} from '../src/fours-visual.ts';
const sites={latte:{x:1,z:2},tas:{x:3,z:4},four:{x:5,z:6},enclume:{x:7,z:8},abri:{x:9,z:10}};
const initial={latteTaken:false,rawLeft:3,work:null,kits:0,shelterInstalled:false,hearthLit:false,walls:[]} as const;
test('le rendu connaît les postes et états visibles sans modifier le carnet ni afficher un sabot porté',async()=>{
  const g=globalThis as any;g.self=g;g.ProgressEvent??=class extends Event{constructor(type:string,init:object={}){super(type);Object.assign(this,init);}};g.createImageBitmap=async()=>({width:512,height:512});
  const raw=readFileSync(new URL('../src/assets/fours-cloches.glb',import.meta.url));
  const scene=makeFoursScene((x,z)=>x+z,sites,'data:model/gltf-binary;base64,'+raw.toString('base64'));
  const get=(name:string)=>scene.group.getObjectByName(name)!;
  assert.equal(await scene.ready,true);assert.equal(scene.status(),'blender');
  assert.equal(get('Furnace').position.x,5);assert.equal(get('Furnace').position.y,11);assert.equal(get('Furnace').position.z,6);
  assert.equal(get('WorkCold').position.y,11+1.23);assert.equal(get('WorkHot').position.y,15+.82);
  assert.equal(get('HearthOld').position.y,19);assert.equal(get('Pair'),undefined);assert.equal(get('FootStem'),undefined);
  assert.equal(get('Iron1').visible,true);assert.equal(get('Iron2').visible,true);assert.equal(get('Iron3').visible,true);
  assert.equal(get('SlatSpare').visible,true);assert.equal(get('Slat').visible,true);assert.notDeepEqual(get('SlatSpare').position.toArray(),get('Slat').position.toArray());
  assert.equal(get('ShelterBroken').visible,true);assert.equal(get('ShelterFixed').visible,false);assert.equal(get('ForgeFlame').visible,false);
  const bytes=JSON.stringify(initial);scene.sync(initial);assert.equal(JSON.stringify(initial),bytes);
  scene.sync({...initial,latteTaken:true,rawLeft:2,work:'cold'});
  assert.equal(get('Slat').visible,false);assert.equal(get('SlatSpare').visible,false);assert.equal(get('Iron3').visible,false);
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
test('le refus d’asset ne montre aucun secours et n’empêche pas sa destruction',async()=>{
  // FileLoader notifies progress through the browser's ProgressEvent. Node lacks it.
  if(typeof globalThis.ProgressEvent==='undefined')Object.defineProperty(globalThis,'ProgressEvent',{value:class extends Event{constructor(type:string,init:object={}){super(type);Object.assign(this,init);}},configurable:true});
  const scene=makeFoursScene(()=>1,sites,'data:application/octet-stream;base64,AAAA');
  assert.equal(await scene.ready,false);assert.equal(scene.status(),'indisponible');
  assert.equal(scene.group.getObjectByName('Furnace'),undefined);scene.dispose();
  const early=makeFoursScene(()=>1,sites,'data:application/octet-stream;base64,AAAA');
  early.dispose();assert.equal(await early.ready,false);assert.equal(early.group.children.length,0);
});

test('en panne aucun solide procédural ni fausse flamme même après restauration native',async()=>{
  const scene=makeFoursScene(()=>1,sites,'');await scene.ready;
  scene.sync({...initial,shelterInstalled:true,hearthLit:true});
  assert.equal(scene.group.getObjectByName('Furnace'),undefined);
  assert.equal(scene.group.getObjectByName('ForgeFlame')!.visible,false);scene.dispose();
});
test('le défaut visuel gèle les gestes des Fours avant portée et collision, sans mutation du carnet',async()=>{
  const {fixtureEtapesFours}=await import('./fours-fixture.ts');const {readClochesSession,saveClochesSession}=await import('../src/cloches-session.ts');
  const {foursAssetBarrier}=await import('../src/fours.ts') as any;
  assert.ok(foursAssetBarrier,'garde des Fours absente');
  const q=fixtureEtapesFours(42),s=readClochesSession(q.four)!;const old=saveClochesSession(s);
  assert.equal(foursAssetBarrier(s,false),true);assert.equal(foursAssetBarrier(s,true),false);assert.equal(saveClochesSession(s),old);
  s.excursion!.foot={x:q.sites.four.x+30,z:q.sites.four.z+30};assert.equal(foursAssetBarrier(s,false),false);
  s.excursion=null;assert.equal(foursAssetBarrier(s,false),false);
});
