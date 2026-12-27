import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/adventure-dent-preparation.ts';
import * as P from '../src/adventure-pair-store.ts';
import {createAdventureOwnership} from '../src/adventure-ownership.ts';
import {PairBoundary,prepared,dentName,massifName,U} from './identified-dent-mount-fixture.ts';
async function mounted(db:PairBoundary,ms=5000){
 const f=await prepared(db,U[0],ms);const r=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(r.kind,'committed');
 const m=await D.mountPreparedIdentifiedDent(r,f.ticket,f.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')throw Error('mount failed');
 return {...f,m:m.owner,close:async()=>{await m.owner.abandon();await f.close();}};
}
function advance(m:D.MountedIdentifiedDentOwner){const t=m.session.cloches.world.t;assert.ok(m.step(.1,{steer:0,throttle:0}));assert.ok(m.session.cloches.world.t>t);}
test('actual final native close saves once, retires display and claim, and releases adventure lock',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const m=f.m,old=m.row,before=f.rig.witnessCount();advance(m);
 const result=await (m as any).close();assert.equal(result.kind,'closed');assert.equal(result.row.revision,old.revision+1);assert.equal(result.row.backup,old.primary);assert.deepEqual(result.row.backupSeal,old.primarySeal);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],result.row));assert.deepEqual(db.writes,[dentName,dentName]);
 assert.ok(f.rig.witnessCount()>before);assert.equal(f.rig.scene.children.length,2);assert.equal(m.current(),false);assert.equal(m.claim.current(),false);assert.equal(m.lease.current(),false);assert.equal(f.gate.locked(),true);assert.equal(f.counts().resumes,0);
 const fresh=await createAdventureOwnership().acquire(U[0]);assert.ok(fresh);fresh.retire();assert.ok(await fresh.releaseAfterRetire());
 assert.equal(await (m as any).close(),result);assert.deepEqual(db.writes,[dentName,dentName]);
 }finally{await f.close();}
});

test('actual no-op close qualifies last ACK with no put and cannot be repeated as a save',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const old=f.m.row,result=await f.m.close();assert.equal(result.kind,'closed');if(result.kind!=='closed')return;assert.ok(P.sameIdentifiedPair(result.row,old));assert.deepEqual(db.writes,[dentName]);assert.equal(await f.m.close(),result);assert.equal((await f.m.save()).kind,'refused');assert.equal(await f.m.abandon(),false);assert.equal(f.lease.current(),false);
 }finally{await f.close();}
});
test('close during actual tracked save waits; closing denies input/save/abandon and coalesces final no-op',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const m=f.m;advance(m);const t=m.session.cloches.world.t;let closing:Promise<D.DentMountedCloseOutcome>|undefined,other:Promise<D.DentMountedSaveOutcome>|undefined,abandon:Promise<boolean>|undefined,blocked=false;
 db.beforeWriteTransaction=()=>{if(closing)return;closing=m.close();assert.equal(m.close(),closing);blocked=!m.step(.1,{steer:0,throttle:0})&&!m.interactDent().ok&&!m.current()&&D.inspectMountedIdentifiedDent(m)===null;other=m.save();abandon=m.abandon();};
 const first=await m.save();assert.equal(first.kind,'saved');assert.ok(closing);const last=await closing;assert.equal(last.kind,'closed');assert.equal(blocked,true);assert.equal((await other!).kind,'refused');assert.equal(await abandon,false);assert.equal(m.session.cloches.world.t,t);assert.equal(m.row.revision,2);assert.deepEqual(db.writes,[dentName,dentName]);assert.equal(m.lease.current(),false);
 }finally{await f.close();}
});
test('lost actual final checkpoint ACK is recovery, no normal close/retry; explicit abandon releases adventure',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const m=f.m,old=m.row;advance(m);db.writeFault='lost';const result=await m.close();assert.equal(result.kind,'recovery');assert.equal(await m.close(),result);assert.equal(m.current(),false);assert.equal(m.step(.1,{steer:0,throttle:0}),false);assert.equal((await m.save()).kind,'refused');assert.equal(db.names.get(dentName)!.rows[0].revision,old.revision+1);assert.ok(P.sameIdentifiedPair(m.row,old));assert.deepEqual(db.writes,[dentName,dentName]);assert.equal(m.lease.current(),true);db.writeFault='';assert.ok(await m.abandon());assert.equal(m.lease.current(),false);assert.deepEqual(db.writes,[dentName,dentName]);assert.equal(f.counts().resumes,0);
 }finally{await f.close();}
});

