import {test} from 'node:test';
import assert from 'node:assert/strict';
const api=await import('../src/action-tactile.ts') as any;
test('passive save waits for one native held action, bounded from first overdue, resets after release or explicit reset',()=>{
 assert.equal(typeof api.createPassiveTouchSaveGate,'function');
 const g=api.createPassiveTouchSaveGate();
 assert.equal(g.due(false,true,100),false);assert.equal(g.due(true,true,200),false);assert.equal(g.due(true,true,1399),false);assert.equal(g.due(true,true,1400),true);
 assert.equal(g.due(false,false,1500),false);assert.equal(g.due(true,true,2000),false);assert.equal(g.due(true,false,2100),true);
 assert.equal(g.due(true,true,3000),false);g.reset();assert.equal(g.due(true,true,4500),false);assert.equal(g.due(true,true,5700),true);
});
