import assert from 'node:assert/strict';
import test from 'node:test';
import {gather,newWorld,objective,step,useCable,worldCableGuidance,worldCableRoute,worldCableStatus} from '../src/world.ts';

function onShoal(){
  const s=newWorld(42);
  s.t=1030;s.dawn=true;s.axe=true;s.visits.ruins=true;
  s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
  Object.assign(s.player,s.chart.docks.shoal.land);
  return s;
}

test('le cap du Goulet n’invite à rentrer qu’une fois la charge récupérée',()=>{
  const s=onShoal(),route=worldCableRoute(s);
  assert.deepEqual(worldCableGuidance(s)?.target,route.source);
  Object.assign(s.player,route.source);
  assert.equal(useCable(s,{kind:'rig'}).ok,true);
  assert.deepEqual(worldCableGuidance(s)?.target,route.receiver);
  Object.assign(s.player,route.receiver);
  assert.equal(useCable(s,{kind:'dispatch',amount:1}).ok,true);
  assert.equal(worldCableStatus(s).enTrajet,1);
  assert.equal(s.bag.pierre,0);
  assert.match(objective(s),/bac descend/i);
  assert.deepEqual(worldCableGuidance(s)?.target,route.receiver);
  assert.doesNotMatch(objective(s),/rentrer|retour/i);

  for(let i=0;i<Math.ceil((route.downSeconds+.1)/.05);i++)step(s,.05,{x:0,z:0});
  assert.equal(worldCableStatus(s).auQuai,1);
  assert.equal(s.bag.pierre,0);
  assert.match(objective(s),/récupère la charge/i);
  assert.deepEqual(worldCableGuidance(s)?.target,route.receiver);
  assert.doesNotMatch(objective(s),/rentrer|retour/i);

  assert.equal(useCable(s,{kind:'collect'}).ok,true);
  assert.equal(s.bag.pierre,1);
  assert.match(objective(s),/rentrer/i);
  assert.equal(worldCableGuidance(s),null);
});

test('la récolte à la main ne rend pas le câble obligatoire',()=>{
  const s=onShoal();
  Object.assign(s.player,s.shoal.reserve);
  assert.equal(gather(s).ok,true);
  assert.equal(s.bag.pierre,1);
  assert.equal(s.cable,undefined);
  assert.equal(worldCableGuidance(s),null);
  assert.match(objective(s),/rentrer/i);
});
