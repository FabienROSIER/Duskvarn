import assert from 'node:assert/strict';
import test from 'node:test';
import {act,newWorld,restore,serialize,step,useCable,worldCableGuidance,worldCableRoute,worldCableStatus} from '../src/world.ts';

function shoal(seed:number){
  const s=newWorld(seed);
  s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;s.t=1030;
  s.region='shoal';s.nav={version:1,dock:'shoal',mode:'moored'};
  const r=worldCableRoute(s);
  Object.assign(s.player,r.source);s.shoalReserveSeen=true;
  return {s,r};
}

test('la réserve explique le trajet du basalte et propose un envoi dès réparation',()=>{
  const {s,r}=shoal(233);
  const inactive=worldCableStatus(s);
  assert.match(inactive.message,/basalte.*ponton/i);
  assert.deepEqual(inactive.actions,['rig']);
  const rig=useCable(s,{kind:'rig'});
  assert.equal(rig.ok,true);
  assert.deepEqual(worldCableStatus(s).actions,['dispatch']);
  assert.equal(worldCableStatus(s).maxDispatch,4);
  assert.deepEqual(worldCableGuidance(s)?.target,r.source);
  assert.deepEqual([s.shoal.reserve.left,s.bag.pierre,worldCableStatus(s).enTrajet],[4,0,0]);
});

test('envoi explicite en haut, carnet repris en trajet, réception unique au ponton',()=>{
  const {s,r}=shoal(77);
  assert.equal(useCable(s,{kind:'rig'}).ok,true);
  assert.equal(useCable(s,{kind:'dispatch',amount:2}).ok,true);
  assert.equal(useCable(s,{kind:'dispatch',amount:2}).ok,false);
  assert.equal(useCable(s,{kind:'brake'}).ok,false);
  assert.equal(useCable(s,{kind:'collect'}).ok,false);
  assert.deepEqual([s.shoal.reserve.left,s.bag.pierre,worldCableStatus(s).enTrajet],[2,0,2]);
  const raw=serialize(s), resumed=restore(raw);
  assert.ok(resumed);
  assert.deepEqual(JSON.parse(serialize(resumed)),JSON.parse(raw));
  for(let i=0;i<60&&resumed.cable?.phase==='descente';i++)step(resumed,.25,{x:0,z:0});
  assert.equal(worldCableStatus(resumed).auQuai,2);
  assert.equal(useCable(resumed,{kind:'collect'}).ok,false);
  Object.assign(resumed.player,r.receiver);
  assert.equal(useCable(resumed,{kind:'collect'}).ok,true);
  assert.equal(useCable(resumed,{kind:'collect'}).ok,false);
  assert.deepEqual([resumed.shoal.reserve.left,resumed.bag.pierre,worldCableStatus(resumed).auQuai],[2,2,0]);
});

test('prendre le basalte à la main reste possible après montage',()=>{
  const {s}=shoal(317);
  assert.equal(useCable(s,{kind:'rig'}).ok,true);
  const harvest=act(s);
  assert.ok(harvest!=='voile'&&harvest.ok);
  assert.equal(s.cable?.phase,'pret');
  assert.equal(worldCableStatus(s).maxDispatch,3);
  assert.deepEqual([s.shoal.reserve.left,s.bag.pierre,worldCableStatus(s).enTrajet],[3,1,0]);
});
