import assert from 'node:assert/strict';
import test from 'node:test';
import {newWorld,objective,warmth} from '../src/world.ts';

test('le repli post-treuil est reconnu à l’intérieur de la roche, pas à côté ni pendant le cap de nuit',()=>{
  const s=newWorld(77);
  s.t=690;s.axe=true;s.choice='treuil';s.cargo='pris';
  s.buildings=[{id:'pose-1',kind:'feu',x:s.shelter.x,z:s.shelter.z+2.25,a:0}];
  Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+1.57});
  assert.deepEqual(warmth(s),{covered:true,fire:false});
  assert.equal(objective(s),'Au sec · pas de foyer allumé');
  s.player.z=s.shelter.z+1.59;
  assert.equal(warmth(s).covered,false);
  assert.match(objective(s),/^Prépare un toit ou gagne le refuge/);
  s.player.z=s.shelter.z;s.t=700;
  assert.equal(warmth(s).covered,true);
  assert.match(objective(s),/^Tiens jusqu’à l’aube/);
});
