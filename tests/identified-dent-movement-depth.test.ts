import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {mountPreparedIdentifiedDent} from '../src/adventure-dent-preparation.ts';
import {PairBoundary,prepared,dentName} from './identified-dent-mount-fixture.ts';

// A deep mutation with identical mesh/geometry/attribute refs and version.
// Movement only needs the real shallow model/pose and full native graph; it
// cannot grant any sensitive action or durable ACK on this tampered asset.
test('same-ref deep GLB buffer tamper permits only shallow movement, never save or action authority',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{const g=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(g.kind,'committed');const m=await mountPreparedIdentifiedDent(g,f.ticket,f.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;
 const owner=m.owner;try{const a=f.rig.boatMeshes.hull.geometry.getAttribute('position'),old=a.array[0],version=a.version;a.array[0]=old+.125;assert.equal(a.version,version);
  assert.equal(owner.step(.05,{throttle:0,steer:0}),true,'movement checks actual shallow model, not repeated deep GLB payload');const r=await owner.save();assert.equal(r.kind,'recovery');assert.equal(owner.current(),false);assert.equal(owner.interactDent().ok,false);assert.deepEqual(db.writes,[dentName]);
 }finally{await owner.abandon();}
 }finally{await f.close();}
});
test('actual shallow geometry reference substitution prevents the movement before native time changes',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{const g=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(g.kind,'committed');const m=await mountPreparedIdentifiedDent(g,f.ticket,f.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;
 const owner=m.owner,old=f.rig.boatMeshes.hull.geometry,fake=new T.BufferGeometry();try{const t=owner.session.cloches.world.t;f.rig.boatMeshes.hull.geometry=fake;assert.equal(owner.step(.05,{throttle:0,steer:0}),false);assert.equal(owner.session.cloches.world.t,t);assert.equal(owner.current(),false);assert.deepEqual(db.writes,[dentName]);}finally{f.rig.boatMeshes.hull.geometry=old;fake.dispose();await owner.abandon();}
 }finally{await f.close();}
});

test('deep GLB mutation during actual pure repo codec callback is refused by full qualification boundary, before CAS',async()=>{
 const {identifiedDentFixture}=await import('./identified-dent-preparation-fixture.ts'),{repos}=await import('./identified-dent-mount-fixture.ts');let owner:import('../src/adventure-dent-preparation.ts').MountedIdentifiedDentOwner|undefined,arm=false,calls=0,changed=false;
 const db=new PairBoundary();let geometry:T.BufferAttribute|T.InterleavedBufferAttribute|undefined;const provider=()=>{if(arm&&++calls===2&&geometry){geometry.array[0]+=.125;changed=true;}return {};};const pair=repos(db,5000,provider),f=await identifiedDentFixture({...pair});
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;const g=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(g.kind,'committed');const m=await mountPreparedIdentifiedDent(g,p.ticket,p.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;owner=m.owner;
  try{assert.ok(owner.step(.05,{throttle:0,steer:0}));geometry=f.rig.boatMeshes.hull.geometry.getAttribute('position');arm=true;const r=await owner.save();assert.equal(r.kind,'recovery');assert.ok(changed&&calls>2,'shallow pure codec group completed actual callbacks, then deep boundary rejected');assert.equal(db.calls.filter(x=>x.startsWith('readwrite:')).length,1);assert.deepEqual(db.writes,[dentName]);assert.equal(owner.current(),false);}finally{await owner.abandon();}
 }finally{await f.close();}
});
test('same-ref nonserialized native mutation during actual pure repo codec callback revokes guard immediately',async()=>{
 const {identifiedDentFixture}=await import('./identified-dent-preparation-fixture.ts'),{repos}=await import('./identified-dent-mount-fixture.ts'),{saveIdentifiedExpedition}=await import('../src/adventure-codec.ts');let owner:import('../src/adventure-dent-preparation.ts').MountedIdentifiedDentOwner|undefined,arm=false,calls=0,changed=false,same=false;
 const db=new PairBoundary(),provider=()=>{if(arm&&++calls===2&&owner){const s=owner.session,before=saveIdentifiedExpedition(s,()=>({}));s.cloches.world.shelter.x+=.125;changed=true;same=saveIdentifiedExpedition(s,()=>({}))===before;}return {};};const pair=repos(db,5000,provider),f=await identifiedDentFixture({...pair});
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;const g=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(g.kind,'committed');const m=await mountPreparedIdentifiedDent(g,p.ticket,p.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;owner=m.owner;
  try{assert.ok(owner.step(.05,{throttle:0,steer:0}));arm=true;const r=await owner.save();assert.equal(r.kind,'recovery');assert.ok(changed&&same);assert.equal(calls,2,'complete native graph revoked before any subsequent real repo provider callback');assert.equal(db.calls.filter(x=>x.startsWith('readwrite:')).length,1);assert.deepEqual(db.writes,[dentName]);assert.equal(owner.current(),false);}finally{await owner.abandon();}
 }finally{await f.close();}
});

