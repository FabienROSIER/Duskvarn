/** Baseline witness only: deliberately asserts current contradictions, not A2 acceptance. */
import {test} from 'node:test';import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {marcher,avancer,jusqua,sousRoche,hacheEtMateriaux} from '../../tests/premiere-nuit-fixture.ts';
import {premierFoyerSansHache} from '../../tests/foyer-avant-hache-fixture.ts';
const seeds=[...Array.from({length:20},(_,i)=>i+1),42,29039];
test('M1 baseline: current hache objective versus actual native fire first and independent dawn',()=>{
 const rows=[];for(const seed of seeds){
  const empty=W.newWorld(seed);assert.match(W.objective(empty),/^Fabrique une hache/);assert.deepEqual(empty.bag,{bois:0,pierre:0,fibre:0,baies:0});
  const s=premierFoyerSansHache(seed);assert.equal(s.axe,false);assert.deepEqual(s.bag,empty.bag);assert.deepEqual(W.warmth(s),{covered:true,fire:true});assert.equal(s.buildings.length,1);
  const early={t:s.t,objective:W.objective(s)};jusqua(s,900.02);assert.ok(W.navigationUnlocked(s));assert.equal(s.died,0);
  const idle=W.newWorld(seed);jusqua(idle,900.02);assert.ok(W.navigationUnlocked(idle));assert.match(idle.condition,/Tu as tenu/);
  const rock=W.newWorld(seed);sousRoche(rock);jusqua(rock,900.02);assert.ok(W.navigationUnlocked(rock));
  rows.push({seed,early,fire:{hp:s.player.hp,died:s.died,condition:s.condition},idle:{hp:idle.player.hp,died:idle.died,condition:idle.condition},rock:{hp:rock.player.hp,died:rock.died,condition:rock.condition}});
 }
 console.log('M1_BASELINE '+JSON.stringify(rows));
});
test('hache then feu, native paid route',()=>{const s=hacheEtMateriaux();const before={...s.bag};sousRoche(s);assert.ok(W.place(s,'feu',s.shelter,0).ok);assert.equal(s.axe,true);assert.equal(s.bag.bois,before.bois-3);assert.equal(s.bag.pierre,before.pierre-3);jusqua(s,900.02);assert.ok(W.navigationUnlocked(s));console.log('AXE_FIRST '+JSON.stringify({before,after:s.bag,died:s.died}));});
test('M5 native thermal oracle and veil indistinguishable source-state witness',()=>{
 const rows=[];for(const [kind,covered,fire] of [['dehors',false,false],['auvent',true,false],['toit',true,false],['toit+feu',true,true]] as const){
 const s=W.newWorld(118);s.t=650;s.player.temp=50;s.player.hp=80;W.applyLandThermalVitals(s,1,{covered,fire,away:false,leeward:false,deck:false});rows.push({kind,temp:s.player.temp,hp:s.player.hp});
 }
 assert.deepEqual(rows.map(x=>+x.temp.toFixed(2)),[46.9,52.8,52.8,64]);
 for(const d of [1.5,2.2]){const s=W.newWorld(42);s.t=650;s.buildings.push({id:'pose-1',kind:'feu',x:s.shelter.x+d,z:s.shelter.z,a:0});Object.assign(s.player,s.shelter);const quote=W.sailRoofPreparation(s);assert.equal(quote.fireAtRefuge,true);rows.push({kind:'voile-'+d,quote,warmth:W.warmth(s)} as any);}
 console.log('M5_BASELINE '+JSON.stringify(rows));
});
test('later dawn still uses victory copy (fixture clock only)',()=>{const s=W.newWorld(42);s.t=1799.90;s.dawn=true;s.died=4;const raw=W.serialize(s),r=W.restore(raw)!;assert.ok(r);avancer(r,.2);assert.match(r.condition,/Tu as tenu/);console.log('DAWN_LATER '+r.condition);});
import {premierAccostage} from '../../tests/defile-fixture.ts';
test('actual native route from first morning to Goulet; carry, set down, recover and install without rope',()=>{
 for(const seed of [42,233]){
 const s=premierAccostage(seed),q=W.worldCarreletStatus(s)!.site,bag={...s.bag},reserve=s.shoal.reserve.left;
 marcher(s,q.block,1.2);assert.equal(W.footInteraction(s).label,'Soulever');assert.ok(W.useCarrelet(s,'lift').ok);assert.equal(W.stock(s).corde,0);
 const begin={...s.player},tip=W.counterweightCarryTip(s);assert.equal(W.footInteraction(s).label,'Poser');assert.ok(W.useCarrelet(s,'set-down').ok);assert.ok(W.useCarrelet(s,'lift').ok);
 marcher(s,q.lever,1.8);assert.equal(W.footInteraction(s).label,'Installer');assert.ok(W.useCarrelet(s,'install').ok);assert.equal(W.worldCarreletStatus(s)!.phase,'mounted');assert.deepEqual(s.bag,bag);assert.equal(W.stock(s).corde,0);assert.equal(s.shoal.reserve.left,reserve);
 const raw=W.serialize(s);assert.equal(W.serialize(W.restore(raw)!),raw);console.log('CARRY_FREE '+JSON.stringify({seed,begin,tip,lever:s.player,rope:W.stock(s).corde}));
 }
});
