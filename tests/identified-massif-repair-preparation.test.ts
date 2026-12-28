import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actualMassifDockGate} from './identified-massif-travel-fixture.ts';
import {massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {createIdentifiedMassifTravelPreparation} from '../src/adventure-massif-commands.ts';
import {mountCommittedMassifTravel,type MountedIdentifiedMassifOwner} from '../src/adventure-massif-runtime.ts';
import {sameIdentifiedPair,makeIdentifiedMassifRepository,createIdentifiedPairDriver} from '../src/adventure-pair-store.ts';
import {saveIdentifiedExpedition,sameIdentity} from '../src/adventure-codec.ts';
import {presentationNativeMassif} from '../src/expedition-massif.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {combeGeometry,nativeChantierGeometry,reachNativeCombe,previewNativeChantierRepair} from '../src/expedition-massif-camp.ts';
import {prepareIdentifiedMassifLocalRevision} from '../src/adventure-massif-local-native.ts';
const idle={steer:0,throttle:0},opts={urls:massifFixtureUrls,timeout:12000};
function walk(m:MountedIdentifiedMassifOwner,q:{x:number;z:number},gap=.045,dt=.25){
 let stagnant=0;for(let i=0;i<2200;i++){const p=presentationNativeMassif(m.session)!.player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;
 const a=Math.min(1,L/(4.7*dt));assert.ok(m.step(dt,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a}),'actual mounted walk');assert.equal(m.session.cloches.world.died,0);
 const after=presentationNativeMassif(m.session)!.player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001)assert.ok(++stagnant<12,'actual walk blocked '+JSON.stringify({p,q}));else stagnant=0;}
 assert.fail('actual walk endpoint '+JSON.stringify(q));
}
test('real mounted Combe gather, safe ramp repair preview, detached and one-shot prepared source, no durable write',async()=>{
 const f=await actualMassifDockGate();let m=f.m;const dock=createIdentifiedMassifTravelPreparation(m,opts).offer();assert.ok(dock);
 try{const p=await dock.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;const r=await m.repo.reviseMounted(p.ticket);assert.equal(r.kind,'committed');if(r.kind!=='committed')return;
 const mounted=await mountCommittedMassifTravel(r,p.ticket,p.prepared,opts);assert.equal(mounted.kind,'mounted');if(mounted.kind!=='mounted')return;m=mounted.owner;await dock.cancel();
 const w=m.session.cloches.world,site=massifIsland(w.seed,m.session.massif!.profile),shelter=site.shelters[2],combe=combeGeometry(site),g=nativeChantierGeometry(m.session)!,ramp=g.full.ramp!;
 const warm=()=>{walk(m,shelter.approach);walk(m,shelter.center);for(let i=0;w.player.temp<96&&i<400;i++){assert.ok(m.step(.25,idle));assert.equal(w.died,0);}assert.ok(w.player.temp>=96);walk(m,shelter.approach);};
 warm();for(const q of [site.at(0,122),...site.west.slice(4).reverse(),combe.approaches[0],combe.center])walk(m,q);
 const node=m.session.massifCamp!.nodes![0];walk(m,{x:node.x+1.6,z:node.z});assert.equal(reachNativeCombe(m.session)?.id,node.id);assert.equal(w.bag.bois,0);
 for(let i=0;w.bag.bois<3&&i<150;i++){if(!m.gather(node.id).ok)assert.ok(m.step(.25,idle));}
 assert.equal(w.bag.bois,3);assert.equal(node.left,3);
 for(const q of [combe.center,combe.approaches[0],site.west[4],site.west[5],site.west[6],site.at(0,122)])walk(m,q);
 warm();for(const q of [site.at(0,122),...site.west.slice(4).reverse()])walk(m,q);
 const detour=[{x:ramp.approach.x+3,z:ramp.approach.z+5},{x:ramp.approach.x+3,z:ramp.approach.z},ramp.approach,{x:ramp.inner.x,z:ramp.inner.z-.45}];
 for(const q of detour)walk(m,q,.035,.05);
 const quote=previewNativeChantierRepair(m.session);assert.ok(quote.ok);assert.equal(quote.cost,3);assert.equal(w.died,0);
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
  const calls=f.db.calls.length;assert.equal((await m.repo.reviseMounted(prepared.ticket)).kind,'refused');assert.equal(f.db.calls.length,calls);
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
 assert.equal(m.current(),false,'begin cannot thaw even when no writer has been connected');assert.equal(w.t,clock);assert.equal(w.bag.bois,3);assert.equal(m.session.massifChantier?.phase,'ruine');assert.equal(f.rig.witnessCount(),draws);assert.equal(f.rig.scene.children.length,children);
 assert.ok(sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],old));assert.ok(sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],historical));assert.equal(f.db.writes.length,writes);console.log('actual repair native quote, freeze, detached and irreversible begin; unchanged durable writes',writes, 'HP',w.player.hp);
 }finally{await dock.cancel();await m.abandon();await f.close();}
});
