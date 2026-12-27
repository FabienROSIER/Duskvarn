import assert from 'node:assert/strict';
import {act,atSea,boatPose,choosePassage,dist,step,voyageStatus,worldCarreletStatus,type State} from '../src/world.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';
export function premierAccostage(seed:number,onHome?:(s:State)=>void):State{
  const s=matinSansHache(seed);onHome?.(s);
  marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
  marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
  assert.ok(choosePassage(s,'chenal').ok);assert.notEqual(act(s),'voile');assert.ok(atSea(s));
  for(let i=0;i<4600;i++){
    const v=voyageStatus(s),b=boatPose(s);
    if(v.action==='dock'){assert.notEqual(act(s),'voile');assert.equal(s.region,'shoal');assert.equal(atSea(s),false);return s;}
    const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading;
    const turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);
    step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:
      Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
  }
  assert.fail('Cale inaccessible');
}
export function auCarreletVierge(seed:number){
  const s=premierAccostage(seed),c=worldCarreletStatus(s)!;
  marcher(s,c.site.lever,1.9);assert.ok(worldCarreletStatus(s)?.atLever);return s;
}
