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

test('passive UI activity protects real desktop press through release and short command quiet time',()=>{
 assert.equal(typeof api.createPassiveUiActivity,'function');
 const a=api.createPassiveUiActivity(),quiet=api.PASSIVE_UI_QUIET_MS;
 a.observe('pointermove',1,false,10);assert.equal(a.active(10),false);
 a.observe('pointerdown',1,true,100);assert.equal(a.active(100),true);assert.equal(a.active(100+quiet+1),true,'still genuinely held');
 // Release outside the original target must retire the actual held pointer,
 // while its click interval remains protected.
 a.observe('pointerup',1,false,2000);assert.equal(a.active(2000+quiet-1),true);assert.equal(a.active(2000+quiet),false);
 a.observe('click',null,true,3600);assert.equal(a.active(3600+quiet-1),true);assert.equal(a.active(3600+quiet),false);
});

test('native UI quiet hint starts only on eligible activity and cannot extend the bounded passive-save grace',()=>{
 const a=api.createPassiveUiActivity(),g=api.createPassiveTouchSaveGate(),grace=api.PASSIVE_TOUCH_SAVE_GRACE_MS;
 a.observe('pointermove',1,true,1000);assert.equal(a.active(1100),true);
 assert.equal(g.due(true,a.active(1100),1100),false);
 // More native UI inputs do not restart the first overdue deadline.
 a.observe('click',null,true,1500);a.observe('pointermove',1,true,2100);
 assert.equal(g.due(true,a.active(1100+grace-1),1100+grace-1),false);
 assert.equal(g.due(true,a.active(1100+grace),1100+grace),true);
 a.reset();assert.equal(a.active(5000),false);
});

test('tracked keys and cancelled pointers cannot keep a stale owner activity hint alive',()=>{
 const a=api.createPassiveUiActivity(),quiet=api.PASSIVE_UI_QUIET_MS;
 a.observe('pointerdown',4,true,100);a.observe('pointerdown',5,false,105);
 a.observe('pointercancel',5,false,106);assert.equal(a.active(100+quiet+1),true);
 a.observe('lostpointercapture',4,false,2000);assert.equal(a.active(2000+quiet),false);
 a.observe('keydown','Enter',true,4000);assert.equal(a.active(4000+quiet+1),true);
 a.observe('keyup','Enter',false,6000);assert.equal(a.active(6000+quiet),false);
 a.observe('pointerdown',9,true,8000);a.reset();assert.equal(a.active(8001),false);
 a.observe('pointerdown',9,true,9000);assert.equal(a.active(1),false,'clock rollback revokes hint');
});
