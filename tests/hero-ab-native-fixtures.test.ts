import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {axeTiers,axePoses,fixtureAxe,expectedPose,importedAxeMatch} from './hero-ab-native-fixtures.ts';
import {restore,serialize,stock} from '../src/world.ts';
for(const pose of axePoses)test('A/B natif sans setter : trois achats et même pose '+pose,()=>{
 const f=axeTiers.map(tier=>fixtureAxe(tier,pose));
 assert.ok(f.every(v=>v.s.player.x===f[0].s.player.x&&v.s.player.z===f[0].s.player.z&&v.s.player.a===f[0].s.player.a&&v.s.t===f[0].s.t));
 assert.deepEqual(f.map(v=>[v.s.bag.bois,v.s.bag.pierre,v.s.bag.fibre,stock(v.s).planche,stock(v.s).corde]),[[19,31,29,3,2],[19,27,29,2,1],[19,24,29,0,0]]);
 assert.equal(new Set(f.map(v=>v.raw)).size,3);
 for(const v of f){const r=restore(v.raw)!;importedAxeMatch(r,v.s);assert.equal(serialize(r),v.raw);assert.ok(Math.abs(r.t-expectedPose[pose].t)<1e-8);}
});
