/** A2a/e acceptance: actual native pathways, no forced axe and neutral dawn. */
import {test} from 'node:test';import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {marcher,avancer,jusqua,sousRoche} from './premiere-nuit-fixture.ts';
import {premierFoyerSansHache} from './foyer-avant-hache-fixture.ts';
const seeds=[...Array.from({length:20},(_,i)=>i+1),42,29039];
test('M1 fire-first actual native costs, honest first choice and neutral independent dawn',()=>{
 const rows=[];for(const seed of seeds){
  const empty=W.newWorld(seed);assert.equal(W.objective(empty),'La nuit sera froide. Un feu à l’abri aide à tenir.');assert.deepEqual(empty.bag,{bois:0,pierre:0,fibre:0,baies:0});
  const s=premierFoyerSansHache(seed);assert.equal(s.axe,false);assert.deepEqual(s.bag,empty.bag);assert.deepEqual(W.warmth(s),{covered:true,fire:true});assert.equal(s.buildings.length,1);
  const early={t:s.t,objective:W.objective(s)};jusqua(s,900.02);assert.ok(W.navigationUnlocked(s));assert.equal(s.died,0);assert.equal(s.condition,'Le jour se lève. Le canot peut partir.');
  const idle=W.newWorld(seed);jusqua(idle,900.02);assert.ok(W.navigationUnlocked(idle));assert.equal(idle.condition,'Le jour se lève. Le canot peut partir.');
  const rock=W.newWorld(seed);sousRoche(rock);jusqua(rock,900.02);assert.ok(W.navigationUnlocked(rock));
  rows.push({seed,early,fire:{hp:s.player.hp,died:s.died,condition:s.condition},idle:{hp:idle.player.hp,died:idle.died,condition:idle.condition},rock:{hp:rock.player.hp,died:rock.died,condition:rock.condition}});
 }
 assert.equal(rows.length,22);console.log('A2_NATIVE '+JSON.stringify(rows));
});
test('hache then feu native paid route for same 22 seeds',()=>{
 for(const seed of seeds){
 const s=W.newWorld(seed);
 const collect=(id:string,count:number)=>{const n=s.nodes.find(n=>n.id===id)!;marcher(s,n,2.1);for(let i=0;i<count;i++){assert.equal(W.reach(s)?.id,id);assert.ok(W.gather(s).ok);avancer(s,.1);}};
 for(const [id,n] of [['start-0',4],['start-3',4],['start-6',1]] as const)collect(id,n);
 const raw={...s.bag};assert.ok(W.craft(s).ok);assert.deepEqual(s.bag,{...raw,bois:raw.bois-2,pierre:raw.pierre-2,fibre:raw.fibre-1});
 collect('start-1',1);collect('start-4',1);const before={...s.bag};sousRoche(s);assert.ok(W.place(s,'feu',s.shelter,0).ok);assert.equal(s.axe,true);assert.equal(s.bag.bois,before.bois-3);assert.equal(s.bag.pierre,before.pierre-3);jusqua(s,900.02);assert.ok(W.navigationUnlocked(s));assert.equal(s.died,0);
 }
});
test('later dawn neutral (fixture clock only)',()=>{const s=W.newWorld(42);s.t=1799.90;s.dawn=true;s.died=4;const raw=W.serialize(s),r=W.restore(raw)!;assert.ok(r);avancer(r,.2);assert.equal(r.condition,'Le jour se lève.');console.log('DAWN_LATER '+r.condition);});

import {worldCue} from '../src/audio.ts';
test('actual first dawn restore, concurrent cargo and lethal thermal step retain native consequence',()=>{
 const base=W.newWorld(42);base.t=888;Object.assign(base.player,base.rack);assert.ok(W.choose(base,'treuil').ok);base.t=899.99;const cargo=W.restore(W.serialize(base))!;assert.ok(cargo);W.step(cargo,.02,{x:0,z:0});assert.ok(W.navigationUnlocked(cargo));assert.equal(cargo.cargo,'livre');assert.equal(cargo.condition,'La caisse du treuil a touché le quai.');assert.equal(worldCue(cargo.condition,false,false,true),'caisse');
 for(const lost of [false,true]){
 const state=W.newWorld(42);state.t=899.99;state.player.hp=.01;state.player.temp=0;if(lost)state.bag.bois=12;
 const s=W.restore(W.serialize(state))!;assert.ok(s);W.step(s,.02,{x:0,z:0});assert.equal(s.died,1);assert.ok(W.navigationUnlocked(s));assert.equal(s.bag.bois,lost?9:0);assert.equal(s.condition,lost?'Tu reprends connaissance. Outils gardés, une partie du sac perdue.':'Tu reprends connaissance. Sac et outils intacts.');
 assert.equal(worldCue(s.condition,false,false,true),'aube');
 }
 assert.equal(worldCue('Le jour se lève.',false,false,true),'aube');assert.equal(worldCue('La grève raconte une aube.',false,false,false),'signal');assert.equal(worldCue('Le jour se lève.',true,false,true),'impact-joueur');
});
