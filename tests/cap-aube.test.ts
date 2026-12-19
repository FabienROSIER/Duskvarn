import assert from 'node:assert/strict';
import test from 'node:test';
import {act,craft,navigationUnlocked,newWorld,objective,restore,serialize} from '../src/world.ts';

test('après la stèle, le cap indique ce qui manque pour débloquer le canot',()=>{
  const initial=newWorld(42);
  initial.t=905;initial.dawn=true;
  Object.assign(initial.player,initial.ruins);
  assert.match(objective(initial),/ruines/);
  assert.equal(act(initial)!=='voile',true);
  assert.equal(initial.visits.ruins,true);
  const s=restore(serialize(initial))!;
  assert.equal(navigationUnlocked(s),false);
  assert.match(objective(s),/hache.*manque.*bois.*pierre.*fibres?/i);
  Object.assign(s.bag,{bois:2,pierre:2,fibre:1});
  assert.match(objective(s),/hache.*matériaux sont prêts/i);
  craft(s);
  assert.equal(navigationUnlocked(s),true);
  assert.match(objective(s),/canot.*quai/i);
});
