import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize} from '../src/world.ts';
import {J6Wide} from '../src/construction-mezzanine-u-wide.ts';
import {evaluateWide} from '../scripts/qa/j6-u-wide-native-scan.ts';
test('J6 wide native selected and weakest accepted sites replay centered paths and old narrow poses refuse',()=>{
 for(const [seed,old,oldWhy,straight,straightOK,narrowBest,nbWhy,narrowWorst,nwWhy,fixtures] of [
  [42,{x:-20,z:9,a:3*Math.PI/2},'terrain sous dalle',{x:3,z:0,a:Math.PI},true,
   {x:14,z:10,a:5*Math.PI/4},'appui dalle',{x:-10,z:4,a:3*Math.PI/2},'appui palier',[
   [{x:3,z:0,a:Math.PI},2.913320070754699],[{x:2,z:25,a:3*Math.PI/4},2.8831144160218147]
  ]],
  [233,{x:-25,z:18,a:Math.PI},'appui dalle',{x:17,z:22,a:0},false,
   {x:4,z:9,a:Math.PI/4},'terrain palier',{x:7,z:24,a:5*Math.PI/4},'appui palier',[
   [{x:18,z:20,a:7*Math.PI/4},2.910700690028232],[{x:1,z:24,a:3*Math.PI/4},2.882965934058541]
  ]]
 ] as const){
  const s=newWorld(seed),before=serialize(s);
  for(const [pose,reason] of [[old,oldWhy],[narrowBest,nbWhy],[narrowWorst,nwWhy]] as const){const r=evaluateWide(s,pose);assert.equal(r.ok,false);assert.equal(r.why,reason);}
  const t=evaluateWide(s,straight);assert.equal(t.ok,straightOK);if(!straightOK)assert.equal(t.why,'appui dalle');
  for(const [pose,head] of fixtures){
   const r=evaluateWide(s,pose);assert.ok(r.ok,r.why);assert.equal(r.upCrossings,24);assert.equal(r.downCrossings,24);assert.equal(r.probeCount,637);
   assert.ok(r.clearance!.minHeadroom>=J6Wide.requiredHeadroom);assert.ok(Math.abs(r.clearance!.minHeadroom-head)<1e-8);
   assert.ok(r.clearance!.x.ok&&r.clearance!.z.ok&&r.clearance!.approach.ok&&r.visual!.ok);
   assert.equal(r.clearance!.approach.minHeadroom,Infinity);
  }
  assert.equal(serialize(s),before);
 }
});
