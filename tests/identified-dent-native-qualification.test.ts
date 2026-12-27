import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/adventure-dent-preparation.ts';
import * as P from '../src/adventure-pair-store.ts';
import {PairBoundary,prepared,dentName,U,repos} from './identified-dent-mount-fixture.ts';
import {identifiedDentFixture,dentFixtureIdentity} from './identified-dent-preparation-fixture.ts';
import {encodeIdentityEnvelope} from '../src/adventure-identity.ts';

test('public stable lookup decoded session cannot seed or alter private mounted native qualification',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{const g=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(g.kind,'committed');const m=await D.mountPreparedIdentifiedDent(g,f.ticket,f.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;const owner=m.owner;
  try{const lookup=await f.dentRepo.lookup(U[0]);assert.equal(lookup.kind,'stable');if(lookup.kind!=='stable')return;const actualBag=owner.session.cloches.world.bag.bois;lookup.session.cloches.world.bag.bois+=999;lookup.session.cloches.world.shelter.x+=.125;assert.equal(owner.session.cloches.world.bag.bois,actualBag);assert.ok(owner.step(.05,{throttle:0,steer:0}));const actual=await owner.save();assert.equal(actual.kind,'saved');const row=owner.row,read=await f.dentRepo.lookup(U[0]);assert.equal(read.kind,'stable');if(read.kind==='stable')assert.equal(read.session.cloches.world.bag.bois,owner.session.cloches.world.bag.bois);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],row));assert.deepEqual(db.writes,[dentName,dentName]);}finally{await owner.abandon();}
 }finally{await f.close();}
});

test('actual paid mounted save reuses only private exact bytes and rejects provider revoke during durable readback',async()=>{
 const {makeJ6OrdinaryDentGateFixture}=await import('./j6-massif-cross-fixture.ts'),paid=makeJ6OrdinaryDentGateFixture();console.log('actual paid outward gate',paid.steps);
 const db=new PairBoundary();let admitted=true,readback=false,callbacks=0,revoked=false;const provider=()=>{if(readback&&++callbacks===5){admitted=false;revoked=true;}return admitted?{j6LiveLabCodec:true as const}:{};};const pair=repos(db,5000,provider),id=dentFixtureIdentity();
 const f=await identifiedDentFixture({...pair,raw:encodeIdentityEnvelope(id,paid.ordinaryPrior),backupRaw:encodeIdentityEnvelope(id,paid.ordinaryBackup),codec:()=>admitted?{j6LiveLabCodec:true as const}:{},j6Enabled:true,advance:false,modelTimeout:12000});
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;const genesis=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(genesis.kind,'committed');const m=await D.mountPreparedIdentifiedDent(genesis,p.ticket,p.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;const owner=m.owner;
  try{const genesisRow=owner.row;assert.ok(owner.step(.05,{throttle:0,steer:0}));let started=performance.now();const positive=await owner.save();console.log('paid exact positive',positive.kind,'reason' in positive?positive.reason:null,Math.round(performance.now()-started));assert.equal(positive.kind,'saved');const old=owner.row;assert.equal(old.revision,2);assert.equal(old.backup,genesisRow.primary);assert.deepEqual(old.backupSeal,genesisRow.primarySeal);assert.ok(owner.current());
   assert.ok(owner.step(.05,{throttle:0,steer:0}));db.afterRead=name=>{if(db.writes.length===3&&name===dentName)readback=true;};started=performance.now();const saved=await owner.save();console.log('paid readback revoke',saved.kind,'reason' in saved?saved.reason:null,Math.round(performance.now()-started),'callbacks',callbacks);assert.equal(saved.kind,'recovery');assert.ok(readback&&revoked);const durable=db.names.get(dentName)!.rows[0];assert.equal(durable.revision,3);assert.equal(durable.backup,old.primary);assert.deepEqual(durable.backupSeal,old.primarySeal);assert.ok(P.sameIdentifiedPair(owner.row,old));admitted=true;db.afterRead=undefined;assert.equal((await owner.save()).kind,'refused');assert.deepEqual(db.writes,[dentName,dentName,dentName]);}finally{await owner.abandon();}
 }finally{await f.close();}
});
