import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeTrialOrdinaryGate} from './alpine-trial-fixture.ts';
import {makeJ6OrdinaryDentGateFixture} from './j6-massif-cross-fixture.ts';
import {deriveDentCopy,saveExpedition,readNativeDentSave,readIdentifiedDentSave,identityOf} from '../src/expedition-save.ts';
import {encodeIdentityEnvelope,proofOfOrdinary,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {prepareIdentifiedDentGenesis,prepareIdentifiedDentRevision,readIdentifiedDentPair,sameIdentifiedPair,type SealedPair} from '../src/adventure-pair-store.ts';
import {nativeDentDockTarget,nativeDentPassage,interactNativeDent,poseNativeDent} from '../src/expedition-dent.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {presentationNativeAlpineOrdinary} from '../src/alpine-ordinary-projection.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {legacyExpeditionCodec,type ExpeditionCodecProvider} from '../src/expedition-j6-codec.ts';
import {selectedNativeDentTravel,applySelectedNativeDentTravel,type NativeDentTravel} from '../src/adventure-dent-travel-native.ts';
import {prepareIdentifiedDentTravelRevision,replayIdentifiedDentTravel} from '../src/adventure-dent-travel-revision.ts';

const UUID='11111111-2222-4333-8444-555555555555',OTHER='aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeee';
type Pose=()=>{x:number;z:number;heading:number;speed:number};
function tow(s:ExpeditionSession,q:{x:number;z:number},pose:Pose){
 for(let i=0;i<22000;i++){
  const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;
  const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));
  stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
  assert.equal(s.cloches.world.died,0);
 }assert.fail('native waypoint '+JSON.stringify(q));
}
function read(raw:string,provider=legacyExpeditionCodec){const r=readNativeDentSave(raw,provider);assert.equal(r.kind,'composite');assert.ok('session'in r);return r.session;}
async function fixture(paid=false,uuid=UUID){
 const raw=paid?makeJ6OrdinaryDentGateFixture().ordinaryPrior:makeTrialOrdinaryGate(),
  provider:ExpeditionCodecProvider=paid?()=>({j6LiveLabCodec:true}):legacyExpeditionCodec;
 const d=deriveDentCopy(raw,true,provider);assert.ok(d.ok);const s=d.session;
 const identity:Identity={adventureId:uuid,stage:'dent',stageId:stageIdFor(uuid,'dent'),parent:{relation:'dent',adventureId:uuid,stageId:stageIdFor(uuid,'ordinary'),evidence:await proofOfOrdinary({raw,backup:raw},'primary')}};
 const wrap=(session:ExpeditionSession)=>encodeIdentityEnvelope(identity,saveExpedition(session,provider));
 const initial=await prepareIdentifiedDentGenesis(wrap(s),'production',provider);assert.ok(initial);
 return {s,identity,wrap,initial,provider,dent:dentIsland(s.cloches.world.seed),dock:s.cloches.world.chart.docks.shoal};
}
function returnGate(x:Awaited<ReturnType<typeof fixture>>){
 const {s,dent,dock}=x;
 tow(s,dent.dock.berth,()=>poseNativeDent(s));assert.equal(nativeDentDockTarget(s),'dent');
 assert.equal(selectedNativeDentTravel(s),null);assert.ok(interactNativeDent(s).ok);assert.ok(s.dent?.seen);assert.ok(interactNativeDent(s).ok);
 for(const q of [{x:dent.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])tow(s,q,()=>poseNativeDent(s));
 assert.equal(nativeDentDockTarget(s),'goulet');
}
function entryGate(s:ExpeditionSession,x:Awaited<ReturnType<typeof fixture>>){
 assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:x.dock.berth.x-12,z:x.dock.berth.z},{x:x.dock.berth.x-12,z:-30},{x:x.dent.center.x,z:-30}])tow(s,q,()=>poseClochesSession(s.cloches));
 assert.ok(nativeDentPassage(s));assert.ok(presentationNativeAlpineOrdinary(s));
}
function successor(s:ExpeditionSession,x:Awaited<ReturnType<typeof fixture>>,command:NativeDentTravel){
 const before=x.wrap(s);const next=read(saveExpedition(s,x.provider),x.provider);assert.equal(identityOf(next),null);
 assert.ok(applySelectedNativeDentTravel(next,command).ok);
 assert.equal(next.cloches.world.t,s.cloches.world.t);assert.equal(x.wrap(s),before);
 return {before,next,after:x.wrap(next)};
}
async function qualified(row:SealedPair,s:ExpeditionSession,x:Awaited<ReturnType<typeof fixture>>,command:NativeDentTravel){
 const {before,next,after}=successor(s,x,command);assert.equal(replayIdentifiedDentTravel(before,command,x.provider),after);
 const old=structuredClone(row),prepared=await prepareIdentifiedDentTravelRevision(row,before,after,command,'production',x.provider);
 assert.ok(prepared&&!prepared.unchanged);assert.ok(sameIdentifiedPair(row,old));
 assert.equal(prepared.row.revision,row.revision+1);assert.equal(prepared.row.backup,row.primary);assert.deepEqual(prepared.row.backupSeal,row.primarySeal);assert.equal(prepared.row.primary,after);
 assert.equal((await readIdentifiedDentPair(prepared.row,'production',x.provider)).kind,'stable');
 const live=readIdentifiedDentSave(after,x.provider);assert.ok(live.kind==='composite');assert.deepEqual(identityOf(live.session),x.identity);assert.equal(live.session.massif,undefined);
 assert.equal(x.wrap(s),before);return {next,row:prepared.row,before,after};
}

