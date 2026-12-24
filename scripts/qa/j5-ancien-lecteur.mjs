/** Run with an independently exported exact pre-J5 source tree as argv[2]. No raw save emitted. */
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import * as W from '../../src/world.ts';
import {clochesSession,readClochesSession,saveClochesSession} from '../../src/cloches-session.ts';
import {previewLocalSupplySession,commitLocalSupplySession} from '../../src/approvisionnement-session.ts';
const oldRoot=process.argv[2];if(!oldRoot)throw Error('Passer le dossier source exact 46e595 exporté séparément.');
const oldW=await import(pathToFileURL(resolve(oldRoot,'src/world.ts')).href),oldC=await import(pathToFileURL(resolve(oldRoot,'src/cloches-session.ts')).href);
assert.equal(oldW.previewLocalSupply,undefined,'vrai lecteur antérieur sans J5');
const ready={bench:true,crate:true,floor:true};
for(const [version,file] of [[1,null],[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']]){
 const session=file?readClochesSession(readFileSync(new URL('../../tests/fixtures/'+file,import.meta.url),'utf8').trim()):clochesSession(W.newWorld(118)),s=session.world;
 if(file){delete session.excursion;session.seen=true;s.region='home';s.nav={version:1,mode:'moored',dock:'home'};Object.assign(s.player,{x:-21,z:8.5});s.atelier={...W.stock(s),bench2:true};}
 else Object.assign(s.player,{x:-9,z:19.8});
 s.axe=true;s.bag={bois:100,pierre:100,fibre:100,baies:3};
 assert.ok(W.place(s,'etabli',file?{x:-19,z:8.5}:{x:-9,z:17},file?3*Math.PI/2:0).ok);const bench=s.buildings.at(-1);
 const boxPos=file?{x:-21,z:6.5}:{x:-7,z:18};
 if(file){assert.ok(W.place(s,'caillebotis',boxPos,0).ok);const floor=s.buildings.at(-1);assert.ok(W.place(s,'casier',boxPos,0,false,false,{kind:'floor',ids:[floor.id]}).ok);}else assert.ok(W.place(s,'casier',boxPos,0).ok);
 const crate=s.buildings.at(-1);assert.ok(W.transferCrate(s,crate.id,'bois','deposit').ok);s.bag.bois=1;
 const pre=saveClochesSession(session);assert.equal(JSON.parse(pre).version,version);const legacy=oldC.readClochesSession(pre);assert.ok(legacy);assert.equal(oldC.saveClochesSession(legacy),pre);
 // Historic equivalent: one explicit unit out of chosen box, then old ordinary craft.
 assert.ok(oldW.transferCrate(legacy.world,crate.id,'bois','withdraw').ok);assert.ok(oldW.assemble(legacy.world,'planche').ok);
 const q=previewLocalSupplySession(session,'planche',bench.id,crate.id,ready);assert.ok(q.plan,q.why);assert.ok(commitLocalSupplySession(session,q.plan,ready).ok);
 const after=saveClochesSession(session);assert.equal(after,oldC.saveClochesSession(legacy),'J5 exactly equivalent to the old two deliberate gestures');
 const read=oldC.readClochesSession(after);assert.ok(read);assert.equal(oldC.saveClochesSession(read),after);assert.equal(oldC.futureClochesSession(after),false);
 console.log(`v${version}: old reader exact, old manual withdrawal + craft identical, no new capability`);
}

// Cumulative proof against an independently exported exact dd600d6 reader:
// J5 never creates a capability; the existing six tokens remain in their exact order.
const previousRoot=process.argv[3];if(!previousRoot)throw Error('Passer aussi le dossier source exact dd600d6 exporté séparément.');
const previousW=await import(pathToFileURL(resolve(previousRoot,'src/world.ts')).href),previousC=await import(pathToFileURL(resolve(previousRoot,'src/cloches-session.ts')).href);
assert.equal(previousW.previewLocalSupply,undefined);
const {mixedCoveredCamp}=await import('../../tests/auvent-debit-fixture.ts');
for(const [version,file] of [[6,null],[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']]){
 const {s,saw}=mixedCoveredCamp(W);const toe={x:-18.5,z:4.85};Object.assign(s.player,toe);W.discover(s);
 assert.ok(W.place(s,'etabli',{x:-19.8,z:3.5},0).ok);const bench=s.buildings.at(-1),box=s.buildings.find(b=>b.kind==='casier');assert.ok(W.transferCrate(s,box.id,'bois','deposit').ok);
 // The genuine gratis mission choice is retained alongside the elevated and covered assets.
 Object.assign(s.player,s.rack);W.discover(s);assert.ok(W.choose(s,'toit').ok);Object.assign(s.player,toe);W.discover(s);s.bag.bois=1;
 const session=file?readClochesSession(readFileSync(new URL('../../tests/fixtures/'+file,import.meta.url),'utf8').trim()):clochesSession(s);
 if(file){const historical=session.world;assert.equal(historical.seed,s.seed);for(const key of ['buildings','j2','serial','choice','atelier','bag','player','axe'])historical[key]=s[key];delete session.excursion;session.seen=true;historical.region='home';historical.nav={version:1,mode:'moored',dock:'home'};}
 const pre=saveClochesSession(session),j=JSON.parse(pre);assert.equal(j.version,version);assert.deepEqual(j.requires.slice(-6),[W.CONSTRUCTION_ANGLE_CAPABILITY,W.CONSTRUCTION_FLOOR_CAPABILITY,W.CONSTRUCTION_CANOPY_CAPABILITY,W.CONSTRUCTION_J2_CAPABILITY,W.CONSTRUCTION_J3_CAPABILITY,W.CANOPY_SAWING_CAPABILITY]);assert.equal(j.choice,'toit');assert.equal(saw.batch.covered,true);
 const previous=previousC.readClochesSession(pre);assert.ok(previous);assert.equal(previousC.saveClochesSession(previous),pre);assert.equal(previousC.futureClochesSession(pre),false);
 assert.ok(previousW.transferCrate(previous.world,box.id,'bois','withdraw').ok);assert.ok(previousW.assemble(previous.world,'planche').ok);
 const q=previewLocalSupplySession(session,'planche',bench.id,box.id,ready);assert.ok(q.plan,q.why);assert.equal(saveClochesSession(session),pre);assert.ok(commitLocalSupplySession(session,q.plan,ready).ok);
 const after=saveClochesSession(session),a=JSON.parse(after);assert.equal(after,previousC.saveClochesSession(previous));assert.deepEqual(a.requires,j.requires);for(const field of ['baseVersion','cloches','voyage','dawn','visits'])assert.deepEqual(a[field],j[field]);assert.deepEqual(a.j2,j.j2);assert.equal(a.serial,j.serial);assert.equal(a.choice,j.choice);assert.equal(a.t,j.t);assert.deepEqual(a.buildings.find(b=>b.id===saw.id).batch,j.buildings.find(b=>b.id===saw.id).batch);assert.equal(previousC.futureClochesSession(after),false);assert.equal(previousC.saveClochesSession(previousC.readClochesSession(after)),after);
 for(const mutate of [b=>b.requires.pop(),b=>b.requires.push(W.CANOPY_SAWING_CAPABILITY),b=>b.requires.reverse(),b=>{b.buildings.find(o=>o.id===saw.id).batch.covered=false;}]){const bad=JSON.parse(after);mutate(bad);const forged=JSON.stringify(bad);assert.equal(readClochesSession(forged),null);assert.equal(previousC.readClochesSession(forged),null);}
 // An older pre-J2/J3/J4 reader must still reject existing unknown capabilities,
 // not be tricked by the newly completed J5 action.
 assert.equal(oldC.futureClochesSession(pre),true);assert.equal(oldC.readClochesSession(pre),null);assert.equal(oldC.futureClochesSession(after),true);assert.equal(oldC.readClochesSession(after),null);
 console.log(`mixed v${version}: exact dd600 old reader/manual-equivalent, unchanged six tokens/sail/lot, exact 46e still future`);
}
