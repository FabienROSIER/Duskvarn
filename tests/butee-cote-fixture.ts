import assert from 'node:assert/strict';
import {premierAccostage} from './defile-fixture.ts';
import {act,atSea,boatPose,choosePassage,step,dist,type State,type P} from '../src/world.ts';
const still={x:0,z:0};
export function aim(s:State,p:P,until:(b:ReturnType<typeof boatPose>)=>boolean,limit=9000){
  for(let i=0;i<limit;i++){
    const b=boatPose(s);if(until(b))return;
    const d=dist(b,p),a=Math.atan2(p.x-b.x,p.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a));
    step(s,1/60,still,false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58?0:d<2?.25:1});
  }
  assert.fail('Cible non atteinte '+JSON.stringify(p));
}
export function fromBuoy(seed:number){const s=premierAccostage(seed);assert.ok(choosePassage(s,'large').ok);assert.notEqual(act(s),'voile');assert.ok(atSea(s));const b=s.chart.routes.large[0];aim(s,b,p=>dist(p,b)<1);return s;}
export function hold(s:State,seconds:number,throttle:number,steer=0){for(let left=seconds;left>1e-8;left-=1/60)step(s,Math.min(left,1/60),still,false,{throttle,steer});}
export function contactRivage(){const s=fromBuoy(42),near={x:75,z:-.5};aim(s,near,b=>dist(b,near)<.65);hold(s,3,1);const b=boatPose(s);assert.equal(b.speed,0);assert.ok(dist(b,s.chart.docks.home.berth)>7&&dist(b,s.chart.docks.home.berth)<11);return s;}
