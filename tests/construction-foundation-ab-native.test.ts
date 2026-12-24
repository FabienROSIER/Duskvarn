import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize} from '../src/world.ts';
import {evaluateFoundation} from '../scripts/qa/j6-foundation-ab-native-scan.ts';
test('foundation A native best/worst actual centered routes with same datum, world untouched',()=>{
 for(const [seed,fixtures] of [
  [42,[[{x:9,z:5,a:5*Math.PI/4},2.9187642475326703,102],[{x:21,z:9,a:Math.PI/4},2.874257856053452,92]]],
  [233,[[{x:3,z:8,a:Math.PI/4},2.917363311157147,100],[{x:0,z:25,a:Math.PI/4},2.873023347612512,92]]]
 ] as const){
  const w=newWorld(seed),before=serialize(w);
  for(const [pose,head,modules] of fixtures){
   const r=evaluateFoundation(w,pose,'fixed');assert.ok(r.ok,r.why);
   assert.equal(r.upCrossings,24);assert.equal(r.downCrossings,24);assert.equal(r.probeCount,637);assert.equal(r.modules,modules);
   assert.ok(r.visual!.ok);assert.ok(Math.abs(r.clearance!.minHeadroom-head)<1e-8);
  }
  assert.equal(serialize(w),before);
 }
});
