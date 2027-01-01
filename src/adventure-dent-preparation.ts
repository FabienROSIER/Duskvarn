/** Identified ordinary → Dent preparation and one-shot provisional mount.
 * Actual source checkpoint, native model admission, committed-row handoff and
 * first canonical presentation and limited native Dent step/save. No UI or legacy changes. */
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {isIdentifiedOrdinaryGate,type createIdentifiedOrdinaryGate,type IdentifiedOrdinaryOwner} from './identified-ordinary-writer.ts';
import {isIdentifiedDentRepository,isIdentifiedMassifRepository,identifiedReposShareCatalogue,type IdentifiedDentRepository,type IdentifiedMassifRepository,inspectCommittedDentGenesis,consumeCommittedDentGenesis,consumeCommittedDentRevision,inspectCommittedMassifGenesis,consumeCommittedMassifGenesis,type CommittedMassifGenesisInspection,sameIdentifiedPair,type SealedPair} from './adventure-pair-store.ts';
import {claimBelongsToLease,createAdventureOwnership,type OwnerLease,type StageClaim} from './adventure-ownership.ts';
import {readSlotAddress,type StorageProfile} from './adventure-storage.ts';
import type {SlotBytes} from './carnet-ecriture.ts';
import {readIdentifiedCarnetBytes,type WindowEntry} from './carnets-accueil.ts';
import {parseIdentityEnvelope,encodeIdentityEnvelope,proofOfOrdinary,stageIdFor,validateIdentity,type Identity} from './adventure-identity.ts';
import {identityOf,sameIdentity,saveIdentifiedClochesSession,saveClochesPayload,saveExpeditionPayload,readIdentifiedDentSave,saveIdentifiedExpedition} from './adventure-codec.ts';
import {deriveDentCopy} from './expedition-save.ts';
import {expeditionSession,stepExpeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {nativeMassifPassage} from './expedition-massif.ts';
import {nativeDentPassage,interactNativeDent} from './expedition-dent.ts';
import {selectedNativeDentTravel,type NativeDentTravel} from './adventure-dent-travel-native.ts';
import {replayIdentifiedDentTravel} from './adventure-dent-travel-revision.ts';
import type {Helm} from './navigation.ts';
import type {P} from './world.ts';
import {legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import {isCanonicalAlpineHost,identifiedDentPreparedModelCurrent,type CanonicalAlpineHost,type CanonicalCandidateSubject,type CanonicalAlpineClaim,type CanonicalRuntimeView,identifiedDentClaimedModelCurrent,presentedStageCurrent,identifiedDentPresentedMovementCurrent} from './canonical-alpine-host.ts';
import {createIdentifiedDentStaticStage,identifiedDentStaticReceiptCurrent,identifiedDentLiveFrameCurrent,identifiedDentLiveMovementFrameCurrent,type AlpineLiveLease} from './alpine-static-stage.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
import {presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import type {IdentifiedOrdinaryRenderBinding,IdentifiedOrdinaryRenderCheckpoint,IdentifiedOrdinaryRenderReceipt} from './render.ts';

type Gate=ReturnType<typeof createIdentifiedOrdinaryGate>;
type Stage=ReturnType<typeof createIdentifiedDentStaticStage>;
type StageReceipt=NonNullable<Awaited<ReturnType<Stage['prepare']>>>;
type ModelReceipt=NonNullable<Awaited<ReturnType<CanonicalAlpineHost['prepare']>>>;
type Options={codec?:ExpeditionCodecProvider;ordinaryEntryOptions?:()=>WindowEntry;j6Enabled?:boolean;urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
declare const ticketBrand:unique symbol,prepareBrand:unique symbol;
export type DentTransitionTicket=Readonly<{[ticketBrand]:true}>;
export type PreparedDentReceipt=Readonly<{[prepareBrand]:true}>;
export type IdentifiedDentTransferBinding=Readonly<{kind:'identified-dent-transfer';source:IdentifiedOrdinaryOwner;sourceRaw:string;subject:CanonicalCandidateSubject;raw:string}>;
export type IdentifiedDentResumeBinding=Readonly<{kind:'identified-dent-resume';subject:CanonicalCandidateSubject;raw:string}>;
export type IdentifiedDentModelBinding=IdentifiedDentTransferBinding|IdentifiedDentResumeBinding;
export type DentTransitionInspection=Readonly<{identity:Identity;sourceIdentity:Identity;sourceRaw:string;sourcePair:Readonly<SlotBytes>;generation:number;profile:StorageProfile;owner:IdentifiedOrdinaryOwner;current():boolean}>;
export type PreparedDentInspection=Readonly<{profile:StorageProfile;identity:Identity;raw:string;session:ExpeditionSession;owner:IdentifiedOrdinaryOwner;dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;current():boolean}>;
type Outcome=Readonly<{kind:'refused';reason:string;checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean}>|Readonly<{kind:'prepared';ticket:DentTransitionTicket;prepared:PreparedDentReceipt;checkpointAttempted:true;checkpointed:true;sourceFrozen:true}>;
type Source={storage:Storage;pair:Readonly<SlotBytes>;generation:number;stamp:string;world:IdentifiedOrdinaryOwner['session']['world'];qualifiedTuple?:string;facts:(()=>boolean)|null};
type CandidateWitness=Readonly<{identity:Identity|null;core:ExpeditionSession['cloches'];world:ExpeditionSession['cloches']['world'];dent:ExpeditionSession['dent'];trip:NonNullable<ExpeditionSession['dent']>['trip'];nav:NonNullable<NonNullable<ExpeditionSession['dent']>['trip']>['nav']|undefined;foot:NonNullable<NonNullable<ExpeditionSession['dent']>['trip']>['foot']|undefined;stamp:string;facts:(()=>boolean)|null}>;
type Candidate={subject:CanonicalCandidateSubject;raw:string;identity:Identity;witness:CandidateWitness;stage?:Stage;stageReceipt?:StageReceipt;binding?:IdentifiedDentModelBinding;modelReceipt?:ModelReceipt;invalid:boolean};
type Attempt={origin:'transfer';gate:Gate;owner:IdentifiedOrdinaryOwner;dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;host:CanonicalAlpineHost;codec:ExpeditionCodecProvider;options:()=>WindowEntry;j6:boolean;active:boolean;cancelled:boolean;attempted:boolean;beginning:boolean;source?:Source;candidate?:Candidate;ticket?:DentTransitionTicket;prepared?:PreparedDentReceipt;ticketView?:DentTransitionInspection;preparedView?:PreparedDentInspection;sourceInvalid:boolean;started:boolean;checkpointAttempted:boolean;checkpointed:boolean;frozen:boolean;job?:Promise<Outcome>;cleanup?:Promise<void>;handoff?:Handoff;mountJob?:Promise<DentMountOutcome>};
type ResumeAttempt={origin:'resume';dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;host:CanonicalAlpineHost;codec:ExpeditionCodecProvider;active:boolean;cancelled:boolean;candidate?:Candidate;handoff?:Handoff};
type TargetAttempt=Attempt|ResumeAttempt;
type Handoff={phase:'preparing'|'claimed'|'cut'|'installing'|'active'|'recovery'|'closed'|'transferred';identity:Identity;row:SealedPair;lease:OwnerLease;writerRef:object;consumed:boolean;cut?:boolean;invalid?:boolean;release?:object;model?:CanonicalAlpineClaim;claim?:StageClaim;live?:AlpineLiveLease;runtime?:CanonicalRuntimeView;frame?:object;nonce?:object;native?:()=>boolean;busy?:object;saveJob?:Promise<DentMountedSaveOutcome>;closing?:object;closeJob?:Promise<DentMountedCloseOutcome>;retireJob?:Promise<boolean>;renderScope?:object;checking?:boolean};
export type MountedIdentifiedDentOwner=Readonly<{identity:Identity;row:SealedPair;session:ExpeditionSession;lease:OwnerLease;claim:StageClaim;writerRef:object;repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;runtime:CanonicalRuntimeView;current():boolean;step(dt:number,helm:Helm,dir?:P,sprint?:boolean):boolean;interactDent():{ok:boolean;why:string};save():Promise<DentMountedSaveOutcome>;close():Promise<DentMountedCloseOutcome>;abandon():Promise<boolean>}>;
export type DentMountOutcome=Readonly<{kind:'mounted';owner:MountedIdentifiedDentOwner}>|Readonly<{kind:'refused'|'recovery';reason:string;row?:SealedPair}>;
export type DentMountedSaveOutcome=Readonly<{kind:'saved'|'unchanged';row:SealedPair}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
export type DentMountedCloseOutcome=Readonly<{kind:'closed';row:SealedPair}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
type MountedDentRevisionBase=Readonly<{repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;identity:Identity;row:SealedPair;raw:string;session:ExpeditionSession;sourceSession:ExpeditionSession;claim:StageClaim;lease:OwnerLease;writerRef:object;current():boolean;codecCurrent():boolean}>;
export type MountedDentSaveInspection=MountedDentRevisionBase&Readonly<{kind:'save';owner?:BorrowedIdentifiedDentOwner}>;
export type MountedDentTravelInspection=MountedDentRevisionBase&Readonly<{kind:'travel';sourceRaw:string;command:NativeDentTravel;owner:MountedIdentifiedDentOwner|BorrowedIdentifiedDentOwner}>;
export type MountedDentRevisionInspection=MountedDentSaveInspection|MountedDentTravelInspection;
export type BorrowedIdentifiedDentOwner=Readonly<{stage:'dent';identity:Identity;row:SealedPair;session:ExpeditionSession;lease:OwnerLease;claim:StageClaim;writerRef:object;repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;current():boolean;busy():boolean;save():Promise<DentMountedSaveOutcome>;close():Promise<DentMountedCloseOutcome>;abandon():Promise<boolean>;invalidatePage():Promise<boolean>}>;
type MountedSaveState={view:MountedDentRevisionInspection;begun:boolean;checking:boolean};
const mountedSaves=new WeakMap<object,MountedSaveState>();
function accessMountedSave(ticket:unknown,repo:unknown,begin:boolean):MountedDentRevisionInspection|null{
 if(!reference(ticket))return null;const state=mountedSaves.get(ticket);if(!state||state.checking||(begin&&(state.begun||state.view.repo!==repo)))return null;state.checking=true;
 try{if(!state.view.current())return null;if(begin)state.begun=true;return state.view;}catch{return null;}finally{state.checking=false;}
}
export function inspectMountedDentSave(ticket:unknown):MountedDentRevisionInspection|null{return accessMountedSave(ticket,null,false);}
export function beginMountedDentSave(ticket:unknown,repo:unknown):MountedDentRevisionInspection|null{return accessMountedSave(ticket,repo,true);}
const mountedOwners=new WeakMap<object,TargetAttempt>();
const latestMountedDentByLease=new WeakMap<OwnerLease,MountedIdentifiedDentOwner>();
const resumeReservations=new WeakMap<CanonicalAlpineHost,ResumeAttempt>(),resumeBindings=new WeakMap<object,ResumeAttempt>();
const tickets=new WeakMap<object,Attempt>(),preparedReceipts=new WeakMap<object,Attempt>(),bindings=new WeakMap<object,Attempt>(),reservations=new WeakMap<object,Attempt>();
const reference=(o:unknown):o is object=>!!o&&typeof o==='object';
const samePair=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
const sameOwner=(a:IdentifiedOrdinaryOwner|null,b:IdentifiedOrdinaryOwner)=>!!a&&a.epoch===b.epoch&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer&&a.lease===b.lease&&a.claim===b.claim&&a.identity===b.identity&&a.address.namespace===b.address.namespace&&a.address.profile===b.address.profile&&a.address.primary===b.address.primary&&a.address.backup===b.address.backup;
const retained=(a:Attempt)=>a.active&&reservations.get(a.gate)===a;
const retainedTarget=(a:TargetAttempt)=>a.origin==='transfer'?retained(a):a.active&&resumeReservations.get(a.host)===a;
function ownerCurrent(a:Attempt){try{const o=a.owner;return retained(a)&&claimBelongsToLease(o.claim,o.lease)&&o.lease.current()&&o.lease.slot()===o.slotId&&o.claim.matches(o.identity.stageId,o.session,o.writer)&&identityOf(o.session)===o.identity&&sameOwner(a.gate.host.current(),o)&&nativeDentPassage(expeditionSession(o.session));}catch{return false;}}
function selected(a:Attempt){return !a.cancelled&&!a.sourceInvalid&&ownerCurrent(a);}
function actualPair(storage:Storage,owner:IdentifiedOrdinaryOwner):SlotBytes|null{try{if(localStorage!==storage)return null;const p=readSlotAddress(storage,owner.address);return p.kind==='observed'&&localStorage===storage?{raw:p.primary,backup:p.backup}:null;}catch{return null;}}
function sourceRefsCurrent(a:Attempt){
 try{const s=a.source,o=a.owner;return !!s&&retained(a)&&!a.cancelled&&!a.sourceInvalid&&a.gate.structurallyHeld(o)&&claimBelongsToLease(o.claim,o.lease)&&o.lease.current()&&o.lease.slot()===o.slotId&&o.claim.matches(o.identity.stageId,o.session,o.writer)&&identityOf(o.session)===o.identity&&nativeDentPassage(expeditionSession(o.session))&&localStorage===s.storage&&o.writer.ackGeneration()===s.generation&&o.session.world===s.world&&(s.facts?s.facts():saveClochesPayload(o.session)===s.stamp);}catch{return false;}
}
function sourcePairCurrent(a:Attempt){
 try{const s=a.source,o=a.owner;if(!s||!sourceRefsCurrent(a))return false;const ack=o.writer.acknowledged(s.storage),pair=actualPair(s.storage,o);return !!ack&&!!pair&&samePair(ack,s.pair)&&samePair(pair,s.pair)&&sourceRefsCurrent(a);}catch{return false;}
}
function sourceStatic(a:Attempt){
 // All external subject observations precede the final physical pair read.
 try{return sourceRefsCurrent(a)&&ownerCurrent(a)&&a.gate.host.frozen(a.owner)&&sourcePairCurrent(a);}catch{return false;}
}
function entry(a:Attempt):WindowEntry{
 const o=a.options(),c=a.codec();return {guardedEntry:o.guardedEntry===true,modelReady:o.modelReady===true,shuttersReady:o.shuttersReady===true,...(a.j6&&c.j6LiveLabCodec===true?{j6LiveLabCodec:true as const}:{})};
}
function qualified(pair:Readonly<SlotBytes>,owner:IdentifiedOrdinaryOwner,e:WindowEntry,j6:boolean,next?:string){
 const q=readIdentifiedCarnetBytes(pair,e,j6);return !q.preserve&&!q.future&&!q.divergent&&pair.raw!==null&&q.selectedRaw===pair.raw&&sameIdentity(q.identity,owner.identity)&&!!q.session&&q.canRotate(pair.raw)&&(next===undefined||next===pair.raw||q.canRotate(next));
}
/** Source validation is stronger than an outcome's boolean success. Every
 * callback can invalidate the actual lease, source, codec or writer snapshot. */
function sourceCurrent(a:Attempt){
 if(a.cancelled||a.sourceInvalid||!retained(a))return false;
 try{
  if(!sourceStatic(a))throw Error('source changed');const s=a.source!;
  const fresh=()=>{if(!sourceStatic(a))throw Error('source changed');const e=entry(a);if(!sourceStatic(a))throw Error('source changed');return e;};
  // Only deterministic qualification of the immutable two copies is reused.
  // Every guard refreshes the actual renderer provider and compares exact bits;
  // sourceStatic always rechecks actual bytes, native snapshot and live refs.
  // A changed tuple gets a fresh native qualification, never cached readiness.
  const tuple=(e:WindowEntry)=>JSON.stringify([e.guardedEntry,e.modelReady,e.shuttersReady,e.j6LiveLabCodec===true]);
  const observed=fresh();if(s.qualifiedTuple===tuple(observed)&&sourceStatic(a))return true;
  const raw=saveIdentifiedClochesSession(a.owner.session,()=>fresh()),e=fresh();
  if(raw===s.pair.raw&&qualified(s.pair,a.owner,e,a.j6)&&saveIdentifiedClochesSession(a.owner.session,()=>e)===raw&&sourceStatic(a)){s.qualifiedTuple=tuple(e);return true;}
 }catch{/* stale sources never reissue a preparation */}
 a.sourceInvalid=true;if(!a.cancelled)a.gate.quarantine();return false;
}
function candidateCodec(a:Attempt){
 try{if(!a.candidate||a.candidate.invalid||!sourceStatic(a))throw Error('source changed');const e=entry(a);if(!sourceStatic(a))throw Error('source changed');return e;}
 catch(e){if(a.candidate)a.candidate.invalid=true;throw e;}
}
// The native codec qualified the precise outer raw before issuing this witness.
// Compare pure canonical core and module data/references after callbacks; a
// second provider-backed serializer would itself introduce another callback.
const candidateStamp=(s:ExpeditionSession)=>JSON.stringify([saveClochesPayload(s.cloches),s.dent,s.activated,s.moulin,s.massif,s.massifCamp,s.massifChantier]);
function candidateWitness(s:ExpeditionSession):CandidateWitness{return Object.freeze({identity:identityOf(s),core:s.cloches,world:s.cloches.world,dent:s.dent,trip:s.dent?.trip,nav:s.dent?.trip?.nav,foot:s.dent?.trip?.foot,stamp:candidateStamp(s),facts:s.cloches.world.j6?.version===2?captureFrozenNativeFacts(s):null});}
function candidateNativeCurrent(c:Candidate){try{const s=c.subject.session,w=c.witness;return !c.invalid&&identityOf(s)===w.identity&&sameIdentity(w.identity,c.identity)&&s.cloches===w.core&&s.cloches.world===w.world&&s.dent===w.dent&&s.dent?.trip===w.trip&&s.dent?.trip?.nav===w.nav&&s.dent?.trip?.foot===w.foot&&(w.facts?w.facts():candidateStamp(s)===w.stamp);}catch{return false;}}
function candidateCurrent(a:Attempt,full=false){
 const c=a.candidate;if(!c||c.invalid||!sourceCurrent(a))return false;
 try{const source=a.source!,s=c.subject.session;
  // The actual native read/serialization qualified c.raw at creation. Its
  // exact complete native data graph has not changed. Re-derive it fully on
  // final preparation and commit, and for unsupported/ordinary data as before.
  // Never reuse a provider callback, model, physical pair or live owner.
  if(!full&&c.witness.facts){
   if(candidateNativeCurrent(c)&&candidateCodec(a).j6LiveLabCodec===true&&candidateNativeCurrent(c)&&candidateCodec(a).j6LiveLabCodec===true&&sourceStatic(a)&&candidateNativeCurrent(c))return true;
  }else if(candidateNativeCurrent(c)&&saveClochesPayload(s.cloches)===source.stamp&&saveIdentifiedExpedition(s,()=>candidateCodec(a))===c.raw&&!c.invalid&&sourceStatic(a)&&candidateNativeCurrent(c))return true;
 }catch{/* candidate not current */}
 c.invalid=true;return false;
}
/** Private model binding: a shape, spread or another renderer cannot claim it.
 * Used only in that renderer's existing prepare/ready/claim path. */
export function isCurrentIdentifiedDentTransferBinding(binding:IdentifiedDentTransferBinding,host:CanonicalAlpineHost){try{const a=bindings.get(binding);return !!a&&a.host===host&&a.candidate?.binding===binding&&!a.handoff?.cut&&candidateCurrent(a);}catch{return false;}}
/** Last combined check after all external source/provider/model getters:
 * actual pair first, then callback-free issued model/geometry proof and exact
 * candidate native witness. These checks are never standalone authority. */
function preparedPrivateCurrent(a:Attempt){
 const c=a.candidate;if(!c||c.invalid||!c.stage||!c.stageReceipt||!c.binding||!c.modelReceipt)return false;
 try{return sourcePairCurrent(a)&&identifiedDentPreparedModelCurrent(a.host,c.modelReceipt,c.binding)&&identifiedDentStaticReceiptCurrent(c.stage,c.stageReceipt)&&candidateNativeCurrent(c)&&sourceRefsCurrent(a);}catch{return false;}
}
/** Raw observation only for the one already fully qualified paid candidate's
 * actual, unmounted static-stage preflight. The private stage's own admission
 * still proves authentic asset/geometry; before receipts exist this observes
 * raw bytes, not readiness. Once issued, both actual model receipts must also
 * be current. Never accepts an arbitrary raw callback or grants a write. */
export function readIssuedIdentifiedDentOffstageRaw(binding:unknown,stage:unknown,parent:unknown,session:ExpeditionSession):string|null{
 try{
  const a=reference(binding)&&bindings.get(binding),c=a&&a.candidate;if(!a||!c||c.binding!==binding||!c.stage||c.stage!==stage||c.subject.session!==session||!c.witness.facts||a.host.scene!==parent)return null;
  if(a.handoff?.phase==='claimed'||a.handoff?.phase==='installing'){
   const group=c.stage.group();const guard=a.handoff.phase==='claimed'?()=>claimedSourceCurrent(a):()=>mountCurrent(a);return guard()&&!!group&&group.parent===null&&!group.visible&&!!c.stageReceipt&&identifiedDentStaticReceiptCurrent(c.stage,c.stageReceipt)&&guard()?c.raw:null;
  }
  if(a.handoff?.cut||!candidateCurrent(a))return null;
  // Finish all physical/source observations before the final private native
  // and scene evidence, just as the prepared receipt guard does.
  if(c.stageReceipt||c.modelReceipt){if(!preparedPrivateCurrent(a))return null;}else if(!sourcePairCurrent(a))return null;
  const scene=a.host.scene,group=c.stage.group();scene.updateWorldMatrix(true,false);
  if(scene.parent!==null||!scene.matrixWorld.elements.every((x,i)=>x===(i%5===0?1:0))||group&&(group.parent!==null||group.visible))return null;
  return candidateNativeCurrent(c)&&sourceRefsCurrent(a)?c.raw:null;
 }catch{return null;}
}
function preparedCurrent(a:Attempt){
 const c=a.candidate;if(!c||c.invalid||!c.stage||!c.stageReceipt||!c.binding||!c.modelReceipt||!candidateCurrent(a))return false;
 try{const group=c.stage.group();if(group&&group.parent===null&&!group.visible&&c.stage.valid(c.stageReceipt)&&a.host.ready(c.modelReceipt,c.binding)&&candidateCurrent(a)&&c.stage.group()===group&&group.parent===null&&!group.visible&&preparedPrivateCurrent(a))return true;}catch{/* model changed */}
 c.invalid=true;return false;
}
export function inspectDentTransitionTicket(ticket:unknown):DentTransitionInspection|null{
 try{const a=reference(ticket)&&tickets.get(ticket);return a&&a.ticket===ticket&&a.ticketView&&!a.handoff?.consumed&&sourceCurrent(a)?a.ticketView:null;}catch{return null;}
}
export function inspectPreparedDentTransition(ticket:unknown,prepared:unknown):PreparedDentInspection|null{
 try{const a=reference(ticket)&&tickets.get(ticket);return a&&reference(prepared)&&preparedReceipts.get(prepared)===a&&a.ticket===ticket&&a.prepared===prepared&&a.preparedView&&!a.handoff?.consumed&&preparedCurrent(a)?a.preparedView:null;}catch{return null;}
}
/** The pair writer calls this only immediately before its first persistent
 * target attempt, after its own double lookup and candidate seal. A successful
 * mark cannot thaw even if authority is revoked immediately afterwards. */
export function beginPreparedDentCommit(ticket:unknown,prepared:unknown,repo:unknown):PreparedDentInspection|null{
 const a=reference(ticket)&&tickets.get(ticket);if(!a||a.beginning||a.attempted||a.dentRepo!==repo)return null;
 a.beginning=true;
 try{const view=inspectPreparedDentTransition(ticket,prepared);if(!view||a.candidate?.witness.facts&&(!candidateCurrent(a,true)||!preparedPrivateCurrent(a))||!a.gate.sealForPersistence(a.owner))return null;a.attempted=true;if(!preparedPrivateCurrent(a)&&a.candidate)a.candidate.invalid=true;return view;}
 finally{a.beginning=false;}
}
async function absent(a:Attempt,guard:()=>boolean){try{if(!guard())return false;const id=a.owner.identity.adventureId,d=await a.dentRepo.lookup(id);if(d.kind!=='absent'||!guard())return false;const m=await a.massifRepo.lookup(id);return m.kind==='absent'&&guard();}catch{return false;}}
function disposeCandidate(a:TargetAttempt){const c=a.candidate;if(!c)return true;c.invalid=true;let done=true;try{c.stage?.dispose();if(c.stage?.group())done=false;}catch{done=false;}if(c.binding){if(a.origin==='transfer')bindings.delete(c.binding);else resumeBindings.delete(c.binding);try{a.host.cancel(c.binding);}catch{done=false;}}return done;}
function clear(a:Attempt){a.active=false;if(reservations.get(a.gate)===a)reservations.delete(a.gate);if(a.ticket)tickets.delete(a.ticket);if(a.prepared)preparedReceipts.delete(a.prepared);a.source=undefined;a.candidate=undefined;}
function clearTarget(a:TargetAttempt){if(a.origin==='transfer'){clear(a);return;}a.active=false;if(resumeReservations.get(a.host)===a)resumeReservations.delete(a.host);a.candidate=undefined;}
function cleanup(a:Attempt):Promise<void>{
 if(a.cleanup)return a.cleanup;
 disposeCandidate(a);
 const job=Promise.resolve().then(async()=>{
  if(a.frozen&&!a.attempted){
   // Cancellation itself is not source corruption. Only a genuinely still
   // frozen source with both current known absences may ask the real gate to thaw.
   const guard=()=>ownerCurrent(a)&&a.gate.host.frozen(a.owner)&&!a.attempted;
   if(await absent(a,guard))a.gate.host.thaw(a.owner);else a.gate.quarantine();
  }
  clear(a);
 });a.cleanup=job;return job;
}
// The cut switches both the real stage subject and its full codec. A sealed
// source is never used again once the ordinary claim starts retirement.
function mountRefsCurrent(a:TargetAttempt,deep:boolean){
 const h=a.handoff,c=a.candidate;
 try{if(!h||!c||h.invalid||c.invalid||!retainedTarget(a)||a.cancelled||!h.model||!c.binding||!h.claim||h.phase!=='installing'&&h.phase!=='active')return false;
  const s=c.subject.session,w=c.witness;
  return h.lease.current()&&h.lease.slot()===null&&claimBelongsToLease(h.claim,h.lease)&&h.claim.matches(h.identity.stageId,s,h.writerRef)&&(a.origin==='resume'||!!h.release&&a.gate.terminalReleaseCurrent(h.release,a.owner))&&identityOf(s)===w.identity&&sameIdentity(w.identity,h.identity)&&s.cloches===w.core&&s.cloches.world===w.world&&identifiedDentClaimedModelCurrent(h.model,c.binding,deep);
 }catch{return false;}
}
function mountNativeCurrent(a:TargetAttempt){const h=a.handoff,c=a.candidate;return !!h&&!!c&&(h.phase==='active'?!!h.native?.():candidateNativeCurrent(c));}
function mountPrivateCurrent(a:TargetAttempt,deep=true){return mountNativeCurrent(a)&&mountRefsCurrent(a,deep)&&mountNativeCurrent(a);}
function targetCodec(a:TargetAttempt,deep=true){
 if(!mountPrivateCurrent(a,deep))throw Error('Dent owner changed');const e=a.codec();
 if(!mountPrivateCurrent(a,deep)||a.candidate?.subject.session.cloches.world.j6?.version===2&&e.j6LiveLabCodec!==true)throw Error('Dent codec changed');
 return e;
}
function mountCurrent(a:TargetAttempt,deep=true){
 try{if(mountPrivateCurrent(a,deep)&&a.handoff!.model!.modelCurrent(deep)&&!!targetCodec(a,deep))return true;}catch{}
 if(a.handoff&&(a.handoff.phase==='installing'||a.handoff.phase==='active'))a.handoff.invalid=true;return false;
}
/** Nested sync/frame observers are called repeatedly by the actual canonical
 * host and stage during a synchronous render group. No authority is minted:
 * the private caller performs the complete native/deep proof before AND after
 * this group. Outside that scope even public runtime calls use the full guard. */
function renderCurrent(a:TargetAttempt){
 const h=a.handoff;if(h?.phase!=='active'||!h.renderScope)return mountCurrent(a);
 const token=h.renderScope;
 try{if(!mountRefsCurrent(a,false)||!h.model!.modelCurrent(false)||!mountRefsCurrent(a,false))throw Error('model changed');
  const opts=a.codec();if(h.renderScope!==token||!mountRefsCurrent(a,false)||a.candidate?.subject.session.cloches.world.j6?.version===2&&opts.j6LiveLabCodec!==true)throw Error('renderer changed');return true;
 }catch{h.invalid=true;return false;}
}
function inRenderScope<T>(a:TargetAttempt,work:()=>T):T|null{
 const h=a.handoff;if(!h||h.phase!=='active')return work();if(h.renderScope)return null;
 const token=Object.freeze({});h.renderScope=token;try{return work();}finally{if(h.renderScope===token)h.renderScope=undefined;}
}
// Once host.claim consumes the offered model, only its actual claimed model
// can accompany the still-frozen source proof until the cut.
function claimedSourceCurrent(a:Attempt){
 const h=a.handoff,c=a.candidate;
 try{return !!h&&h.phase==='claimed'&&!!h.model&&!!c&&!!c.binding&&!!c.stage&&!!c.stageReceipt&&candidateCurrent(a)&&h.model.modelCurrent(true)&&sourcePairCurrent(a)&&identifiedDentClaimedModelCurrent(h.model,c.binding)&&identifiedDentStaticReceiptCurrent(c.stage,c.stageReceipt)&&candidateNativeCurrent(c)&&sourceRefsCurrent(a);}catch{return false;}
}
function stageCandidateCurrent(a:Attempt){const h=a.handoff;return !h||h.phase==='preparing'?candidateCurrent(a):h.phase==='claimed'?claimedSourceCurrent(a):renderCurrent(a);}
function stageCandidateCodec(a:Attempt){const h=a.handoff;if(!h||h.phase==='preparing')return candidateCodec(a);if(h.phase==='claimed'){const e=candidateCodec(a);if(!claimedSourceCurrent(a))throw Error('Claimed Dent model changed');return e;}return targetCodec(a);}
async function exactRoutes(a:TargetAttempt,h:Handoff,guard:()=>boolean){
 try{if(!guard())return false;const d=await a.dentRepo.lookup(h.identity.adventureId);if(d.kind!=='stable'||!sameIdentity(d.identity,h.identity)||!sameIdentifiedPair(d.row,h.row)||!guard())return false;const m=await a.massifRepo.lookup(h.identity.adventureId);if(m.kind!=='absent'||!guard())return false;const final=await a.dentRepo.lookup(h.identity.adventureId);return final.kind==='stable'&&sameIdentity(final.identity,h.identity)&&sameIdentifiedPair(final.row,h.row)&&guard();}catch{return false;}
}
function presentedMountCurrent(a:TargetAttempt,deep=true){
 const h=a.handoff,c=a.candidate;
 if(!h||h.checking||h.renderScope)return false;h.checking=true;
 try{const root=c?.stage?.group(),frame=h.frame,nonce=h.nonce;
  if(!c||!c.binding||!root||!h.live||!h.model||!frame||!nonce||!mountCurrent(a,deep))return false;
  const observed=inRenderScope(a,()=>deep?presentedStageCurrent(h.model!,root,frame,c.subject):identifiedDentPresentedMovementCurrent(h.model!,c.binding!,root,frame,c.subject));
  return observed===nonce&&h.frame===frame&&h.nonce===nonce&&(deep?identifiedDentLiveFrameCurrent(c.stage,h.live,frame):!!identifiedDentLiveMovementFrameCurrent(c.stage,h.live,frame))&&mountPrivateCurrent(a,deep);
 }catch{return false;}finally{h.checking=false;}
}
/** Publish only a newly presented frame of this exact mounted runtime. */
function redrawMounted(a:TargetAttempt,dt:number,deep=true){
 const h=a.handoff,c=a.candidate;try{
  if(!h?.runtime||!h.model||!c?.stage||!c.binding||!mountCurrent(a,deep))return false;
  const drawn=inRenderScope(a,()=>{
   if(!a.host.draw(h.runtime!,dt))return null;
   const frame=h.runtime!.frameToken(),root=c.stage!.group();if(!frame||!root)return null;
   const nonce=deep?presentedStageCurrent(h.model!,root,frame,c.subject):identifiedDentPresentedMovementCurrent(h.model!,c.binding!,root,frame,c.subject);return nonce?{frame,nonce}:null;
  });
  if(!drawn||!h.live)return false;
  const movement=identifiedDentLiveMovementFrameCurrent(c.stage,h.live,drawn.frame);if(!movement)return false;
  const exactDeep=deep||movement==='deep';if(!mountCurrent(a,exactDeep)||(exactDeep&&!identifiedDentLiveFrameCurrent(c.stage,h.live,drawn.frame))||!mountNativeCurrent(a))return false;
  h.frame=drawn.frame;h.nonce=drawn.nonce;return presentedMountCurrent(a,exactDeep);
 }catch{return false;}
}
function activeOperation<T>(a:TargetAttempt,denied:T,work:(s:ExpeditionSession)=>T,dt=0):T{
 const h=a.handoff,c=a.candidate;if(!h||!c||h.phase!=='active'||h.closing||h.busy||h.checking||h.renderScope||h.invalid)return denied;
 const token=Object.freeze({});h.busy=token;try{
  if(!presentedMountCurrent(a))throw Error('not presented');
  // The actual operation is synchronous native code; no provider/model callback
  // may bless altered data between the native mutation and its private witness.
  const value=work(c.subject.session);const facts=captureFrozenNativeFacts(c.subject.session);if(!facts)throw Error('native graph');h.native=facts;
  if(!redrawMounted(a,dt))throw Error('presentation');return value;
 }catch{h.invalid=true;return denied;}finally{if(h.busy===token)h.busy=undefined;}
}
function stepMounted(a:TargetAttempt,dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false){
 // Caller's possibly exotic input object is only read under busy barrier,
 // and its effects on the actual native graph are checked before mutation.
 const h=a.handoff,c=a.candidate;if(!h||!c||h.phase!=='active'||h.closing||h.busy||h.checking||h.renderScope||h.invalid)return false;
 const token=Object.freeze({});h.busy=token;try{
  if(!presentedMountCurrent(a,false))throw Error('not presented');
  const controls={throttle:helm.throttle,steer:helm.steer},direction={x:dir.x,z:dir.z};
  if(![dt,controls.throttle,controls.steer,direction.x,direction.z].every(Number.isFinite)||dt<=0||dt>.25||typeof sprint!=='boolean'||Math.abs(controls.throttle)>1||Math.abs(controls.steer)>1||Math.abs(direction.x)>1||Math.abs(direction.z)>1)return false;
  if(!presentedMountCurrent(a,false))throw Error('not presented');
  stepExpeditionSession(c.subject.session,dt,controls,direction,sprint);const facts=captureFrozenNativeFacts(c.subject.session);if(!facts)throw Error('native graph');h.native=facts;
  if(!redrawMounted(a,dt,false))throw Error('presentation');return true;
 }catch{h.invalid=true;return false;}finally{if(h.busy===token)h.busy=undefined;}
}
function saveMounted(a:TargetAttempt,closeToken?:object):Promise<DentMountedSaveOutcome>{
 const h=a.handoff,c=a.candidate,refused=(reason:string):DentMountedSaveOutcome=>Object.freeze({kind:'refused',reason});
 if(!h||!c||h.phase!=='active'||h.closing!==closeToken||h.busy||h.checking||h.renderScope||h.invalid||!h.claim||!h.live||!h.frame||!h.nonce)return Promise.resolve(refused('not-current'));
 const token=Object.freeze({});h.busy=token;let ticket:object|undefined;const row=h.row,frame=h.frame,nonce=h.nonce,claim=h.claim;
 const recovery=(reason:string):DentMountedSaveOutcome=>{h.invalid=true;return Object.freeze({kind:'recovery',reason});};
 let settle!:(v:DentMountedSaveOutcome)=>void;const job=new Promise<DentMountedSaveOutcome>(resolve=>{settle=resolve;});h.saveJob=job;
 const execute=async():Promise<DentMountedSaveOutcome>=>{try{
  let revoked=false;const guard=(deep:boolean)=>{try{if(revoked||h.phase!=='active'||h.busy!==token||h.row!==row||h.frame!==frame||h.nonce!==nonce||!presentedMountCurrent(a,deep)||h.busy!==token||h.row!==row||h.frame!==frame||h.nonce!==nonce){revoked=true;return false;}return true;}catch{revoked=true;return false;}};
  const current=()=>guard(true),codecCurrent=()=>guard(false);
  if(!current())return recovery('authority');
  // Pure native qualification invokes its provider many times. Each callback
  // still sees the exact full native graph, real shallow presented frame, and
  // live provider; the entire qualification is bracketed by deep proof before
  // an actual ticket can be issued or the physical transaction be entered.
  const raw=saveIdentifiedExpedition(c.subject.session,()=>{if(!codecCurrent())throw Error('stale save');const opts=targetCodec(a,false);if(!codecCurrent())throw Error('stale save');return opts;});
  if(!current())return recovery('authority');
  ticket=Object.freeze({});const view:MountedDentSaveInspection=Object.freeze({kind:'save',repo:a.dentRepo,massifRepo:a.massifRepo,identity:h.identity,row,raw,session:c.subject.session,sourceSession:c.subject.session,claim,lease:h.lease,writerRef:h.writerRef,current,codecCurrent});mountedSaves.set(ticket,{view,begun:false,checking:false});
  const result=await a.dentRepo.reviseMounted(ticket);
  if(result.kind!=='committed')return recovery(result.reason);
  if(!current())return recovery('authority');
  const ack=consumeCommittedDentRevision(result,ticket,a.dentRepo);
  if(!ack||ack.kind!=='save'||ack.session!==c.subject.session||ack.sourceSession!==c.subject.session||!sameIdentifiedPair(ack.previous,row)||!sameIdentity(ack.identity,h.identity)||!sameIdentifiedPair(ack.row,result.row)||ack.row.primary!==raw||!current())return recovery('ack');
  // The storage ACK has been consumed. The mounted owner is not playable
  // again until its actual renderer has presented this new revision.
  h.row=ack.row;
  if(!redrawMounted(a,0))return recovery('presentation');
  return Object.freeze({kind:ack.unchanged?'unchanged':'saved',row:ack.row});
 }catch{return recovery('error');}
 };
 // A final asynchronous publication boundary still owes the actual new row,
 // presented frame, owner and model. Keep busy until this last guard.
 const finish=(out:DentMountedSaveOutcome)=>{try{
  if((out.kind==='saved'||out.kind==='unchanged')&&(h.busy!==token||h.row!==out.row||!presentedMountCurrent(a)))out=recovery('authority');
 }catch{out=recovery('authority');}finally{if(ticket)mountedSaves.delete(ticket);if(h.busy===token)h.busy=undefined;if(h.saveJob===job)h.saveJob=undefined;}
 settle(out);};
 void execute().then(finish,()=>finish(recovery('error')));return job;
}
// A close is a distinct last save and a confirmed teardown. The synchronous
// private closing token blocks new input and public saves before any await;
// the existing authorized save (if any) is allowed to finish under its token.
function closeMounted(a:TargetAttempt):Promise<DentMountedCloseOutcome>{
 const h=a.handoff,c=a.candidate,refused=(reason:string):DentMountedCloseOutcome=>Object.freeze({kind:'refused',reason});
 if(h?.closeJob)return h.closeJob;
 if(!h||!c||h.phase!=='active'||h.invalid||h.checking||h.renderScope||h.closing||h.busy&&!h.saveJob||!h.claim)return Promise.resolve(refused('not-current'));
 const token=Object.freeze({}),claim=h.claim,pending=h.saveJob;h.closing=token;
 const recovery=(reason:string):DentMountedCloseOutcome=>{h.invalid=true;h.phase='recovery';return Object.freeze({kind:'recovery',reason});};
 const owns=()=>h.phase==='active'&&h.closing===token&&!h.invalid;
 const execute=async():Promise<DentMountedCloseOutcome>=>{try{
  if(pending){const prior=await pending;if(prior.kind!=='saved'&&prior.kind!=='unchanged')return recovery('pending-save');}
  if(!owns()||h.busy||!presentedMountCurrent(a))return recovery('authority');
  const saved=await saveMounted(a,token);
  if(saved.kind!=='saved'&&saved.kind!=='unchanged')return recovery('final-save');
  const row=saved.row;
  const guard=()=>owns()&&!h.busy&&h.row===row&&presentedMountCurrent(a);
  const verified=await claim.run(live=>exactRoutes(a,h,()=>live()&&guard()));
  if(verified!==true||!guard())return recovery('final-read');
  // Do not drain in a tracked job. This is the last boundary of the actual
  // final save and re-observed row, before synchronous terminal retirement.
  if(!await retireMount(a,h,'closed'))return recovery('release');
  return Object.freeze({kind:'closed',row});
 }catch{return recovery('error');}finally{if(h.closing===token)h.closing=undefined;}};
 const job=Promise.resolve().then(execute);h.closeJob=job;return job;
}
function retireMount(a:TargetAttempt,h:Handoff,terminal:'recovery'|'closed'='recovery'):Promise<boolean>{
 if(h.retireJob)return h.retireJob;
 h.phase=terminal;
 const job=Promise.resolve().then(async()=>{
  let done=true;
  try{h.model?.retire();if(h.model?.modelCurrent())done=false;}catch{done=false;}
  if(!disposeCandidate(a))done=false;
  // Never drain from inside either tracked stage operation.
  h.claim?.retire();if(a.origin==='transfer'&&!h.cut){a.owner.claim.retire();if(!await a.owner.claim.drain())done=false;}
  if(h.claim&&!await h.claim.drain())done=false;h.lease.retire();if(!await h.lease.releaseAfterRetire())done=false;clearTarget(a);return done;
 });h.retireJob=job;return job;
}
export function invalidateMountedIdentifiedDentPage(owner:unknown):Promise<boolean>{
 const a=reference(owner)?mountedOwners.get(owner):undefined,h=a?.handoff;
 if(!a||!h||latestMountedDentByLease.get(h.lease)!==owner||h.phase==='transferred'||h.phase==='closed')return Promise.resolve(false);
 h.lease.retire();return retireMount(a,h);
}
function abandonMounted(a:TargetAttempt,h:Handoff){return h.closing||h.phase==='closed'||h.phase==='transferred'?Promise.resolve(false):retireMount(a,h);}
export function inspectMountedIdentifiedDent(owner:unknown):MountedIdentifiedDentOwner|null{
 const a=reference(owner)&&mountedOwners.get(owner);return a&&a.handoff?.phase==='active'&&!a.handoff.closing&&!a.handoff.busy&&presentedMountCurrent(a)?owner as MountedIdentifiedDentOwner:null;
}
/** Purpose-specific Dent freeze, issued only from the actual mounted owner.
 * It cannot commit a target, mint a session, modify the row or release a lease. */
export type HeldDentMassifSource=Readonly<{owner:MountedIdentifiedDentOwner;host:CanonicalAlpineHost;current(deep?:boolean):boolean;codec:ExpeditionCodecProvider;checkpoint():Promise<SealedPair|null>;sealForMassifPersistence():boolean;cancel(preserveRecovery?:boolean):Promise<boolean>;authorizeMassifCut(result:unknown,ticket:unknown,prepared:unknown):CommittedMassifGenesisInspection|null;retireForMassif(permit:CommittedMassifGenesisInspection):Promise<{host:CanonicalAlpineHost;lease:OwnerLease;codec:ExpeditionCodecProvider}|null>}>;
type DentMassifReservation=Readonly<{kind:'held';source:HeldDentMassifSource}>|Readonly<{kind:'refused'|'recovery'}>;
export function reserveMountedDentMassifSource(owner:unknown,explicit:boolean):DentMassifReservation{
 const refused=Object.freeze({kind:'refused' as const}),needsRecovery=Object.freeze({kind:'recovery' as const});
 if(explicit!==true||!reference(owner))return refused;
 const actual=mountedOwners.get(owner),hand=actual?.handoff,candidate=actual?.candidate;
 if(!actual||!hand||!candidate)return refused;
 const a=actual,h=hand,c=candidate;
 if(h.phase==='recovery')return needsRecovery;
 if(h.phase!=='active'||h.closing||h.busy||h.checking||h.renderScope||!h.claim)return refused;
 if(h.invalid||!mountNativeCurrent(a)){h.invalid=true;h.phase='recovery';return needsRecovery;}
 if(!nativeMassifPassage(c.subject.session))return refused;
 const o=owner as MountedIdentifiedDentOwner,claim=h.claim,token=Object.freeze({});h.closing=token;
 let row=h.row,frame=h.frame,nonce=h.nonce,checking=false,attempted=false,checkpointed=false,revoked=false,job:Promise<SealedPair|null>|undefined,cleanup:Promise<boolean>|undefined;
 const base=()=>!revoked&&h.phase==='active'&&!h.invalid&&h.closing===token&&!h.busy&&h.claim===claim&&h.row===row&&h.frame===frame&&h.nonce===nonce&&mountNativeCurrent(a)&&nativeMassifPassage(c.subject.session);
 const current=(deep=true)=>{if(checking)return false;checking=true;try{if(base()&&presentedMountCurrent(a,deep)&&base())return true;revoked=true;return false;}catch{revoked=true;return false;}finally{checking=false;}};
 const codec:ExpeditionCodecProvider=()=>{if(!current(false))throw Error('Source Dent périmée');const opts=targetCodec(a,false);if(!current(false))throw Error('Source Dent périmée');return opts;};
 function recovery(){revoked=true;h.invalid=true;h.phase='recovery';if(h.closing===token)h.closing=undefined;return false;}
 function checkpoint(){if(job)return job;job=(async()=>{if(!current())return null;const out=await saveMounted(a,token);if(out.kind!=='saved'&&out.kind!=='unchanged'){recovery();return null;}row=out.row;frame=h.frame;nonce=h.nonce;if(!current()){recovery();return null;}checkpointed=true;return row;})();return job;}
 function cancel(preserveRecovery=false){if(h.phase==='transferred')return Promise.resolve(false);if(cleanup)return cleanup;cleanup=(async()=>{try{if(job)await job;if(preserveRecovery||attempted||!current())return recovery();const good=await claim.run(live=>exactRoutes(a,h,()=>live()&&current()));if(good!==true||!current())return recovery();h.closing=undefined;revoked=true;return true;}catch{return recovery();}})();return cleanup;}
 // Once this genuine owner entered the freeze, a failed actual proof is
 // recovery, not an ordinary refusal. Never advertise that it is playable.
 if(!current()){recovery();return needsRecovery;}
 let cutPermit:CommittedMassifGenesisInspection|null=null;
 function authorizeMassifCut(result:unknown,ticket:unknown,prepared:unknown){
  if(cutPermit||!attempted||!checkpointed||!current())return null;
  const observed=inspectCommittedMassifGenesis(result,ticket,prepared,a.massifRepo);
  if(!observed||!sameIdentity(observed.sourceIdentity,h.identity)||!sameIdentifiedPair(observed.sourceRow,row)||!current())return null;
  const permit=consumeCommittedMassifGenesis(result,ticket,prepared,a.massifRepo);if(permit!==observed||!current())return null;
  cutPermit=permit;return permit;
 }
 async function retireForMassif(permit:CommittedMassifGenesisInspection){
  if(!cutPermit||cutPermit!==permit||!current())return null;cutPermit=null;
  h.phase='transferred';revoked=true;h.closing=undefined;
  let ok=true;try{h.model?.retire();if(h.model?.modelCurrent())ok=false;}catch{ok=false;}
  if(!disposeCandidate(a))ok=false;claim.retire();if(!await claim.drain())ok=false;clearTarget(a);
  if(!ok||!h.lease.current()||h.lease.slot()!==null){h.lease.retire();await h.lease.releaseAfterRetire();return null;}
  return {host:a.host,lease:h.lease,codec:a.codec};
 }
 const source:HeldDentMassifSource=Object.freeze({owner:o,host:a.host,current,codec,checkpoint,sealForMassifPersistence:()=>{if(attempted||!checkpointed||!current())return false;attempted=true;return true;},cancel,authorizeMassifCut,retireForMassif});
 return Object.freeze({kind:'held',source});
}
/** Both legitimate origins execute the same physical stage and first-draw
 * installation under their exact target StageClaim. No caller-supplied proof. */
async function installMountedTarget(a:TargetAttempt,h:Handoff):Promise<DentMountOutcome>{
 let reason='target-claim';const c=a.candidate,claim=h.claim;
 if(!c||!claim||h.phase!=='installing')return Object.freeze({kind:'recovery',reason});
 try{
  const mounted=await claim.run(async live=>{
    const guard=()=>live()&&mountCurrent(a);
    reason='target-routes';if(!await exactRoutes(a,h,guard))return false;
    reason='target-stage';const stage=c.stage!,receipt=c.stageReceipt!,model=h.model!;
    if(!stage.show(receipt)||!guard()||!model.attachStage(()=>stage.group())||!guard())return false;
    const lease=stage.acquireLive(receipt,()=>h.row.revision);if(!lease||!guard())return false;h.live=lease;
    const runtime:CanonicalRuntimeView=Object.freeze({session:c.subject.session,sync:()=>renderCurrent(a)&&lease.sync(),frameToken:()=>renderCurrent(a)?lease.frameToken():null});h.runtime=runtime;
    if(!model.bind(runtime,()=>stage.group())||!guard())return false;
    reason='first-draw';if(!a.host.draw(runtime,0)||!guard())return false;
    const frame=runtime.frameToken(),root=stage.group();if(!frame||!root)return false;const nonce=presentedStageCurrent(model,root,frame,c.subject);if(!nonce)return false;h.frame=frame;h.nonce=nonce;
    reason='post-draw-routes';return await exactRoutes(a,h,()=>live()&&presentedMountCurrent(a));
   });
   if(mounted!==true||!h.runtime||!presentedMountCurrent(a))throw Error(reason);
   const native=captureFrozenNativeFacts(c.subject.session);if(!native)throw Error('native-graph');h.native=native;h.phase='active';if(!presentedMountCurrent(a))throw Error('native-graph');
   const owner:MountedIdentifiedDentOwner=Object.freeze({identity:h.identity,get row(){return h.row;},session:c.subject.session,lease:h.lease,claim,writerRef:h.writerRef,repo:a.dentRepo,massifRepo:a.massifRepo,runtime:h.runtime,current:()=>h.phase==='active'&&!h.closing&&!h.busy&&presentedMountCurrent(a),step:(dt,helm,dir,sprint)=>stepMounted(a,dt,helm,dir,sprint),interactDent:()=>activeOperation(a,{ok:false,why:'Action indisponible.'},s=>selectedNativeDentTravel(s)?{ok:false,why:'Passage structurel requis.'}:interactNativeDent(s)),save:()=>saveMounted(a),close:()=>closeMounted(a),abandon:()=>abandonMounted(a,h)});
   mountedOwners.set(owner,a);latestMountedDentByLease.set(h.lease,owner);return Object.freeze({kind:'mounted',owner});
 }catch{return Object.freeze({kind:'recovery',reason});}
}
/** Commit receipt is private and one-shot. No target owner is issued before
 * the real canonical host has presented the exact mounted frame. */
export async function mountPreparedIdentifiedDent(result:unknown,ticket:unknown,prepared:unknown):Promise<DentMountOutcome>{
 const refused=(reason:string):DentMountOutcome=>Object.freeze({kind:'refused',reason});
 const a=reference(ticket)?tickets.get(ticket):undefined;
 if(!a||a.handoff||!a.attempted||!a.candidate||a.prepared!==prepared)return refused('not-current');
 const committed=inspectCommittedDentGenesis(result,ticket,prepared,a.dentRepo);
 if(!committed||a.handoff||!sameIdentity(committed.identity,a.candidate.identity)||committed.row.primary!==a.candidate.raw)return refused('commit-not-current');
 const c=a.candidate,h:Handoff={phase:'preparing',identity:committed.identity,row:committed.row,lease:a.owner.lease,writerRef:Object.freeze({}),consumed:false};a.handoff=h;
 async function proceed():Promise<DentMountOutcome>{
  let reason='source-release';
  try{
   const beforeCut=await a!.owner.claim.run(async live=>{
    const guard=()=>live()&&!a!.cancelled&&preparedCurrent(a!);
    if(!await exactRoutes(a!,h,guard))return false;
    const consumed=consumeCommittedDentGenesis(result,ticket,prepared,a!.dentRepo);
    if(consumed!==committed)return false;h.consumed=true;
    const release=a!.gate.releaseForHandoff(a!.owner);if(!release)return false;h.release=release;
    if(!c.stage||!c.stageReceipt||!c.binding||!c.modelReceipt||!live()||!preparedPrivateCurrent(a!))return false;
    const model=a!.host.claim(c.modelReceipt,c.binding);if(!model)return false;h.model=model;h.phase='claimed';
    return live()&&claimedSourceCurrent(a!)&&live();
   });
   if(beforeCut!==true||!h.model||!c.stage||!c.stageReceipt||!c.binding||!h.release||!claimedSourceCurrent(a!)||!a!.gate.terminalReleaseCurrent(h.release,a!.owner))throw Error(reason);
   h.phase='cut';h.cut=true;a!.owner.claim.retire();
   if(!await a!.owner.claim.drain()||!await h.lease.releaseSlotAfterRetire()||!h.lease.current()||h.lease.slot()!==null||!a!.gate.terminalReleaseCurrent(h.release,a!.owner)||a!.cancelled)throw Error(reason);
   reason='target-claim';const claim=h.lease.claim(h.identity.stageId,c.subject.session,h.writerRef);if(!claim)throw Error(reason);h.claim=claim;h.phase='installing';
   const installed=await installMountedTarget(a!,h);if(installed.kind!=='mounted'){reason=installed.reason;throw Error(reason);}
   // A real callback may revoke the lease in a queued microtask after the
   // shared installer resolves. Never publish its now-stale owner.
   reason='post-install-authority';if(!installed.owner.current()||a!.cancelled)throw Error(reason);return installed;

  }catch{await retireMount(a!,h);return Object.freeze({kind:'recovery',reason});}
 }
 a.mountJob=proceed();return a.mountJob;
}
// Title resume is an independent issuer with no old gate, claim or slot. The
// selected bytes are merely a frozen comparison; true observed sealed row,
// native codec, new adventure lease and actual model/frame confer authority.
function resumePreflightCurrent(a:ResumeAttempt){
 const h=a.handoff,c=a.candidate;
 try{return retainedTarget(a)&&!a.cancelled&&!!h&&h.phase==='preparing'&&!!h.claim&&!!c&&h.lease.current()&&h.lease.slot()===null&&claimBelongsToLease(h.claim,h.lease)&&h.claim.matches(h.identity.stageId,c.subject.session,h.writerRef)&&sameIdentity(c.identity,h.identity)&&candidateNativeCurrent(c);}catch{return false;}
}
function resumeCodec(a:ResumeAttempt){
 if(!resumePreflightCurrent(a))throw Error('resume changed');
 const e=a.codec();
 if(!resumePreflightCurrent(a)||a.candidate?.subject.session.cloches.world.j6?.version===2&&e.j6LiveLabCodec!==true)throw Error('resume codec changed');
 return e;
}
function resumeCandidateCurrent(a:ResumeAttempt){try{return resumePreflightCurrent(a)&&!!resumeCodec(a)&&resumePreflightCurrent(a);}catch{if(a.candidate)a.candidate.invalid=true;return false;}}
export function isCurrentIdentifiedDentResumeBinding(binding:IdentifiedDentResumeBinding,host:CanonicalAlpineHost){try{const a=resumeBindings.get(binding);return !!a&&a.host===host&&a.candidate?.binding===binding&&resumeCandidateCurrent(a);}catch{return false;}}
/** Shared private installer for exact title observations and actual
 * consumed retained travel commits. Requires an issued lease/claim and the
 * real resume reservation; no caller raw/session can trigger it. */
async function installFreshDent(a:ResumeAttempt,h:Handoff,stageOptions:Pick<Options,'urls'|'timeout'>):Promise<DentMountOutcome>{
 let reason='target-claim';const candidate=a.candidate,claim=h.claim,host=a.host;if(!candidate||!claim)return Object.freeze({kind:'recovery',reason});
 const subject=candidate.subject;
 try{
  const modelPrepared=await claim.run(async live=>{
   const guard=()=>live()&&resumeCandidateCurrent(a);
   reason='target-routes';if(!guard()||saveIdentifiedExpedition(subject.session,()=>resumeCodec(a))!==h.row.primary||!await exactRoutes(a,h,guard))return false;
   reason='model-preparation';const binding:IdentifiedDentResumeBinding=Object.freeze({kind:'identified-dent-resume',subject,raw:h.row.primary});candidate.binding=binding;resumeBindings.set(binding,a);
   const stage=candidate.stage??createIdentifiedDentStaticStage(host.scene,()=>((h.phase==='preparing'?resumeCandidateCurrent(a):renderCurrent(a))?subject:null),()=>h.phase==='preparing'?resumeCodec(a):targetCodec(a),stageOptions);candidate.stage=stage;
   const [receipt,proof]=await Promise.all([candidate.stageReceipt??stage.prepare(),host.prepare(binding)]);
   if(!receipt||!proof||!guard())return false;candidate.stageReceipt=receipt;candidate.modelReceipt=proof;
   if(!await exactRoutes(a,h,guard)||!stage.valid(receipt)||!host.ready(proof,binding)||!guard()||!identifiedDentPreparedModelCurrent(host,proof,binding)||!identifiedDentStaticReceiptCurrent(stage,receipt))return false;
   const model=host.claim(proof,binding);if(!model)return false;h.model=model;h.phase='installing';
   return live()&&mountCurrent(a)&&identifiedDentStaticReceiptCurrent(stage,receipt)&&mountPrivateCurrent(a);
  });
  if(modelPrepared!==true||!mountCurrent(a))throw Error(reason);
  const mounted=await installMountedTarget(a,h);if(mounted.kind!=='mounted')return mounted;
  reason='post-install-authority';if(!mounted.owner.current()||a.cancelled)throw Error(reason);return mounted;
 }catch{return Object.freeze({kind:'recovery',reason});}
}
export function createIdentifiedDentResume(dentRepo:IdentifiedDentRepository,massifRepo:IdentifiedMassifRepository,host:CanonicalAlpineHost,options:Pick<Options,'codec'|'urls'|'timeout'>={}){
 if(!isIdentifiedDentRepository(dentRepo)||!isIdentifiedMassifRepository(massifRepo)||!identifiedReposShareCatalogue(dentRepo,massifRepo)||!isCanonicalAlpineHost(host))throw Error('Reprise Dent identifiée non émise.');
 const ownership=createAdventureOwnership(),codec=options.codec??legacyExpeditionCodec,stageOptions={urls:options.urls,timeout:options.timeout};
 let pending:ResumeAttempt|undefined,active:{attempt:ResumeAttempt;owner:MountedIdentifiedDentOwner}|undefined;
 const refused=(reason:string):DentMountOutcome=>Object.freeze({kind:'refused',reason});
 async function open(selected:unknown,explicit:boolean):Promise<DentMountOutcome>{
  if(explicit!==true||pending||resumeReservations.has(host))return refused('not-current');
  let expected:SealedPair,identity:Identity;
  try{
   if(!sameIdentifiedPair(selected,selected))return refused('selection');
   const copy=structuredClone(selected) as SealedPair;
   if(!sameIdentifiedPair(copy,selected))return refused('selection');
   expected=Object.freeze({...copy,primarySeal:Object.freeze({...copy.primarySeal}),backupSeal:Object.freeze({...copy.backupSeal})});
   const parsed=parseIdentityEnvelope(expected.primary,'dent');if(parsed.kind!=='identified'||parsed.identity.stageId!==expected.id||expected.origin!=='avent-'+parsed.identity.adventureId)return refused('selection');identity=parsed.identity;
  }catch{return refused('selection');}
  if(pending||resumeReservations.has(host))return refused('not-current');
  const a:ResumeAttempt={origin:'resume',dentRepo,massifRepo,host,codec,active:true,cancelled:false};pending=a;resumeReservations.set(host,a);
  let installed=false,reason='lease';
  try{
   const lease=await ownership.acquire(identity.adventureId);if(!lease)return refused(reason);
   const h:Handoff={phase:'preparing',identity,row:expected,lease,writerRef:Object.freeze({}),consumed:false};a.handoff=h;
   const beforeClaim=()=>retainedTarget(a)&&!a.cancelled&&lease.current()&&lease.slot()===null;
   reason='target-routes';if(!beforeClaim())throw Error(reason);
   // Exact stable lookup supplies the independently decoded actual session.
   const observed=await dentRepo.lookup(identity.adventureId);
   if(!beforeClaim()||observed.kind!=='stable'||!sameIdentity(observed.identity,identity)||!sameIdentifiedPair(observed.row,expected))throw Error(reason);
   const subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:observed.session});
   const facts=captureFrozenNativeFacts(subject.session);if(!facts)throw Error('native-graph');
   const candidate:Candidate={subject,identity,raw:expected.primary,witness:Object.freeze({...candidateWitness(subject.session),facts}),invalid:false};a.candidate=candidate;h.row=observed.row;
   reason='target-claim';const claim=lease.claim(identity.stageId,subject.session,h.writerRef);if(!claim)throw Error(reason);h.claim=claim;
   const r=await installFreshDent(a,h,stageOptions);if(r.kind!=='mounted'){reason=r.reason;throw Error(reason);}
   // Cancellation remains valid across the installer await.
   reason='post-install-authority';if(!r.owner.current()||a.cancelled)throw Error(reason);
   active={attempt:a,owner:r.owner};installed=true;return r;
  }catch{return Object.freeze({kind:'recovery',reason});}finally{
   if(!installed){if(a.handoff)await retireMount(a,a.handoff);else clearTarget(a);}
   if(pending===a)pending=undefined;
  }
 }
 function cancel(){const a=pending;if(!a)return;a.cancelled=true;a.handoff?.claim?.retire();disposeCandidate(a);}
 function invalidatePage(){cancel();ownership.invalidatePage();if(active)void active.owner.abandon().catch(()=>{});}
 return Object.freeze({open,cancel,invalidatePage,current:()=>active&&retainedTarget(active.attempt)?inspectMountedIdentifiedDent(active.owner):null});
}
/** Dent-only return is a structural, retained native cut rather than a
 * local interaction that would invalidate the source stage. No new Massif,
 * slot, or mutable caller-issued persistence token is created. */
export function createIdentifiedDentReturn(owner:unknown,options:Pick<Options,'urls'|'timeout'>={}){
 if(!reference(owner))return null;const original=mountedOwners.get(owner),source=original?.handoff,oldCandidate=original?.candidate;
 if(!original||!source||!oldCandidate||inspectMountedIdentifiedDent(owner)!==owner||latestMountedDentByLease.get(source.lease)!==owner||selectedNativeDentTravel(oldCandidate.subject.session)!=='return-goulet')return null;
 const a=original,h=source,sourceOwner=owner as MountedIdentifiedDentOwner,session=oldCandidate.subject.session,claim=h.claim!,lease=h.lease,host=a.host;
 let phase:'offered'|'held'|'cutting'|'published'|'ended'='offered',cancelled=false,pageDead=false,job:Promise<DentMountOutcome>|undefined,cleanup:Promise<boolean>|undefined;
 let target:ResumeAttempt|undefined,targetHandoff:Handoff|undefined;
 const refused=(reason:string):DentMountOutcome=>Object.freeze({kind:'refused',reason});
 const recovery=(reason:string):DentMountOutcome=>Object.freeze({kind:'recovery',reason});
 function confirm(explicit:boolean):Promise<DentMountOutcome>{
  if(job&&phase!=='published'&&phase!=='ended')return job;
  if(explicit!==true||phase!=='offered'||cancelled||inspectMountedIdentifiedDent(owner)!==owner||selectedNativeDentTravel(session)!=='return-goulet')return Promise.resolve(refused('not-current'));
  const token=Object.freeze({}),row=h.row,frame=h.frame,nonce=h.nonce;h.closing=token;phase='held';
  let checking=false,revoked=false,ticket:object|undefined,attempted=false,acknowledged:SealedPair|undefined;
  const sourceExact=()=>!revoked&&!pageDead&&phase==='held'&&mountedOwners.get(sourceOwner)===a&&h.phase==='active'&&!h.invalid&&h.closing===token&&!h.busy&&h.claim===claim&&h.row===row&&h.frame===frame&&h.nonce===nonce&&mountNativeCurrent(a)&&selectedNativeDentTravel(session)==='return-goulet';
  const held=(deep=true)=>{if(checking)return false;checking=true;try{if(sourceExact()&&presentedMountCurrent(a,deep)&&sourceExact())return true;}catch{}finally{checking=false;}revoked=true;return false;};
  const sourceCodec:ExpeditionCodecProvider=()=>{if(!held(false))throw Error('Source Dent périmée');const opts=targetCodec(a,false);if(!held(false))throw Error('Source Dent périmée');return opts;};
  const disposeTarget=()=>{if(target)disposeCandidate(target);};
  async function fail(reason:string):Promise<DentMountOutcome>{
   attempted=attempted||!!ticket&&mountedSaves.get(ticket)?.begun===true;
   // An actually attempted or uncertain write can never thaw its old owner.
   if(!attempted&&!pageDead&&phase==='held'&&held()&&await claim.run(live=>exactRoutes(a,h,()=>live()&&held()))===true&&held()){
    disposeTarget();h.closing=undefined;revoked=true;phase='ended';return refused(reason);
   }
   phase='ended';revoked=true;h.invalid=true;
   if(targetHandoff&&target)await retireMount(target,targetHandoff);
   else {disposeTarget();if(h.phase!=='transferred')await retireMount(a,h);else {lease.retire();await lease.releaseAfterRetire();}}
   return acknowledged?Object.freeze({kind:'recovery',reason,row:acknowledged}):recovery(reason);
  }
  async function execute():Promise<DentMountOutcome>{
   let reason='source-authority';
   try{
    if(!held()||cancelled)return await fail(reason);
    const raw=saveIdentifiedExpedition(session,sourceCodec);if(!held()||cancelled)return await fail(reason);
    reason='native-replay';const targetRaw=replayIdentifiedDentTravel(raw,'return-goulet',sourceCodec);if(!targetRaw||!held()||cancelled)return await fail(reason);
    const decoded=readIdentifiedDentSave(targetRaw,sourceCodec);if(decoded.kind!=='composite'||!held()||cancelled||!sameIdentity(identityOf(decoded.session),h.identity))return await fail(reason);
    const subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:decoded.session});
    const facts=captureFrozenNativeFacts(subject.session);if(!facts)return await fail('target-native-graph');
    const candidate:Candidate={subject,identity:h.identity,raw:targetRaw,witness:Object.freeze({...candidateWitness(subject.session),facts}),invalid:false};
    const next:ResumeAttempt={origin:'resume',dentRepo:a.dentRepo,massifRepo:a.massifRepo,host,codec:a.codec,active:true,cancelled:false,candidate};target=next;
    const candidateExact=(deep=true)=>!cancelled&&held(deep)&&candidateNativeCurrent(candidate)&&held(deep);
    const candidateOwner=()=>phase==='held'?candidateExact():phase==='cutting'||phase==='published'?(next.handoff?.phase==='preparing'?resumeCandidateCurrent(next):renderCurrent(next)):false;
    const candidateCodec:ExpeditionCodecProvider=()=>{if(phase==='held'){if(!candidateExact(false))throw Error('Destination Dent périmée');return sourceCodec();}return next.handoff?.phase==='preparing'?resumeCodec(next):targetCodec(next);};
    // Prepare the actual destination geometry offstage while the source
    // renderer still has its genuine old frame. Shared owned gear is
    // qualified by the real canonical host after its source is retired.
    reason='target-static';const stage=createIdentifiedDentStaticStage(host.scene,()=>candidateOwner()?subject:null,candidateCodec,options);candidate.stage=stage;
    const receipt=await stage.prepare();if(!receipt||!candidateExact()||!stage.valid(receipt)||!identifiedDentStaticReceiptCurrent(stage,receipt))return await fail(reason);candidate.stageReceipt=receipt;
    const guard=(deep=true)=>candidateExact(deep)&&identifiedDentStaticReceiptCurrent(stage,receipt)&&candidateExact(deep);
    if(!guard()||cancelled)return await fail(reason);
    reason='travel-revision';ticket=Object.freeze({});const view:MountedDentTravelInspection=Object.freeze({kind:'travel',command:'return-goulet',owner:sourceOwner,repo:a.dentRepo,massifRepo:a.massifRepo,identity:h.identity,row,raw:targetRaw,sourceRaw:raw,session:subject.session,sourceSession:session,claim,lease,writerRef:h.writerRef,current:()=>guard(),codecCurrent:()=>guard(false)});mountedSaves.set(ticket,{view,begun:false,checking:false});
    const committed=await a.dentRepo.reviseMounted(ticket);attempted=mountedSaves.get(ticket)?.begun===true;
    if(committed.kind!=='committed')return await fail(committed.reason);
    if(!attempted||!guard())return await fail('travel-authority');
    const ack=consumeCommittedDentRevision(committed,ticket,a.dentRepo);
    if(!ack||ack.kind!=='travel'||ack.command!==view.command||ack.owner!==sourceOwner||ack.session!==subject.session||ack.sourceSession!==session||!sameIdentity(ack.identity,h.identity)||!sameIdentifiedPair(ack.previous,row)||!sameIdentifiedPair(ack.row,committed.row)||ack.row.primary!==targetRaw||!guard())return await fail('travel-ack');
    // Persistence committed exactly once. The old stage becomes terminal
    // before acquiring a new stage claim under the very same adventure lease.
    acknowledged=ack.row;reason='source-retirement';phase='cutting';h.phase='transferred';h.closing=undefined;revoked=true;
    let retired=true;try{h.model?.retire();if(h.model?.modelCurrent())retired=false;}catch{retired=false;}
    if(!disposeCandidate(a))retired=false;claim.retire();if(!await claim.drain())retired=false;
    clearTarget(a);
    if(!retired||cancelled||pageDead||!lease.current()||lease.slot()!==null||resumeReservations.has(host)||!candidateNativeCurrent(candidate))return await fail(reason);
    const nextHand:Handoff={phase:'preparing',identity:h.identity,row:ack.row,lease,writerRef:Object.freeze({}),consumed:true};next.handoff=nextHand;targetHandoff=nextHand;resumeReservations.set(host,next);
    const nextClaim=lease.claim(h.identity.stageId,subject.session,nextHand.writerRef);if(!nextClaim||!lease.current()||pageDead||cancelled)return await fail('target-claim');nextHand.claim=nextClaim;
    const mounted=await installFreshDent(next,nextHand,options);
    if(mounted.kind!=='mounted')return await fail(mounted.reason);
    if(cancelled||pageDead||!mounted.owner.current())return await fail('post-install-authority');
    phase='published';return mounted;
   }catch{return await fail(reason);}finally{if(ticket)mountedSaves.delete(ticket);}
  }
  job=Promise.resolve().then(execute);return job;
 }
 async function cancel(){if(phase==='offered'){phase='ended';cancelled=true;return;}if(phase==='held'||phase==='cutting'){cancelled=true;await job;}}
 function invalidatePage():Promise<boolean>{
  // An old completed offer cannot invalidate the new owner. Only this
  // actual held/cutting reservation can synchronously revoke its lease.
  if(phase!=='held'&&phase!=='cutting')return Promise.resolve(false);
  if(cleanup)return cleanup;pageDead=cancelled=true;lease.retire();
  cleanup=(async()=>{if(target&&targetHandoff){target.cancelled=true;return retireMount(target,targetHandoff);}if(h.phase!=='transferred')return retireMount(a,h);return lease.releaseAfterRetire();})();
  return cleanup;
 }
 return Object.freeze({confirm,cancel,invalidatePage});
}
/** Ordinary play belongs to the same Dent pair and UUID; no physical slot
 * is acquired. Only the genuine mounted dormant stage and the actual
 * renderer can issue a borrowed handle. */
