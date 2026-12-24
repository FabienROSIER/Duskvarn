// Run from repo root with --experimental-strip-types and the extracted exact
// a4cf1ba6c272766f76f5da8514f9d4f15a584669 source path (see documentation).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as g from '../../src/world.ts';
import * as cs from '../../src/cloches-session.ts';
const prior=process.argv[2];if(!prior)throw Error('Chemin du lecteur a4cf1ba6 extrait requis.');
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
 console.log('exact old a4cf reader future/refuse v6, canopy '+(remove?'removed':'present'));
}
s.t+=40.5;assert.equal(g.manage(s,s.buildings[0].id,'collect').ok,true);const finished=g.serialize(s);assert.equal(oldG.futureCarnet(finished),false);assert.equal(oldG.serialize(oldG.restore(finished)),finished);
console.log('new lot collected -> exact old reader byte-stable');
for(const [v,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']]){
 const old=readFileSync(new URL('../../tests/fixtures/'+file,import.meta.url),'utf8'),session=cs.readClochesSession(old);assert.equal(oldCS.saveClochesSession(oldCS.readClochesSession(old)),old);
 const past=fixture(g,session.world.seed,-15,3);assert.equal(g.manage(past,past.buildings[0].id,'remove').ok,true);session.world.buildings.push({...past.buildings[0],id:'pose-'+ ++session.world.serial});session.world.atelier={...g.stock(session.world),bench2:true};
 const raw=cs.saveClochesSession(session);assert.equal(oldCS.futureClochesSession(raw),true);assert.equal(oldCS.readClochesSession(raw),null);assert.equal(cs.saveClochesSession(cs.readClochesSession(raw)),raw);
 console.log('exact old a4cf reader future/refuse v'+v+', canopy removed');
}
