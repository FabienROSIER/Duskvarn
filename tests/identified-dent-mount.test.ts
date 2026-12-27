import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/adventure-dent-preparation.ts';
import {claimBelongsToLease,createAdventureOwnership} from '../src/adventure-ownership.ts';
import {sameIdentifiedPair} from '../src/adventure-pair-store.ts';
import {PairBoundary,prepared,dentName,massifName,U} from './identified-dent-mount-fixture.ts';

// The entry point is called only with the actual checkpoint, authentic GLBs and
// resulting exact confirmed row; a fabricated result cannot authorize mounting.
test('genuine committed Dent installs only after real canonical drawing and releases the ordinary slot, not its adventure',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');
  const mount=D.mountPreparedIdentifiedDent;
  assert.equal((await mount({...result},f.ticket,f.prepared)).kind,'refused');assert.equal((await mount(result,{...f.ticket},f.prepared)).kind,'refused');assert.equal((await mount(result,f.ticket,{...f.prepared})).kind,'refused');assert.equal(f.rig.witnessCount(),0);assert.equal(f.claim.current(),true);
  const sourcePair={raw:f.storage.getItem(f.address.primary),backup:f.storage.getItem(f.address.backup)};
  const mounted=await mount(result,f.ticket,f.prepared);assert.equal(mounted.kind,'mounted');
  if(mounted.kind!=='mounted'||result.kind!=='committed')return;const owner=mounted.owner;assert.equal(owner.current(),true);assert.equal(f.claim.current(),false);assert.equal(owner.lease,f.lease);assert.equal(f.lease.slot(),null);assert.equal(claimBelongsToLease(owner.claim,owner.lease),true);assert.equal(f.rig.witnessCount(),1);assert.equal(f.gate.locked(),true);assert.equal(f.counts().resumes,0);
  assert.equal(sameIdentifiedPair(owner.row,result.row),true);assert.deepEqual({raw:f.storage.getItem(f.address.primary),backup:f.storage.getItem(f.address.backup)},sourcePair);assert.deepEqual(db.writes,[dentName]);
  const ownership=createAdventureOwnership();assert.equal(await ownership.acquire(U[0]),null);const newSlot=await ownership.acquire(U[1],'1');assert.ok(newSlot);newSlot.retire();await newSlot.releaseAfterRetire();
  assert.equal((await mount(result,f.ticket,f.prepared)).kind,'refused');assert.equal(await owner.abandon(),true);
 }finally{await f.close();}
});

test('after physical cut ordinary slot bytes may change and old source hooks must never run',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');
  const view=D.inspectPreparedDentTransition(f.ticket,f.prepared)!;assert.ok(view);
  let mutated=false,oldCalls=0;
  db.afterRead=()=>{if(!mutated&&f.lease.slot()===null){mutated=true;f.data.set(f.address.primary,'external replacement');f.data.set(f.address.backup,'external backup');f.storage.getItem=()=>{oldCalls++;throw Error('retired old storage read');};f.setSubjectRead(()=>{oldCalls++;throw Error('retired source hook');});f.setEntryOptions(()=>{oldCalls++;throw Error('retired ordinary entry');});}};
  const mounted=await D.mountPreparedIdentifiedDent(result,f.ticket,f.prepared);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')return;
  assert.ok(mutated);assert.equal(oldCalls,0);assert.equal(view.current(),false);assert.equal(D.inspectPreparedDentTransition(f.ticket,f.prepared),null);assert.equal(D.inspectDentTransitionTicket(f.ticket),null);assert.equal(D.inspectMountedIdentifiedDent({...mounted.owner}),null);assert.equal(D.inspectMountedIdentifiedDent(mounted.owner),mounted.owner);assert.ok(mounted.owner.current());assert.equal(oldCalls,0);
  assert.equal(await mounted.owner.abandon(),true);assert.equal(oldCalls,0);assert.equal(f.data.get(f.address.primary),'external replacement');assert.equal(f.data.get(f.address.backup),'external backup');
 }finally{await f.close();}
});

test('physical Dent collision before release enters recovery, no mount and no source thaw',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');const row=db.names.get(dentName)!.rows[0];row.revision+=1;
  const mounted=await D.mountPreparedIdentifiedDent(result,f.ticket,f.prepared);assert.equal(mounted.kind,'recovery');assert.equal(f.rig.witnessCount(),0);assert.equal(f.gate.locked(),true);assert.equal(f.counts().resumes,0);assert.equal(f.claim.current(),false);assert.equal(f.lease.current(),false);assert.equal(db.names.get(dentName)!.rows[0].revision,row.revision);assert.deepEqual(db.writes,[dentName]);
 }finally{await f.close();}
});

