import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {premierAccostage} from '../../tests/defile-fixture.ts';
import {marcher} from '../../tests/premiere-nuit-fixture.ts';
function sail(s,goal){for(let i=0;i<3200;i++){const b=W.boatPose(s),dx=goal.x-b.x,dz=goal.z-b.z,d=Math.hypot(dx,dz);if(d<.6&&Math.abs(b.speed)<.5)return;const cap=Math.atan2(dx,dz),arc=Math.atan2(Math.sin(cap-b.heading),Math.cos(cap-b.heading));W.step(s,.06,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,arc*2.7)),throttle:Math.abs(arc)>.66||d<.48?0:Math.min(.88,d/2.5)});}throw Error('Navigation bloquée vers '+JSON.stringify(goal)+' depuis '+JSON.stringify(W.boatPose(s)));}
const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610],out=[],fail=[];
for(const seed of seeds){let phase='first crossing';try{
 const s=premierAccostage(seed);const p=(x,z)=>W.islandToWorld(seed,'shoal',{x,z:z*(seed%2===0?1:-1)});
 const initial={...s.bag};let reReads=0;const read=x=>{const raw=W.serialize(x),r=W.restore(raw);assert.ok(r);assert.equal(W.serialize(r),raw);reReads++;return r;};
 assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);assert.equal(s.died,0);assert.equal(s.region,'shoal');
 for(const q of [s.shoal.lee,p(14,0),p(19,0)])marcher(s,q,.22);
 const junction=read(s);
 for(const [route,mode] of [['corniche','terrasses'],['service','ponton']]){
  phase=route+' '+mode;let x=read(junction);
  const road=route==='corniche'?[[21,0],[20,-6],[37,-6],[37,0],[41,0],[41,8.5],[34,8.5]]:[[21,3],[36.8,3],[36.8,8.5],[34,8.5]];
  for(let i=0;i<road.length;i++){
   marcher(x,p(...road[i]),.15);
   if(route==='service'&&i===0){assert.equal(W.footInteraction(x).kind,'service-aiguilles');assert.ok(W.act(x).ok);x=read(x);}
  }
  assert.equal(W.footInteraction(x).kind,'cite-caisson');assert.equal(x.aiguillesCitySeen,undefined);
  assert.equal(x.cite,undefined);assert.ok(W.act(x).ok);
  marcher(x,p(mode==='terrasses'?42:37.1,8.5),.15);
  assert.equal(W.footInteraction(x).kind,'cite-caisson');
  const garden=p(37,13.4),groundBefore=W.constructionGround(x,garden.x,garden.z);const before=W.serialize(x);assert.equal(W.act(x),'fixer-caisson');assert.equal(W.serialize(x),before);W.annulerFixation(x);assert.equal(W.serialize(x),before);
  assert.equal(W.act(x),'fixer-caisson');const r=W.fixerCaisson(x,mode);assert.ok(r.ok,r.why);assert.deepEqual(x.cite,{ouvrage:mode});assert.deepEqual(x.bag,initial);assert.equal(x.axe,false);assert.equal(x.visits.ruins,false);assert.equal(x.died,0);x=read(x);
  assert.equal(W.fixerCaisson(x,mode).ok,false);
  if(mode==='terrasses'){assert.ok(W.constructionGround(x,garden.x,garden.z)>groundBefore);for(const q of [p(39,8.5),p(39,13.4),garden])marcher(x,q,.15);x=read(x);for(const q of [p(39,13.4),p(39,8.5),p(42,8.5)])marcher(x,q,.15);}
  // Walk physically back to the same landing; no teleport.
  for(const [a,b] of [...road].reverse())marcher(x,p(a,b),.15);
  for(const q of [p(19,0),p(14,0),x.shoal.lee,x.chart.docks.shoal.land])marcher(x,q,.25);
  assert.equal(x.died,0);assert.deepEqual(x.bag,initial);x=read(x);assert.equal(x.region,'shoal');assert.equal(x.nav.mode,'moored');
  if(mode==='ponton'){
    phase='ponton nautique';assert.ok(W.act(x).ok);const north=(a,b)=>W.islandToWorld(seed,'shoal',{x:a,z:b});const via=[north(-39,0),north(-39,-28),north(49,-28),p(49,13.3)];for(const q of [...via,p(41,13.3)])sail(x,q);assert.ok(W.act(x).ok);assert.equal(x.cite.auPonton,true);x=read(x);for(const q of [p(41,8.5),p(41,0),p(41,8.5),p(41,10.5)])marcher(x,q,.15);assert.ok(W.act(x).ok);assert.ok(W.atSea(x));for(const q of [...via].reverse().concat(x.chart.docks.shoal.berth))sail(x,q);assert.ok(W.act(x).ok);assert.equal(x.nav.mode,'moored');assert.equal(x.cite.auPonton,undefined);x=read(x);
  }
  // Return to Rivage following the live maritime guidance, from actual dock.
  const launch=W.act(x);assert.ok(typeof launch==='object'&&launch.ok);assert.ok(W.atSea(x));let frames=0;
  while(W.atSea(x)&&frames++<4600){const v=W.voyageStatus(x),b=W.boatPose(x);if(v.action==='dock'){assert.ok(W.act(x).ok);break;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=W.dist(b,v.target);W.step(x,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});}
  assert.equal(W.atSea(x),false);assert.equal(x.region,'home');assert.equal(x.died,0);assert.deepEqual(x.bag,initial);x=read(x);assert.equal(x.cite.ouvrage,mode);out.push({seed,route,mode,t:x.t,hp:x.player.hp,frames,reReads,bag:x.bag});
 }
}catch(e){fail.push({seed,phase,error:e.message});console.log(JSON.stringify(fail.at(-1)));}}
console.log(JSON.stringify({out,fail},null,2));assert.equal(fail.length,0);assert.equal(out.length,seeds.length*2);
