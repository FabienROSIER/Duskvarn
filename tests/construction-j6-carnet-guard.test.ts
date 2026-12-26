import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint} from '../src/construction-mezzanine.ts';
import {readCarnetBytes,j6LiveModelRequired} from '../src/carnets-accueil.ts';
const ready={j6LiveLabCodec:true} as const;
function snapshots(){
 const s=campJ6(42);for(let n=0;n<4;n++)assert.ok(W.assemble(s,'planche').ok);stand(s,worldPoint(P42,3.5,0));const old=W.serialize(s);
 const q=W.previewJ6LiveLab(s,{action:'new',kind:'D',pose:P42,mode:'toe'});assert.ok(q.ok,q.why);assert.ok(W.commitJ6LiveLab(s,q.ticket).ok);const paid=W.serialize(s);
 const r=W.previewJ6LiveLab(s,{action:'remove',memberId:q.ticket.memberId});assert.ok(r.ok,r.why);assert.ok(W.commitJ6LiveLab(s,r.ticket).ok);const removed=W.serialize(s);return {old,paid,removed};
}
const {old,paid,removed}=snapshots();
const pair=(raw:string|null,backup:string|null)=>({raw,backup});
test('J6 known V2 carnet is protected until both authenticated packs and explicit feature admission; older reader remains opaque',()=>{
 assert.equal(j6LiveModelRequired(old),false);assert.equal(j6LiveModelRequired(paid),true);
 for(const bytes of [pair(paid,old),pair(old,paid)]){
  const normal=readCarnetBytes(bytes,true,ready,false);assert.equal(normal.j6ModelBlocked,false);assert.equal(normal.future,true);assert.equal(normal.selectedRaw,null);assert.equal(normal.canRotate(old),false);assert.deepEqual(normal.bytes,bytes);
  const loading=readCarnetBytes(bytes,true,{},true);assert.equal(loading.j6ModelBlocked,true);assert.equal(loading.future,true);assert.equal(loading.state,null);assert.equal(loading.canRotate(paid),false);assert.deepEqual(loading.bytes,bytes);
 }
 const decoded=readCarnetBytes(pair(paid,old),true,ready,true);assert.equal(decoded.j6ModelBlocked,false);assert.equal(decoded.future,false);assert.equal(decoded.selectedRaw,paid);assert.equal(W.serialize(decoded.state!),paid);assert.equal(decoded.canRotate(paid),true);
});
test('J6 backup paid newer serial survives older non-J6 primary, but real native final refund remains current at same serial',()=>{
 const oldPrimary=readCarnetBytes(pair(old,paid),true,ready,true);assert.equal(oldPrimary.selectedRaw,paid);assert.equal(oldPrimary.canRotate(old),false);
 const afterRefund=readCarnetBytes(pair(removed,paid),true,ready,true);assert.equal(afterRefund.selectedRaw,removed);assert.equal(afterRefund.state?.j6,undefined);assert.equal(afterRefund.canRotate(removed),true);assert.equal(afterRefund.canRotate(paid),true);assert.equal(afterRefund.state?.serial,W.restore(paid,ready)?.serial);
});
test('unmarked or invalid J6 envelope is fail-closed in either copy even with ready V2 codec',()=>{
 const corrupt=JSON.parse(paid);corrupt.j6.references[0].members[0].paid.bois--;const unmarked=JSON.parse(paid);delete unmarked.requires;
 for(const n of [JSON.stringify(corrupt),JSON.stringify(unmarked)])for(const bytes of [pair(n,old),pair(old,n)]){
  const r=readCarnetBytes(bytes,true,ready,true);assert.equal(r.future,true);assert.equal(r.selectedRaw,null);assert.equal(r.canRotate(old),false);assert.deepEqual(r.bytes,bytes);
 }
});
test('J6 feature cannot activate plain old read path and distinct qualified seeds are protected as divergent',()=>{
 const plain=readCarnetBytes(pair(paid,old),false,ready,true);assert.equal(plain.future,true);assert.equal(plain.state,null);assert.equal(plain.canRotate(old),false);
 const other=W.serialize(campJ6(233)),r=readCarnetBytes(pair(other,paid),true,ready,true);assert.equal(r.divergent,true);assert.equal(r.selectedRaw,null);assert.equal(r.canRotate(paid),false);assert.deepEqual(r.candidates.map(c=>c.raw),[other,paid]);
});
