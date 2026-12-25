import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,atSea,boatPose,choosePassage,dist,newWorld,place,step,stepOffshoreClock,warmth,serialize,restore,isNight,type State,type P} from '../src/world.ts';

const TICK=.025,STILL={x:0,z:0},clamp=(n:number)=>Math.min(1,Math.max(-1,n));
/** Synthetic night-2 fixture at the actual native landing. Every subsequent
 * spawn, clock, navigation, paid shelter and movement uses the real engine. */
function ready(seed:number){
 const s=newWorld(seed);Object.assign(s.player,s.rack,{temp:100});Object.assign(s.bag,{bois:4,pierre:0,fibre:3,baies:0});
 s.t=2535;s.dawn=true;s.axe=true;s.visits.ruins=true;s.enemySeen=true;
 step(s,TICK,STILL);assert.ok(s.enemy);assert.equal(s.enemyNight,2);assert.equal(s.enemy.hp,42);
 assert.ok(dist(s.player,s.enemy)>10);return s;
}
function action(s:State){
 const r=act(s);assert.ok(typeof r!=='string'&&r.ok,typeof r==='string'?r:r.why);return r;
}
function walk(s:State,goal:P){
 for(let i=0;i<850;i++){
  const d=dist(s.player,goal);if(d<.15)return;
  step(s,TICK,{x:(goal.x-s.player.x)/d,z:(goal.z-s.player.z)/d});
 }
 assert.fail('Trajet bloqué '+JSON.stringify([s.player,goal]));
}
function drive(s:State,targets:readonly P[]){
 for(let i=0;i<targets.length;i++){
  const point=targets[i],berth=i===targets.length-1;let ok=false;
  for(let j=0;j<1400;j++){
   assert.ok(atSea(s));const b=boatPose(s),d=dist(b,point);
   if(!berth&&d<1.8||berth&&d<2.15&&Math.abs(b.speed)<.58){ok=true;break;}
   const desired=Math.atan2(point.x-b.x,point.z-b.z)-b.heading,turn=Math.atan2(Math.sin(desired),Math.cos(desired));
   const throttle=Math.abs(turn)>.63||berth&&d<2.05?0:berth&&d<7?Math.max(.28,Math.min(.65,(d-1.4)/5)):1;
   step(s,TICK,STILL,false,{steer:clamp(turn*2.8),throttle});
   assert.ok(dist(boatPose(s),s.player)<1e-8);
  }
  assert.ok(ok,'trajet canot '+i);
 }
}
const shadow=(s:State)=>({live:!!s.enemy,night:s.enemyNight,seen:s.enemySeen,hp:s.player.hp,died:s.died});
const quiet={live:false,night:2,seen:true,hp:100,died:0};
function atOffshoreTime(s:State,t:number){while(s.t<t-1e-8)stepOffshoreClock(s,Math.min(.25,t-s.t));}
const materials=(s:State)=>({bag:s.bag,buildings:s.buildings,atelier:s.atelier,region:s.region,nav:s.nav,died:s.died});

for(const seed of [42,233])test('aube réellement passée au Goulet puis vraie route de retour nuit de répit '+seed,()=>{
 const s=ready(seed),initial=JSON.stringify(s.enemy);
 assert.ok(choosePassage(s,'large').ok);action(s);drive(s,[...s.chart.routes.large,s.chart.docks.shoal.berth]);action(s);
 assert.equal(s.region,'shoal');assert.equal(s.shoalVisited,true);walk(s,s.shoal.plateau);
 assert.ok(place(s,'toit',s.shoal.plateau,0).ok);assert.ok(warmth(s).covered);
 assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});assert.equal(s.buildings.length,1);
 const paid=JSON.stringify(s.buildings);
 while(s.t<2701)step(s,.25,STILL);
 assert.equal(isNight(s.t),false);const dawn=shadow(s),dawnSame=JSON.stringify(s.enemy)===initial;
 while(s.t<3435)step(s,.25,STILL);assert.equal(isNight(s.t),true);
 assert.equal(Math.floor(s.t/900),3);
 const raw=serialize(s),w=restore(raw)!;assert.ok(w);assert.equal(serialize(w),raw);const reprise=shadow(w),repriseSame=JSON.stringify(w.enemy)===initial;
 walk(w,w.chart.docks.shoal.land);assert.ok(choosePassage(w,'large').ok);action(w);
 drive(w,[...w.chart.routes.large.slice().reverse(),w.chart.docks.home.berth]);action(w);
 assert.equal(w.region,'home');assert.equal(atSea(w),false);assert.equal(Math.floor(w.t/900),3);
 const arrivee=shadow(w),arriveeSame=JSON.stringify(w.enemy)===initial;
 step(w,TICK,STILL);const retour=shadow(w);
 assert.deepEqual(w.bag,{bois:0,pierre:0,fibre:0,baies:0});assert.equal(JSON.stringify(w.buildings),paid);
 console.log('P1 route '+JSON.stringify({seed,dawn,reprise,arrivee,retour,dawnSame,repriseSame,arriveeSame,t:w.t}));
 // Compare all stages only after completing the actual route even on RED.
 assert.deepEqual({dawn,reprise,arrivee,retour},{dawn:quiet,reprise:quiet,arrivee:quiet,retour:quiet});
});

