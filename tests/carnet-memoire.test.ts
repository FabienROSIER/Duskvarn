import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,discover,serialize,restore} from '../src/world.ts';
test('une carte vierge ne révèle pas le treuil ni la stèle',()=>{
  const s=newWorld(42);discover(s);
  assert.ok(!s.seen.includes('treuil'));assert.ok(!s.seen.includes('stèle'));
  s.player.x=s.rack.x;s.player.z=s.rack.z;discover(s);
  assert.ok(s.seen.includes('treuil'));assert.ok(!s.seen.includes('stèle'));
  const r=restore(serialize(s))!;assert.deepEqual(r.seen,s.seen);
});
test('les anciennes sauvegardes restent compatibles sans révélation artificielle',()=>{
  const s=newWorld(17),raw=JSON.parse(serialize(s));delete raw.seen;
  const r=restore(JSON.stringify(raw));assert.ok(r);assert.ok(!r.seen.includes('treuil'));
  raw.seen=['secret'];assert.equal(restore(JSON.stringify(raw)),null);
});
