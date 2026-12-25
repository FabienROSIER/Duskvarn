import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../../src/world.ts';
import {premierAccostage} from '../../tests/defile-fixture.ts';
import {marcher} from '../../tests/premiere-nuit-fixture.ts';
import {journey,fixtureRivageApresApprentissage} from '../../tests/arpenteur-fixture.ts';
import {fixtureMurFerrure} from '../../tests/fours-fixture.ts';
import {saveClochesSession,readClochesSession,futureClochesSession} from '../../src/cloches-session.ts';
import {readCarnet,saveKey} from '../../src/carnets-accueil.ts';
const CAP='aulnaie-ressources.v1',ID='aulnaie:oseraie:fibre-1';
function route(seed){
 const s=premierAccostage(seed),w=(x,z)=>g.islandToWorld(seed,'shoal',{x,z});
 for(const p of [[0,11],[-1,17],[-1,24],[1,30],[1,33]])marcher(s,w(...p),.2);
 assert.equal(g.footInteraction(s).kind,'digue-aulnaie');assert.ok(g.act(s).ok);
 for(const p of [[1,34],[-15,34],[-15,31.55]])marcher(s,w(...p),.18);
 assert.equal(g.reach(s),undefined);const raw=g.serialize(s);assert.equal(g.gather(s).ok,false);assert.equal(g.serialize(s),raw);assert.equal(g.serialize(g.restore(raw)),raw);
 const before=JSON.parse(raw);assert.ok(g.constructionGround(s,w(-15,31.55).x,w(-15,31.55).z)>=.36);assert.equal(s.player.hp,100);assert.equal(s.died,0);
 return {raw,info:{seed,version:before.version,region:s.region,visited:s.shoalVisited,choice:s.aulnaieDigue,stock:s.bag.fibre,siteDistance:g.dist(s.player,w(-15,31.55)),siteGround:g.constructionGround(s,w(-15,31.55).x,w(-15,31.55).z),nodeIds:s.shoal.nodes.map(n=>n.id),hp:s.player.hp,died:s.died}};
}
let protections=0;function guard(raw){
 const session=readClochesSession(raw);assert.ok(session);assert.equal(saveClochesSession(session),raw);
 const j=JSON.parse(raw),marked=JSON.stringify({...j,requires:[...(j.requires??[]),CAP],aulnaieResources:{id:ID,left:3}});
 assert.equal(readClochesSession(marked),null);assert.equal(futureClochesSession(marked),true);
 for(const [p,b] of [[raw,marked],[marked,raw]]){
 const key=saveKey('1'),neighbor=saveKey('2'),map=new Map([[key,p],[key+'-backup',b],[neighbor,raw]]);let writes=0;
 globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{writes++;map.set(k,v)}};
 const selected=readCarnet('1',true);assert.equal(selected.future,true);assert.equal(selected.state,null);assert.equal(selected.selectedRaw,null);assert.equal(selected.canRotate(p),false);assert.equal(writes,0);assert.equal(map.get(key),p);assert.equal(map.get(key+'-backup'),b);assert.equal(map.get(neighbor),raw);protections++;
 }
}
for(const seed of [42,233]){
 const {raw,info}=route(seed);console.log(JSON.stringify({route:info}));guard(raw);
 for(const raw of [saveClochesSession(journey(seed).session),saveClochesSession(fixtureRivageApresApprentissage(seed).session),fixtureMurFerrure(seed).raw])guard(raw);
 const post=readFileSync('./tests/fixtures/fours-apres-cite-'+seed+'.v7.json','utf8');const p=readClochesSession(post);assert.ok(p?.world.cite);guard(post);console.log(JSON.stringify({post:seed,cite:p.world.cite,version:JSON.parse(post).version}));
}
console.log(JSON.stringify({markedPairOrders:protections,oldReaderNoWrites:true}));
