import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {siteCite} from '../src/cite.ts';
import {ouvrageComparison} from '../src/carnet.ts';
function fixture(seed:number,p:W.P){const s=W.newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,W.islandToWorld(seed,'shoal',p));return s;}
for(const seed of [42,233])for(const [choice,kind,x,z] of [['passerelle','veillemer',0,36.4],['ponton','veillemer-ponton',0,34.85]] as const)test('A5 permanent '+choice+' requires a fresh explicit confirmation '+seed,()=>{
 const s=fixture(seed,{x,z});assert.equal(W.footInteraction(s).kind,kind);const before=W.serialize(s);
 assert.equal(W.fixerClaie(s,choice).ok,false);const result=W.act(s);assert.equal(W.serialize(s),before,'first physical act is consultation, not a durable choice');assert.equal(result,'fixer-claie');
 const opposite=choice==='ponton'?'passerelle':'ponton',map=ouvrageComparison(s,'claie-'+choice)!;
 assert.deepEqual(map.facts.boat,W.boatPose(s));assert.equal(W.serialize(s),before);assert.equal(!!map.berth,choice==='ponton');assert.equal(!!map.landing,choice==='ponton');
 const other=ouvrageComparison(s,'claie-'+opposite)!;assert.deepEqual(map.boat,other.boat);assert.equal(!!other.berth,choice!=='ponton');assert.equal(W.serialize(s),before);
 const restored=W.restore(before)!;assert.equal(W.serialize(restored),before);assert.equal(W.fixerClaie(restored,choice).ok,false);
 assert.equal(W.fixerClaie(s,opposite).ok,false);assert.equal(W.fixerClaie(s,choice).ok,false);assert.equal(W.serialize(s),before);
 assert.equal(W.act(s),'fixer-claie');W.annulerClaie(s);assert.equal(W.fixerClaie(s,choice).ok,false);assert.equal(W.serialize(s),before);
 assert.equal(W.act(s),'fixer-claie');W.step(s,.01,{x:.1,z:0});Object.assign(s.player,W.islandToWorld(seed,'shoal',{x,z}));assert.equal(W.fixerClaie(s,choice).ok,false);
 assert.equal(W.act(s),'fixer-claie');assert.equal(W.fixerClaie(s,choice).ok,true);assert.equal(W.fixerClaie(s,choice).ok,false);
 assert.equal(s.veillemerPassage,choice==='passerelle'?true:undefined);assert.equal(s.veillemerPonton,choice==='ponton'?true:undefined);assert.deepEqual(W.boatPose(s),map.facts.boat);assert.deepEqual(s.bag,restored.bag);
 const final=W.serialize(s);assert.equal(W.serialize(W.restore(final)!),final);
});
for(const seed of [42,233])test('A5 Cité both projections and physical obstruction in historical-shaped accepted save '+seed,()=>{
 const site=siteCite(seed),s=fixture(seed,site.appuis.ponton),before=W.serialize(s),baseBoat=W.boatPose(s);
 assert.equal(W.act(s),'fixer-caisson');const ponton=ouvrageComparison(s,'cite-ponton')!,terrasses=ouvrageComparison(s,'cite-terrasses')!;
 assert.equal(W.serialize(s),before);assert.deepEqual(ponton.facts.boat,baseBoat);assert.deepEqual(terrasses.facts.boat,baseBoat);assert.deepEqual(ponton.boat,terrasses.boat);assert.ok(ponton.berth&&ponton.landing);assert.equal(terrasses.berth,null);assert.ok(terrasses.garden);assert.notDeepEqual(ponton.after.crossings,terrasses.after.crossings);
 const garden=W.islandToWorld(seed,'shoal',{x:37,z:13.6*site.sign});assert.equal(W.canPlace(s,'feu',garden).ok,false);assert.ok(W.constructionGround(W.projectOuvrage(s,'cite-terrasses'),garden.x,garden.z)>W.constructionGround(s,garden.x,garden.z));
 assert.equal(W.fixerCaisson(s,'terrasses').ok,false);assert.equal(s.chantierCite?.confirmation,'ponton','wrong alternative must not consume the valid current appui');assert.equal(W.serialize(s),before);
 W.annulerFixation(s);assert.equal(W.serialize(s),before);
 // Decoder-valid old/hostile save with dry walls. The current build protection is not bypassed in play.
 const land=W.islandToWorld(seed,'shoal',site.jetee),positions=seed===42?[[-2.5,-1.5],[-1.5,-1.5],[0,-1.5]]:[[-2.5,0],[-1.5,0],[-.5,1],[0,0]];
 for(const [x,z] of positions)s.buildings.push({id:`pose-${++s.serial}`,kind:'mur',a:Math.PI/2,x:land.x+x,z:land.z+z});
 const raw=W.serialize(s),old=W.restore(raw)!;assert.ok(old);assert.equal(W.serialize(old),raw);assert.equal(W.ouvrageFacts(old,'cite-ponton').blocked,true);assert.equal(W.act(old),'fixer-caisson');assert.equal(W.fixerCaisson(old,'ponton').ok,false);assert.equal(W.serialize(old),raw);
 old.buildings=[];const cleared=W.serialize(old);assert.equal(W.act(old),'fixer-caisson');assert.equal(W.serialize(old),cleared);assert.equal(W.fixerCaisson(old,'ponton').ok,true);assert.deepEqual(W.boatPose(old),baseBoat);assert.deepEqual(old.cite,{ouvrage:'ponton'});
});
