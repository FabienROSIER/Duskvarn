import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actualCampPlacementReplat,campPlacementOptions as opts} from './identified-massif-camp-placement-fixture.ts';
import * as R from '../src/adventure-massif-runtime.ts';
import * as P from '../src/adventure-pair-store.ts';
import {saveIdentifiedExpedition,sameIdentity} from '../src/adventure-codec.ts';
import {nativeCampGeometry} from '../src/expedition-massif-camp.ts';
test('actual encoded camp ray quote, camera/frame stale refusal, native paid roof then fire and authentic mounted GLB cuts',async()=>{
 const f=await actualCampPlacementReplat();let m=f.m;const lease=m.lease,initial=m,oldRow=m.row,writes=f.db.writes.length,source=f.historical;
 const A=await import('../src/adventure-massif-camp-preparation.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('adventure-massif-camp-preparation.ts'))return null;throw e;});
 try{
 assert.ok(A,'actual canonical camp placement issuer required');
 const quote=(kind:'toit'|'feu',angle=0)=>{const a=f.aim(m),r=R.quoteMountedMassifCamp(m,kind,a.x,a.y,angle);assert.ok(r.ok,r.why);if(!r.ok)throw Error('real ray quote');assert.ok(Math.hypot(r.quote.point.x-f.target.x,r.quote.point.z-f.target.z)<.15);return r.quote;};
 const before=saveIdentifiedExpedition(m.session),children=f.rig.scene.children.length,draws=f.rig.witnessCount();
 assert.equal(R.quoteMountedMassifCamp(m,'toit',-10,-10,0).ok,false);
 assert.equal(R.quoteMountedMassifCamp(m,'toit',10,10,NaN).ok,false);
 const q=quote('toit',Math.PI/4);assert.deepEqual(q.cost,{bois:4,pierre:0,fibre:3});assert.equal(A.createIdentifiedMassifCampPreparation(m,{...q},opts).offer(),null);
 f.camera.zoom=1.1;f.camera.updateProjectionMatrix();assert.equal(A.createIdentifiedMassifCampPreparation(m,q,opts).offer(),null);f.camera.zoom=1;f.camera.updateProjectionMatrix();assert.equal(A.createIdentifiedMassifCampPreparation(m,q,opts).offer(),null);
 assert.ok(m.current());assert.equal(saveIdentifiedExpedition(m.session),before);assert.equal(f.db.writes.length,writes);
 const q2=quote('toit',Math.PI/4);assert.ok(m.step(.25,{steer:0,throttle:0}));assert.equal(A.createIdentifiedMassifCampPreparation(m,q2,opts).offer(),null);
 const q3=quote('toit',Math.PI/4),broken=A.createIdentifiedMassifCampPreparation(m,q3,{...opts,urls:{...opts.urls,toit:null}}).offer();assert.ok(broken);
 const failed=await broken.confirm(true);assert.equal(failed.kind,'refused');assert.equal(failed.sourceFrozen,false);await broken.cancel();assert.ok(m.current());assert.equal(f.db.writes.length,writes);assert.equal(f.rig.scene.children.length,children);assert.equal(f.rig.witnessCount(),draws+1);
 const pay=async(kind:'toit'|'feu',angle:number)=>{
  const old=m,row=old.row,raw=saveIdentifiedExpedition(old.session),bag={...old.session.cloches.world.bag},claim=old.claim,draw=f.rig.witnessCount(),quot=quote(kind,angle);
  const offer=A.createIdentifiedMassifCampPreparation(old,quot,opts).offer();assert.ok(offer);
  try{
   assert.equal((await offer.confirm(false)).kind,'refused');const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('actual camp prepare');
   const i=A.inspectPreparedMassifCamp(p.ticket,p.prepared);assert.ok(i);assert.equal(i.sourceRaw,raw);assert.equal(i.sourceSession,old.session);assert.equal(i.command.kind,kind==='toit'?'place-toit':'place-feu');assert.deepEqual(i.command.point,quot.point);
   assert.equal(saveIdentifiedExpedition(old.session),raw);assert.equal(f.rig.witnessCount(),draw);assert.equal(old.current(),false);assert.equal(old.step(.25,{steer:0,throttle:0}),false);
   const r=await old.repo.reviseMounted(p.ticket);assert.equal(r.kind,'committed');if(r.kind!=='committed')throw Error('actual camp CAS');
   assert.equal(r.row.revision,row.revision+1);assert.equal(r.row.backup,row.primary);assert.equal(r.row.primary,i.raw);assert.deepEqual(r.row.backupSeal,row.primarySeal);assert.equal(r.unchanged,false);assert.equal(saveIdentifiedExpedition(old.session),raw);
   const ack=P.inspectCommittedMassifRevision(r,p.ticket,old.repo);assert.ok(ack&&ack.kind==='local');assert.equal(ack.command,i.command);
   const wrong=await R.mountCommittedMassifCamp({...r},p.ticket,p.prepared,opts);assert.equal(wrong.kind,'refused');assert.ok(claim.current());
   const cut=await R.mountCommittedMassifCamp(r,p.ticket,p.prepared,opts);assert.equal(cut.kind,'mounted');if(cut.kind!=='mounted')throw Error('actual camp cut');m=cut.owner;
   assert.equal(m.lease,lease);assert.notEqual(m.claim,claim);assert.equal(claim.current(),false);assert.ok(sameIdentity(m.identity,old.identity));assert.ok(m.current());assert.equal(f.rig.witnessCount(),draw+1);
   const w=m.session.cloches.world;assert.equal(w.t,old.session.cloches.world.t);assert.deepEqual(w.bag,{...bag,bois:bag.bois-quot.cost.bois,pierre:bag.pierre-quot.cost.pierre,fibre:bag.fibre-quot.cost.fibre});assert.equal(w.died,0);
   const geo=nativeCampGeometry(m.session)!;if(kind==='toit'){assert.ok(geo.roof);assert.equal(geo.roof.a,Math.PI/4);assert.ok(f.rig.scene.getObjectByName('massif-camp-cloth'));assert.equal(geo.roof.x,quot.point.x);}else{assert.ok(geo.fire);assert.ok(f.rig.scene.getObjectByName('massif-hearth'));assert.equal(geo.fire.x,quot.point.x);}
   await offer.cancel();assert.ok(m.current());assert.equal(old.current(),false);assert.equal(await old.abandon(),false);assert.equal((await old.repo.reviseMounted(p.ticket)).kind,'refused');assert.equal((await R.mountCommittedMassifCamp(r,p.ticket,p.prepared,opts)).kind,'refused');
   assert.equal(A.createIdentifiedMassifCampPreparation(m,quot,opts).offer(),null);const a=f.aim(m);assert.equal(R.quoteMountedMassifCamp(m,kind,a.x,a.y,angle).ok,false);
   assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],m.row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],source));
  }finally{await offer.cancel();}
 };
 await pay('toit',Math.PI/4);await pay('feu',0);
 assert.deepEqual(m.session.cloches.world.bag,{bois:4,pierre:2,fibre:0,baies:0});assert.equal(m.row.revision,oldRow.revision+2);assert.deepEqual(f.db.writes.slice(writes),[f.name,f.name]);assert.equal(initial.current(),false);assert.equal(m.session.cloches.world.player.hp,100);console.log('actual canonical camp placement native',JSON.stringify({steps:f.steps,revision:m.row.revision,bag:m.session.cloches.world.bag,hp:m.session.cloches.world.player.hp}));
 }finally{await m.abandon();await f.close();}
});
test('real camp quote camera changed at actual write boundary: no put or stale owner revival',async()=>{
 const f=await actualCampPlacementReplat(),m=f.m,row=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount();
 const A=await import('../src/adventure-massif-camp-preparation.ts');const a=f.aim(m),q=R.quoteMountedMassifCamp(m,'toit',a.x,a.y,Math.PI/4);assert.ok(q.ok);if(!q.ok)throw Error('real quote');
 const offer=A.createIdentifiedMassifCampPreparation(m,q.quote,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;let changed=false,put=0;f.db.beforeWriteTransaction=name=>{if(name===f.name){f.camera.zoom=1.2;f.camera.updateProjectionMatrix();changed=true;}};f.db.beforeAdd=name=>{if(name===f.name)put++;};
 const r=await m.repo.reviseMounted(p.ticket);assert.equal(r.kind,'recovery');assert.ok(changed);assert.equal(put,0);assert.equal(f.db.writes.length,writes);
 f.camera.zoom=1;f.camera.updateProjectionMatrix();await offer.cancel();assert.equal(m.current(),false);assert.equal((await m.repo.reviseMounted(p.ticket)).kind,'refused');assert.equal(P.inspectCommittedMassifRevision(r,p.ticket,m.repo),null);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],f.historical));assert.equal(f.rig.witnessCount(),draws);assert.equal(m.session.massifCamp?.roof,undefined);assert.equal(m.session.cloches.world.bag.bois,11);
 }finally{await offer.cancel();await f.close();}
});
