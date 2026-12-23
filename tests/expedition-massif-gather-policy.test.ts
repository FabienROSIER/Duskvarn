import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as native from '../src/world.ts';
test('shared resource transaction matches historical gather exact bytes across tools, limits and exhaustion',()=>{
 const helpers=native as typeof native&{gatherResourceNode?:(s:native.State,n:native.Node)=>{ok:boolean;why:string};resourceGatherPlan?:(s:native.State,n:native.Node)=>{ok:boolean};regrowDelay?:(n:native.Node)=>number;solidRadius?:(n:native.Node)=>number};
 assert.equal(typeof helpers.gatherResourceNode,'function','single native node transaction is required');
 assert.equal(typeof helpers.resourceGatherPlan,'function');
 for(const seed of [42,317])for(const kind of ['bois','pierre','fibre','baies'] as const)
 for(const tool of [false,true])for(const caseId of ['normal','tool-II','tired','full','last'] as const){
  const w=native.newWorld(seed),n=w.nodes.find(n=>n.kind===kind&&n.max>=3)!;assert.ok(n,kind);
  w.nodes=[n];Object.assign(w.player,{x:n.x,z:n.z,stamina:caseId==='tired'?0:100});
  w.axe=tool;w.atelier={...native.stock(w),pic:tool,axe2:tool&&caseId==='tool-II',pick2:tool&&caseId==='tool-II'};
  if(caseId==='full')w.bag[kind]=1_000_000;if(caseId==='last')n.left=1;
  assert.equal(native.reach(w),n);
  const copy=structuredClone(w),raw=native.serialize(copy),plan=helpers.resourceGatherPlan!(copy,copy.nodes[0]);
  assert.equal(native.serialize(copy),raw);
  const old=native.gather(w),own=helpers.gatherResourceNode!(copy,copy.nodes[0]);
  assert.deepEqual(own,old);assert.equal(plan.ok,old.ok);assert.equal(native.serialize(copy),native.serialize(w));
  if(!old.ok)assert.equal(native.serialize(copy),raw);
 }
});
