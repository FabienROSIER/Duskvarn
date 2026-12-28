import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actualRepairRamp,repairFixtureOptions as opts} from './identified-massif-repair-fixture.ts';
import {sameIdentifiedPair,makeIdentifiedMassifRepository,createIdentifiedPairDriver} from '../src/adventure-pair-store.ts';
import {saveIdentifiedExpedition,sameIdentity} from '../src/adventure-codec.ts';
import {prepareIdentifiedMassifLocalRevision} from '../src/adventure-massif-local-native.ts';
const idle={steer:0,throttle:0};
test('real mounted Combe gather, safe ramp repair preview, detached and one-shot prepared source, no durable write',async()=>{
 const f=await actualRepairRamp(),{m,w}=f;try{
 const api=await import('../src/adventure-massif-repair-preparation.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('adventure-massif-repair-preparation.ts'))return null;throw e;});
 assert.ok(api,'actual private mounted repair issuer required');
 const before=saveIdentifiedExpedition(m.session),old=m.row,historical=f.sourceRow,draws=f.rig.witnessCount(),children=f.rig.scene.children.length,writes=f.db.writes.length,clock=w.t;
 assert.equal(api.createIdentifiedMassifRepairPreparation({...m},opts).offer(),null);
 const fresh=()=>{const offer=api.createIdentifiedMassifRepairPreparation(m,opts).offer();assert.ok(offer);return offer;};
 const cancelled=fresh();assert.equal((await cancelled.confirm(false)).kind,'refused');await cancelled.cancel();assert.ok(m.current());
 const first=fresh();try{
  const prepared=await first.confirm(true);assert.equal(prepared.kind,'prepared');if(prepared.kind!=='prepared')return;
  const i=api.inspectPreparedMassifRepair(prepared.ticket,prepared.prepared);assert.ok(i);assert.equal(i.owner,m);assert.equal(i.claim,m.claim);assert.equal(i.lease,m.lease);assert.equal(i.writerRef,m.writerRef);assert.equal(i.sourceSession,m.session);assert.equal(i.sourceRaw,before);assert.notEqual(i.session,m.session);assert.equal(i.session.massifChantier?.phase,'restaure');assert.equal(i.session.cloches.world.bag.bois,0);assert.equal(i.session.cloches.world.t,clock);assert.ok(sameIdentity(i.identity,m.identity));assert.ok(sameIdentifiedPair(i.dentSourceRow,historical));assert.equal(i.current(),true);
  assert.equal(api.inspectPreparedMassifRepair(prepared.ticket,{...prepared.prepared}),null);assert.equal(api.inspectMountedMassifRepairRevision({...prepared.ticket}),null);
  assert.equal(m.current(),false);assert.equal(m.step(.25,idle),false);assert.equal((await m.save()).kind,'refused');assert.equal(f.rig.witnessCount(),draws);assert.equal(f.rig.scene.children.length,children);assert.equal(saveIdentifiedExpedition(m.session),before);assert.equal(f.db.writes.length,writes);
  const c=await prepareIdentifiedMassifLocalRevision(old,i.sourceRaw,i.raw,i.command,'production');assert.ok(c);assert.equal(c.row.primary,i.raw);assert.equal(c.row.backup,old.primary);
  const calls=f.db.calls.length;assert.equal((await m.repo.reviseMounted({...prepared.ticket})).kind,'refused');assert.equal(f.db.calls.length,calls);
 }finally{await first.cancel();}
 assert.equal(m.current(),true);assert.equal(saveIdentifiedExpedition(m.session),before);assert.equal(f.rig.scene.children.length,children);
 // Actual missing authentic repair panel asset cannot freeze the source forever
 // or mount a phantom panel. The original safe ramp and exact rows survive.
 const broken=api.createIdentifiedMassifRepairPreparation(m,{...opts,urls:{...opts.urls,panels:null}}).offer();assert.ok(broken);
 const failure=await broken.confirm(true);assert.deepEqual(failure,{kind:'refused',reason:'target-assets',sourceFrozen:false});await broken.cancel();
 assert.ok(m.current());assert.equal(saveIdentifiedExpedition(m.session),before);assert.equal(f.rig.scene.children.length,children);assert.equal(f.rig.witnessCount(),draws);assert.equal(f.db.writes.length,writes);
 // A real detached native graph change must revoke the issued ticket, not
 // publish a different repair, and does not dirty the frozen source.
 const dirty=fresh();try{const p=await dirty.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
 const view=api.inspectPreparedMassifRepair(p.ticket,p.prepared);assert.ok(view);view.session.cloches.world.bag.bois++;
 assert.equal(view.current(),false);assert.equal(api.beginMountedMassifRepairRevision(p.ticket,m.repo),null);view.session.cloches.world.bag.bois--;
 assert.equal(api.inspectMountedMassifRepairRevision(p.ticket),null);
 }finally{await dirty.cancel();}
 assert.equal(m.current(),true);assert.equal(saveIdentifiedExpedition(m.session),before);assert.equal(f.rig.scene.children.length,children);assert.equal(f.db.writes.length,writes);
 const second=fresh();try{const p2=await second.confirm(true);assert.equal(p2.kind,'prepared');if(p2.kind!=='prepared')return;
 const wrong=makeIdentifiedMassifRepository(createIdentifiedPairDriver(f.db.factory,'production','massif'));
 assert.equal(api.beginMountedMassifRepairRevision(p2.ticket,wrong),null);assert.equal(api.beginMountedMassifRepairRevision({...p2.ticket},m.repo),null);
 assert.ok(api.beginMountedMassifRepairRevision(p2.ticket,m.repo));assert.equal(api.beginMountedMassifRepairRevision(p2.ticket,m.repo),null);
 }finally{await second.cancel();}
 assert.equal(m.current(),false,'begin cannot thaw even without an actual write');assert.equal(w.t,clock);assert.equal(w.bag.bois,3);assert.equal(m.session.massifChantier?.phase,'ruine');assert.equal(f.rig.witnessCount(),draws);assert.equal(f.rig.scene.children.length,children);
 assert.ok(sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],old));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],historical));assert.equal(f.db.writes.length,writes);console.log('actual repair native quote, freeze, detached and irreversible begin; unchanged durable writes',writes, 'HP',w.player.hp);
 }finally{await f.close();}
});
