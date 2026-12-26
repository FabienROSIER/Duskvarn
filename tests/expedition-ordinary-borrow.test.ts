import {test} from 'node:test';import assert from 'node:assert/strict';
import {makeTrialOrdinaryFieldRepo,makeTrialMassifOrdinaryFieldRepo} from './alpine-trial-fixture.ts';
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';import {installAlpineImageShim} from './alpine-image-shim.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {createCanonicalDentResume} from '../src/expedition-dent-admission.ts';import {createMassifTargetAdoption} from '../src/expedition-massif-adoption.ts';
import {gather,assemble} from '../src/world.ts';import {saveExpedition,readNativeDentSave,readNativeMassifChantierSave} from '../src/expedition-save.ts';import {stepExpeditionSession} from '../src/expedition-session.ts';
for(const mode of ['dent','massif'] as const)test('ordinary '+mode+' borrow: exclusive same native owner, ordered sealed ACK, stop/reopen without old owner write',async()=>{
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),host=createCanonicalAlpineHost(rig,{timeout:1500}),q=mode==='dent'?await makeTrialOrdinaryFieldRepo():await makeTrialMassifOrdinaryFieldRepo();
 try{
  const d=mode==='dent'?createCanonicalDentResume(q.repo as Awaited<ReturnType<typeof makeTrialOrdinaryFieldRepo>>['repo'],host):null,m=mode==='massif'?createMassifTargetAdoption(q.repo as Awaited<ReturnType<typeof makeTrialMassifOrdinaryFieldRepo>>['repo'],host):null;
  const dent=d&&await d.open(q.row,true),massif=m&&await m.open(q.row,true),owner=dent??massif;assert.ok(owner);const rt=dent?dent.activateRuntime():massif?.runtime;assert.ok(rt);const s=owner.session,w=s.cloches.world,camp=structuredClone(s.massifCamp),borrow=(explicit:boolean)=>dent?(rt as NonNullable<ReturnType<typeof dent.activateRuntime>>).borrowOrdinary(explicit):m!.borrowOrdinary(massif!,explicit);
  assert.equal(await borrow(true),null,'no current visual frame');assert.ok(host.draw(rt,0));if(massif)assert.ok(m!.activate(massif,true));assert.equal(await borrow(false),null);
  const lease=await borrow(true);assert.ok(lease);assert.equal(lease.session,s);assert.equal(lease.session.cloches.world,w);assert.equal(lease.active(),true);assert.equal(rt.actionReady(),false);assert.equal(d?d.current():m!.current(),null);assert.equal(await borrow(true),null);assert.equal(d?await d.open(q.row,true):await m!.open(q.row,true),null);assert.deepEqual(await q.repo.get(q.row.id),q.row);
  assert.ok(gather(w).ok);const firstRaw=saveExpedition(s),first=lease.save();assert.ok(gather(w).ok);const secondRaw=saveExpedition(s),second=lease.save();assert.ok(await first);assert.ok(await second);const saved=await q.repo.get(q.row.id);assert.ok(saved);assert.equal(saved.primary,secondRaw);assert.equal(saved.backup,firstRaw);assert.equal(saved.revision,q.row.revision+2);assert.equal(saved.origin,q.row.origin);assert.equal(lease.acknowledged().primary,secondRaw);assert.deepEqual(s.massifCamp,camp);
  assert.ok(assemble(w,'corde').ok);const finalRaw=saveExpedition(s),closed=await lease.close();assert.ok(closed);assert.equal(closed.primary,finalRaw);assert.equal(closed.backup,secondRaw);assert.equal(closed.revision,saved.revision+1);assert.equal(lease.active(),false);assert.equal(await lease.save(),false);
  const resumed=d?await d.open(closed,true):await m!.open(closed,true);assert.ok(resumed);assert.equal(saveExpedition(resumed.session),finalRaw);assert.deepEqual(resumed.session.massifCamp,camp);assert.equal(resumed.session.dent?.trip,undefined);
 }finally{host.dispose();rig.dispose();q.close();shim.restore();}
});
test('borrow conflict: genuine competing sealed revision wins; former writer cannot save or close-overwrite',async()=>{
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),host=createCanonicalAlpineHost(rig,{timeout:1500}),q=await makeTrialOrdinaryFieldRepo();try{
  const control=createCanonicalDentResume(q.repo,host),owner=await control.open(q.row,true);assert.ok(owner);const rt=owner.activateRuntime()!;assert.ok(rt&&host.draw(rt,0));const lease=await rt.borrowOrdinary(true);assert.ok(lease);
  const rival=readNativeDentSave(q.row.primary);assert.ok(rival.kind==='composite');stepExpeditionSession(rival.session,.5,{steer:0,throttle:0});const competing=await q.repo.save(q.row,saveExpedition(rival.session));
  assert.ok(gather(lease.session.cloches.world).ok);assert.equal(await lease.save(),false);assert.equal(lease.active(),false);assert.equal(lease.conflict(),true);assert.equal(await lease.close(),null);assert.deepEqual(await q.repo.get(q.row.id),competing);assert.equal(lease.acknowledged().primary,q.row.primary);assert.equal(await lease.abandon(false),false);assert.ok(await lease.abandon(true));assert.ok(await control.open(competing,true));
 }finally{host.dispose();rig.dispose();q.close();shim.restore();}
});
test('dormant Dent owner genuinely enters southern Cloches, saves mid-excursion and reopens/borrows the same pair',async()=>{
 const {makeTrialBorrowClochesRepo}=await import('./alpine-trial-fixture.ts'),{presentationNativeAlpineOrdinary,presentationNativeAlpineBorrowable}=await import('../src/alpine-ordinary-projection.ts');const shim=installAlpineImageShim(),rig=await canonicalTestRig(),host=createCanonicalAlpineHost(rig,{timeout:1500}),q=await makeTrialBorrowClochesRepo();try{
 const ctrl=createCanonicalDentResume(q.repo,host),owner=await ctrl.open(q.row,true);assert.ok(owner);assert.ok(owner.session.cloches.excursion);assert.equal(presentationNativeAlpineOrdinary(owner.session),null);assert.ok(presentationNativeAlpineBorrowable(owner.session));const rt=owner.activateRuntime();assert.ok(rt&&host.draw(rt,0));const lease=await rt.borrowOrdinary(true);assert.ok(lease);const before=lease.session.cloches.world.t;stepExpeditionSession(lease.session,.25,{steer:0,throttle:0});assert.equal(lease.session.cloches.world.t,before+.25);const ack=await lease.close();assert.ok(ack);assert.equal(ack.revision,q.row.revision+1);assert.equal(ack.backup,q.row.primary);const restored=await ctrl.open(ack,true);assert.ok(restored?.session.cloches.excursion);assert.equal(saveExpedition(restored.session),ack.primary);
 }finally{host.dispose();rig.dispose();q.close();shim.restore();}
});

