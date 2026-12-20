import assert from 'node:assert/strict';
import test from 'node:test';
import * as directions from '../src/hud-directions.ts';
import {generate} from '../src/terrain.ts';

const nearRefuge=(seed:number,x:number,z:number,turn=0)=>{
  const {shelter,ruins}=generate(seed);
  const a={x:shelter.x+x,z:shelter.z+z},azimuth=turn/180*Math.PI;
  const oct=directions.screenOctant(ruins.x-a.x,ruins.z-a.z,azimuth);
  return directions.steleBehindRefuge?.(a,shelter,ruins,oct,azimuth)??false;
};

test('le cap vers la stèle bute réellement dans la roche depuis la bouche du refuge, même après rotation',()=>{
  for(const seed of [42,233,317]){
    assert.equal(nearRefuge(seed,0,4.6),true);
    assert.equal(nearRefuge(seed,0,4.6,45),true);
    assert.equal(nearRefuge(seed,0,4.6,-135),true);
  }
});

test('la stèle conserve un cap utile sur les flancs et hors de la bouche',()=>{
  for(const seed of [42,233,317]){
    assert.equal(nearRefuge(seed,4.4,4.6),false);
    assert.equal(nearRefuge(seed,-4.4,4.6),false);
    assert.equal(nearRefuge(seed,0,-3.3),false);
    assert.equal(nearRefuge(seed,0,7.5),false);
  }
  // Même dans la bouche, cet octant et cette caméra contournent réellement le pilier droit.
  assert.equal(nearRefuge(233,0,4.6,16),false);
});

test('sans roche sur le segment de la stèle, aucun conseil de contournement',()=>{
  assert.equal(directions.steleBehindRefuge?.({x:0,z:4.6},{x:0,z:0},{x:0,z:16},4,0)??false,false);
});