type BorrowedDentState={owner:BorrowedIdentifiedDentOwner;session:ExpeditionSession;core:ExpeditionSession['cloches'];world:ExpeditionSession['cloches']['world'];identity:Identity;lease:OwnerLease;claim:StageClaim;writerRef:object;row:SealedPair;repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;host:CanonicalAlpineHost;renderer:IdentifiedOrdinaryRenderCheckpoint;binding:IdentifiedOrdinaryRenderBinding;rendererCurrent:()=>boolean;pageCurrent:()=>boolean;provider:ExpeditionCodecProvider;retired:boolean;invalid:boolean;busy?:object;closing?:object;saveJob?:Promise<DentMountedSaveOutcome>;closingPrior?:Promise<DentMountedSaveOutcome>;closeJob?:Promise<DentMountedCloseOutcome>;retirement?:Promise<boolean>;returnCut?:{pending:boolean;cancel:()=>Promise<boolean>}};
const borrowedDentOwners=new WeakMap<object,BorrowedDentState>(),latestBorrowedDentByLease=new WeakMap<OwnerLease,BorrowedIdentifiedDentOwner>();
function borrowedDentCurrent(a:BorrowedDentState){try{
 const exact=()=>!a.retired&&!a.invalid&&borrowedDentOwners.get(a.owner)===a&&latestBorrowedDentByLease.get(a.lease)===a.owner&&a.owner.session===a.session&&a.session.cloches===a.core&&a.core.world===a.world&&sameIdentity(identityOf(a.session),a.identity)&&a.identity.stage==='dent'&&a.lease.current()&&a.lease.slot()===null&&claimBelongsToLease(a.claim,a.lease)&&a.claim.matches(a.identity.stageId,a.session,a.writerRef)&&!!presentationNativeAlpineBorrowable(a.session)&&!a.session.massif;
 return exact()&&a.pageCurrent()&&a.rendererCurrent()&&exact();
 }catch{return false;}}
