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
