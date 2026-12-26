import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,serialize} from '../src/world.ts';
import {J6U} from '../src/construction-mezzanine-u.ts';
import {evaluateU} from '../scripts/qa/j6-u-native-scan.ts';
test('J6 U native selected and weakest accepted sites replay paths, old candidates refuse, world unchanged',()=>{
 for(const [seed,old,oldWhy,straight,straightOK,fixtures] of [
  [42,{x:-20,z:9,a:3*Math.PI/2},'terrain sous dalle',{x:3,z:0,a:Math.PI},true,[
   [{x:14,z:10,a:5*Math.PI/4},2.918482263545858],[{x:-10,z:4,a:3*Math.PI/2},2.8774086428269117]
  ]],
  [233,{x:-25,z:18,a:Math.PI},'appui dalle',{x:17,z:22,a:0},false,[
   [{x:4,z:9,a:Math.PI/4},2.9167720278493743],[{x:7,z:24,a:5*Math.PI/4},2.8753272533494094]
  ]]
 ] as const){
  const s=newWorld(seed),before=serialize(s);
  const rejected=evaluateU(s,old);assert.equal(rejected.ok,false);assert.equal(rejected.why,oldWhy);
  const candidate=evaluateU(s,straight);assert.equal(candidate.ok,straightOK);
  if(!straightOK)assert.equal(candidate.why,'appui palier');
  for(const [pose,head] of fixtures){
   const r=evaluateU(s,pose);assert.ok(r.ok,r.why);assert.equal(r.upCrossings,24);assert.equal(r.downCrossings,24);assert.equal(r.probeCount,587);
   assert.ok(r.clearance!.minHeadroom>=J6U.requiredHeadroom);
   assert.ok(Math.abs(r.clearance!.minHeadroom-head)<1e-8);
   assert.ok(r.clearance!.x.ok&&r.clearance!.z.ok&&r.clearance!.approach.ok);
   assert.equal(r.clearance!.approach.minHeadroom,Infinity);
  }
  assert.equal(serialize(s),before);
 }
});