export function inspectBorrowedIdentifiedDent(owner:unknown):BorrowedIdentifiedDentOwner|null{
 const a=reference(owner)?borrowedDentOwners.get(owner):undefined;return a&&borrowedDentCurrent(a)?a.owner:null;
}
async function readExactDent(a:{identity:Identity;row:SealedPair;repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository},guard:()=>boolean){
 try{if(!guard())return false;const d=await a.repo.lookup(a.identity.adventureId);if(d.kind!=='stable'||!sameIdentity(d.identity,a.identity)||!sameIdentifiedPair(d.row,a.row)||!guard())return false;const sister=await a.massifRepo.lookup(a.identity.adventureId);if(sister.kind!=='absent'||!guard())return false;const again=await a.repo.lookup(a.identity.adventureId);return again.kind==='stable'&&sameIdentity(again.identity,a.identity)&&sameIdentifiedPair(again.row,a.row)&&guard();}catch{return false;}
}
function retireBorrowedDent(a:BorrowedDentState):Promise<boolean>{
 if(a.retired||latestBorrowedDentByLease.get(a.lease)!==a.owner||borrowedDentOwners.get(a.owner)!==a)return Promise.resolve(false);
 a.retired=true;latestBorrowedDentByLease.delete(a.lease);borrowedDentOwners.delete(a.owner);a.claim.retire();a.lease.retire();
 let display=true;try{a.renderer.retire(a.binding);}catch{display=false;}
 a.retirement=(async()=>{try{return await a.lease.releaseAfterRetire()&&display;}catch{return false;}})();return a.retirement;
}
function invalidateBorrowedDentPage(a:BorrowedDentState):Promise<boolean>{
 if(a.retired&&a.returnCut?.pending)return a.returnCut.cancel();
 return retireBorrowedDent(a);
}
function saveBorrowedDent(a:BorrowedDentState,closeToken?:object):Promise<DentMountedSaveOutcome>{
 const refused=(reason:string):DentMountedSaveOutcome=>Object.freeze({kind:'refused',reason});
 if(a.retired||a.invalid||a.busy||a.closing!==closeToken||borrowedDentOwners.get(a.owner)!==a||latestBorrowedDentByLease.get(a.lease)!==a.owner)return Promise.resolve(refused('not-current'));
 const token=Object.freeze({}),owner=a.owner,row=a.row,session=a.session;let ticket:object|undefined,proof:IdentifiedOrdinaryRenderReceipt|null=null;
 a.busy=token;const facts=captureFrozenNativeFacts(session);
 let settle!:(out:DentMountedSaveOutcome)=>void;const job=new Promise<DentMountedSaveOutcome>(resolve=>{settle=resolve;});a.saveJob=job;
 let revoked=false,checking=false;
 const owned=()=>!revoked&&a.busy===token&&a.saveJob===job&&a.owner===owner&&a.row===row&&a.session===session&&(a.closing===closeToken||closeToken===undefined&&a.closing!==undefined&&a.closingPrior===job)&&!!facts?.()&&borrowedDentCurrent(a)&&!!facts?.();
 const admission=(frame:boolean)=>{if(checking)return null;checking=true;try{
  const exact=()=>owned()&&(!frame||!!proof&&a.renderer.current(a.binding,proof))&&owned();
  if(exact()){const e=a.provider(),ready=a.world.j6?.version!==2||e.j6LiveLabCodec===true;if(ready&&exact())return e;}
 }catch{}finally{checking=false;}revoked=true;return null;};
 const current=()=>!!admission(true),codec:ExpeditionCodecProvider=()=>{const e=admission(true);if(!e)throw Error('Carnet Dent périmé');return e;};
 const recovery=(reason:string):DentMountedSaveOutcome=>Object.freeze({kind:'recovery',reason});
 const execute=async():Promise<DentMountedSaveOutcome>=>{try{
  if(!facts||!admission(false))return recovery('authority');proof=await a.renderer.prepare(a.binding);if(!proof||!current())return recovery('presentation');
  const raw=saveIdentifiedExpedition(session,codec);if(!current())return recovery('authority');
  ticket=Object.freeze({});const view:MountedDentSaveInspection=Object.freeze({kind:'save',owner,repo:a.repo,massifRepo:a.massifRepo,identity:a.identity,row,raw,session,sourceSession:session,claim:a.claim,lease:a.lease,writerRef:a.writerRef,current,codecCurrent:current});
  mountedSaves.set(ticket,{view,begun:false,checking:false});const result=await a.repo.reviseMounted(ticket);if(result.kind!=='committed')return recovery(result.reason);
  if(!current())return recovery('authority');const ack=consumeCommittedDentRevision(result,ticket,a.repo);
  if(!ack||ack.kind!=='save'||ack.owner!==owner||ack.session!==session||ack.sourceSession!==session||!sameIdentifiedPair(ack.previous,row)||!sameIdentity(ack.identity,a.identity)||!sameIdentifiedPair(ack.row,result.row)||ack.row.primary!==raw||!current())return recovery('ack');
  return Object.freeze({kind:ack.unchanged?'unchanged':'saved',row:ack.row});
 }catch{return recovery('error');}};
 const finish=(out:DentMountedSaveOutcome)=>{
  try{if(out.kind==='saved'||out.kind==='unchanged'){if(!current())out=recovery('authority');else a.row=out.row;}}
  catch{out=recovery('authority');}
  finally{if(ticket)mountedSaves.delete(ticket);if(out.kind==='recovery'){a.invalid=true;if(!a.retired&&latestBorrowedDentByLease.get(a.lease)===owner)try{a.renderer.invalidate();}catch{}}if(a.busy===token)a.busy=undefined;if(a.saveJob===job)a.saveJob=undefined;}
  settle(out);
 };
 void execute().then(finish,()=>finish(recovery('error')));return job;
}
function closeBorrowedDent(a:BorrowedDentState):Promise<DentMountedCloseOutcome>{
 if(a.closeJob)return a.closeJob;if(a.invalid)return Promise.resolve(Object.freeze({kind:'recovery',reason:'authority'}));
 if(a.retired||a.closing||a.busy&&!a.saveJob||borrowedDentOwners.get(a.owner)!==a||latestBorrowedDentByLease.get(a.lease)!==a.owner)return Promise.resolve(Object.freeze({kind:'refused',reason:'not-current'}));
 const token=Object.freeze({}),pending=a.saveJob;a.closing=token;a.closingPrior=pending;
 const recovery=(reason:string):DentMountedCloseOutcome=>{a.invalid=true;return Object.freeze({kind:'recovery',reason});};const current=()=>a.closing===token&&borrowedDentCurrent(a);
 const execute=async():Promise<DentMountedCloseOutcome>=>{try{if(pending){const saved=await pending;if('reason'in saved)return recovery(saved.reason);}if(!current())return recovery('authority');const final=await saveBorrowedDent(a,token);if('reason'in final)return recovery(final.reason);if(!current()||a.row!==final.row)return recovery('ack');const row=final.row;if(!await retireBorrowedDent(a))return recovery('release');return Object.freeze({kind:'closed',row});}
 catch{return recovery('error');}finally{if(a.closing===token){a.closing=undefined;a.closingPrior=undefined;}}};
 const job=Promise.resolve().then(execute);a.closeJob=job;return job;
}
type DentOrdinaryBorrowOutcome=Readonly<{kind:'borrowed';owner:BorrowedIdentifiedDentOwner}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
export function createIdentifiedDentOrdinaryBorrow(owner:unknown,renderer:unknown){
 if(!reference(owner))return null;const original=mountedOwners.get(owner),source=original?.handoff,c=original?.candidate;
 if(!original||!source||!c||inspectMountedIdentifiedDent(owner)!==owner||latestMountedDentByLease.get(source.lease)!==owner||!presentationNativeAlpineBorrowable(c.subject.session)||c.subject.session.massif)return null;
 const a=original,h=source,sourceOwner=owner as MountedIdentifiedDentOwner,session=c.subject.session,core=session.cloches,world=core.world,lease=h.lease,claim=h.claim!,host=a.host,identity=h.identity;
 let phase:'offered'|'held'|'retiring'|'published'|'ended'='offered',cancelled=false,pageDead=false,job:Promise<DentOrdinaryBorrowOutcome>|undefined,newClaim:StageClaim|undefined,port:IdentifiedOrdinaryRenderCheckpoint|undefined,binding:IdentifiedOrdinaryRenderBinding|undefined;
 const refused=(reason:string):DentOrdinaryBorrowOutcome=>Object.freeze({kind:'refused',reason});
 function confirm(explicit:boolean):Promise<DentOrdinaryBorrowOutcome>{
  if(job&&phase!=='published'&&phase!=='ended')return job;
  if(explicit!==true||phase!=='offered'||cancelled||inspectMountedIdentifiedDent(owner)!==owner||!presentationNativeAlpineBorrowable(session))return Promise.resolve(refused('not-current'));
  const token=Object.freeze({}),row=h.row;phase='held';h.closing=token;let revoked=false;
  const sourceExact=()=>!revoked&&!pageDead&&phase==='held'&&!h.invalid&&h.phase==='active'&&h.closing===token&&!h.busy&&latestMountedDentByLease.get(lease)===sourceOwner&&h.row===row&&h.claim===claim&&mountNativeCurrent(a)&&session.cloches===core&&core.world===world&&!!presentationNativeAlpineBorrowable(session);
  const held=(deep=true)=>{try{if(sourceExact()&&presentedMountCurrent(a,deep)&&sourceExact())return true;}catch{}revoked=true;return false;};
  const sourceCodec:ExpeditionCodecProvider=()=>{if(!held(false))throw Error('Source Dent périmée');const e=targetCodec(a,false);if(!held(false))throw Error('Source Dent périmée');return e;};
  async function recover(reason:string):Promise<DentOrdinaryBorrowOutcome>{
   if(phase==='held'){h.invalid=true;await retireMount(a,h);}else{try{if(binding)port?.retire(binding);newClaim?.retire();lease.retire();await lease.releaseAfterRetire();}catch{}}
   phase='ended';return Object.freeze({kind:'recovery',reason});
  }
  async function decline(reason:string):Promise<DentOrdinaryBorrowOutcome>{if(phase==='held'&&!pageDead&&held()&&await claim.run(live=>exactRoutes(a,h,()=>live()&&held()))===true&&held()){h.closing=undefined;revoked=true;phase='ended';return refused(reason);}return recover(reason);}
  const execute=async():Promise<DentOrdinaryBorrowOutcome>=>{let reason='source-authority';try{
   if(!held()||cancelled)return await decline(reason);
   const {isIdentifiedOrdinaryCheckpointForHost}=await import('./render.ts');if(cancelled)return await decline('cancelled');if(!isIdentifiedOrdinaryCheckpointForHost(renderer,host))return await decline('renderer');port=renderer;
   const exactRaw=saveIdentifiedExpedition(session,sourceCodec);if(!held()||cancelled)return await decline(reason);if(exactRaw!==row.primary)return await decline('source-dirty');
   reason='source-routes';if(await claim.run(live=>exactRoutes(a,h,()=>live()&&held()))!==true||!held()||cancelled)return await decline(reason);
   const facts=captureFrozenNativeFacts(session);if(!facts||!facts()||!held()||cancelled)return await decline('source-facts');
   reason='source-retirement';phase='retiring';h.phase='transferred';h.closing=undefined;revoked=true;
   let retired=true;try{h.model?.retire();if(h.model?.modelCurrent())retired=false;}catch{retired=false;}if(!disposeCandidate(a))retired=false;claim.retire();if(!await claim.drain())retired=false;clearTarget(a);
   let targetRevoked=false;const retainedBase=()=>!targetRevoked&&phase==='retiring'&&!pageDead&&!cancelled&&lease.current()&&lease.slot()===null&&isIdentifiedOrdinaryCheckpointForHost(port,host)&&session.cloches===core&&core.world===world&&sameIdentity(identityOf(session),identity)&&facts()&&!!presentationNativeAlpineBorrowable(session);
   const retained=()=>{try{if(retainedBase()){const e=a.codec(),ready=world.j6?.version!==2||e.j6LiveLabCodec===true;if(ready&&retainedBase())return true;}}catch{}targetRevoked=true;return false;};
   if(!retired||claim.current()||!retained())return recover(reason);
   const writerRef=Object.freeze({});newClaim=lease.claim(identity.stageId,session,writerRef)??undefined;if(!newClaim||!retained())return recover('target-claim');const targetClaim=newClaim;
   const exactBinding:IdentifiedOrdinaryRenderBinding=Object.freeze({session,identity,lease,claim:targetClaim,writerRef});binding=exactBinding;
   const target=()=>retained()&&claimBelongsToLease(targetClaim,lease)&&targetClaim.matches(identity.stageId,session,writerRef);
   let proof:IdentifiedOrdinaryRenderReceipt|null=null;const routes={identity,row,repo:a.dentRepo,massifRepo:a.massifRepo};
   reason='first-draw';const mounted=await targetClaim.run(async live=>{const current=()=>live()&&target();if(!current())return false;proof=await port!.prepare(exactBinding);if(!proof||!current()||!port!.current(exactBinding,proof)||!current())return false;reason='post-draw-routes';return readExactDent(routes,()=>current()&&!!proof&&port!.current(exactBinding,proof)&&current());});
   if(mounted!==true||!proof||!target()||!port.current(exactBinding,proof)||!target())return recover(reason);
   let state!:BorrowedDentState;const borrowed:BorrowedIdentifiedDentOwner=Object.freeze({stage:'dent',identity,get row(){return state.row;},session,lease,claim:targetClaim,writerRef,repo:a.dentRepo,massifRepo:a.massifRepo,current:()=>borrowedDentCurrent(state),busy:()=>!!state.busy||!!state.closing,save:()=>saveBorrowedDent(state),close:()=>closeBorrowedDent(state),abandon:()=>retireBorrowedDent(state),invalidatePage:()=>invalidateBorrowedDentPage(state)});
   const actualRenderer=port;state={owner:borrowed,session,core,world,identity,lease,claim:targetClaim,writerRef,row,repo:a.dentRepo,massifRepo:a.massifRepo,host,renderer:actualRenderer,binding:exactBinding,rendererCurrent:()=>isIdentifiedOrdinaryCheckpointForHost(actualRenderer,host),pageCurrent:()=>!pageDead&&!a.cancelled,provider:a.codec,retired:false,invalid:false};
   borrowedDentOwners.set(borrowed,state);latestBorrowedDentByLease.set(lease,borrowed);
   if(!borrowedDentCurrent(state)||!port.current(exactBinding,proof)||!target()){await retireBorrowedDent(state);phase='ended';return Object.freeze({kind:'recovery',reason:'post-install-authority'});}
   phase='published';return Object.freeze({kind:'borrowed',owner:borrowed});
  }catch{return phase==='held'?await decline(reason):await recover(reason);}};
  job=Promise.resolve().then(execute);return job;
 }
 async function cancel(){if(phase==='published'||phase==='ended')return false;if(phase==='offered'){phase='ended';cancelled=true;return true;}cancelled=true;return (await job)?.kind==='refused';}
 async function invalidatePage(){if(phase!=='held'&&phase!=='retiring')return false;pageDead=cancelled=true;if(phase==='held'&&latestMountedDentByLease.get(lease)===sourceOwner){h.invalid=true;lease.retire();void retireMount(a,h).catch(()=>{});}else if(phase==='retiring'){try{if(binding)port?.retire(binding);newClaim?.retire();lease.retire();}catch{}}await job;return !lease.current();}
 return Object.freeze({confirm,cancel,invalidatePage});
}
/** Genuine ordinary borrower takes the native passage on a detached clone,
 * commits its exact successor into the same Dent pair, and cuts to the
 * canonical Dent owner under the retained adventure lease. */
