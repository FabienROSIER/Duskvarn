import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nearbyCharge,newWorld} from '../src/world.ts';

test('le repère de danger ne signale que la charge proche non encore résolue',()=>{
  const s=newWorld(42);
  s.enemy={x:s.player.x+3,z:s.player.z,a:-Math.PI/2,hp:42,phase:'traque',timer:0,spent:false};
  assert.equal(nearbyCharge(s),null);
  s.enemy.phase='alerte';assert.equal(nearbyCharge(s),s.enemy);
  s.enemy.phase='charge';assert.equal(nearbyCharge(s),s.enemy);
  s.enemy.x=s.player.x+7.01;assert.equal(nearbyCharge(s),null);
  s.enemy.x=s.player.x+4;s.enemy.spent=true;assert.equal(nearbyCharge(s),null);
  s.enemy.spent=false;s.enemy.phase='fuite';assert.equal(nearbyCharge(s),null);
});
