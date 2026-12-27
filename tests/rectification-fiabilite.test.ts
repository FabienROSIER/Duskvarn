import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {newWorld,step,choose,useCargo,footInteraction,footActionReady,attack,restore,serialize,manage,place,futureCarnet} from '../src/world.ts';
import {MATERIAL_LIMIT} from '../src/resource-gather.ts';
import {slotBytes,slotWriter} from '../src/carnet-ecriture.ts';
import {readClochesSession} from '../src/cloches-session.ts';
import {readCarnetBytes} from '../src/carnets-accueil.ts';
import {firstChoiceShelterId} from '../src/toit-modele.ts';
const limit=MATERIAL_LIMIT;

function arrived(seed:number){
  const s=newWorld(seed);Object.assign(s.player,s.rack);
  assert.ok(choose(s,'treuil').ok);
  for(let i=0;i<60;i++)step(s,.25,{x:0,z:0});
  assert.equal(s.cargo,'livre');return s;
}
test('QA01 : une caisse qui ne tient pas entièrement demeure au quai; une place exacte peut être encaissée une fois',()=>{
 for(const seed of [42,233])for(const material of ['bois','pierre','fibre'] as const){
  const s=arrived(seed);s.bag={bois:limit-5,pierre:limit-3,fibre:limit-2,baies:0};
  s.bag[material]++;
  const raw=serialize(s);assert.ok(restore(raw));
  assert.equal(footInteraction(s).kind,'cargo');assert.equal(footActionReady(s,footInteraction(s)),false);
  assert.match(footInteraction(s).hint,/place|sac/i);
  assert.equal(useCargo(s).ok,false);assert.equal(serialize(s),raw);
  s.bag[material]--;assert.equal(footActionReady(s,footInteraction(s)),true);
  assert.ok(useCargo(s).ok);assert.equal(s.cargo,'pris');
  assert.deepEqual(s.bag,{bois:limit,pierre:limit,fibre:limit,baies:0});assert.ok(restore(serialize(s)));
  assert.equal(useCargo(s).ok,false);
 }
});
test('QA01 : victoire Fend-Sel et récompense explicite même lorsque le sac de fibres est plein',()=>{
 for(const space of [0,1,2,3])for(const seed of [42,233]){
  const s=newWorld(seed);s.enemySeen=true;s.dawn=true;s.t=2550;step(s,1/60,{x:0,z:0});
  assert.ok(s.enemy);s.enemy.hp=1;Object.assign(s.player,{x:s.enemy.x,z:s.enemy.z});s.bag.fibre=limit-space;
  const r=attack(s);assert.ok(r.ok);assert.equal(s.enemy,null);
  assert.equal(s.bag.fibre,Math.min(limit,limit-space+2));assert.ok(restore(serialize(s)));
  if(space<2)assert.match(r.why,/sac|place/i);
 }
});
test('QA01 : aucun ACK, génération ni rotation si le prochain snapshot est invalide, même si les copies précédentes sont valides',()=>{
 const key='1',base=newWorld(42),a=serialize(base);base.t+=2;const b=serialize(base);
 const map=new Map([[key,b],[key+'-backup',a]]);let writes=0;
 const store={getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{writes++;map.set(k,v);}};
 const writer=slotWriter(key,slotBytes(store,key)),valid=(r:string)=>!!readClochesSession(r);
 assert.ok(writer.write(store,b,valid,valid));const generation=writer.ackGeneration();
 base.bag.bois=limit+1;const invalid=serialize(base);assert.equal(valid(invalid),false);
 assert.throws(()=>writer.write(store,invalid,valid,valid),/invalide/i);
 // Runtime JavaScript call without the new mandatory validity predicate must also fail.
 assert.throws(()=>Reflect.apply(writer.write,writer,[store,invalid,valid]),/invalide/i);
 assert.deepEqual(slotBytes(store,key),{raw:b,backup:a});assert.equal(writes,0);assert.equal(writer.ackGeneration(),generation);assert.equal(writer.acknowledged(store),null);
 const corrupted=new Map([[key,invalid],[key+'-backup',a]]),badStore={getItem:(k:string)=>corrupted.get(k)??null,setItem:(k:string,v:string)=>{throw Error('unexpected write');}};
 const badWriter=slotWriter(key,slotBytes(badStore,key));
 assert.throws(()=>badWriter.write(badStore,invalid,valid,valid),/invalide/i);
 assert.equal(badWriter.ackGeneration(),0);assert.equal(badWriter.acknowledged(badStore),null);
 assert.deepEqual(slotBytes(badStore,key),{raw:invalid,backup:a});
 const rescued=new Map([[key,'illisible'],[key+'-backup',a]]),rescueStore={getItem:(k:string)=>rescued.get(k)??null,setItem:(k:string,v:string)=>rescued.set(k,v)};
 const rescueWriter=slotWriter(key,slotBytes(rescueStore,key));
 assert.throws(()=>rescueWriter.write(rescueStore,invalid,valid,valid),/invalide/i);
 assert.deepEqual(slotBytes(rescueStore,key),{raw:'illisible',backup:a});
 assert.ok(rescueWriter.write(rescueStore,b,valid,valid));assert.deepEqual(slotBytes(rescueStore,key),{raw:b,backup:a});
 base.bag.bois=limit;const good=serialize(base);
 // The protected historical backup must survive, despite the new snapshot being valid.
 assert.ok(writer.write(store,good,()=>false,valid));assert.deepEqual(slotBytes(store,key),{raw:good,backup:a});assert.equal(writes,1);
});
test('QA03 : après retrait de la vraie voile, une construction payée au même emplacement ne devient jamais la voile',()=>{
 const s=newWorld(42);s.bag={bois:20,pierre:20,fibre:20,baies:0};Object.assign(s.player,s.rack);
 assert.ok(chooseAndInstallSailFixture(s).ok);const old=s.buildings[0];assert.equal(firstChoiceShelterId(s),old.id);
 Object.assign(s.player,s.shelter);assert.ok(manage(s,old.id,'remove').ok);
 const initial={...s.bag};assert.ok(place(s,'toit',s.shelter,0).ok);
 assert.equal(s.buildings[0].roofPaid,true);
 const restored=restore(serialize(s))!;assert.ok(restored);assert.equal(firstChoiceShelterId(restored),undefined);
 assert.ok(manage(restored,restored.buildings[0].id,'remove').ok);assert.deepEqual(restored.bag,initial);
});
test('QA04 : une exigence legacy inconnue reste opaque et ne peut pas écraser le dernier secours valide',()=>{
 const raw=serialize(newWorld(42)),future=JSON.stringify({...JSON.parse(raw),requires:['future-progress.v1'],futureProgress:{turn:7}});
 assert.equal(futureCarnet(future),true);assert.equal(restore(future),null);assert.equal(readClochesSession(future),null);
 for(const bytes of [{raw:future,backup:raw},{raw,backup:future}]){
  const found=readCarnetBytes(bytes,true);
  assert.equal(found.future,true);assert.equal(found.state,null);assert.equal(found.selectedRaw,null);assert.equal(found.canRotate(raw),false);
  assert.deepEqual(found.bytes,bytes);
 }
 assert.equal(serialize(restore(raw)!),raw);
 const empty=JSON.stringify({...JSON.parse(raw),requires:[]});assert.equal(serialize(restore(empty)!),raw);
 for(const requires of [null,'future',{},[''],[42]]){
  const invalid=JSON.stringify({...JSON.parse(raw),requires});
  assert.equal(futureCarnet(invalid),false);assert.equal(restore(invalid),null);
 }
});

