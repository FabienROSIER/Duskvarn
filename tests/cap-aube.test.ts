import assert from 'node:assert/strict';
import test from 'node:test';
import {act,craft,navigationUnlocked,newWorld,objective,restore,serialize} from '../src/world.ts';

test('après la stèle, fabriquer la hache reste un choix, pas un permis de naviguer',()=>{
  const initial=newWorld(42);
  initial.t=905;initial.dawn=true;
  Object.assign(initial.player,initial.ruins);
  assert.match(objective(initial),/ruines/i);
  assert.equal(act(initial)!=='voile',true);
  assert.equal(initial.visits.ruins,true);
  const s=restore(serialize(initial))!;
  assert.equal(navigationUnlocked(s),true);
  assert.equal(objective(s),'Première aube · rivage libre');
  Object.assign(s.bag,{bois:2,pierre:2,fibre:1});
  assert.equal(objective(s),'Première aube · rivage libre');
  assert.equal(craft(s).ok,true);
  assert.equal(navigationUnlocked(s),true);
  assert.equal(objective(s),'Première aube · rivage libre');
});
