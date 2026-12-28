/** Independent regression of the combined real Massif repair and page lifecycle.
 * Native CPU rig uses actual models/lease/pair boundary; not a WebGL claim. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/adventure-massif-runtime.ts';
import * as P from '../src/adventure-pair-store.ts';
import {createAdventureOwnership} from '../src/adventure-ownership.ts';
import {createIdentifiedMassifRepairPreparation,inspectPreparedMassifRepair} from '../src/adventure-massif-repair-preparation.ts';
import {createIdentifiedMassifTravelPreparation} from '../src/adventure-massif-commands.ts';
import {actualRepairRamp,repairFixtureOptions as opts} from './identified-massif-repair-fixture.ts';
import {actualMassifDockGate} from './identified-massif-travel-fixture.ts';
const hide=R.invalidateMountedIdentifiedMassifPage;
const idle={steer:0,throttle:0};

async function reacquire(m:R.MountedIdentifiedMassifOwner){
 const end=performance.now()+250;
 do{const fresh=await createAdventureOwnership().acquire(m.identity.adventureId);if(fresh){fresh.retire();assert.ok(await fresh.releaseAfterRetire());return true;}await new Promise(r=>setTimeout(r,5));}while(performance.now()<end);
 return false;
}
async function preparedRepair(){
 const f=await actualRepairRamp(),m=f.m,offer=createIdentifiedMassifRepairPreparation(m,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('prepare');
 const view=inspectPreparedMassifRepair(p.ticket,p.prepared);assert.ok(view);
 assert.equal(m.session.massifChantier?.phase,'ruine');assert.equal(m.session.cloches.world.bag.bois,3);assert.equal(view.session.massifChantier?.phase,'restaure');assert.equal(view.session.cloches.world.bag.bois,0);
 assert.equal(f.rig.scene.children.length,3,'actual old stage still mounted, repair preview detached');
 return {...f,m,offer,p,view,async close(){await offer.cancel();await f.close();}};
 }catch(e){await offer.cancel();await f.close();throw e;}
}
function rows(f:Awaited<ReturnType<typeof preparedRepair>>,row:P.SealedPair){
 assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],row),'exact physical Massif row');
 assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],f.sourceRow),'historical Dent bytes');
}
async function oldTerminal(m:R.MountedIdentifiedMassifOwner){
 assert.equal(m.current(),false);assert.equal(m.claim.current(),false);assert.equal(m.step(.1,idle),false);assert.equal((await m.save()).kind,'refused');assert.equal((await m.close()).kind,'refused');
}

test('actual repair busy write pagehide before physical put releases exact owner and both unchanged rows',async()=>{
 const f=await preparedRepair(),m=f.m,row=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount();let exiting:Promise<boolean>|undefined,puts=0;
 try{
  f.db.beforeWriteTransaction=name=>{if(name===f.name&&!exiting){exiting=hide(m);assert.equal(m.lease.current(),false);assert.equal(m.claim.current(),false);}};
  f.db.beforeAdd=name=>{if(name===f.name)puts++;};
  const result=await m.repo.reviseMounted(f.p.ticket);assert.equal(result.kind,'recovery');assert.ok(exiting);await f.offer.cancel();assert.equal(await exiting,true);
  await oldTerminal(m);assert.equal(m.lease.current(),false);assert.equal(f.rig.scene.children.length,2,'actual mounted stage detached');assert.equal(f.rig.witnessCount(),draws);assert.equal(puts,0);assert.equal(f.db.writes.length,writes);rows(f,row);
  assert.equal(P.inspectCommittedMassifRevision(result,f.p.ticket,m.repo),null);assert.equal((await m.repo.reviseMounted(f.p.ticket)).kind,'refused');assert.ok(await reacquire(m));
 }finally{await f.close();}
});

test('actual repair durable receipt pagehide before fresh mount preserves paid successor and forbids stale mount',async()=>{
 const f=await preparedRepair(),m=f.m,row=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount();let next:R.MountedIdentifiedMassifOwner|undefined;
 try{
  const result=await m.repo.reviseMounted(f.p.ticket);assert.equal(result.kind,'committed');if(result.kind!=='committed')throw Error('commit');
  assert.equal(result.row.revision,row.revision+1);assert.equal(result.row.primary,f.view.raw);assert.equal(result.row.backup,row.primary);assert.deepEqual(result.row.backupSeal,row.primarySeal);rows(f,result.row);
  const receipt=P.inspectCommittedMassifRevision(result,f.p.ticket,m.repo);assert.ok(receipt&&receipt.kind==='local');assert.equal(receipt.session,f.view.session);assert.equal(m.claim.current(),true);assert.equal(m.lease.current(),true);assert.equal(f.rig.witnessCount(),draws);
  const exiting=hide(m);assert.equal(m.lease.current(),false);assert.equal(m.claim.current(),false);
  // An actual committed ACK and original prepared receipt may not resurrect
  // a page-retired owner; leave cancellation to the real cut recovery path.
  const refused=await R.mountCommittedMassifRepair(result,f.p.ticket,f.p.prepared,opts);assert.equal(refused.kind,'recovery');await f.offer.cancel();assert.equal(await exiting,true);
  await oldTerminal(m);assert.equal(f.rig.scene.children.length,2);assert.equal(f.rig.witnessCount(),draws);assert.deepEqual(f.db.writes.slice(writes),[f.name]);rows(f,result.row);
  assert.equal(P.inspectCommittedMassifRevision(result,f.p.ticket,m.repo),null);assert.equal((await m.repo.reviseMounted(f.p.ticket)).kind,'refused');assert.equal((await R.mountCommittedMassifRepair(result,f.p.ticket,f.p.prepared,opts)).kind,'refused');assert.ok(await reacquire(m));
  // A fresh title owner, not the stale receipt, may resume the exact paid row.
  const resume=R.createIdentifiedMassifResume(m.dentRepo,m.repo,f.host,opts),out=await resume.open(result.row,true);assert.equal(out.kind,'mounted');if(out.kind!=='mounted')throw Error('fresh resume');
  next=out.owner;assert.notEqual(next.lease,m.lease);assert.ok(next.current());assert.equal(next.session.massifChantier?.phase,'restaure');assert.equal(next.session.cloches.world.bag.bois,0);assert.equal(f.rig.witnessCount(),draws+1);assert.deepEqual(f.db.writes.slice(writes),[f.name]);rows(f,result.row);
 }finally{await next?.abandon();await f.close();}
});

test('actual repair successor rejects wrong travel cut and stale old hide; latest real hide releases same lease',async()=>{
 const f=await preparedRepair(),old=f.m,writes=f.db.writes.length,draws=f.rig.witnessCount();let next:R.MountedIdentifiedMassifOwner|undefined;
 try{
  const result=await old.repo.reviseMounted(f.p.ticket);assert.equal(result.kind,'committed');if(result.kind!=='committed')throw Error('commit');
  assert.equal((await R.mountCommittedMassifTravel(result,f.p.ticket,f.p.prepared,opts)).kind,'refused');assert.ok(P.inspectCommittedMassifRevision(result,f.p.ticket,old.repo));assert.equal(old.claim.current(),true);assert.equal(f.rig.witnessCount(),draws);
  const mounted=await R.mountCommittedMassifRepair(result,f.p.ticket,f.p.prepared,opts);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')throw Error('mount');
  next=mounted.owner;assert.equal(old.lease,next.lease);assert.notEqual(old.claim,next.claim);await f.offer.cancel();
  assert.equal(await hide(old),false);assert.equal(await hide({...next}),false);assert.ok(next.current());assert.equal(next.lease.current(),true);assert.equal(next.session.massifChantier?.phase,'restaure');assert.equal(next.session.cloches.world.bag.bois,0);await oldTerminal(old);
  assert.equal(f.rig.witnessCount(),draws+1);assert.deepEqual(f.db.writes.slice(writes),[f.name]);rows(f,result.row);
  assert.equal(await hide(next),true);await oldTerminal(next);assert.equal(next.lease.current(),false);assert.equal(f.rig.scene.children.length,2);assert.equal(f.rig.witnessCount(),draws+1);assert.deepEqual(f.db.writes.slice(writes),[f.name]);rows(f,result.row);assert.ok(await reacquire(next));
 }finally{await next?.abandon();await f.close();}
});

test('actual travel ACK cannot enter repair cut or lose its real travel authority',async()=>{
 const f=await actualMassifDockGate(),old=f.m,writes=f.db.writes.length,draws=f.rig.witnessCount(),offer=createIdentifiedMassifTravelPreparation(old,opts).offer();assert.ok(offer);let next:R.MountedIdentifiedMassifOwner|undefined;
 try{
  const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('prepare');
  const result=await old.repo.reviseMounted(p.ticket);assert.equal(result.kind,'committed');if(result.kind!=='committed')throw Error('commit');
  assert.equal((await R.mountCommittedMassifRepair(result,p.ticket,p.prepared,opts)).kind,'refused');const ack=P.inspectCommittedMassifRevision(result,p.ticket,old.repo);assert.ok(ack&&ack.kind==='command');assert.equal(old.claim.current(),true);assert.equal(f.rig.witnessCount(),draws);
  const mounted=await R.mountCommittedMassifTravel(result,p.ticket,p.prepared,opts);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')throw Error('mount');
  next=mounted.owner;assert.ok(next.current());assert.equal(old.lease,next.lease);await offer.cancel();assert.equal(await hide(old),false);assert.ok(next.current());assert.equal(f.rig.witnessCount(),draws+1);assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],result.row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],f.sourceRow));
 }finally{await offer.cancel();await next?.abandon();await f.close();}
});
