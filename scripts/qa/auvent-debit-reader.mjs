// Run from repo root with --experimental-strip-types and the extracted exact
// b0e475ff94584a5b3d9b7a927a3dbe3af11e7467 source path (see documentation).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as g from '../../src/world.ts';
import * as cs from '../../src/cloches-session.ts';
import {mixedCoveredCamp} from '../../tests/auvent-debit-fixture.ts';
const prior=process.argv[2];if(!prior)throw Error('Chemin du lecteur b0e475ff extrait requis.');
const oldG=await import(pathToFileURL(resolve(prior,'src/world.ts')).href);
const oldCS=await import(pathToFileURL(resolve(prior,'src/cloches-session.ts')).href);
function fixture(api,seed,x,z){
 const s=api.newWorld(seed);s.atelier={...api.stock(s),bench2:true};s.bag={bois:100,pierre:100,fibre:100,baies:30};Object.assign(s.player,{x,z:z+3});
 assert.equal(api.place(s,'auvent',{x,z},0).ok,true);assert.equal(api.place(s,'scierie',{x,z:z-.45},0).ok,true);
 assert.equal(api.manage(s,s.buildings[1].id,'sciage').ok,true);return s;
}
const legacy=fixture(oldG,118,-9,17),old=oldG.serialize(legacy),resumed=g.restore(old);
assert.equal(g.serialize(resumed),old);assert.equal(g.production(resumed.buildings[1],resumed.t).remaining,45);
console.log('exact old aligned lot -> new reader: byte-stable, 45 s');
const s=fixture(g,118,-9,17);
for(const remove of [false,true]){
 if(remove)assert.equal(g.manage(s,s.buildings[0].id,'remove').ok,true);
 const raw=g.serialize(s);assert.equal(oldG.futureCarnet(raw),true);assert.equal(oldG.restore(raw),null);assert.equal(g.serialize(g.restore(raw)),raw);
 console.log('exact old b0e reader future/refuse v6, canopy '+(remove?'removed':'present'));
}
s.t+=40.5;assert.equal(g.manage(s,s.buildings[0].id,'collect').ok,true);const finished=g.serialize(s);assert.equal(oldG.futureCarnet(finished),false);assert.equal(oldG.serialize(oldG.restore(finished)),finished);
console.log('new lot collected -> exact old reader byte-stable');
for(const [v,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']]){
 const old=readFileSync(new URL('../../tests/fixtures/'+file,import.meta.url),'utf8'),session=cs.readClochesSession(old);assert.equal(oldCS.saveClochesSession(oldCS.readClochesSession(old)),old);
 const past=fixture(g,session.world.seed,-15,3);assert.equal(g.manage(past,past.buildings[0].id,'remove').ok,true);session.world.buildings.push({...past.buildings[0],id:'pose-'+ ++session.world.serial});session.world.atelier={...g.stock(session.world),bench2:true};
 const raw=cs.saveClochesSession(session);assert.equal(oldCS.futureClochesSession(raw),true);assert.equal(oldCS.readClochesSession(raw),null);assert.equal(cs.saveClochesSession(cs.readClochesSession(raw)),raw);
 console.log('exact old b0e reader future/refuse v'+v+', canopy removed');
}

// Both exact readers construct the same actual mixed camp through native
// transactions, including the sole gratis mission sail at 100 paid parts.
const previous=mixedCoveredCamp(oldG,true),legacyMixed=oldG.serialize(previous.s);
assert.equal(g.serialize(g.restore(legacyMixed)),legacyMixed);
assert.equal(g.production(g.restore(legacyMixed).buildings.find(b=>b.id===previous.saw.id),previous.s.t).remaining,45);
assert.equal(oldG.futureCarnet(legacyMixed),false);
const next=mixedCoveredCamp(g,true),markedMixed=g.serialize(next.s),markedJSON=JSON.parse(markedMixed);
assert.deepEqual(markedJSON.requires,[g.CONSTRUCTION_ANGLE_CAPABILITY,g.CONSTRUCTION_FLOOR_CAPABILITY,g.CONSTRUCTION_CANOPY_CAPABILITY,g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY,g.CANOPY_SAWING_CAPABILITY]);
assert.equal(g.serialize(g.restore(markedMixed)),markedMixed);assert.equal(oldG.futureCarnet(markedMixed),true);assert.equal(oldG.restore(markedMixed),null);
for(const mutate of [j=>j.requires.pop(),j=>j.requires.push(g.CANOPY_SAWING_CAPABILITY),j=>j.requires.reverse(),j=>j.buildings.at(-1).roofPaid=true]){const j=JSON.parse(markedMixed);mutate(j);assert.equal(g.restore(JSON.stringify(j)),null);}
console.log('exact b0e mixed angle/floor/auvent/J2/J3 + 100 paid + free sail byte-stable; J4 marked last/refuse old and forged');
const c=next.s.buildings.find(b=>b.kind==='auvent');Object.assign(next.s.player,{x:c.x,z:c.z+2.7});
assert.ok(g.manage(next.s,c.id,'remove').ok);const removed=g.serialize(next.s);
assert.equal(oldG.futureCarnet(removed),true);assert.equal(oldG.restore(removed),null);assert.equal(g.serialize(g.restore(removed)),removed);
next.s.t+=40.5;assert.ok(g.manage(next.s,next.saw.id,'collect').ok);
const mixedFinished=g.serialize(next.s);assert.equal(oldG.futureCarnet(mixedFinished),false);assert.equal(oldG.serialize(oldG.restore(mixedFinished)),mixedFinished);
console.log('mixed after canopy removal still marked/refused; collected restores exact b0e readability');
// Mixed-world wrapper proof, based on the exact historical wrapper fixtures:
// copy only the complete genuinely paid synthetic camp, preserve wrapper
// excursion/navigation/survey/ferrage metadata and verify unmarked then marked.
for(const [v,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']]){
 const fixtureRaw=readFileSync(new URL('../../tests/fixtures/'+file,import.meta.url),'utf8');
 function wrap(api,reader,writer){
  const session=reader(fixtureRaw),{s}=mixedCoveredCamp(api,true),w=session.world;
  assert.equal(w.seed,s.seed);
  for(const key of ['buildings','j2','serial','choice','atelier','bag'])w[key]=s[key];
  return writer(session);
 }
 const legacy=wrap(oldG,oldCS.readClochesSession,oldCS.saveClochesSession);
 assert.equal(oldCS.saveClochesSession(oldCS.readClochesSession(legacy)),legacy);
 assert.equal(cs.saveClochesSession(cs.readClochesSession(legacy)),legacy);
 const marked=wrap(g,cs.readClochesSession,cs.saveClochesSession),j=JSON.parse(marked);
 assert.equal(j.version,v);assert.equal(j.requires.at(-1),g.CANOPY_SAWING_CAPABILITY);
 assert.equal(cs.saveClochesSession(cs.readClochesSession(marked)),marked);
 assert.equal(oldCS.futureClochesSession(marked),true);assert.equal(oldCS.readClochesSession(marked),null);
 for(const mutate of [b=>b.requires.pop(),b=>b.requires.push(g.CANOPY_SAWING_CAPABILITY),b=>b.requires.reverse()]){const bad=JSON.parse(marked);mutate(bad);assert.equal(cs.readClochesSession(JSON.stringify(bad)),null);}
 console.log('exact mixed old/new wrapper v'+v+' byte-stable/unmarked and old refuses marked + forged new');
}