export function createBorrowedIdentifiedDentReturn(owner:unknown,options:Pick<Options,'urls'|'timeout'>={}){
 if(!reference(owner))return null;const original=borrowedDentOwners.get(owner);
 if(!original||original.owner!==owner||!borrowedDentCurrent(original)||original.busy||original.closing||selectedNativeDentTravel(original.session)!=='enter-dent')return null;
 const a=original,session=a.session,lease=a.lease,claim=a.claim,host=a.host;
 let phase:'offered'|'held'|'cutting'|'published'|'ended'='offered',cancelled=false,pageDead=false,job:Promise<DentMountOutcome>|undefined,cleanup:Promise<boolean>|undefined,target:ResumeAttempt|undefined,targetHandoff:Handoff|undefined;
 const refused=(reason:string):DentMountOutcome=>Object.freeze({kind:'refused',reason});
 function confirm(explicit:boolean):Promise<DentMountOutcome>{
  if(job&&phase!=='published'&&phase!=='ended')return job;
  if(explicit!==true||phase!=='offered'||cancelled||!borrowedDentCurrent(a)||a.busy||a.closing||selectedNativeDentTravel(session)!=='enter-dent')return Promise.resolve(refused('not-current'));
  const token=Object.freeze({}),row=a.row;a.busy=token;phase='held';const facts=captureFrozenNativeFacts(session);
  let revoked=false,checking=false,proof:IdentifiedOrdinaryRenderReceipt|null=null,ticket:object|undefined,attempted=false,acknowledged:SealedPair|undefined;
  const exact=()=>!revoked&&!pageDead&&phase==='held'&&a.busy===token&&!a.closing&&a.row===row&&a.claim===claim&&!!facts?.()&&borrowedDentCurrent(a)&&!!facts?.()&&selectedNativeDentTravel(session)==='enter-dent';
  const admission=(frame:boolean)=>{if(checking)return null;checking=true;try{const held=()=>exact()&&(!frame||!!proof&&a.renderer.current(a.binding,proof))&&exact();if(held()){const e=a.provider(),ready=a.world.j6?.version!==2||e.j6LiveLabCodec===true;if(ready&&held())return e;}}catch{}finally{checking=false;}revoked=true;return null;};
  const sourceCurrent=()=>!!admission(true),sourceCodec:ExpeditionCodecProvider=()=>{const e=admission(true);if(!e)throw Error('Source Dent périmée');return e;};
  async function fail(reason:string):Promise<DentMountOutcome>{
   attempted=attempted||!!ticket&&mountedSaves.get(ticket)?.begun===true;
   if(!attempted&&!pageDead&&phase==='held'&&sourceCurrent()&&await claim.run(live=>readExactDent(a,()=>live()&&sourceCurrent()))===true&&sourceCurrent()){
    if(target)disposeCandidate(target);a.busy=undefined;revoked=true;phase='ended';return refused(reason);
   }
   phase='ended';revoked=true;a.invalid=true;if(targetHandoff&&target)await retireMount(target,targetHandoff);else{if(target)disposeCandidate(target);if(!a.retired)await retireBorrowedDent(a);else{lease.retire();await lease.releaseAfterRetire();}}
   if(a.returnCut)a.returnCut.pending=false;return Object.freeze({kind:'recovery',reason,...(acknowledged?{row:acknowledged}:{})});
  }
  async function execute():Promise<DentMountOutcome>{
   let reason='source-authority';try{
    if(!facts||!admission(false)||cancelled)return await fail(reason);
    proof=await a.renderer.prepare(a.binding);if(!proof||!sourceCurrent()||cancelled)return await fail('source-presentation');
    const raw=saveIdentifiedExpedition(session,sourceCodec);if(!sourceCurrent()||cancelled)return await fail(reason);
    reason='native-replay';const targetRaw=replayIdentifiedDentTravel(raw,'enter-dent',sourceCodec);if(!targetRaw||!sourceCurrent()||cancelled)return await fail(reason);
    const decoded=readIdentifiedDentSave(targetRaw,sourceCodec);if(decoded.kind!=='composite'||!sameIdentity(identityOf(decoded.session),a.identity)||!sourceCurrent()||cancelled)return await fail(reason);
    const subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:decoded.session}),native=captureFrozenNativeFacts(subject.session);if(!native)return await fail('target-native-graph');
    const candidate:Candidate={subject,identity:a.identity,raw:targetRaw,witness:Object.freeze({...candidateWitness(subject.session),facts:native}),invalid:false};
    const next:ResumeAttempt={origin:'resume',dentRepo:a.repo,massifRepo:a.massifRepo,host,codec:a.provider,active:true,cancelled:false,candidate};target=next;
    const candidateExact=()=>!cancelled&&sourceCurrent()&&candidateNativeCurrent(candidate)&&sourceCurrent();
    const candidateOwner=()=>phase==='held'?candidateExact():phase==='cutting'||phase==='published'?(next.handoff?.phase==='preparing'?resumeCandidateCurrent(next):renderCurrent(next)):false;
    const candidateCodec:ExpeditionCodecProvider=()=>{if(phase==='held'){if(!candidateExact())throw Error('Destination Dent périmée');return sourceCodec();}return next.handoff?.phase==='preparing'?resumeCodec(next):targetCodec(next);};
    reason='target-static';const stage=createIdentifiedDentStaticStage(host.scene,()=>candidateOwner()?subject:null,candidateCodec,options);candidate.stage=stage;
    const receipt=await stage.prepare();if(!receipt||!candidateExact()||!stage.valid(receipt)||!identifiedDentStaticReceiptCurrent(stage,receipt))return await fail(reason);candidate.stageReceipt=receipt;
    const guard=()=>candidateExact()&&identifiedDentStaticReceiptCurrent(stage,receipt)&&candidateExact();
    if(!guard()||cancelled)return await fail(reason);
    reason='travel-revision';ticket=Object.freeze({});const view:MountedDentTravelInspection=Object.freeze({kind:'travel',command:'enter-dent',owner:a.owner,repo:a.repo,massifRepo:a.massifRepo,identity:a.identity,row,raw:targetRaw,sourceRaw:raw,session:subject.session,sourceSession:session,claim,lease,writerRef:a.writerRef,current:guard,codecCurrent:guard});mountedSaves.set(ticket,{view,begun:false,checking:false});
    const committed=await a.repo.reviseMounted(ticket);attempted=mountedSaves.get(ticket)?.begun===true;if(committed.kind!=='committed')return await fail(committed.reason);if(!attempted||!guard())return await fail('travel-authority');
    const ack=consumeCommittedDentRevision(committed,ticket,a.repo);if(!ack||ack.kind!=='travel'||ack.command!==view.command||ack.owner!==a.owner||ack.session!==subject.session||ack.sourceSession!==session||!sameIdentity(ack.identity,a.identity)||!sameIdentifiedPair(ack.previous,row)||!sameIdentifiedPair(ack.row,committed.row)||ack.row.primary!==targetRaw||!guard())return await fail('travel-ack');
    acknowledged=ack.row;reason='source-retirement';phase='cutting';revoked=true;a.retired=true;latestBorrowedDentByLease.delete(lease);borrowedDentOwners.delete(a.owner);a.returnCut={pending:true,cancel:invalidatePage};
    let retired=true;try{if(!a.renderer.retire(a.binding))retired=false;}catch{retired=false;}claim.retire();if(!await claim.drain())retired=false;
    if(!retired||cancelled||pageDead||!lease.current()||lease.slot()!==null||resumeReservations.has(host)||!candidateNativeCurrent(candidate))return await fail(reason);
    const h:Handoff={phase:'preparing',identity:a.identity,row:ack.row,lease,writerRef:Object.freeze({}),consumed:true};next.handoff=h;targetHandoff=h;resumeReservations.set(host,next);
    const nextClaim=lease.claim(a.identity.stageId,subject.session,h.writerRef);if(!nextClaim||!lease.current()||pageDead||cancelled)return await fail('target-claim');h.claim=nextClaim;
    const mounted=await installFreshDent(next,h,options);if(mounted.kind!=='mounted')return await fail(mounted.reason);if(cancelled||pageDead||!mounted.owner.current())return await fail('post-install-authority');
    a.returnCut.pending=false;phase='published';return mounted;
   }catch{return await fail(reason);}finally{if(ticket)mountedSaves.delete(ticket);}
  }
  job=Promise.resolve().then(execute);return job;
 }
 async function cancel(){if(phase==='offered'){phase='ended';cancelled=true;return;}if(phase==='held'||phase==='cutting'){cancelled=true;await job;}}
 function invalidatePage():Promise<boolean>{
  if(phase!=='held'&&phase!=='cutting')return Promise.resolve(false);if(cleanup)return cleanup;pageDead=cancelled=true;lease.retire();
  cleanup=(async()=>{if(target&&targetHandoff){target.cancelled=true;return retireMount(target,targetHandoff);}if(!a.retired)return retireBorrowedDent(a);return lease.releaseAfterRetire();})();return cleanup;
 }
 return Object.freeze({confirm,cancel,invalidatePage});
}
function refused(a:Attempt,reason:string):Outcome{return Object.freeze({kind:'refused',reason,checkpointAttempted:a.checkpointAttempted,checkpointed:a.checkpointed,sourceFrozen:a.gate.locked()});}