test('fresh title resume uses only adventure lock, new native session and genuine first frame; can save again',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const {dentFixtureUrls}=await import('./identified-dent-preparation-fixture.ts'),old=f.m;advance(old);const closed=await old.close();assert.equal(closed.kind,'closed');if(closed.kind!=='closed')return;const row=closed.row;
 let oldCalls=0;f.data.set(f.address.primary,'external replacement');f.data.set(f.address.backup,'external backup');f.storage.getItem=()=>{oldCalls++;throw Error('retired Storage');};f.setSubjectRead(()=>{oldCalls++;throw Error('retired subject');});f.setEntryOptions(()=>{oldCalls++;throw Error('retired ordinary options');});
 const resume=(D as any).createIdentifiedDentResume(f.dentRepo,f.massifRepo,f.host,{urls:dentFixtureUrls,timeout:12000});
 const before=f.rig.witnessCount();assert.equal(resume.current(),null);const r=await resume.open(row,true);assert.equal(r.kind,'mounted');if(r.kind!=='mounted')return;const m=r.owner;
 assert.equal(resume.current(),m);assert.notEqual(m.session,old.session);assert.notEqual(m.lease,old.lease);assert.notEqual(m.writerRef,old.writerRef);assert.notEqual(m.claim,old.claim);assert.equal(m.lease.slot(),null);assert.ok(m.current());assert.equal(f.rig.witnessCount(),before+1);assert.ok(P.sameIdentifiedPair(m.row,row));assert.equal(oldCalls,0);assert.equal(f.data.get(f.address.primary),'external replacement');assert.equal(f.data.get(f.address.backup),'external backup');
 const duplicate=await createAdventureOwnership().acquire(U[0]);assert.equal(duplicate,null);advance(m);const saved=await m.save();assert.equal(saved.kind,'saved');assert.equal(m.row.revision,row.revision+1);assert.equal(m.row.backup,row.primary);assert.equal(oldCalls,0);assert.ok(await m.abandon());assert.equal(resume.current(),null);assert.equal(oldCalls,0);
 }finally{await f.close();}
});

test('fresh title selection, duplicate lock and opaque Massif never authorize resume; forged identified model binding refused',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const {dentFixtureUrls}=await import('./identified-dent-preparation-fixture.ts'),old=f.m.row;advance(f.m);const closed=await f.m.close();assert.equal(closed.kind,'closed');if(closed.kind!=='closed')return;const row=closed.row;
 const resume=D.createIdentifiedDentResume(f.dentRepo,f.massifRepo,f.host,{urls:dentFixtureUrls,timeout:12000});
 const before=f.rig.witnessCount();assert.equal((await resume.open(row,false)).kind,'refused');
 const forged={kind:'identified-dent-resume' as const,subject:{owner:{},epoch:{},session:f.m.session},raw:row.primary};assert.equal(await f.host.prepare(forged),null);
 assert.notEqual((await resume.open(old,true)).kind,'mounted');assert.equal(resume.current(),null);
 const blocker=await createAdventureOwnership().acquire(U[0]);assert.ok(blocker);assert.equal((await resume.open(row,true)).kind,'refused');blocker.retire();assert.ok(await blocker.releaseAfterRetire());
 db.putFixture(massifName,[{id:'massif-'+U[0],origin:'avent-'+U[0],opaque:'foreign'}]);assert.notEqual((await resume.open(row,true)).kind,'mounted');assert.equal(resume.current(),null);assert.equal(f.rig.witnessCount(),before);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],row));assert.equal(db.names.get(massifName)!.rows[0].opaque,'foreign');assert.deepEqual(db.writes,[dentName,dentName]);
 }finally{await f.close();}
});
test('resume cancellation on actual stage attachment and post-draw row conflict never publish owner',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const {dentFixtureUrls}=await import('./identified-dent-preparation-fixture.ts'),closed=await f.m.close();assert.equal(closed.kind,'closed');if(closed.kind!=='closed')return;const row=closed.row;
 const resume=D.createIdentifiedDentResume(f.dentRepo,f.massifRepo,f.host,{urls:dentFixtureUrls,timeout:12000});
 const before=f.rig.witnessCount();let cancelled=false;const cancel=()=>{cancelled=true;resume.cancel();};f.rig.scene.addEventListener('childadded',cancel);
 const first=await resume.open(row,true);f.rig.scene.removeEventListener('childadded',cancel);assert.equal(first.kind,'recovery');assert.ok(cancelled);assert.equal(resume.current(),null);assert.equal(f.rig.witnessCount(),before);assert.equal(f.rig.scene.children.length,2);
 let changed=false;db.afterRead=name=>{if(!changed&&name===dentName&&f.rig.witnessCount()===before+1){changed=true;db.names.get(dentName)!.rows[0].revision+=1;}};
 const second=await resume.open(row,true);assert.equal(second.kind,'recovery');assert.ok(changed);assert.equal(resume.current(),null);assert.equal(f.rig.witnessCount(),before+1);assert.equal(f.rig.scene.children.length,2);assert.equal(db.names.get(dentName)!.rows[0].revision,row.revision+1);assert.deepEqual(db.writes,[dentName]);const released=await createAdventureOwnership().acquire(U[0]);assert.ok(released);released.retire();assert.ok(await released.releaseAfterRetire());
 }finally{await f.close();}
});

