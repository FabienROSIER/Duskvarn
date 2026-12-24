import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newWorld,stock,place,serialize,restore,futureCarnet,manage} from '../src/world.ts';
import {readClochesSession,saveClochesSession,futureClochesSession} from '../src/cloches-session.ts';

const capability='construction-angle.v1';
test('une dalle angulaire déclare sa capacité et se recharge sans frais ni mutation',()=>{
 const s=newWorld(118);
 Object.assign(s.player,{x:-9,z:14.2});
 s.bag={bois:12,pierre:5,fibre:4,baies:0};
 s.atelier={...stock(s),bench2:true};
 assert.ok(place(s,'caillebotis',{x:-9,z:17,angleSol:90},0).ok);
 const raw=serialize(s),j=JSON.parse(raw);
 assert.deepEqual(j.requires,[capability]);
 assert.equal(j.version,6);
 assert.equal(futureCarnet(raw),false);
 const restored=restore(raw)!;
 assert.ok(restored);
 assert.equal(serialize(restored),raw);
 assert.deepEqual(restored.bag,{bois:9,pierre:4,fibre:4,baies:0});
 assert.equal(restored.buildings[0].angleSol,90);
 // The already-published e3 reader did not mark this capability: don't discard those saves.
 const unmarked={...j};delete unmarked.requires;
 const migrated=restore(JSON.stringify(unmarked))!;
 assert.ok(migrated);assert.equal(serialize(migrated),raw);
 for(const requires of [[capability,capability],[capability,'coastal-nav.v1']]){
   assert.equal(!!restore(JSON.stringify({...j,requires})),false);
 }
 assert.equal(!!restore(JSON.stringify({...j,buildings:[]})),false);
 Object.assign(restored.player,{x:-9,z:15.5});
 assert.ok(manage(restored,restored.buildings[0].id,'remove').ok);
 assert.equal(JSON.parse(serialize(restored)).requires,undefined);
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const){
 test('conserve les annexes, le monde et la capacité en carnet v'+version,()=>{
   const before=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8');
   const session=readClochesSession(before)!;
   assert.ok(session);
   assert.equal(saveClochesSession(session),before);
   const s=session.world;s.atelier={...stock(s),bench2:true};
   // A previous dry Rivage construction stays present during an excursion.
   s.buildings.push({id:'pose-'+ ++s.serial,kind:'caillebotis',x:s.spawn.x,z:s.spawn.z,a:0,angleSol:90});
   const raw=saveClochesSession(session),j=JSON.parse(raw);
   assert.equal(j.version,version);
   assert.equal(j.cloches.prior,6);
   assert.equal(j.requires.at(-1),capability);
   assert.equal(futureClochesSession(raw),false);
   const resumed=readClochesSession(raw)!;assert.ok(resumed);
   assert.equal(saveClochesSession(resumed),raw);
   assert.deepEqual(resumed.world.buildings,s.buildings);
   const unmarked={...j,requires:j.requires.filter((t:string)=>t!==capability)};
   const migrated=readClochesSession(JSON.stringify(unmarked))!;
   assert.ok(migrated);assert.equal(saveClochesSession(migrated),raw);
   assert.equal(!!readClochesSession(JSON.stringify({...j,requires:[...j.requires,capability]})),false);
 });
}
