import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mountPreparedIdentifiedDent} from '../src/adventure-dent-preparation.ts';
import {PairBoundary,prepared,dentName} from './identified-dent-mount-fixture.ts';
// CPU timings are evidence, not an asserted frame budget or mobile/FPS claim.
test('ten actual native Dent steps each draw and retain the same current owner',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{const g=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(g.kind,'committed');const m=await mountPreparedIdentifiedDent(g,f.ticket,f.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;
 const owner=m.owner;try{const start=owner.session.cloches.world.t,before=f.rig.witnessCount(),durations:number[]=[];
 for(let i=0;i<10;i++){const t=performance.now();assert.equal(owner.step(.05,{throttle:0,steer:0}),true);durations.push(performance.now()-t);}assert.ok(owner.current());assert.ok(owner.session.cloches.world.t>start);assert.equal(f.rig.witnessCount(),before+10);assert.deepEqual(db.writes,[dentName]);
 durations.sort((a,b)=>a-b);console.log('actual-ten-native-step ms',JSON.stringify({durations:durations.map(Math.round),median:Math.round((durations[4]+durations[5])/2),max:Math.round(durations[9]),total:Math.round(durations.reduce((a,b)=>a+b,0))}));
 }finally{await owner.abandon();}
 }finally{await f.close();}
});

test('actual render group provider mutates same-ref nonserialized shelter; no native owner is republished',async()=>{
 const {identifiedDentFixture}=await import('./identified-dent-preparation-fixture.ts'),{repos}=await import('./identified-dent-mount-fixture.ts'),{saveIdentifiedExpedition}=await import('../src/adventure-codec.ts');
 const db=new PairBoundary(),pair=repos(db);let arm=false,changed=false,same=false,blocked=false,owner:import('../src/adventure-dent-preparation.ts').MountedIdentifiedDentOwner|undefined;
 const f=await identifiedDentFixture({...pair,afterActualDraw(frame){if(arm&&owner){blocked=!owner.step(.05,{throttle:0,steer:0});f.setCodec(()=>{if(!changed){const s=owner!.session,before=saveIdentifiedExpedition(s,()=>({}));s.cloches.world.shelter.x+=.125;changed=true;same=saveIdentifiedExpedition(s,()=>({}))===before;}return {};});}return frame;}});
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;const g=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(g.kind,'committed');const m=await mountPreparedIdentifiedDent(g,p.ticket,p.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;owner=m.owner;
  try{arm=true;assert.equal(owner.step(.05,{throttle:0,steer:0}),false);assert.ok(changed&&same&&blocked);assert.equal(owner.current(),false);assert.equal((await owner.save()).kind,'refused');assert.deepEqual(db.writes,[dentName]);}finally{await owner.abandon();}
 }finally{await f.close();}
});
test('actual canonical actor detached on new draw invalidates frame and owner, never saves',async()=>{
 const {identifiedDentFixture}=await import('./identified-dent-preparation-fixture.ts'),{repos}=await import('./identified-dent-mount-fixture.ts');const db=new PairBoundary(),pair=repos(db);let arm=false,detached=false;
 const f=await identifiedDentFixture({...pair,afterActualDraw(frame){if(arm){f.rig.actorCarrier.removeFromParent();detached=true;}return frame;}});
 try{const p=await f.prepare();assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;const g=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);assert.equal(g.kind,'committed');const m=await mountPreparedIdentifiedDent(g,p.ticket,p.prepared);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')return;
  try{arm=true;assert.equal(m.owner.step(.05,{throttle:0,steer:0}),false);assert.ok(detached);assert.equal(m.owner.current(),false);assert.equal((await m.owner.save()).kind,'refused');assert.deepEqual(db.writes,[dentName]);}finally{await m.owner.abandon();}
 }finally{await f.close();}
});
