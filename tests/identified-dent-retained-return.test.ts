import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/adventure-dent-preparation.ts';
import * as P from '../src/adventure-pair-store.ts';
import {PairBoundary,repos,dentName,massifName,historical,U} from './identified-dent-mount-fixture.ts';
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {installAlpineImageShim} from './alpine-image-shim.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {makeTrialDentReturnRow,makeTrialOrdinaryGate} from './alpine-trial-fixture.ts';
import {nativeDentDockTarget} from '../src/expedition-dent.ts';
import {presentationNativeAlpineOrdinary} from '../src/alpine-ordinary-projection.ts';
import {createAdventureOwnership} from '../src/adventure-ownership.ts';
import {encodeIdentityEnvelope,proofOfOrdinary,stageIdFor} from '../src/adventure-identity.ts';
import {saveIdentifiedExpedition} from '../src/adventure-codec.ts';
import type {Identity} from '../src/adventure-identity.ts';

const options={urls:massifFixtureUrls,timeout:12000};
async function mounted(ms=5000){
 const legacy=await makeTrialDentReturnRow(),original=makeTrialOrdinaryGate(),parentId:Identity={adventureId:U[0],stage:'ordinary',stageId:stageIdFor(U[0],'ordinary'),parent:null},parent=encodeIdentityEnvelope(parentId,original);
 const identity:Identity={adventureId:U[0],stage:'dent',stageId:stageIdFor(U[0],'dent'),parent:{relation:'dent',stageId:parentId.stageId,adventureId:U[0],evidence:await proofOfOrdinary({raw:parent,backup:parent},'primary')}};
 const row=await P.prepareIdentifiedDentGenesis(encodeIdentityEnvelope(identity,legacy.primary),'production');assert.ok(row);
 const db=new PairBoundary();db.putFixture(dentName,[row]);db.putFixture(historical,[legacy]);const pair=repos(db,ms),shim=installAlpineImageShim(),rig=await canonicalTestRig(),host=createCanonicalAlpineHost(rig,{timeout:12000}),resume=D.createIdentifiedDentResume(pair.dentRepo,pair.massifRepo,host,options);
 const r=await resume.open(row,true);assert.equal(r.kind,'mounted');if(r.kind!=='mounted')throw Error('real native mount');const owner=r.owner;
 assert.equal(nativeDentDockTarget(owner.session),'goulet');assert.equal(owner.session.massif,undefined);assert.equal(owner.lease.slot(),null);
 return {...pair,db,row,legacy,rig,host,owner,async close(){await owner.abandon();resume.invalidatePage();host.dispose();rig.dispose();shim.restore();}};
}

test('Dent-only docking is a typed retained cut into a real dormant Dent frame; no Massif row or prior ordinary slot is written',async()=>{
 const f=await mounted();try{
  const {owner:o,row,db,rig}=f;assert.ok(o.step(.02,{throttle:0,steer:0}));assert.equal(nativeDentDockTarget(o.session),'goulet');const sourceRaw=saveIdentifiedExpedition(o.session),t=o.session.cloches.world.t,before=rig.witnessCount();assert.notEqual(sourceRaw,row.primary);
  assert.equal(o.interactDent().ok,false);assert.equal(saveIdentifiedExpedition(o.session),sourceRaw);assert.ok(o.current());
  const offer=D.createIdentifiedDentReturn(o,options);assert.ok(offer);assert.equal((await offer.confirm(false)).kind,'refused');assert.ok(o.current());
  let blocked=false;db.beforeWriteTransaction=()=>{blocked=!o.step(.05,{throttle:0,steer:0})&&!o.current();};
  const moved=await offer.confirm(true);assert.equal(moved.kind,'mounted','reason'in moved?moved.reason:'mounted');if(moved.kind!=='mounted')throw Error('retained destination');
  try{
   const n=moved.owner;assert.ok(blocked);assert.equal(n.lease,o.lease);assert.notEqual(n.claim,o.claim);assert.ok(!o.claim.current()&&n.claim.current()&&n.current());assert.equal(n.lease.slot(),null);assert.notEqual(n.session,o.session);
   assert.equal(n.identity.adventureId,o.identity.adventureId);assert.equal(n.identity.stageId,o.identity.stageId);assert.ok(presentationNativeAlpineOrdinary(n.session));assert.equal(n.session.dent?.trip,undefined);assert.equal(n.session.massif,undefined);assert.equal(n.session.cloches.world.t,t);assert.equal(saveIdentifiedExpedition(o.session),sourceRaw);
   assert.equal(n.row.revision,row.revision+1);assert.equal(n.row.backup,row.primary);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],n.row));assert.deepEqual(db.writes,[dentName]);assert.deepEqual(db.names.get(historical)!.rows,[f.legacy]);assert.equal(db.names.has(massifName),false);
   assert.ok(rig.witnessCount()>before);assert.equal(await o.abandon(),false);assert.equal(n.current(),true);assert.equal((await offer.confirm(true)).kind,'refused');
  }finally{await moved.owner.abandon();}
 }finally{await f.close();}
});

