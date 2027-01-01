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

test('already admitted press at the soft deadline has a separate bounded completion window',()=>{
 const a=api.createPassiveUiActivity(),g=api.createPassiveTouchSaveGate();
 const due=(now:number)=>g.due(true,a.active(now),now,a.completing(now));
 // The first due frame is held back merely by hover, not an actual press.
 a.observe('pointermove',1,true,900);assert.equal(due(1000),false);
 assert.equal(due(2199),false);
 // The player begins the real command one millisecond before the old cutoff.
 a.observe('pointerdown',1,true,2199);assert.equal(due(2200),false);
 assert.equal(due(2450),false);
 a.observe('pointerup',1,true,2451);
 assert.equal(due(2452),false,'browser native click may follow release in a later task');
 a.observe('click',null,true,2453);
 assert.equal(due(2454),true,'after native activation the postponed passive save is due despite quiet');
});

test('only one hard completion deadline is allowed even with multiple incoming presses',()=>{
 const a=api.createPassiveUiActivity(),g=api.createPassiveTouchSaveGate();
 const due=(now:number)=>g.due(true,a.active(now),now,a.completing(now));
 a.observe('pointermove',1,true,1000);assert.equal(due(1000),false);
 a.observe('pointerdown',1,true,2199);assert.equal(due(2200),false);
 a.observe('pointerup',1,true,2350);a.observe('pointerdown',2,true,2351);assert.equal(due(2352),false);
 a.observe('pointerdown',3,true,2699);assert.equal(due(2699),false);
 assert.equal(due(2700),true,'no repeated press can move the 500ms absolute completion cutoff');
});

test('quiet-only hover cannot gain any completion grace and denied or cancelled input is not a press',()=>{
 const a=api.createPassiveUiActivity(),g=api.createPassiveTouchSaveGate();
 const due=(now:number)=>g.due(true,a.active(now),now,a.completing(now));
 a.observe('pointermove',1,true,1000);assert.equal(a.completing(1000),false);assert.equal(due(1000),false);
 a.observe('pointerdown',1,false,2198);assert.equal(a.completing(2198),false);
 a.observe('pointerdown',2,true,2198);assert.equal(a.completing(2198),true);a.observe('pointercancel',2,false,2199);assert.equal(a.completing(2199),false);
 assert.equal(due(2200),true,'quiet keeps the original 1200ms bound');
});

test('release tail expires without a click and reset or rollback revokes completion',()=>{
 const a=api.createPassiveUiActivity();
 a.observe('keydown','Space',true,1);assert.equal(a.completing(50),true);
 a.observe('keyup','Space',false,51);assert.equal(a.completing(52),true,'key activation may be delivered after keyup');
 assert.equal(a.completing(400),false);
 a.observe('pointerdown',4,true,401);a.reset();assert.equal(a.completing(402),false);
 a.observe('pointerdown',5,true,500);assert.equal(a.completing(499),false);
 const g=api.createPassiveTouchSaveGate();assert.equal(g.due(true,true,1000,true),false);assert.equal(g.due(true,true,1100,true),false);assert.equal(g.due(true,true,1099,true),true,'clock rollback fails closed even within overdue interval');
});

test('hard-bound quiet period does not cut an already admitted real press',()=>{
 const g=api.createPassiveTouchSaveGate();
 assert.equal(g.due(true,true,1000,false),false,'hover starts overdue grace');
 assert.equal(g.due(true,true,2199,true),false,'new press is admitted');
 assert.equal(g.due(true,true,2200,true),false,'old gate cuts the real press here');
});


test('fresh genuine aim grants quiet only after prior UI quiet expired, without extending first overdue cap',()=>{
 const a=api.createPassiveUiActivity(),g=api.createPassiveTouchSaveGate(),due=(now:number)=>g.due(true,a.active(now),now,a.completing(now));
 a.observe('click',null,true,1000);assert.equal(a.active(2500),false);
 a.observe('pointermove',1,true,2600);assert.equal(a.completing(2600),false);
 assert.equal(due(3125),false,'actual valid aim is still within quiet interval at first overdue');
 a.observe('pointermove',1,false,4000);assert.equal(a.completing(4000),false,'refused aim never becomes press');
 a.observe('pointermove',1,true,4300);assert.equal(a.completing(4300),false);
 assert.equal(due(4324),false);assert.equal(due(4325),true,'repeated genuine aim never renews absolute 1200ms cap');
});
