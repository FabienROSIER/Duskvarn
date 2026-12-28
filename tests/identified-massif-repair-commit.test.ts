import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actualRepairRamp,repairFixtureOptions as opts} from './identified-massif-repair-fixture.ts';
import {createIdentifiedMassifRepairPreparation,inspectPreparedMassifRepair} from '../src/adventure-massif-repair-preparation.ts';
import * as R from '../src/adventure-massif-runtime.ts';
import * as P from '../src/adventure-pair-store.ts';
import {saveIdentifiedExpedition,sameIdentity} from '../src/adventure-codec.ts';
import {nativeChantierGeometry} from '../src/expedition-massif-camp.ts';

async function preparedRepair(){
 const f=await actualRepairRamp(),m=f.m,offer=createIdentifiedMassifRepairPreparation(m,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('prep');
 const view=inspectPreparedMassifRepair(p.ticket,p.prepared);assert.ok(view);
 return {...f,offer,p,view,async close(){await offer.cancel();await f.close();}};
 }catch(e){await offer.cancel();await f.close();throw e;}
}
function actualRows(f:Awaited<ReturnType<typeof preparedRepair>>,row:P.SealedPair){
 assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],f.sourceRow));
}
test('actual native repair CAS one payment and retained lease cut, three authentic planks on first real frame; no stale replay',async()=>{
 const f=await preparedRepair(),old=f.m,row=old.row,source=saveIdentifiedExpedition(old.session),before=f.rig.witnessCount(),writes=f.db.writes.length,lease=old.lease,claim=old.claim;
 let successor:R.MountedIdentifiedMassifOwner|undefined;
 try{
 const calls=f.db.calls.length,wrong=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(f.db.factory,'production','massif'));
 assert.equal((await wrong.reviseMounted(f.p.ticket)).kind,'refused');assert.equal((await old.repo.reviseMounted({...f.p.ticket})).kind,'refused');assert.equal(f.db.calls.length,calls);
 const r=await old.repo.reviseMounted(f.p.ticket);assert.equal(r.kind,'committed','genuine repair-only writer must accept exact issued ticket');
 if(r.kind!=='committed')throw Error('actual repair commit');
 assert.equal(r.unchanged,false);assert.equal(r.row.revision,row.revision+1);assert.equal(r.row.primary,f.view.raw);assert.equal(r.row.backup,row.primary);assert.deepEqual(r.row.backupSeal,row.primarySeal);assert.equal(r.row.primarySeal.parent,row.primarySeal.digest);assert.deepEqual(f.db.writes.slice(writes),[f.name]);actualRows(f,r.row);
 assert.equal(old.session.massifChantier?.phase,'ruine');assert.equal(old.session.cloches.world.bag.bois,3);assert.equal(saveIdentifiedExpedition(old.session),source);assert.equal(old.current(),false);assert.equal(claim.current(),true);assert.equal(f.rig.witnessCount(),before);assert.equal(f.rig.scene.getObjectByName('chantier-repair-panel-0'),undefined);
 const ack=P.inspectCommittedMassifRevision(r,f.p.ticket,old.repo);assert.ok(ack&&ack.kind==='local');if(!ack||ack.kind!=='local')throw Error('repair ack');
 assert.equal(ack.command,f.view.command);assert.equal(ack.owner,old);assert.equal(ack.sourceSession,old.session);assert.equal(ack.session,f.view.session);assert.ok(P.sameIdentifiedPair(ack.previous,row));assert.equal(P.inspectCommittedMassifRevision({...r},f.p.ticket,old.repo),null);
 assert.equal(typeof R.mountCommittedMassifRepair,'function','repair-specific cut required');
 const forged=await R.mountCommittedMassifRepair({...r},f.p.ticket,f.p.prepared,opts);assert.equal(forged.kind,'refused');assert.equal(claim.current(),true);assert.equal(f.rig.witnessCount(),before);
 const mounted=await R.mountCommittedMassifRepair(r,f.p.ticket,f.p.prepared,opts);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')return;successor=mounted.owner;const n=successor,w=n.session.cloches.world;
 assert.ok(n.current());assert.equal(n.lease,lease);assert.notEqual(n.claim,claim);assert.notEqual(n.writerRef,old.writerRef);assert.notEqual(n.session,old.session);assert.ok(sameIdentity(n.identity,old.identity));assert.equal(lease.slot(),null);assert.equal(claim.current(),false);assert.equal(w.bag.bois,0);assert.equal(w.t,old.session.cloches.world.t);assert.equal(n.session.massifChantier?.phase,'restaure');assert.ok(P.sameIdentifiedPair(n.row,r.row));assert.equal(f.rig.witnessCount(),before+1);
 const g=nativeChantierGeometry(n.session)!;assert.equal(g.missingPlanks.length,3);for(let i=0;i<3;i++){const panel=f.rig.scene.getObjectByName('chantier-repair-panel-'+i);assert.ok(panel, 'authentic repaired plank now mounted');assert.equal(panel.position.x,g.missingPlanks[i].x);assert.equal(panel.position.z,g.missingPlanks[i].z);assert.equal(panel.position.y,g.full.assise.top);}
 await f.offer.cancel();assert.ok(n.current());assert.equal(lease.current(),true);assert.equal(old.current(),false);assert.equal(await old.abandon(),false);assert.equal((await old.save()).kind,'refused');assert.equal((await old.close()).kind,'refused');
 assert.equal(createIdentifiedMassifRepairPreparation(n,opts).offer(),null);assert.equal((await old.repo.reviseMounted(f.p.ticket)).kind,'refused');assert.equal((await R.mountCommittedMassifRepair(r,f.p.ticket,f.p.prepared,opts)).kind,'refused');assert.equal(P.inspectCommittedMassifRevision(r,f.p.ticket,old.repo),null);assert.deepEqual(f.db.writes.slice(writes),[f.name]);actualRows(f,r.row);console.log('actual repair paid and retained cut revision',r.row.revision,'HP',w.player.hp);
 }finally{await successor?.abandon();await f.close();}
});
test('actual repair candidate graph changes before write transaction: recovery, no put and no source thaw',async()=>{
 const f=await preparedRepair(),m=f.m,old=m.row,before=f.rig.witnessCount(),writes=f.db.writes.length;let changed=false,put=0;
 try{f.db.beforeWriteTransaction=name=>{if(name===f.name){f.view.session.cloches.world.bag.bois++;changed=true;}};f.db.beforeAdd=name=>{if(name===f.name)put++;};
 const r=await m.repo.reviseMounted(f.p.ticket);assert.equal(r.kind,'recovery');assert.ok(changed);assert.equal(put,0);actualRows(f,old);assert.equal(f.db.writes.length,writes);assert.equal(P.inspectCommittedMassifRevision(r,f.p.ticket,m.repo),null);
 await f.offer.cancel();assert.equal(m.current(),false);assert.equal(m.session.massifChantier?.phase,'ruine');assert.equal(m.session.cloches.world.bag.bois,3);assert.equal(f.rig.witnessCount(),before);assert.equal((await m.repo.reviseMounted(f.p.ticket)).kind,'refused');
 }finally{await f.close();}
});
test('actual repair lost ACK: durable successor once, no brand or stale source; true title resume without repeated debit',async()=>{
 const f=await preparedRepair(),m=f.m,old=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount();let n:R.MountedIdentifiedMassifOwner|undefined;
 try{f.db.writeFault='lost';const r=await m.repo.reviseMounted(f.p.ticket);assert.equal(r.kind,'recovery');const physical=f.db.names.get(f.name)!.rows[0] as P.SealedPair;
 assert.equal(physical.revision,old.revision+1);assert.equal(physical.primary,f.view.raw);assert.equal(physical.backup,old.primary);assert.deepEqual(f.db.writes.slice(writes),[f.name]);actualRows(f,physical);
 assert.equal(P.inspectCommittedMassifRevision(r,f.p.ticket,m.repo),null);assert.equal(m.current(),false);assert.equal(m.session.massifChantier?.phase,'ruine');assert.equal(m.session.cloches.world.bag.bois,3);f.db.writeFault='';
 await f.offer.cancel();assert.equal((await m.repo.reviseMounted(f.p.ticket)).kind,'refused');assert.equal(await m.abandon(),true);
 const resume=R.createIdentifiedMassifResume(m.dentRepo,m.repo,f.host,opts),out=await resume.open(physical,true);assert.equal(out.kind,'mounted');if(out.kind!=='mounted')return;n=out.owner;
 assert.equal(n.session.massifChantier?.phase,'restaure');assert.equal(n.session.cloches.world.bag.bois,0);assert.ok(n.current());assert.equal(f.rig.witnessCount(),draws+1);assert.deepEqual(f.db.writes.slice(writes),[f.name]);actualRows(f,physical);assert.equal(createIdentifiedMassifRepairPreparation(n,opts).offer(),null);
 }finally{await n?.abandon();await f.close();}
});
test('actual repair candidate mutation after final physical read before tracked ACK leaves real successor and no brand',async()=>{
 const f=await preparedRepair(),m=f.m,old=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount();let reads=0,changed=false;
 try{f.db.afterRead=name=>{if(f.db.writes.length===writes+1&&name===f.name&&++reads===2)queueMicrotask(()=>queueMicrotask(()=>{f.view.session.cloches.world.bag.bois++;changed=true;}));};
 const r=await m.repo.reviseMounted(f.p.ticket);assert.equal(r.kind,'recovery');assert.ok(changed);const physical=f.db.names.get(f.name)!.rows[0] as P.SealedPair;
 assert.equal(physical.revision,old.revision+1);assert.equal(physical.primary,f.view.raw);actualRows(f,physical);assert.equal(P.inspectCommittedMassifRevision(r,f.p.ticket,m.repo),null);await f.offer.cancel();assert.equal(m.current(),false);assert.equal(f.rig.witnessCount(),draws);assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.equal((await m.repo.reviseMounted(f.p.ticket)).kind,'refused');
 }finally{await f.close();}
});
test('actual pending repair offer cancellation during fresh target scene attach: no false owner or frame, durable row preserved',async()=>{
 const f=await preparedRepair(),m=f.m,writes=f.db.writes.length,draws=f.rig.witnessCount();let cancelled=false;
 try{const r=await m.repo.reviseMounted(f.p.ticket);assert.equal(r.kind,'committed');if(r.kind!=='committed')return;
 f.rig.scene.addEventListener('childadded',()=>{if(!m.claim.current()&&!cancelled){cancelled=true;void f.offer.cancel();}});
 const out=await R.mountCommittedMassifRepair(r,f.p.ticket,f.p.prepared,opts);assert.equal(out.kind,'recovery');assert.ok(cancelled);assert.equal(m.current(),false);assert.equal(m.lease.current(),false);assert.equal(f.rig.witnessCount(),draws);assert.equal(f.rig.scene.children.length,2);actualRows(f,r.row);assert.deepEqual(f.db.writes.slice(writes),[f.name]);
 }finally{await f.close();}
});
