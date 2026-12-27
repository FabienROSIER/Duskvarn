import {test} from 'node:test';import assert from 'node:assert/strict';import * as W from '../src/world.ts';import {siteCite} from '../src/cite.ts';import {marcher} from './premiere-nuit-fixture.ts';
for(const seed of [42,233])test('L05/L06 Cité locale, appui direct et reprise sans faux état '+seed,()=>{
 const s=W.newWorld(seed);s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};const site=siteCite(seed),p=(x:number,z:number)=>W.islandToWorld(seed,'shoal',{x,z:z*site.sign});Object.assign(s.player,p(41,0),{temp:85});
 marcher(s,p(41,8.5),.15);marcher(s,W.islandToWorld(seed,'shoal',site.appuis.terrasses),.15);W.discover(s);assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);assert.equal(s.aiguillesCitySeen,undefined);
 // Adversarial occupation marker: defensively refuse elevated interaction even if the player reaches an appui coordinate.
 s.j2={kits:[],on:{id:'pose-1',part:'deck'}};assert.equal(W.lectureChantierCite(s),null);assert.notEqual(W.footInteraction(s).kind,'cite-caisson');delete s.j2;
 const raw=W.serialize(s),point=p(37,13.4),height=W.constructionGround(s,point.x,point.z);assert.equal(W.fixerCaisson(s,'terrasses').ok,false);assert.equal(W.act(s),'fixer-caisson');assert.equal(W.serialize(s),raw);assert.equal(W.constructionGround(s,point.x,point.z),height);assert.equal(s.cite,undefined);assert.equal(W.fixerCaisson(s,'ponton').ok,false);assert.equal(W.fixerCaisson(W.restore(raw)!,'terrasses').ok,false);
 W.annulerFixation(s);assert.equal(W.serialize(s),raw);assert.equal(s.chantierCite,undefined);assert.equal(W.fixerCaisson(s,'terrasses').ok,false);
 assert.equal(W.act(s),'fixer-caisson');const result=W.fixerCaisson(s,'terrasses');assert.ok(result.ok);assert.match(result.why,/Chapitre de la Cité accompli · Les terrasses sont asséchées/);assert.doesNotMatch(result.why,/sera|seront/);assert.doesNotMatch(result.why,/Quête principale terminée/);assert.equal(s.cite?.ouvrage,'terrasses');assert.equal(s.chantierCite,undefined);assert.ok(W.constructionGround(s,point.x,point.z)>height);assert.equal(W.fixerCaisson(s,'terrasses').ok,false);const final=W.serialize(s);assert.equal(W.serialize(W.restore(final)!),final);
});
for(const seed of [42,233])test('L09 relecture stèle et lien seulement après observation '+seed,()=>{
 const s=W.newWorld(seed);Object.assign(s.player,{x:s.ruins.x,z:s.ruins.z+2.42});s.t=920;s.dawn=true;W.discover(s);
 assert.equal(W.footInteraction(s).kind,'stele');const first=W.act(s);assert.equal(typeof first,'object');assert.ok(typeof first==='object'&&first.ok);assert.equal(s.visits.ruins,true);const raw=W.serialize(s),read=W.restore(raw)!;
 assert.equal(W.footInteraction(read).label,'Relire');assert.doesNotMatch(W.steleInscription(read),/ville noyée/);assert.deepEqual(W.act(read),first);assert.equal(W.serialize(read),raw);read.aiguillesCitySeen=true;assert.match(W.steleInscription(read),/cloche.*ville noyée/);
});
