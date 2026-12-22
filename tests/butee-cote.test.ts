import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,boatPose,voyageStatus,step,dist,serialize,restore} from '../src/world.ts';
import {aim,fromBuoy,hold} from './butee-cote-fixture.ts';
test('près du Rivage, pression avant réelle seulement : butée puis recul, reprise sans alerte mémorisée',()=>{
 const s=fromBuoy(42),dock=s.chart.docks.home.berth,near={x:75,z:-.5};
 aim(s,near,b=>dist(b,near)<.65);assert.ok(!voyageStatus(s).rockAhead);
 hold(s,3,1);const stuck=boatPose(s);assert.equal(stuck.speed,0);assert.ok(dist(stuck,dock)>7&&dist(stuck,dock)<11);
 assert.equal(voyageStatus(s).action,'none');assert.equal(voyageStatus(s).rockAhead,true);
 const raw=serialize(s),copy=restore(raw)!;assert.equal(serialize(copy),raw);assert.ok(!voyageStatus(copy).rockAhead);
 hold(s,1,0);assert.ok(!voyageStatus(s).rockAhead);
 hold(s,.2,1);assert.ok(!voyageStatus(s).rockAhead);hold(s,.2,1);assert.equal(voyageStatus(s).rockAhead,true);
 hold(s,1,-1);assert.ok(dist(boatPose(s),stuck)>.1);assert.ok(!voyageStatus(s).rockAhead);
 aim(s,dock,b=>dist(b,dock)<2.1);hold(s,2,0);assert.equal(voyageStatus(s).action,'dock');assert.ok(!voyageStatus(s).rockAhead);assert.notEqual(act(s),'voile');assert.ok(!voyageStatus(s).rockAhead);
});
for(const seed of [42,233])test('liaison normale sans fausse alerte à la bouée ou au mouillage '+seed,()=>{
 const s=fromBuoy(seed),dock=s.chart.docks.home.berth;
 hold(s,.5,0);assert.ok(!voyageStatus(s).rockAhead);
 aim(s,dock,b=>dist(b,dock)<2.1);hold(s,2,0);assert.equal(voyageStatus(s).action,'dock');assert.ok(!voyageStatus(s).rockAhead);
});
test('une vraie immobilisation sur le récif ne se présente pas comme côte rocheuse',()=>{
 const s=fromBuoy(42),reef=s.chart.reef.center;
 aim(s,reef,b=>dist(b,reef)<10); // le grand axe est < 12 m ; approche par la largeur.
 hold(s,2,1);assert.equal(boatPose(s).speed,0);assert.ok(!voyageStatus(s).rockAhead);
});
test('détour nord réel : le mouillage reste la cible mais une avancée continue rencontre la côte',()=>{
 const s=fromBuoy(42),dock=s.chart.docks.home.berth;
 for(const p of [{x:79,z:-17},{x:68,z:-16}])aim(s,p,b=>dist(b,p)<.65);
 assert.deepEqual(voyageStatus(s).target,dock);assert.ok(!voyageStatus(s).rockAhead);
 for(let i=0;i<1200;i++){
   const b=boatPose(s),a=Math.atan2(dock.x-b.x,dock.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a));
   step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58?0:1});
 }
 assert.equal(boatPose(s).speed,0);assert.ok(dist(boatPose(s),dock)>20);assert.equal(voyageStatus(s).rockAhead,true);
 assert.deepEqual(voyageStatus(s).target,dock);hold(s,2,-.8);assert.ok(!voyageStatus(s).rockAhead);
});
