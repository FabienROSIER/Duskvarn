import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as carnet from '../src/carnet.ts';
import {newWorld,serialize,worldCableRoute} from '../src/world.ts';

test('le carnet distingue les stocks des deux rives sans découvrir le basalte ni changer la sauvegarde',()=>{
  const s=newWorld(42),home=s.shelter,shoal={x:s.shoal.reserve.x,z:s.shoal.reserve.z};
  assert.equal(carnet.shoreRelays(s),null);
  s.axe=s.dawn=s.visits.ruins=s.shoalVisited=true;
  s.buildings.push(
    {id:'pose-1',kind:'casier',...home,a:0,crate:{bois:2,pierre:0,fibre:4}},
    {id:'pose-2',kind:'casier',...shoal,a:0,crate:{bois:0,pierre:3,fibre:0}},
    {id:'pose-3',kind:'feu',...shoal,a:0});
  assert.equal(carnet.shoreRelays(s)?.[1].shelter,'fire');
  s.buildings.push({id:'pose-4',kind:'toit',...shoal,a:0});
  const save=serialize(s);
  assert.deepEqual(carnet.shoreRelays(s),[
    {id:'home',shelter:'none',stock:{bois:2,pierre:0,fibre:4},basalt:null},
    {id:'shoal',shelter:'covered',stock:{bois:0,pierre:3,fibre:0},basalt:null}
  ]);
  assert.equal(serialize(s),save);
  s.shoalReserveSeen=true;
  const live=s.shoal.nodes.find(n=>n.id===worldCableRoute(s).reserveId)!;
  live.left=0;
  assert.equal(carnet.shoreRelays(s)?.[1].basalt,0);
  assert.equal(carnet.shoreRelays(s)?.[0].basalt,null);
});

test('un feu à 1,70 m du refuge demeure opérationnel sous pluie sans compter un feu plus loin',()=>{
  const s=newWorld(42);
  s.axe=s.dawn=s.visits.ruins=s.shoalVisited=true;s.t=1550;
  Object.assign(s.player,s.shelter);
  const fire={id:'pose-1',kind:'feu',x:s.shelter.x+1.70,z:s.shelter.z,a:0} as const;
  s.buildings.push(fire);
  assert.equal(carnet.shoreRelays(s)?.[0].shelter,'covered');
  s.buildings[0]={...fire,x:s.shelter.x+1.90};
  assert.equal(carnet.shoreRelays(s)?.[0].shelter,'fire');
});