test('actual native dock structural transition marks issued frame deep and refuses deep stage buffer tamper',async()=>{
 const {createIdentifiedDentStaticStage,identifiedDentLiveMovementFrameCurrent,identifiedDentLiveFrameCurrent}=await import('../src/alpine-static-stage.ts'),{inspectPreparedDentTransition}=await import('../src/adventure-dent-preparation.ts'),{readIdentifiedDentSave}=await import('../src/adventure-codec.ts'),{dentFixtureUrls}=await import('./identified-dent-preparation-fixture.ts'),{dentIsland}=await import('../src/dent-terrain.ts'),{poseNativeDent,nativeDentDockTarget,interactNativeDent}=await import('../src/expedition-dent.ts'),{stepExpeditionSession}=await import('../src/expedition-session.ts');
 const db=new PairBoundary(),f=await prepared(db);try{const q=inspectPreparedDentTransition(f.ticket,f.prepared)!;assert.ok(q);
 for(const tamper of [false,true]){const decoded=readIdentifiedDentSave(q.raw,()=>({}));assert.equal(decoded.kind,'composite');if(decoded.kind!=='composite')return;const s=decoded.session,parent=new T.Scene(),subject=Object.freeze({owner:{},epoch:{},session:s}),stage=createIdentifiedDentStaticStage(parent,()=>subject,()=>({}),{urls:dentFixtureUrls,timeout:12000});
  try{const receipt=await stage.prepare();assert.ok(receipt&&stage.show(receipt));const lease=stage.acquireLive(receipt!,()=>1);assert.ok(lease);const first=lease.frameToken()!;assert.equal(identifiedDentLiveMovementFrameCurrent(stage,lease,first),'deep');stepExpeditionSession(s,.05,{steer:0,throttle:0});assert.ok(lease.sync());assert.equal(identifiedDentLiveMovementFrameCurrent(stage,lease,lease.frameToken()!),'movement');
   const berth=dentIsland(s.cloches.world.seed).dock.berth;let reached=false;for(let i=0;i<22000;i++){const p=poseNativeDent(s),dx=berth.x-p.x,dz=berth.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/30,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);assert.equal(nativeDentDockTarget(s),'dent');assert.ok(lease.sync());assert.equal(s.dent?.seen,false);
   if(tamper){let changed=false;stage.group()!.traverse(o=>{if(!changed&&o instanceof T.Mesh){const a=o.geometry.getAttribute('position');if(a?.array.length){a.array[0]+=.125;changed=true;}}});assert.ok(changed);}
   assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.seen,true);assert.equal(lease.sync(),!tamper);
   if(tamper){assert.equal(lease.frameToken(),null);assert.equal(stage.group(),null);}else{const frame=lease.frameToken()!;assert.equal(identifiedDentLiveMovementFrameCurrent(stage,lease,frame),'deep');assert.ok(identifiedDentLiveFrameCurrent(stage,lease,frame));assert.equal(identifiedDentLiveMovementFrameCurrent({...stage},lease,frame),null);}
  }finally{stage.dispose();}
 }
 }finally{await f.close();}
});