for(const seed of [42,233])test('horloge offshore expire la rencontre puis nouveau Fend-Sel au prochain créneau admissible '+seed,()=>{
 const s=ready(seed),before=JSON.stringify(materials(s)),initial=JSON.stringify(s.enemy);
 atOffshoreTime(s,2701);const dawn=shadow(s),dawnSame=JSON.stringify(s.enemy)===initial;
 const raw=serialize(s),w=restore(raw)!;assert.ok(w);assert.equal(serialize(w),raw);assert.equal(JSON.stringify(materials(w)),before);
 atOffshoreTime(w,3435);step(w,TICK,STILL);const odd=shadow(w);
 atOffshoreTime(w,4335);assert.equal(w.enemyNight,2);step(w,TICK,STILL);const next=shadow(w);
 console.log('P1 offshore '+JSON.stringify({seed,dawn,dawnSame,odd,next,t:w.t,nextDistance:w.enemy?dist(w.player,w.enemy):null}));
 assert.deepEqual(dawn,quiet);assert.deepEqual(odd,quiet);assert.deepEqual(next,{...quiet,live:true,night:4});
 assert.ok(w.enemy&&dist(w.player,w.enemy)>10);assert.equal(w.enemy.hp,42);
 const resumed=restore(serialize(w))!;assert.equal(resumed.enemyNight,4);assert.equal(resumed.enemySeen,true);
 // Reprise du même créneau : aucun doublon, même entité déjà présente.
 const mounted=resumed.enemy;step(resumed,TICK,STILL);assert.equal(resumed.enemy,mounted);assert.equal(resumed.enemyNight,4);
});

test('un vieux carnet de jour clair avec rencontre encore mémorisée se lit exactement avant le premier tick',()=>{
 const s=ready(42);
 // Reconstitue ici uniquement une fixture de l'ancien défaut hors rive.
 s.t=2701;const old=serialize(s),w=restore(old)!;assert.ok(w);assert.equal(serialize(w),old);assert.ok(w.enemy);
 const before=JSON.stringify(materials(w));stepOffshoreClock(w,.25);
 assert.equal(JSON.stringify(materials(w)),before);assert.equal(w.enemyNight,2);assert.equal(w.enemySeen,true);
 console.log('P1 old day '+JSON.stringify({before:!!s.enemy,after:!!w.enemy,t:w.t,night:w.enemyNight,seen:w.enemySeen}));
 assert.equal(w.enemy,null);
});

test('le retrait historique au Rivage à la véritable aube conserve aussi les marqueurs',()=>{
 const s=ready(42);atOffshoreTime(s,2699.9);assert.ok(s.enemy);assert.equal(isNight(s.t),true);
 step(s,.2,STILL);assert.equal(isNight(s.t),false);assert.equal(s.enemy,null);assert.equal(s.enemyNight,2);assert.equal(s.enemySeen,true);
 assert.equal(s.player.hp,100);assert.equal(s.died,0);
});

test('premier Fend-Sel sans enemyNight : aube vraie offshore, pas de nouveau marqueur',()=>{
 const s=newWorld(42);Object.assign(s.player,s.rack,{temp:100});s.t=707;step(s,TICK,STILL);
 assert.ok(s.enemy);assert.equal(s.enemySeen,true);assert.equal(s.enemyNight,undefined);assert.equal(s.dawn,false);
 atOffshoreTime(s,900.1);assert.equal(s.dawn,true);assert.equal(s.enemySeen,true);assert.equal(s.enemyNight,undefined);
 assert.equal(s.enemy,null);
});