import {prepareMassifOrdinaryBorrow} from '../src/alpine-borrow-preparation.ts';
for(const scenario of ['stable','dirty','rival'] as const)test('Massif ordinary preparation '+scenario+': exact committed row skips save; dirty uses real CAS; rival refusal never falls back',async()=>{
 const shim=installAlpineImageShim(),rig=await canonicalTestRig(),host=createCanonicalAlpineHost(rig,{timeout:1500}),q=await makeTrialMassifOrdinaryFieldRepo();
 try{const ctrl=createMassifTargetAdoption(q.repo,host),owner=await ctrl.open(q.row,true);assert.ok(owner&&host.draw(owner.runtime,0)&&ctrl.activate(owner,true));let saves=0,draws=0;
  if(scenario==='dirty'){assert.ok(ctrl.step(owner,.25,{steer:0,throttle:0}));assert.notEqual(saveExpedition(owner.session),q.row.primary);}
  let rival=q.row;if(scenario==='rival'){const read=readNativeMassifChantierSave(q.row.primary);assert.ok('session'in read);stepExpeditionSession(read.session,.5,{steer:0,throttle:0});rival=await q.repo.save(q.row,saveExpedition(read.session));}
  const result=await prepareMassifOrdinaryBorrow({session:owner.session,acknowledged:owner.acknowledged,draw:()=>{draws++;return host.draw(owner.runtime,0);},save:()=>{saves++;return ctrl.save(owner);},borrow:()=>ctrl.borrowOrdinary(owner,true)});
  assert.equal(saves,scenario==='dirty'?1:0);assert.equal(draws,scenario==='dirty'?2:1);
  if(scenario==='rival'){assert.equal(result.kind,'borrow-refused');assert.deepEqual(await q.repo.get(q.row.id),rival);return;}
  assert.equal(result.kind,'ready');assert.ok('lease'in result&&result.lease.active());assert.equal(result.lease.session,owner.session);assert.equal(ctrl.current(),null);assert.equal(owner.runtime.actionReady(),false);const row=await q.repo.get(q.row.id);assert.ok(row);assert.equal(row.revision,q.row.revision+(scenario==='dirty'?1:0));assert.equal(row.primary,saveExpedition(owner.session));assert.ok(await result.lease.abandon(true));
 }finally{host.dispose();rig.dispose();q.close();shim.restore();}
});
