import assert from 'node:assert/strict';
import {act,atSea,boatPose,dist,footInteraction,restore,sailclothNearby,serialize,step,voyageStatus,type P} from '../src/world.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';

/** A new world, paid camp, genuine dawn, voluntary launch and cold return to the same quay. */
export function retourFroidVoileLibre(seed=233){
 const s=matinSansHache(seed),dock=s.chart.docks.home;
 marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
 marcher(s,{x:22,z:-9},1);marcher(s,dock.land,1.3);
 const depart=act(s);assert.ok(typeof depart!=='string'&&depart.ok);assert.ok(atSea(s));
 const startTemp=s.player.temp,swim={x:0,z:0};
 function row(p:P){
  for(let i=0;i<5000;i++){
   const b=boatPose(s),dx=p.x-b.x,dz=p.z-b.z,near=Math.hypot(dx,dz);if(near<.86&&Math.abs(b.speed)<.32)return;
   const angle=Math.atan2(dx,dz)-b.heading,d=Math.atan2(Math.sin(angle),Math.cos(angle));
   step(s,1/60,swim,false,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&near>.74?Math.min(.75,near*.48):0});
  }
  assert.fail('Retour moteur bloqué vers '+JSON.stringify(p)+' depuis '+JSON.stringify(boatPose(s)));
 }
 const water={x:dock.berth.x+s.chart.forward.x*14,z:dock.berth.z+s.chart.forward.z*14};
 row(water);assert.ok(dist(boatPose(s),dock.berth)>12);assert.equal(voyageStatus(s).action,'none');
 // The hull stays still offshore while the true local weather cools it. Never set temperature or time.
 for(let i=0;i<3500&&s.player.temp>23;i++)step(s,.2,swim,false,{steer:0,throttle:0});
 assert.ok(s.player.temp<=23&&s.player.temp<startTemp);
 row(dock.berth);assert.equal(voyageStatus(s).action,'return');assert.equal(s.choice,null);
 const avant=serialize(s),again=restore(avant);assert.ok(again);assert.equal(serialize(again),avant);
 const r=act(again);assert.ok(typeof r!=='string'&&r.ok);assert.equal(again.region,'home');assert.equal(again.died,0);
 assert.equal(atSea(again),false);assert.equal(again.shoalVisited,false);assert.equal(again.choice,null);
 assert.equal(footInteraction(again).kind,'boat');assert.ok(sailclothNearby(again));
 return {avant,quai:serialize(again),temperature:again.player.temp,verifierNotice:r.why};
}
