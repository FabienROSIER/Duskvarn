import test from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,act,islandToWorld,serialize} from '../src/world.ts';
import {saveClochesSession,readClochesSession,futureClochesSession} from '../src/cloches-session.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {slotWriter} from '../src/carnet-ecriture.ts';
import {premierAccostage} from './defile-fixture.ts';
import {marcher} from './premiere-nuit-fixture.ts';
import {journey,fixtureRivageApresApprentissage} from './arpenteur-fixture.ts';
import {fixtureMurFerrure} from './fours-fixture.ts';

const attempted=await import('../src/aulnaie-ressources-codec.ts').catch(e=>{
  if(e?.code!=='ERR_MODULE_NOT_FOUND'||!String(e.message).includes('aulnaie-ressources-codec.ts'))throw e;
  return null;
});
function api(){assert.ok(attempted,'Le contrat codec Aulnaie LAB est absent');return attempted;}
const CAP='aulnaie-ressources.v1',ID='aulnaie:oseraie:fibre-1';
const record={id:ID,left:3};
let cached:{raw:string,seed:number,version:number}[]|undefined;
function fixtures(){
 if(cached)return cached;
 cached=[];
 for(const seed of [42,233]){
  const ordinary=premierAccostage(seed);cached.push({raw:serialize(ordinary),seed,version:5});
  for(const [x,z] of [[0,11],[-1,17],[-1,24],[1,30],[1,33]])marcher(ordinary,islandToWorld(seed,'shoal',{x,z}),.14);
  assert.equal(act(ordinary).ok,true);
  const raws=[serialize(ordinary),saveClochesSession(journey(seed).session),
   saveClochesSession(fixtureRivageApresApprentissage(seed).session),fixtureMurFerrure(seed).raw];
  for(const [i,raw] of raws.entries()){assert.equal(JSON.parse(raw).version,i+6);assert.ok(readClochesSession(raw));cached.push({raw,seed,version:i+6});}
 }
 return cached;
}
function supported(){return fixtures().filter(x=>x.version>=6);}
const options={lab:true} as const;
test('Aulnaie A : carnets ordinaires autorisés sans ajout ni réécriture, y compris anciennes versions et bytes non canoniques',()=>{
 const a=api();for(const raw of [serialize(newWorld(42)),...fixtures().map(x=>x.raw)]){
  assert.deepEqual(a.readAulnaieCarnet(raw),{status:'ordinary',raw});
  assert.deepEqual(a.readAulnaieCarnet(raw,options),{status:'ordinary',raw});
  assert.equal(a.inspectAulnaiePair({raw,backup:null},options).status,'ordinary');
 }
 const raw=fixtures()[0].raw+'\n';assert.ok(readClochesSession(raw));assert.deepEqual(a.readAulnaieCarnet(raw,options),{status:'ordinary',raw});
 assert.equal(a.encodeAulnaieCarnet(raw,record),null);
 assert.equal(a.encodeAulnaieCarnet(serialize(newWorld(42)),record),null);
 assert.equal(a.encodeAulnaieCarnet(fixtures()[0].raw,record),null);
});
test('Aulnaie A : extension canonique de chaque vrai carnet v6–9, données intactes, opt-in strict et aucun nœud injecté',()=>{
 const a=api();
 for(const {raw,version,seed} of supported()){
  const source=JSON.parse(raw),marked=a.encodeAulnaieCarnet(raw,record);assert.ok(marked);
  const next=JSON.parse(marked);
  assert.equal(next.version,version);assert.equal(next.requires.at(-1),CAP);assert.equal(next.requires.filter(x=>x===CAP).length,1);
  assert.deepEqual(next.aulnaieResources,record);
  assert.deepEqual(next.voyage,source.voyage);
  assert.equal(a.readAulnaieCarnet(marked).status,'protected');
  const read=a.readAulnaieCarnet(marked,options);assert.equal(read.status,'lab');
  assert.equal(read.baseRaw,raw);assert.deepEqual(read.family,record);assert.equal(read.raw,marked);
  assert.equal(a.encodeAulnaieCarnet(read.baseRaw,read.family),marked);
  const native=readClochesSession(read.baseRaw)!;assert.equal(native.world.seed,seed);
  assert.deepEqual(native.world.shoal.nodes.map(x=>x.id),['goulet-noir:basalte-haut']);
  assert.equal(saveClochesSession(native),raw);assert.equal(a.encodeAulnaieCarnet(marked,record),null);
 }
});
test('Aulnaie A : données épuisées, délai et repousse canonique restent validables sans faire avancer le monde',()=>{
 const a=api(),raw=supported()[0].raw,t=JSON.parse(raw).t;
 for(const f of [{id:ID,left:2},{id:ID,left:1},{id:ID,left:0,regrowAt:t+900},{id:ID,left:0,regrowAt:900}]){
  const marked=a.encodeAulnaieCarnet(raw,f);assert.ok(marked);const read=a.readAulnaieCarnet(marked,options);
  assert.equal(read.status,'lab');assert.deepEqual(read.family,f);assert.equal(read.baseRaw,raw);
  assert.equal(JSON.parse(read.baseRaw).t,t);
 }
 for(const f of [{id:ID,left:4},{id:ID,left:-1},{id:ID,left:-0},{id:ID,left:.5},{id:ID,left:'1'},{id:'fake',left:3},
 {id:ID,left:0},{id:ID,left:0,regrowAt:899},{id:ID,left:0,regrowAt:t+900.01},{id:ID,left:0,regrowAt:NaN},
 {id:ID,left:0,regrowAt:Infinity},{id:ID,left:1,regrowAt:t+5},{id:ID,left:3,max:3},{id:ID,left:3,x:1}])assert.equal(a.encodeAulnaieCarnet(raw,f),null);
});
test('Aulnaie A : marqueur manquant, dossier manquant, double jeton, données injectées et futurs autres protégés sans lecture',()=>{
 const a=api(),raw=supported()[0].raw,marked=a.encodeAulnaieCarnet(raw,record)!;
 const change=(modify)=>{const j=JSON.parse(marked);modify(j);return JSON.stringify(j);};
 const variants=[
  change(j=>{delete j.requires}),change(j=>{delete j.aulnaieResources}),
  change(j=>{delete j.aulnaieResources;j.requires=CAP}),
  change(j=>{delete j.aulnaieResources;j.requires={malformed:CAP}}),
  change(j=>{delete j.aulnaieResources;delete j.requires;j.delta[ID]=1}),
  change(j=>{j.requires.push(CAP)}),change(j=>{j.requires=[CAP,'construction-angle.v1']}),
  change(j=>{j.requires=['aulnaie-ressources.v2']}),change(j=>{j.aulnaieResources.left=4}),
  change(j=>{j.aulnaieResources.regrowAt=999}),change(j=>{j.aulnaieResources={id:ID,left:3,max:3}}),
  change(j=>{j.aulnaieResources=null}),change(j=>{j.version=5}),change(j=>{j.voyage.shoalVisited=false}),
  change(j=>{j.voyage.delta[ID]=1}),change(j=>{j.voyage.regrowth={[ID]:1234}}),
  change(j=>{j.aulnaieResources={id:ID,left:0,regrowAt:1}}),
  marked+'\n',marked.replace('"left":3','"left":2,"left":3'),
  JSON.stringify({...JSON.parse(raw),aulnaieResources:record}),
  JSON.stringify({...JSON.parse(raw),requires:['future-capability.v99']}),
 ];
 for(const bad of variants){
  assert.equal(a.readAulnaieCarnet(bad,options).status,'protected',bad.slice(-160));
  assert.equal(a.inspectAulnaiePair({raw,backup:bad},options).status,'protected');
  assert.equal(a.inspectAulnaiePair({raw:bad,backup:raw},options).status,'protected');
  assert.equal(a.encodeAulnaieCarnet(bad,record),null);
 }
});
test('Aulnaie A : ancien lecteur réel v6–9 refuse futures copies dans les deux ordres et un writer obsolète ne peut écrire',()=>{
 const a=api();
 for(const {raw} of supported()){
  const marked=a.encodeAulnaieCarnet(raw,record)!;
  assert.equal(futureClochesSession(marked),true);assert.equal(readClochesSession(marked),null);
  for(const [primary,backup] of [[raw,marked],[marked,raw]]){
   const key='duskvarn-v1-1',bytes=new Map([[key,raw],[key+'-backup',raw],['duskvarn-v1-2',raw]]);
   let writes=0;const store={getItem:k=>bytes.get(k)??null,setItem:(k,v)=>{writes++;bytes.set(k,v);}};
   const stale=slotWriter(key,{raw,backup:raw});bytes.set(key,primary);bytes.set(key+'-backup',backup);
   Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
   try{
    const found=readCarnet('1',true);assert.equal(found.future,true);assert.equal(found.state,null);
    assert.equal(found.canRotate(raw),false);assert.equal(stale.write(store,raw,found.canRotate),false);
    assert.equal(writes,0);assert.equal(bytes.get(key),primary);assert.equal(bytes.get(key+'-backup'),backup);assert.equal(bytes.get('duskvarn-v1-2'),raw);
   }finally{Reflect.deleteProperty(globalThis,'localStorage');}
  }
 }
});
test('Aulnaie A : inspection de paire nouvelle pure, opt-in et accord byte-à-byte uniquement, divergence sans rotation ni sélection',()=>{
 const a=api();
 for(const {raw} of supported()){
  const one=a.encodeAulnaieCarnet(raw,record)!;
  const two=a.encodeAulnaieCarnet(raw,{id:ID,left:2})!;
  for(const pair of [{raw:one,backup:one},{raw:one,backup:null},{raw:null,backup:one}]){
   assert.equal(a.inspectAulnaiePair(pair).status,'protected');
   const found=a.inspectAulnaiePair(pair,options);assert.equal(found.status,'lab');assert.equal(found.selectedRaw,one);assert.equal(found.canRotate,false);
  }
  for(const pair of [{raw,backup:one},{raw:one,backup:raw},{raw:one,backup:two},{raw:two,backup:one},{raw:one,backup:'broken'},{raw:'broken',backup:one}]){
   const snapshot=JSON.stringify(pair),found=a.inspectAulnaiePair(pair,options);
   assert.equal(found.status,'protected');assert.equal(found.selectedRaw,null);assert.equal(found.canRotate,false);
   assert.equal(JSON.stringify(pair),snapshot);
  }
 }
});