export function createIdentifiedDentPreparation(gate:Gate,dentRepo:IdentifiedDentRepository,massifRepo:IdentifiedMassifRepository,host:CanonicalAlpineHost,options:Options={}){
 if(!isIdentifiedOrdinaryGate(gate)||!isIdentifiedDentRepository(dentRepo)||!isIdentifiedMassifRepository(massifRepo)||!identifiedReposShareCatalogue(dentRepo,massifRepo)||!isCanonicalAlpineHost(host))throw Error('Préparation Dent identifiée non émise.');
 const codec=options.codec??legacyExpeditionCodec,ordinaryOptions=options.ordinaryEntryOptions??(()=>({})),j6=options.j6Enabled===true,stageOptions={urls:options.urls,timeout:options.timeout};
 return Object.freeze({offer(){
  try{
   if(gate.locked()||reservations.has(gate))return null;const selectedOwner=gate.host.current();if(!selectedOwner||selectedOwner.address.profile!==dentRepo.profile||!nativeDentPassage(expeditionSession(selectedOwner.session)))return null;
   const owner:IdentifiedOrdinaryOwner=selectedOwner;
   const a:Attempt={origin:'transfer',gate,owner,dentRepo,massifRepo,host,codec,options:ordinaryOptions,j6,active:true,cancelled:false,attempted:false,beginning:false,sourceInvalid:false,started:false,checkpointAttempted:false,checkpointed:false,frozen:false};reservations.set(gate,a);
   function cancel():Promise<void>{
    if(a.handoff?.phase==='active')return Promise.resolve();
    if(a.mountJob){a.cancelled=true;return a.mountJob.then(()=>undefined,()=>undefined);}
    a.cancelled=true;disposeCandidate(a);
    if(a.job&&!a.prepared)return a.job.then(()=>undefined,()=>undefined);
    if(!a.started){clear(a);return Promise.resolve();}
    if(a.attempted){clear(a);return Promise.resolve();}
    return owner.claim.run(()=>cleanup(a)).then(result=>{if(result===null){if(a.frozen)gate.quarantine();clear(a);}});
   }
   async function prepare(live:()=>boolean):Promise<Outcome>{
    let reason='source-not-current';let success=false;
    try{
     if(!live()||!selected(a))return refused(a,reason);
     reason='successor-not-absent';if(!await absent(a,()=>live()&&selected(a)))return refused(a,reason);
     // Native canonical requirement checked before changing the source. It is
     // legitimate to refuse a lexical import that needs an explicit new copy.
     reason='copie-canonique-requise';
     const before=saveIdentifiedClochesSession(owner.session,()=>entry(a)),parsed=parseIdentityEnvelope(before,'ordinary');
     if(parsed.kind!=='identified'||!sameIdentity(parsed.identity,owner.identity)||!deriveDentCopy(parsed.payload,true,codec).ok||!selected(a)||saveIdentifiedClochesSession(owner.session,()=>entry(a))!==before)return refused(a,reason);
     reason='freeze-failed';if(!gate.host.freeze(owner))return refused(a,reason);a.frozen=true;
     reason='source-not-qualified';const storage=localStorage,pair=actualPair(storage,owner),e=entry(a);
     if(!pair||!qualified(pair,owner,e,j6,before)||owner.writer.changed(storage)||!selected(a)||!gate.host.frozen(owner)||saveIdentifiedClochesSession(owner.session,()=>entry(a))!==before)return refused(a,reason);
     const generation=owner.writer.ackGeneration();a.checkpointAttempted=true;reason='checkpoint-refused';
     if(!gate.host.checkpoint(owner))return refused(a,reason);
     const ack=owner.writer.acknowledged(storage);if(!ack||ack.raw!==before||owner.writer.ackGeneration()!==generation+1)return refused(a,'checkpoint-not-acknowledged');
     a.source={storage,pair:Object.freeze({...ack}),generation:generation+1,stamp:saveClochesPayload(owner.session),world:owner.session.world,facts:owner.session.world.j6?.version===2?captureFrozenNativeFacts(owner.session):null};
     if(!sourceCurrent(a))return refused(a,'checkpoint-not-acknowledged');a.checkpointed=true;
     reason='checkpoint-proof';const proof=await proofOfOrdinary(a.source.pair,'primary');if(!live()||!sourceCurrent(a))return refused(a,reason);
     const target:Identity=Object.freeze({adventureId:owner.identity.adventureId,stage:'dent',stageId:stageIdFor(owner.identity.adventureId,'dent'),parent:Object.freeze({relation:'dent',adventureId:owner.identity.adventureId,stageId:owner.identity.stageId,evidence:proof})});
     if(!validateIdentity(target))return refused(a,reason);
     const ticket=Object.freeze({}) as DentTransitionTicket;a.ticket=ticket;tickets.set(ticket,a);
     a.ticketView=Object.freeze({identity:target,sourceIdentity:owner.identity,sourceRaw:before,sourcePair:a.source.pair,generation:a.source.generation,profile:owner.address.profile,owner,current:()=>!a.handoff?.consumed&&sourceCurrent(a)});
     reason='native-candidate';const prior=parseIdentityEnvelope(before,'ordinary');if(prior.kind!=='identified'||!sourceCurrent(a))return refused(a,reason);
     const derived=deriveDentCopy(prior.payload,true,codec);if(!derived.ok||!sourceCurrent(a)||saveClochesPayload(derived.session.cloches)!==a.source.stamp)return refused(a,reason);
     const raw=encodeIdentityEnvelope(target,saveExpeditionPayload(derived.session,codec));const native=readIdentifiedDentSave(raw,codec);
     if(native.kind!=='composite'||!sameIdentity(identityOf(native.session),target)||!sourceCurrent(a)||saveIdentifiedExpedition(native.session,codec)!==raw||!sourceCurrent(a))return refused(a,reason);
     const subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:native.session}),candidate:Candidate={subject,raw,identity:target,witness:candidateWitness(native.session),invalid:false};a.candidate=candidate;
     reason='model-preparation';const binding:IdentifiedDentTransferBinding=Object.freeze({kind:'identified-dent-transfer',source:owner,sourceRaw:before,subject,raw});candidate.binding=binding;bindings.set(binding,a);
     const stage=createIdentifiedDentStaticStage(host.scene,()=>stageCandidateCurrent(a)?subject:null,()=>stageCandidateCodec(a),stageOptions,candidate.witness.facts?binding:undefined);candidate.stage=stage;
     const [stageReceipt,modelReceipt]=await Promise.all([stage.prepare(),host.prepare(binding)]);
     if(!stageReceipt||!modelReceipt||!live())return refused(a,reason);
     candidate.stageReceipt=stageReceipt;candidate.modelReceipt=modelReceipt;if(!preparedCurrent(a))return refused(a,reason);
     reason='successor-not-absent';if(!await absent(a,()=>live()&&preparedCurrent(a)))return refused(a,reason);
     reason='model-preparation';if(candidate.witness.facts&&(!candidateCurrent(a,true)||!preparedPrivateCurrent(a)))return refused(a,reason);
     const prepared=Object.freeze({}) as PreparedDentReceipt;a.prepared=prepared;preparedReceipts.set(prepared,a);
     a.preparedView=Object.freeze({profile:owner.address.profile,identity:target,raw,session:subject.session,owner,dentRepo,massifRepo,current:()=>!a.handoff?.consumed&&preparedCurrent(a)});
     success=true;return Object.freeze({kind:'prepared',ticket,prepared,checkpointAttempted:true,checkpointed:true,sourceFrozen:true});
    }catch{return refused(a,reason);}finally{if(!success)await cleanup(a);}
   }
   function confirm(explicit:boolean):Promise<Outcome>{
    if(a.started)return Promise.resolve(refused(a,'not-current'));
    if(a.cancelled||!selected(a)){clear(a);return Promise.resolve(refused(a,'not-current'));}
    a.started=true;if(explicit!==true){clear(a);return Promise.resolve(refused(a,'declined'));}
    a.job=owner.claim.run(prepare).then(async result=>{if(!result){await cleanup(a);return refused(a,'source-retired');}return result.kind==='refused'?refused(a,result.reason):result;});return a.job;
   }
   return Object.freeze({cancel,confirm});
  }catch{return null;}
 }});
}
