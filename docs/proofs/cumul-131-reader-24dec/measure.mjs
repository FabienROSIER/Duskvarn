import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as W from './src/world.ts';
import * as C from './src/cloches-session.ts';
import * as R from './src/carnets-accueil.ts';
import * as oldW from './.prior-reader-130/src/world.ts';
import * as oldC from './.prior-reader-130/src/cloches-session.ts';
import * as oldR from './.prior-reader-130/src/carnets-accueil.ts';
const hash=s=>createHash('sha256').update(s).digest('hex'),cap=W.CONSTRUCTION_WINDOW_CAPABILITY;
const s=W.newWorld(42);s.bag={bois:100,pierre:100,fibre:100,baies:0};assert.ok(W.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);
const p={x:s.spawn.x,z:s.spawn.z+2.2};assert.ok(W.place(s,'porte',p,0).ok);const ordinary6=W.serialize(s);assert.equal(JSON.parse(ordinary6).version,6);
// Real paid window at first valid independent site, no mutation of the placement authority.
let target;for(let x=-3;x<=3&&!target;x+=.5)for(let z=-3;z<=3&&!target;z+=.5){const q={x:p.x+x,z:p.z+z};for(const a of [0,Math.PI/4,Math.PI/2])if(W.canPlace(s,'fenetre',q,a).ok){target={...q,a};break;}}
assert.ok(target);const before={...s.bag};assert.ok(W.place(s,'fenetre',target,target.a).ok);assert.equal(s.bag.bois,before.bois-4);assert.equal(s.bag.fibre,before.fibre-1);const paid=s.buildings.at(-1);assert.equal(paid.kind,'fenetre');const window6=W.serialize(s);assert.deepEqual(JSON.parse(window6).requires,[cap]);
const pairs=[{version:6,ordinary:ordinary6,window:window6,mode:'native paid'}];
// Annex fixtures retain exact historical metadata. Graft the actual paid window
// record only to the persistent world (codec isolation; not an excursion purchase).
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']]){
 const ordinary=await readFile(new URL('./tests/fixtures/'+file,import.meta.url),'utf8');const next=C.readClochesSession(ordinary);assert.ok(next);assert.equal(C.saveClochesSession(next),ordinary);
 next.world.buildings.push({...paid,id:'pose-'+ ++next.world.serial});const window=C.saveClochesSession(next);const j=JSON.parse(window),orig=JSON.parse(ordinary);assert.equal(j.version,version);assert.equal(j.requires.at(-1),cap);assert.deepEqual({...j.cloches,prior:orig.cloches.prior},orig.cloches);pairs.push({version,ordinary,window,mode:'paid record grafted for annex codec only'});
}
const results=[];for(const {version,ordinary,window,mode} of pairs){
 const a=oldC.readClochesSession(ordinary),b=C.readClochesSession(ordinary),w=C.readClochesSession(window);assert.ok(a&&b&&w);assert.equal(oldC.saveClochesSession(a),ordinary);assert.equal(C.saveClochesSession(b),ordinary);assert.equal(C.saveClochesSession(w),window);assert.equal(oldC.readClochesSession(window),null);assert.equal(oldC.futureClochesSession(window),true);if(version===6){assert.equal(oldW.restore(window),null);assert.equal(oldW.futureCarnet(window),true);assert.equal(oldW.serialize(oldW.restore(ordinary)),ordinary);}
 const permutations=[];for(const [primary,backup] of [[window,ordinary],[ordinary,window]]){const map=new Map([[oldR.saveKey('1'),primary],[oldR.saveKey('1')+'-backup',backup]]);let writes=0;Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k)??null,setItem(k,v){writes++;map.set(k,v);}}});
  const old=oldR.readCarnet('1',true);assert.equal(old.future,true);assert.equal(old.state,null);assert.equal(old.selectedRaw,null);assert.equal(old.canRotate(ordinary),false);assert.equal(old.canRotate(window),false);assert.deepEqual(old.bytes,{raw:primary,backup});
  const now=R.readCarnet('1',true);assert.equal(now.windowModelBlocked,true);assert.equal(now.future,true);assert.equal(now.state,null);assert.equal(now.selectedRaw,null);assert.equal(now.canRotate(ordinary),false);assert.equal(now.canRotate(window),false);assert.deepEqual(now.bytes,{raw:primary,backup});assert.equal(writes,0);assert.equal(map.get(oldR.saveKey('1')),primary);assert.equal(map.get(oldR.saveKey('1')+'-backup'),backup);permutations.push({primary:primary===window?'window':'ordinary',oldFuture:old.future,oldState:null,oldSelected:null,rotation:false,currentModelBlocked:now.windowModelBlocked,writes});
 }
 results.push({version,mode,ordinarySha256:hash(ordinary),windowSha256:hash(window),requires:JSON.parse(window).requires,oldOrdinaryByteExact:true,currentOrdinaryByteExact:true,currentWindowByteExact:true,oldWindowRefused:true,permutations});
}Reflect.deleteProperty(globalThis,'localStorage');console.log(JSON.stringify({oldCommit:'cf2d10e850db57497551c800455f5f65a84f080f',source:'0fb99cbb5e15a0ac5c21abc16776a955c223ed0b',paid:{target,cost:{bois:4,fibre:1},record:paid},results},null,2));
