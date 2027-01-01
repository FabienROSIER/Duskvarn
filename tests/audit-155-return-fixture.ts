import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {BERTH_RANGE} from '../src/navigation.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {premierAccostage} from './defile-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';

// Real first dawn/camp, real walk or prior crossing, launch and native rowing;
// no direct pose, speed, route flag or budget mutation.
export function fastReturnToOrigin(seed:number,origin:W.IslandId){
 const s=origin==='home'?matinSansHache(seed):premierAccostage(seed);
 if(origin==='home'){
  marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
  marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 }
 assert.ok(W.choosePassage(s,'chenal').ok);const launch=W.act(s);assert.ok(typeof launch!=='string'&&launch.ok);
 const berth=s.chart.docks[origin].berth;let departures=0;
 for(let i=0;i<300&&W.dist(W.boatPose(s),berth)<=4.1;i++){
  W.step(s,1/60,{x:0,z:0},false,{steer:0,throttle:1});
  const b=W.boatPose(s);if(W.dist(b,berth)<=BERTH_RANGE&&b.speed>.62){
   assert.equal(W.voyageStatus(s).action,'none','le départ normal garde le guidage vers les bouées');departures++;
  }
 }
 assert.ok(departures>0&&W.dist(W.boatPose(s),berth)>4.1);
 for(let i=0;i<600;i++){
  W.step(s,1/60,{x:0,z:0},false,{steer:0,throttle:-1});
  const b=W.boatPose(s);
  if(W.dist(b,berth)<=BERTH_RANGE&&b.speed<-.62){
   assert.ok(((berth.x-b.x)*Math.sin(b.heading)+(berth.z-b.z)*Math.cos(b.heading))*b.speed>0);
   return s;
  }
 }
 throw Error('Vrai demi-tour par marche arrière non atteint');
}
