import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/world.ts';

test('le cap du refuge exige pluie, froid, une découverte et un trajet praticable à pied',()=>{
  const s=game.newWorld(42);s.t=752;s.player.temp=28;s.seen=['refuge'];
  Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+7});
  const before=game.serialize(s);
  assert.deepEqual(game.homeColdRefuge(s),s.shelter);
  assert.equal(game.serialize(s),before);
  s.seen=[];assert.equal(game.homeColdRefuge(s),null);
  s.seen=['refuge'];s.player.z=s.shelter.z;
  assert.equal(game.warmth(s).covered,true);
  assert.equal(game.homeColdRefuge(s),null);
  s.player.z=s.shelter.z-7; // La flèche ne traverse pas les rochers du fond.
  assert.equal(game.homeColdRefuge(s),null);
  s.player.z=s.shelter.z+11;
  assert.deepEqual(game.homeColdRefuge(s),s.shelter);
  s.player.z=s.shelter.z+11.01;
  assert.equal(game.homeColdRefuge(s),null);
  s.player.z=s.shelter.z+7;s.t=505;
  assert.equal(game.homeColdRefuge(s),null);
  s.t=752;s.player.temp=36;
  assert.equal(game.homeColdRefuge(s),null);
  s.player.temp=28;s.dawn=true;
  assert.equal(game.homeColdRefuge(s),null);
});