test('actual stage attach callback revokes the adventure; no frame or active owner is published',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');
  let revoked=false;f.rig.scene.addEventListener('childadded',()=>{revoked=true;f.lease.retire();});
  const mounted=await D.mountPreparedIdentifiedDent(result,f.ticket,f.prepared);assert.equal(mounted.kind,'recovery');assert.ok(revoked);assert.equal(f.rig.witnessCount(),0);assert.equal(f.rig.scene.children.length,2);assert.equal(f.counts().resumes,0);assert.equal(f.gate.locked(),true);
 }finally{await f.close();}
});

test('post-draw physical row disagreement cannot publish an owner even with a real presented pose',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');
  let changed=false;
  db.afterRead=name=>{if(!changed&&f.rig.witnessCount()===1&&name===dentName){changed=true;db.names.get(dentName)!.rows[0].revision+=1;}};
  const mounted=await D.mountPreparedIdentifiedDent(result,f.ticket,f.prepared);assert.equal(mounted.kind,'recovery');assert.ok(changed);assert.equal(f.rig.witnessCount(),1);assert.equal(f.rig.scene.children.length,2);assert.equal(f.counts().resumes,0);assert.equal(f.gate.locked(),true);assert.deepEqual(db.writes,[dentName]);
 }finally{await f.close();}
});

test('actual paid J6 preserved by full identified codec through first draw; revocation loses the live mount',async()=>{
 const {makeJ6OrdinaryDentGateFixture}=await import('./j6-massif-cross-fixture.ts'),paid=makeJ6OrdinaryDentGateFixture();console.log('actual paid native gate',paid.steps);
 const {identifiedDentFixture,dentFixtureIdentity}=await import('./identified-dent-preparation-fixture.ts'),{repos}=await import('./identified-dent-mount-fixture.ts'),{encodeIdentityEnvelope}=await import('../src/adventure-identity.ts');
 let authorized=true;const provider=()=>authorized?{j6LiveLabCodec:true as const}:{},db=new PairBoundary(),pair=repos(db,10000,provider),id=dentFixtureIdentity();
 const f=await identifiedDentFixture({...pair,raw:encodeIdentityEnvelope(id,paid.ordinaryPrior),backupRaw:encodeIdentityEnvelope(id,paid.ordinaryBackup),codec:provider,j6Enabled:true,advance:false,modelTimeout:12000});
 try{
  const p=await f.prepare();console.log('paid prepared',p.kind);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
  const result=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);console.log('paid committed',result.kind);assert.equal(result.kind,'committed');
  const mounted=await D.mountPreparedIdentifiedDent(result,p.ticket,p.prepared);console.log('paid mount',mounted.kind);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')return;
  assert.ok(mounted.owner.current());assert.equal(mounted.owner.session.cloches.world.j6?.version,2);assert.equal(f.rig.witnessCount(),1);
  authorized=false;assert.equal(mounted.owner.current(),false);assert.equal(D.inspectMountedIdentifiedDent(mounted.owner),null);assert.equal(mounted.owner.runtime.frameToken(),null);authorized=true;assert.equal(mounted.owner.current(),false);assert.equal(await mounted.owner.abandon(),true);
 }finally{await f.close();}
});

test('actual model pose but failed canonical draw acknowledgement cannot publish active owner',async()=>{
 const {identifiedDentFixture}=await import('./identified-dent-preparation-fixture.ts'),{repos}=await import('./identified-dent-mount-fixture.ts'),db=new PairBoundary(),pair=repos(db);
 let settled=false,drawSeen=false;
 const f=await identifiedDentFixture({...pair,afterActualDraw(frame){assert.ok(frame);assert.equal(settled,false);drawSeen=true;return null;}});
 try{
  const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
  const result=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(result.kind,'committed');
  const mounted=await D.mountPreparedIdentifiedDent(result,p.ticket,p.prepared).then(r=>{settled=true;return r;});assert.equal(mounted.kind,'recovery');assert.ok(drawSeen);assert.equal(f.rig.witnessCount(),1);assert.equal(f.rig.scene.children.length,2);assert.equal(f.counts().resumes,0);assert.deepEqual(db.writes,[dentName]);
 }finally{await f.close();}
});

test('new opaque Massif successor after physical slot cut prevents first draw, preserves both rows',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');
  let inserted=false;db.afterRead=name=>{if(!inserted&&name===dentName&&f.lease.slot()===null){inserted=true;db.putFixture(massifName,[{id:'massif-'+U[0],origin:'avent-'+U[0],opaque:'foreign bytes'}]);}};
  const mounted=await D.mountPreparedIdentifiedDent(result,f.ticket,f.prepared);assert.equal(mounted.kind,'recovery');assert.ok(inserted);assert.equal(f.rig.witnessCount(),0);assert.equal(f.counts().resumes,0);assert.equal(db.names.get(dentName)!.rows.length,1);assert.equal(db.names.get(massifName)!.rows[0].opaque,'foreign bytes');assert.deepEqual(db.writes,[dentName]);
 }finally{await f.close();}
});