test('actual paid J6 title close and fresh resume retain paid native data; unavailable provider refuses without new writes',async()=>{
 const {makeJ6OrdinaryDentGateFixture}=await import('./j6-massif-cross-fixture.ts'),paid=makeJ6OrdinaryDentGateFixture();console.log('paid native outward gate',paid.steps);
 const {identifiedDentFixture,dentFixtureIdentity,dentFixtureUrls}=await import('./identified-dent-preparation-fixture.ts'),{repos}=await import('./identified-dent-mount-fixture.ts'),{encodeIdentityEnvelope}=await import('../src/adventure-identity.ts');
 let authorized=true;const provider=()=>authorized?{j6LiveLabCodec:true as const}:{},db=new PairBoundary(),pair=repos(db,5000,provider),id=dentFixtureIdentity();
 const f=await identifiedDentFixture({...pair,raw:encodeIdentityEnvelope(id,paid.ordinaryPrior),backupRaw:encodeIdentityEnvelope(id,paid.ordinaryBackup),codec:provider,j6Enabled:true,advance:false,modelTimeout:12000});
 let owner:D.MountedIdentifiedDentOwner|undefined;
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
 const result=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(result.kind,'committed');const m=await D.mountPreparedIdentifiedDent(result,p.ticket,p.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;owner=m.owner;
 const initial=owner.row,paidGraph=JSON.stringify(owner.session.cloches.world.j6),purse=JSON.stringify(owner.session.cloches.world.bag);const closed=await owner.close();console.log('paid close',closed.kind);assert.equal(closed.kind,'closed');if(closed.kind!=='closed')return;assert.ok(P.sameIdentifiedPair(initial,closed.row));assert.deepEqual(db.writes,[dentName]);
 const resume=D.createIdentifiedDentResume(pair.dentRepo,pair.massifRepo,f.host,{codec:provider,urls:dentFixtureUrls,timeout:12000}),before=f.rig.witnessCount();authorized=false;assert.notEqual((await resume.open(closed.row,true)).kind,'mounted');assert.equal(resume.current(),null);assert.equal(f.rig.witnessCount(),before);assert.deepEqual(db.writes,[dentName]);
 authorized=true;const r=await resume.open(closed.row,true);console.log('paid fresh resume',r.kind,'reason' in r?r.reason:null);assert.equal(r.kind,'mounted');if(r.kind!=='mounted')return;owner=r.owner;
 assert.equal(JSON.stringify(owner.session.cloches.world.j6),paidGraph);assert.equal(JSON.stringify(owner.session.cloches.world.bag),purse);assert.ok(owner.current());assert.equal(f.rig.witnessCount(),before+1);assert.ok(P.sameIdentifiedPair(owner.row,closed.row));assert.deepEqual(db.writes,[dentName]);
 let started=performance.now();advance(owner);console.log('paid resumed native step ms',Math.round(performance.now()-started));
 started=performance.now();const saved=await owner.save();console.log('paid resumed actual revision',saved.kind,'reason' in saved?saved.reason:null,Math.round(performance.now()-started));assert.equal(saved.kind,'saved');assert.equal(owner.row.revision,closed.row.revision+1);assert.equal(owner.row.backup,closed.row.primary);assert.deepEqual(owner.row.backupSeal,closed.row.primarySeal);assert.ok(P.sameIdentifiedPair(db.names.get(dentName)!.rows[0],owner.row));assert.deepEqual(db.writes,[dentName,dentName]);assert.equal(f.rig.witnessCount(),before+3);assert.equal(JSON.stringify(owner.session.cloches.world.bag),purse);
 authorized=false;assert.equal(owner.current(),false);authorized=true;assert.equal(owner.current(),false);assert.ok(await owner.abandon());
 }finally{await owner?.abandon();await f.close();}
});

