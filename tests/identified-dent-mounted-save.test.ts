import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/adventure-dent-preparation.ts';
import * as P from '../src/adventure-pair-store.ts';
import {PairBoundary,prepared,dentName,massifName,historical,U,repos} from './identified-dent-mount-fixture.ts';
async function mounted(db:PairBoundary,ms=5000){
 const f=await prepared(db,U[0],ms);const r=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(r.kind,'committed');
 const m=await D.mountPreparedIdentifiedDent(r,f.ticket,f.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')throw Error('mount failed');
 return {...f,m:m.owner,close:async()=>{await m.owner.abandon();await f.close();}};
}
const advance=(m:D.MountedIdentifiedDentOwner)=>{const t=m.session.cloches.world.t,started=performance.now();assert.equal(m.step(.1,{throttle:0,steer:0}),true);assert.ok(m.session.cloches.world.t>t);return Math.round(performance.now()-started);};
test('genuine mounted native step and exact save rotate only current row; no-op does not put',async()=>{
 const db=new PairBoundary();db.putFixture(historical,[{id:'legacy',origin:'legacy',primary:'old',backup:'old-backup'}]);const f=await mounted(db);try{
 const m=f.m,old=m.row,before=f.rig.witnessCount();let now=performance.now();const no=await m.save();console.log('no-op ms',Math.round(performance.now()-now));assert.equal(no.kind,'unchanged');assert.ok(P.sameIdentifiedPair(m.row,old));assert.deepEqual(db.writes,[dentName]);
 console.log('step ms',advance(m));assert.ok(f.rig.witnessCount()>before);now=performance.now();const r=await m.save();console.log('changed save ms',Math.round(performance.now()-now),r.kind,'reason' in r?r.reason:null);assert.equal(r.kind,'saved');assert.equal(m.row.revision,2);assert.equal(m.row.backup,old.primary);assert.deepEqual(m.row.backupSeal,old.primarySeal);assert.equal(m.row.primarySeal.parent,old.primarySeal.digest);assert.ok(m.current());assert.deepEqual(db.writes,[dentName,dentName]);assert.deepEqual(db.names.get(dentName)!.rows,[m.row]);assert.equal(db.names.get(historical)!.rows[0].primary,'old');
 const again=await m.save();assert.equal(again.kind,'unchanged');assert.deepEqual(db.writes,[dentName,dentName]);
 }finally{await f.close();}
});
test('arbitrary or copied mounted save data never permits repo mutation',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{const before=db.calls.length;const fake={repo:f.dentRepo,row:f.m.row,raw:f.m.row.primary,current:()=>true};assert.equal((await f.dentRepo.reviseMounted(fake)).kind,'refused');assert.equal(D.inspectMountedDentSave(fake),null);assert.equal(D.beginMountedDentSave(fake,f.dentRepo),null);assert.equal(db.calls.length,before);assert.equal(D.inspectMountedIdentifiedDent({...f.m}),null);}finally{await f.close();}
});
test('both CAS keys compare all old fields including backup seal; foreign row preserved',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{advance(f.m);let put=0;db.beforeAdd=()=>{put++;};db.beforeWriteTransaction=()=>{db.names.get(dentName)!.rows[0].backupSeal.digest='0'.repeat(64);};const r=await f.m.save();assert.equal(r.kind,'recovery');assert.equal(put,0);assert.equal(db.names.get(dentName)!.rows[0].backupSeal.digest,'0'.repeat(64));assert.equal(f.m.current(),false);assert.deepEqual(db.writes,[dentName]);}finally{await f.close();}
});
test('busy blocks reentrant native step and save while exact CAS is in flight',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{advance(f.m);let competing:Promise<D.DentMountedSaveOutcome>|undefined;let blocked=false;const t=f.m.session.cloches.world.t;db.beforeWriteTransaction=()=>{blocked=!f.m.step(.1,{throttle:0,steer:0});assert.equal(f.m.current(),false);assert.equal(D.inspectMountedIdentifiedDent(f.m),null);competing=f.m.save();};const r=await f.m.save();assert.equal(r.kind,'saved');assert.equal(blocked,true);assert.equal((await competing!).kind,'refused');assert.equal(f.m.session.cloches.world.t,t);assert.deepEqual(db.writes,[dentName,dentName]);}finally{await f.close();}
});
test('actual claim revoked before CAS put refuses mutation, durable old row preserved',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{advance(f.m);const old=f.m.row;let put=0;db.beforeWriteTransaction=()=>f.m.claim.retire();db.beforeAdd=()=>{put++;};assert.equal((await f.m.save()).kind,'recovery');assert.equal(put,0);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],old));assert.deepEqual(db.writes,[dentName]);assert.equal(f.m.current(),false);}finally{await f.close();}
});
test('lost transaction completion after put preserves durable successor in recovery without replay',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{advance(f.m);const old=f.m.row;db.writeFault='lost';const result=await f.m.save();assert.equal(result.kind,'recovery');const physical=db.names.get(dentName)!.rows[0];assert.equal(physical.revision,old.revision+1);assert.equal(physical.backup,old.primary);assert.ok(P.sameIdentifiedPair(f.m.row,old));assert.equal(f.m.current(),false);db.writeFault='';assert.equal((await f.m.save()).kind,'refused');assert.deepEqual(db.writes,[dentName,dentName]);}finally{await f.close();}
});
test('missing existing catalogue is never initialized by mounted save',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{advance(f.m);db.names.delete(dentName);const r=await f.m.save();assert.equal(r.kind,'recovery');assert.equal(db.names.has(dentName),false);assert.deepEqual(db.writes,[dentName]);}finally{await f.close();}
});

test('actual native graph changes after final read before tracked ACK: durable row recovery, never publish new owner row',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{advance(f.m);const old=f.m.row;let reads=0,changed=false;
 db.afterRead=name=>{if(db.writes.length===2&&name===dentName&&++reads===2)queueMicrotask(()=>queueMicrotask(()=>{f.m.session.cloches.world.bag.bois++;changed=true;}));};
 const r=await f.m.save();assert.equal(r.kind,'recovery');assert.ok(changed);assert.equal(db.names.get(dentName)!.rows[0].revision,2);assert.ok(P.sameIdentifiedPair(f.m.row,old));assert.equal(f.m.current(),false);assert.deepEqual(db.writes,[dentName,dentName]);
 }finally{await f.close();}
});
test('provider callback cannot bless an externally mutated mounted native graph; no new write',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{advance(f.m);let mutated=false;f.setCodec(()=>{if(!mutated){mutated=true;f.m.session.cloches.world.bag.bois++;}return {};});const r=await f.m.save();assert.equal(r.kind,'recovery');assert.ok(mutated);assert.deepEqual(db.writes,[dentName]);assert.equal(f.m.current(),false);}finally{await f.close();}
});
