import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/adventure-dent-preparation.ts';
import * as P from '../src/adventure-pair-store.ts';
import {PairBoundary,dentName,repos} from './identified-dent-mount-fixture.ts';
import {identifiedDentFixture,dentFixtureIdentity} from './identified-dent-preparation-fixture.ts';
import {encodeIdentityEnvelope} from '../src/adventure-identity.ts';

test('actual redraw acknowledgement failure after durable revision returns recovery, not saved playable',async()=>{
 const db=new PairBoundary(),pair=repos(db);let fail=false,seen=false;const f=await identifiedDentFixture({...pair,afterActualDraw(frame){if(fail){seen=!!frame;return null;}return frame;}});
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
 const result=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(result.kind,'committed');const mounted=await D.mountPreparedIdentifiedDent(result,p.ticket,p.prepared);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')return;
 const m=mounted.owner;try{assert.ok(m.step(.1,{throttle:0,steer:0}));fail=true;const r=await m.save();assert.equal(r.kind,'recovery');assert.ok(seen);assert.equal(db.names.get(dentName)!.rows[0].revision,2);assert.equal(m.current(),false);assert.equal((await m.save()).kind,'refused');assert.deepEqual(db.writes,[dentName,dentName]);}finally{await m.abandon();}
 }finally{await f.close();}
});

test('actual paid J6 live native Dent revision preserves paid ordinary funds and rejects provider revoke at CAS',async()=>{
 const {makeJ6OrdinaryDentGateFixture}=await import('./j6-massif-cross-fixture.ts'),paid=makeJ6OrdinaryDentGateFixture();console.log('paid native outward gate',paid.steps);
 let admitted=true;const provider=()=>admitted?{j6LiveLabCodec:true as const}:{},db=new PairBoundary(),pair=repos(db,5000,provider),id=dentFixtureIdentity();
 const f=await identifiedDentFixture({...pair,raw:encodeIdentityEnvelope(id,paid.ordinaryPrior),backupRaw:encodeIdentityEnvelope(id,paid.ordinaryBackup),codec:provider,j6Enabled:true,advance:false,modelTimeout:12000});
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
 const genesis=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(genesis.kind,'committed');const mounted=await D.mountPreparedIdentifiedDent(genesis,p.ticket,p.prepared);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')return;
 const m=mounted.owner;try{const old=m.row;let started=performance.now();assert.equal(m.step(.1,{throttle:0,steer:0}),true);console.log('paid native step ms',Math.round(performance.now()-started));assert.equal(m.session.cloches.world.j6?.version,2);started=performance.now();const saved=await m.save();console.log('paid revision',saved.kind,'reason' in saved?saved.reason:null,Math.round(performance.now()-started));assert.equal(saved.kind,'saved');assert.equal(m.row.revision,2);assert.equal(m.row.backup,old.primary);assert.deepEqual(m.row.backupSeal,old.primarySeal);
 assert.equal(m.step(.1,{throttle:0,steer:0}),true);let puts=0;db.beforeWriteTransaction=()=>{admitted=false;};db.beforeAdd=()=>{puts++;};const prior=m.row;started=performance.now();const revoked=await m.save();console.log('paid revision revoke',revoked.kind,'reason' in revoked?revoked.reason:null,Math.round(performance.now()-started));assert.equal(revoked.kind,'recovery');assert.equal(puts,0);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],prior));assert.deepEqual(db.writes,[dentName,dentName]);assert.equal(m.current(),false);admitted=true;assert.equal((await m.save()).kind,'refused');
 }finally{await m.abandon();}
 }finally{await f.close();}
});