test('Dent-only docking lost ACK preserves the durable dormant successor and never republishes source or mounts twice',async()=>{
 const f=await mounted(5000);try{
  const {owner:o,db,row,rig}=f,offer=D.createIdentifiedDentReturn(o,options);assert.ok(offer);const before=rig.witnessCount();
  let actualWriteReached=false;db.afterAdd=name=>{if(name===dentName)actualWriteReached=true;};db.writeFault='lost';const result=await offer.confirm(true);assert.ok(actualWriteReached,'the genuine Dent put must have occurred before the lost completion');assert.equal(result.kind,'recovery','reason'in result?result.reason:'mounted');db.writeFault='';
  console.log('lost Dent travel ACK',result,db.calls.slice(-14),db.writes);const durable=await f.dentRepo.lookup(o.identity.adventureId);assert.equal(durable.kind,'stable');if(durable.kind!=='stable')throw Error('durable successor');assert.equal(durable.row.revision,row.revision+1);assert.ok(presentationNativeAlpineOrdinary(durable.session));assert.equal(o.current(),false);assert.equal(rig.witnessCount(),before);assert.equal((await offer.confirm(true)).kind,'refused');assert.deepEqual(db.writes,[dentName]);assert.equal(db.names.has(massifName),false);
 }finally{await f.close();}
});

test('pagehide during Dent-only return retires only actual pending cut and releases lease, with no unauthorized persisted target',async()=>{
 const f=await mounted();try{
  const o=f.owner,offer=D.createIdentifiedDentReturn(o,options);assert.ok(offer);let invalidated:Promise<boolean>|undefined;
  f.db.beforeWriteTransaction=()=>{invalidated=offer.invalidatePage();};
  const result=await offer.confirm(true);assert.equal(result.kind,'recovery','reason'in result?result.reason:'mounted');assert.ok(invalidated);await invalidated;assert.equal(o.lease.current(),false);assert.equal(o.current(),false);assert.deepEqual(f.db.writes,[]);assert.ok(P.sameIdentifiedPair(f.db.names.get(dentName)!.rows[0],f.row));
  const other=await createAdventureOwnership().acquire(o.identity.adventureId);assert.ok(other);other.retire();assert.ok(await other.releaseAfterRetire());
 }finally{await f.close();}
});

test('borrow only accepts an actual dormant mounted Dent, and forged ordinary renderer cannot create a playable owner or write',async()=>{
 const f=await mounted();try{
  const fake={prepare(){throw Error('forged renderer called');}};
  assert.equal(D.createIdentifiedDentOrdinaryBorrow(f.owner,fake),null);
  const dock=D.createIdentifiedDentReturn(f.owner,options);assert.ok(dock);const moved=await dock.confirm(true);assert.equal(moved.kind,'mounted');if(moved.kind!=='mounted')throw Error('dock');
  try{const offer=D.createIdentifiedDentOrdinaryBorrow(moved.owner,fake);assert.ok(offer);assert.equal((await offer.confirm(true)).kind,'refused');assert.ok(moved.owner.current());assert.equal(D.inspectBorrowedIdentifiedDent({...moved.owner,stage:'dent'}),null);assert.equal(D.createBorrowedIdentifiedDentReturn({...moved.owner,stage:'dent'},options),null);assert.deepEqual(f.db.writes,[dentName]);assert.equal(await dock.invalidatePage(),false);assert.ok(moved.owner.current());}
  finally{await moved.owner.abandon();}
 }finally{await f.close();}
});

test('foreign Dent row backup seal changed at the actual travel CAS is preserved, no target mounted',async()=>{
 const f=await mounted();try{
  const {owner:o,db}=f,offer=D.createIdentifiedDentReturn(o,options);assert.ok(offer);let invoked=false;
  db.beforeWriteTransaction=()=>{invoked=true;db.names.get(dentName)!.rows[0].backupSeal.digest='0'.repeat(64);};
  const moved=await offer.confirm(true);assert.equal(moved.kind,'recovery');assert.ok(invoked);assert.equal(o.current(),false);assert.equal(db.names.get(dentName)!.rows[0].backupSeal.digest,'0'.repeat(64));assert.deepEqual(db.writes,[]);assert.equal(db.names.has(massifName),false);
 }finally{await f.close();}
});

test('a newly occupied actual Massif sister cannot be bypassed by a retained Dent-only travel',async()=>{
 const f=await mounted();try{
  const {owner:o,row,db}=f,opaque={id:stageIdFor(o.identity.adventureId,'massif'),origin:'avent-'+o.identity.adventureId,future:'preserve'};
  db.putFixture(massifName,[opaque]);const offer=D.createIdentifiedDentReturn(o,options);assert.ok(offer);
  const moved=await offer.confirm(true);assert.equal(moved.kind,'recovery');assert.equal(o.current(),false);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],row));assert.deepEqual(db.names.get(massifName)!.rows,[opaque]);assert.deepEqual(db.writes,[]);
 }finally{await f.close();}
});