/** Actual final presented model callback, not a forged readiness result.
 * The post-draw route check reads Dent twice. The three actual presented
 * gear observations after the second Dent read are: final route guard,
 * outer tracked-job guard and newly active private frame. Revocation is
 * queued by the last genuine observation before inner result publication. */
function revokeAfterInnerPresentation(f:Awaited<ReturnType<typeof mounted>>,revoke:()=>void){
 const before=f.rig.witnessCount(),hero=f.rig.hero(),actual=hero.presentedGear;let dentReads=0,presentations=0,revoked=false;
 f.rig.hero().presentedGear=(...args)=>{const shown=actual(...args);if(shown&&dentReads===2&&++presentations===3)queueMicrotask(()=>{revoked=true;revoke();});return shown;};
 f.rig.scene.updateMatrixWorld(true);
 return {afterRead(name:string){if(name===dentName&&f.rig.witnessCount()===before+1)dentReads++;},get revoked(){return revoked;},restore(){hero.presentedGear=actual;}};
}
test('real final presented model callback queues title cancel between inner mount and outer publication',async()=>{
 const db=new PairBoundary(),f=await mounted(db);try{
 const {dentFixtureUrls}=await import('./identified-dent-preparation-fixture.ts'),closed=await f.m.close();assert.equal(closed.kind,'closed');if(closed.kind!=='closed')return;const title=D.createIdentifiedDentResume(f.dentRepo,f.massifRepo,f.host,{urls:dentFixtureUrls,timeout:12000});
 const late=revokeAfterInnerPresentation(f,()=>title.cancel());db.afterRead=late.afterRead;
 try{const r=await title.open(closed.row,true);assert.ok(late.revoked,'actual last genuine presentation queued cancel');if(r.kind==='mounted')await r.owner.abandon();assert.equal(r.kind,'recovery');assert.equal(title.current(),null);assert.equal(f.rig.scene.children.length,2);const fresh=await createAdventureOwnership().acquire(U[0]);assert.ok(fresh);fresh.retire();assert.ok(await fresh.releaseAfterRetire());}finally{late.restore();}
 }finally{await f.close();}
});
test('real final presented model callback queues transfer lease retirement before outer publication',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
 const commit=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(commit.kind,'committed');
 const late=revokeAfterInnerPresentation(f as Awaited<ReturnType<typeof mounted>>,()=>f.lease.retire());db.afterRead=late.afterRead;
 try{const r=await D.mountPreparedIdentifiedDent(commit,f.ticket,f.prepared);assert.ok(late.revoked,'actual last genuine presentation queued lease retirement');if(r.kind==='mounted')await r.owner.abandon();assert.equal(r.kind,'recovery');assert.equal(f.rig.scene.children.length,2);assert.equal(f.lease.current(),false);assert.equal(f.counts().resumes,0);assert.deepEqual(db.writes,[dentName]);}finally{late.restore();}
 }finally{await f.close();}
});