test('Dent-only two real typed travel commands preserve exact identity, time, observed pair and unsaved movement',async()=>{
 const x=await fixture();assert.equal(selectedNativeDentTravel(x.s),null);
 returnGate(x);assert.equal(selectedNativeDentTravel(x.s),'return-goulet');
 const r=await qualified(x.initial,x.s,x,'return-goulet');
 assert.equal(r.next.cloches.world.region,'shoal');assert.equal(r.next.cloches.world.nav.mode,'moored');assert.equal(r.next.dent?.trip,undefined);assert.ok(r.next.dent?.seen);assert.equal(selectedNativeDentTravel(r.next),null);
 entryGate(r.next,x);assert.equal(selectedNativeDentTravel(r.next),'enter-dent');const again=await qualified(r.row,r.next,x,'enter-dent');
 assert.ok(again.next.dent?.trip);assert.ok(again.next.dent?.seen);assert.equal(again.row.revision,3);assert.equal(again.next.massif,undefined);
});

test('wrong commands, unrelated/corrupt/stale pairs and tampered targets are refused without modifying source or observed row',async()=>{
 const x=await fixture();const early=x.wrap(x.s);returnGate(x);
 const source=x.wrap(x.s),snapshot=structuredClone(x.initial);
 assert.equal(applySelectedNativeDentTravel(x.s,'enter-dent').ok,false);assert.equal(x.wrap(x.s),source);
 assert.equal(replayIdentifiedDentTravel(early,'return-goulet'),null);
 const {next,after}=successor(x.s,x,'return-goulet');
 const q=(observed:unknown,from=source,target=after,command:NativeDentTravel='return-goulet')=>prepareIdentifiedDentTravelRevision(observed,from,target,command,'production');
 assert.equal(await q(x.initial,source,after,'enter-dent'),null);
 assert.equal(await q(x.initial,source,source),null);
 const altered=read(saveExpedition(next));altered.cloches.world.bag.bois++;assert.equal(await q(x.initial,source,x.wrap(altered)),null);
 const ticked=read(saveExpedition(next));stepExpeditionSession(ticked,1/60,{steer:0,throttle:0});assert.equal(await q(x.initial,source,x.wrap(ticked)),null);
 const other=await fixture(false,OTHER);assert.equal(await q(other.initial),null);
 const forged=structuredClone(x.initial);(forged as any).primarySeal.digest='0'.repeat(64);assert.equal(await q(forged),null);
 const progressed=await prepareIdentifiedDentRevision(x.initial,x.wrap(ticked),'production');assert.ok(progressed&&!progressed.unchanged);assert.equal(await q(progressed.row),null);
 const fakeMassif={...x.s,massif:{}} as ExpeditionSession;assert.equal(selectedNativeDentTravel(fakeMassif),null);assert.equal(applySelectedNativeDentTravel(fakeMassif,'return-goulet').ok,false);
 assert.equal(x.wrap(x.s),source);assert.ok(sameIdentifiedPair(x.initial,snapshot));
});

test('paid J6 Dent-only voyage preserves native purchase and denies absent or revoked model capability',async()=>{
 const x=await fixture(true),w=x.s.cloches.world,refs=JSON.stringify(w.j6?.references),serial=w.serial;
 assert.ok(refs&&refs!=='[]');returnGate(x);
 const {before,after}=successor(x.s,x,'return-goulet');assert.equal(replayIdentifiedDentTravel(before,'return-goulet'),null);
 assert.equal(await prepareIdentifiedDentTravelRevision(x.initial,before,after,'return-goulet','production'),null);
 let checks=0;const revoked=()=>++checks===2?{}:{j6LiveLabCodec:true as const};
 assert.equal(await prepareIdentifiedDentTravelRevision(x.initial,before,after,'return-goulet','production',revoked),null);assert.ok(checks>=2);
 const r=await qualified(x.initial,x.s,x,'return-goulet');assert.equal(JSON.stringify(r.next.cloches.world.j6?.references),refs);assert.equal(r.next.cloches.world.serial,serial);
 entryGate(r.next,x);const a=await qualified(r.row,r.next,x,'enter-dent');assert.equal(JSON.stringify(a.next.cloches.world.j6?.references),refs);assert.equal(a.next.cloches.world.serial,serial);
});

test('pure candidate snapshots the caller pair before any asynchronous proof',async()=>{
 const x=await fixture();returnGate(x);const {before,after}=successor(x.s,x,'return-goulet');
 const observed=structuredClone(x.initial) as any;
 const pending=prepareIdentifiedDentTravelRevision(observed,before,after,'return-goulet','production');
 observed.primary='changed while hashing';observed.backupSeal.digest='0'.repeat(64);observed.revision=999;
 const result=await pending;assert.ok(result&&!result.unchanged);
 assert.equal(result.row.revision,x.initial.revision+1);assert.equal(result.row.backup,x.initial.primary);assert.deepEqual(result.row.backupSeal,x.initial.primarySeal);
 assert.equal(result.row.primary,after);
 assert.equal(observed.primary,'changed while hashing');
});
