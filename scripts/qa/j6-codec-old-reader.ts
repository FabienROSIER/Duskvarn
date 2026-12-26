/** QA-LAB synthetic codec proof against exact archived .131 source.
 * Usage: node --experimental-strip-types scripts/qa/j6-codec-old-reader.ts <old-source-root>
 * No actual native J6 purchase, save-file writing, user state or browser. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as g from '../../src/world.ts';
import {readClochesSession,saveClochesSession} from '../../src/cloches-session.ts';
import {addFixtureJ6,campJ6} from '../../tests/j6-codec-fixture.ts';
const old=process.argv[2];assert.ok(old,'exact old .131 source directory required');
const hashes={'src/world.ts':'5859a0121bd94f5b4ac48671f0a3c95a322c4dbe','src/cloches-session.ts':'c8a9441243a8d51dcbe904f1b5045f255e8da818','src/carnets-accueil.ts':'62873c7f80d5341a1325b01fef6722c926c53448','src/carnet-ecriture.ts':'60a522d2f91bbf1d53e9daa533bac7c25baabf00'};
for(const [p,h] of Object.entries(hashes)){const b=readFileSync(resolve(old,p)),sha=createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');assert.equal(sha,h);}
const load=(p:string)=>import(pathToFileURL(resolve(old,p)).href),w=await load('src/world.ts'),c=await load('src/cloches-session.ts'),title=await load('src/carnets-accueil.ts');
const CAP='construction-mezzanine.v1',reports=[];
function prove(raw:string,ordinary:string,version:number){
 assert.ok(JSON.parse(raw).requires.includes(CAP));assert.ok(w.futureCarnet(raw));assert.equal(w.restore(raw),null);assert.ok(c.futureClochesSession(raw));assert.equal(c.readClochesSession(raw),null);
 const ordinaryRead=c.readClochesSession(ordinary);assert.ok(ordinaryRead);assert.equal(c.saveClochesSession(ordinaryRead),ordinary);
 let cases=0;for(const [a,b] of [[raw,ordinary],[ordinary,raw]]){const key=title.saveKey('1'),bytes=new Map([[key,a],[key+'-backup',b]]);let writes=0;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null,setItem:()=>{writes++;}}});try{for(const cloches of [false,true]){const e=title.readCarnet('1',cloches);assert.equal(e.future,true);assert.equal(e.state,null);assert.equal(e.session,null);assert.equal(e.canRotate(ordinary),false);assert.equal(e.bytes.raw,a);assert.equal(e.bytes.backup,b);assert.equal(bytes.get(key),a);assert.equal(bytes.get(key+'-backup'),b);assert.equal(writes,0);cases++;}}finally{Reflect.deleteProperty(globalThis,'localStorage');}}
 reports.push({version,sha256:createHash('sha256').update(raw).digest('hex'),bytes:Buffer.byteLength(raw),marked:true,oldWorldRefused:true,oldWrapperRefused:true,oldOrdinaryRoundtrip:true,slotCases:cases,writes:0});
}
{const s=campJ6(),ordinary=g.serialize(s);addFixtureJ6(s);prove(g.serialize(s),ordinary,6);}
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const){const ordinary=readFileSync(new URL('../../tests/fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(ordinary)!;const s=campJ6(session.world.seed,session.world.buildings,session.world.serial);addFixtureJ6(s);Object.assign(session.world,{buildings:s.buildings,atelier:s.atelier,bag:s.bag,serial:s.serial,j6:s.j6});prove(saveClochesSession(session),ordinary,version);}
console.log(JSON.stringify({oldSource:'63eb7edec0d8e29abb77ce9571fc19f0d6626073',verifiedBlobs:hashes,reports,slotCases:reports.reduce((n,r)=>n+r.slotCases,0),writes:0,synthetic:true},null,2));
