import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,restore,serialize,step} from '../src/world.ts';

test('le repli de secours ne signale pas de perte si les petites piles du sac sont intactes',()=>{
 const s=newWorld(317);
 Object.assign(s.player,{x:s.spawn.x+4,hp:0.01,temp:10});
 s.bag={bois:3,pierre:2,fibre:3,baies:1};s.axe=true;s.choice='treuil';
 step(s,1/60,{x:0,z:0});
 assert.equal(s.died,1);
 assert.equal(s.player.x,s.spawn.x);assert.equal(s.player.z,s.spawn.z);
 assert.deepEqual(s.bag,{bois:3,pierre:2,fibre:3,baies:1});
 assert.equal(s.choice,'treuil');assert.equal(s.axe,true);
 assert.match(s.condition,/Sac et outils intacts/);
 assert.equal(restore(serialize(s))?.died,1);
});
