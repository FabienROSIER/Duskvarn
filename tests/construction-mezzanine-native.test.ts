import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize} from '../src/world.ts';
import {evaluate} from '../scripts/qa/j6-native-scan.ts';
test('J6 native two historical sites refused; actual selected sites replay all paths without world mutation',()=>{
 for(const [seed,old,selected,why,head] of [
  [42,{x:-20,z:9,a:3*Math.PI/2},{x:3,z:0,a:Math.PI},'terrain sous dalle',2.7633200707546997],
  [233,{x:-25,z:18,a:Math.PI},{x:17,z:22,a:0},'appui dalle',2.762907110555919],
 ] as const){
  const s=newWorld(seed),before=serialize(s);
  const rejected=evaluate(s,old);assert.equal(rejected.ok,false);assert.equal(rejected.why,why);
  const r=evaluate(s,selected);assert.ok(r.ok,r.why);assert.equal(r.upCrossings,21);assert.equal(r.downCrossings,21);assert.equal(r.probeCount,438);
  assert.ok(Math.abs(r.clearance!.minHeadroom-head)<1e-8);
  assert.equal(serialize(s),before);
 }
});