test('QA04 : versions 2–5 réellement historiques intactes, exigences ajoutées protégées dans les deux copies',()=>{
 const fixtures=['carnets-historiques/v2-mer.json','carnets-historiques/v3-cable.json','carnets-historiques/v4-contrepoids.json','carte-cable-compacte.v5.json'];
 for(const [i,name] of fixtures.entries()){
  const raw=readFileSync(new URL('./fixtures/'+name,import.meta.url),'utf8'),j=JSON.parse(raw);
  assert.equal(j.version,i+2);assert.equal(serialize(restore(raw)!),raw);
  for(const requires of [['future-progress.v1'],['construction-angle.v1']]){
   const future=JSON.stringify({...j,requires,extensionOpaque:{n:7}});
   assert.equal(futureCarnet(future),true);assert.equal(restore(future),null);assert.equal(readClochesSession(future),null);
   for(const pair of [{raw:future,backup:raw},{raw,backup:future}]){
    const read=readCarnetBytes(pair,true);assert.equal(read.future,true);assert.equal(read.selectedRaw,null);assert.equal(read.canRotate(raw),false);
    assert.deepEqual(read.bytes,pair);
   }
  }
  assert.equal(serialize(restore(JSON.stringify({...j,requires:[]}))!),raw);
 }
});
