/** Identified ordinary → Dent preparation and one-shot provisional mount.
 * Actual source checkpoint, native model admission, committed-row handoff and
 * first canonical presentation and limited native Dent step/save. No UI or legacy changes. */
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {isIdentifiedOrdinaryGate,type createIdentifiedOrdinaryGate,type IdentifiedOrdinaryOwner} from './identified-ordinary-writer.ts';
import {isIdentifiedDentRepository,isIdentifiedMassifRepository,identifiedReposShareCatalogue,type IdentifiedDentRepository,type IdentifiedMassifRepository,inspectCommittedDentGenesis,consumeCommittedDentGenesis,consumeCommittedDentRevision,sameIdentifiedPair,type SealedPair} from './adventure-pair-store.ts';
import {claimBelongsToLease,type OwnerLease,type StageClaim} from './adventure-ownership.ts';
import {readSlotAddress,type StorageProfile} from './adventure-storage.ts';
import type {SlotBytes} from './carnet-ecriture.ts';
import {readIdentifiedCarnetBytes,type WindowEntry} from './carnets-accueil.ts';
import {parseIdentityEnvelope,encodeIdentityEnvelope,proofOfOrdinary,stageIdFor,validateIdentity,type Identity} from './adventure-identity.ts';
import {identityOf,sameIdentity,saveIdentifiedClochesSession,saveClochesPayload,saveExpeditionPayload,readIdentifiedDentSave,saveIdentifiedExpedition} from './adventure-codec.ts';
import {deriveDentCopy} from './expedition-save.ts';
import {expeditionSession,stepExpeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {nativeDentPassage,interactNativeDent} from './expedition-dent.ts';
import type {Helm} from './navigation.ts';
import type {P} from './world.ts';
import {legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import {isCanonicalAlpineHost,identifiedDentPreparedModelCurrent,type CanonicalAlpineHost,type CanonicalCandidateSubject,type CanonicalAlpineClaim,type CanonicalRuntimeView,identifiedDentClaimedModelCurrent,presentedStageCurrent} from './canonical-alpine-host.ts';
import {createIdentifiedDentStaticStage,identifiedDentStaticReceiptCurrent,identifiedDentLiveFrameCurrent,type AlpineLiveLease} from './alpine-static-stage.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';

type Gate=ReturnType<typeof createIdentifiedOrdinaryGate>;
type Stage=ReturnType<typeof createIdentifiedDentStaticStage>;
type StageReceipt=NonNullable<Awaited<ReturnType<Stage['prepare']>>>;
type ModelReceipt=NonNullable<Awaited<ReturnType<CanonicalAlpineHost['prepare']>>>;
type Options={codec?:ExpeditionCodecProvider;ordinaryEntryOptions?:()=>WindowEntry;j6Enabled?:boolean;urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
declare const ticketBrand:unique symbol,prepareBrand:unique symbol;
export type DentTransitionTicket=Readonly<{[ticketBrand]:true}>;
export type PreparedDentReceipt=Readonly<{[prepareBrand]:true}>;
export type IdentifiedDentTransferBinding=Readonly<{kind:'identified-dent-transfer';source:IdentifiedOrdinaryOwner;sourceRaw:string;subject:CanonicalCandidateSubject;raw:string}>;
export type DentTransitionInspection=Readonly<{identity:Identity;sourceIdentity:Identity;sourceRaw:string;sourcePair:Readonly<SlotBytes>;generation:number;profile:StorageProfile;owner:IdentifiedOrdinaryOwner;current():boolean}>;
export type PreparedDentInspection=Readonly<{profile:StorageProfile;identity:Identity;raw:string;session:ExpeditionSession;owner:IdentifiedOrdinaryOwner;dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;current():boolean}>;
type Outcome=Readonly<{kind:'refused';reason:string;checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean}>|Readonly<{kind:'prepared';ticket:DentTransitionTicket;prepared:PreparedDentReceipt;checkpointAttempted:true;checkpointed:true;sourceFrozen:true}>;
type Source={storage:Storage;pair:Readonly<SlotBytes>;generation:number;stamp:string;world:IdentifiedOrdinaryOwner['session']['world'];qualifiedTuple?:string;facts:(()=>boolean)|null};
type CandidateWitness=Readonly<{identity:Identity|null;core:ExpeditionSession['cloches'];world:ExpeditionSession['cloches']['world'];dent:ExpeditionSession['dent'];trip:NonNullable<ExpeditionSession['dent']>['trip'];nav:NonNullable<NonNullable<ExpeditionSession['dent']>['trip']>['nav']|undefined;foot:NonNullable<NonNullable<ExpeditionSession['dent']>['trip']>['foot']|undefined;stamp:string;facts:(()=>boolean)|null}>;
type Candidate={subject:CanonicalCandidateSubject;raw:string;identity:Identity;witness:CandidateWitness;stage?:Stage;stageReceipt?:StageReceipt;binding?:IdentifiedDentTransferBinding;modelReceipt?:ModelReceipt;invalid:boolean};
type Attempt={gate:Gate;owner:IdentifiedOrdinaryOwner;dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;host:CanonicalAlpineHost;codec:ExpeditionCodecProvider;options:()=>WindowEntry;j6:boolean;active:boolean;cancelled:boolean;attempted:boolean;beginning:boolean;source?:Source;candidate?:Candidate;ticket?:DentTransitionTicket;prepared?:PreparedDentReceipt;ticketView?:DentTransitionInspection;preparedView?:PreparedDentInspection;sourceInvalid:boolean;started:boolean;checkpointAttempted:boolean;checkpointed:boolean;frozen:boolean;job?:Promise<Outcome>;cleanup?:Promise<void>;handoff?:Handoff;mountJob?:Promise<DentMountOutcome>};
type Handoff={phase:'preparing'|'claimed'|'cut'|'installing'|'active'|'recovery';identity:Identity;row:SealedPair;lease:OwnerLease;writerRef:object;consumed:boolean;cut?:boolean;invalid?:boolean;release?:object;model?:CanonicalAlpineClaim;claim?:StageClaim;live?:AlpineLiveLease;runtime?:CanonicalRuntimeView;frame?:object;nonce?:object;native?:()=>boolean;busy?:object;saveJob?:Promise<DentMountedSaveOutcome>;renderScope?:object;checking?:boolean};
export type MountedIdentifiedDentOwner=Readonly<{identity:Identity;row:SealedPair;session:ExpeditionSession;lease:OwnerLease;claim:StageClaim;writerRef:object;repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;runtime:CanonicalRuntimeView;current():boolean;step(dt:number,helm:Helm,dir?:P,sprint?:boolean):boolean;interactDent():{ok:boolean;why:string};save():Promise<DentMountedSaveOutcome>;abandon():Promise<boolean>}>;
export type DentMountOutcome=Readonly<{kind:'mounted';owner:MountedIdentifiedDentOwner}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
export type DentMountedSaveOutcome=Readonly<{kind:'saved'|'unchanged';row:SealedPair}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
export type MountedDentSaveInspection=Readonly<{repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;identity:Identity;row:SealedPair;raw:string;session:ExpeditionSession;claim:StageClaim;lease:OwnerLease;writerRef:object;current():boolean}>;
type MountedSaveState={view:MountedDentSaveInspection;begun:boolean;checking:boolean};
const mountedSaves=new WeakMap<object,MountedSaveState>();
function accessMountedSave(ticket:unknown,repo:unknown,begin:boolean):MountedDentSaveInspection|null{
 if(!reference(ticket))return null;const state=mountedSaves.get(ticket);if(!state||state.checking||(begin&&(state.begun||state.view.repo!==repo)))return null;state.checking=true;
 try{if(!state.view.current())return null;if(begin)state.begun=true;return state.view;}catch{return null;}finally{state.checking=false;}
}
export function inspectMountedDentSave(ticket:unknown):MountedDentSaveInspection|null{return accessMountedSave(ticket,null,false);}
export function beginMountedDentSave(ticket:unknown,repo:unknown):MountedDentSaveInspection|null{return accessMountedSave(ticket,repo,true);}
const mountedOwners=new WeakMap<object,Attempt>();
const tickets=new WeakMap<object,Attempt>(),preparedReceipts=new WeakMap<object,Attempt>(),bindings=new WeakMap<object,Attempt>(),reservations=new WeakMap<object,Attempt>();
const reference=(o:unknown):o is object=>!!o&&typeof o==='object';
const samePair=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
const sameOwner=(a:IdentifiedOrdinaryOwner|null,b:IdentifiedOrdinaryOwner)=>!!a&&a.epoch===b.epoch&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer&&a.lease===b.lease&&a.claim===b.claim&&a.identity===b.identity&&a.address.namespace===b.address.namespace&&a.address.profile===b.address.profile&&a.address.primary===b.address.primary&&a.address.backup===b.address.backup;
const retained=(a:Attempt)=>a.active&&reservations.get(a.gate)===a;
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
function disposeCandidate(a:Attempt){const c=a.candidate;if(!c)return;c.invalid=true;try{c.stage?.dispose();}catch{}if(c.binding){bindings.delete(c.binding);try{a.host.cancel(c.binding);}catch{}}}
function clear(a:Attempt){a.active=false;if(reservations.get(a.gate)===a)reservations.delete(a.gate);if(a.ticket)tickets.delete(a.ticket);if(a.prepared)preparedReceipts.delete(a.prepared);a.source=undefined;a.candidate=undefined;}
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
function mountRefsCurrent(a:Attempt,deep:boolean){
 const h=a.handoff,c=a.candidate;
 try{if(!h||!c||h.invalid||c.invalid||!retained(a)||a.cancelled||!h.release||!h.model||!c.binding||!h.claim||h.phase!=='installing'&&h.phase!=='active')return false;
  const s=c.subject.session,w=c.witness;
  return h.lease.current()&&h.lease.slot()===null&&claimBelongsToLease(h.claim,h.lease)&&h.claim.matches(h.identity.stageId,s,h.writerRef)&&a.gate.terminalReleaseCurrent(h.release,a.owner)&&identityOf(s)===w.identity&&sameIdentity(w.identity,h.identity)&&s.cloches===w.core&&s.cloches.world===w.world&&identifiedDentClaimedModelCurrent(h.model,c.binding,deep);
 }catch{return false;}
}
function mountNativeCurrent(a:Attempt){const h=a.handoff,c=a.candidate;return !!h&&!!c&&(h.phase==='active'?!!h.native?.():candidateNativeCurrent(c));}
function mountPrivateCurrent(a:Attempt){return mountNativeCurrent(a)&&mountRefsCurrent(a,true)&&mountNativeCurrent(a);}
function targetCodec(a:Attempt){
 if(!mountPrivateCurrent(a))throw Error('Dent owner changed');const e=a.codec();
 if(!mountPrivateCurrent(a)||a.candidate?.subject.session.cloches.world.j6?.version===2&&e.j6LiveLabCodec!==true)throw Error('Dent codec changed');
 return e;
}
function mountCurrent(a:Attempt){
 try{if(mountPrivateCurrent(a)&&a.handoff!.model!.modelCurrent(true)&&!!targetCodec(a))return true;}catch{}
 if(a.handoff&&(a.handoff.phase==='installing'||a.handoff.phase==='active'))a.handoff.invalid=true;return false;
}
/** Nested sync/frame observers are called repeatedly by the actual canonical
 * host and stage during a synchronous render group. No authority is minted:
 * the private caller performs the complete native/deep proof before AND after
 * this group. Outside that scope even public runtime calls use the full guard. */
function renderCurrent(a:Attempt){
 const h=a.handoff;if(h?.phase!=='active'||!h.renderScope)return mountCurrent(a);
 const token=h.renderScope;
 try{if(!mountRefsCurrent(a,false)||!h.model!.modelCurrent(false)||!mountRefsCurrent(a,false))throw Error('model changed');
  const opts=a.codec();if(h.renderScope!==token||!mountRefsCurrent(a,false)||a.candidate?.subject.session.cloches.world.j6?.version===2&&opts.j6LiveLabCodec!==true)throw Error('renderer changed');return true;
 }catch{h.invalid=true;return false;}
}
function inRenderScope<T>(a:Attempt,work:()=>T):T|null{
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
async function exactRoutes(a:Attempt,h:Handoff,guard:()=>boolean){
 try{if(!guard())return false;const d=await a.dentRepo.lookup(h.identity.adventureId);if(d.kind!=='stable'||!sameIdentity(d.identity,h.identity)||!sameIdentifiedPair(d.row,h.row)||!guard())return false;const m=await a.massifRepo.lookup(h.identity.adventureId);if(m.kind!=='absent'||!guard())return false;const final=await a.dentRepo.lookup(h.identity.adventureId);return final.kind==='stable'&&sameIdentity(final.identity,h.identity)&&sameIdentifiedPair(final.row,h.row)&&guard();}catch{return false;}
}
function presentedMountCurrent(a:Attempt){
 const h=a.handoff,c=a.candidate;
 if(!h||h.checking||h.renderScope)return false;h.checking=true;
 try{const root=c?.stage?.group(),frame=h.frame,nonce=h.nonce;
  if(!c||!root||!h.live||!h.model||!frame||!nonce||!mountCurrent(a))return false;
  const observed=inRenderScope(a,()=>presentedStageCurrent(h.model!,root,frame,c.subject));
  return observed===nonce&&h.frame===frame&&h.nonce===nonce&&identifiedDentLiveFrameCurrent(c.stage,h.live,frame)&&mountPrivateCurrent(a);
 }catch{return false;}finally{h.checking=false;}
}
/** Publish only a newly presented frame of this exact mounted runtime. */
function redrawMounted(a:Attempt,dt:number){
 const h=a.handoff,c=a.candidate;try{
  if(!h?.runtime||!h.model||!c?.stage||!mountCurrent(a))return false;
  const drawn=inRenderScope(a,()=>{
   if(!a.host.draw(h.runtime!,dt))return null;
   const frame=h.runtime!.frameToken(),root=c.stage!.group();if(!frame||!root)return null;
   const nonce=presentedStageCurrent(h.model!,root,frame,c.subject);return nonce?{frame,nonce}:null;
  });
  if(!drawn||!mountCurrent(a)||!h.live||!identifiedDentLiveFrameCurrent(c.stage,h.live,drawn.frame)||!mountNativeCurrent(a))return false;
  h.frame=drawn.frame;h.nonce=drawn.nonce;return presentedMountCurrent(a);
 }catch{return false;}
}
function activeOperation<T>(a:Attempt,denied:T,work:(s:ExpeditionSession)=>T,dt=0):T{
 const h=a.handoff,c=a.candidate;if(!h||!c||h.phase!=='active'||h.busy||h.checking||h.renderScope||h.invalid)return denied;
 const token=Object.freeze({});h.busy=token;try{
  if(!presentedMountCurrent(a))throw Error('not presented');
  // The actual operation is synchronous native code; no provider/model callback
  // may bless altered data between the native mutation and its private witness.
  const value=work(c.subject.session);const facts=captureFrozenNativeFacts(c.subject.session);if(!facts)throw Error('native graph');h.native=facts;
  if(!redrawMounted(a,dt))throw Error('presentation');return value;
 }catch{h.invalid=true;return denied;}finally{if(h.busy===token)h.busy=undefined;}
}
function stepMounted(a:Attempt,dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false){
 // Caller's possibly exotic input object is only read under busy barrier,
 // and its effects on the actual native graph are checked before mutation.
 const h=a.handoff,c=a.candidate;if(!h||!c||h.phase!=='active'||h.busy||h.checking||h.renderScope||h.invalid)return false;
 const token=Object.freeze({});h.busy=token;try{
  if(!presentedMountCurrent(a))throw Error('not presented');
  const controls={throttle:helm.throttle,steer:helm.steer},direction={x:dir.x,z:dir.z};
  if(![dt,controls.throttle,controls.steer,direction.x,direction.z].every(Number.isFinite)||dt<=0||dt>.25||typeof sprint!=='boolean'||Math.abs(controls.throttle)>1||Math.abs(controls.steer)>1||Math.abs(direction.x)>1||Math.abs(direction.z)>1)return false;
  if(!presentedMountCurrent(a))throw Error('not presented');
  stepExpeditionSession(c.subject.session,dt,controls,direction,sprint);const facts=captureFrozenNativeFacts(c.subject.session);if(!facts)throw Error('native graph');h.native=facts;
  if(!redrawMounted(a,dt))throw Error('presentation');return true;
 }catch{h.invalid=true;return false;}finally{if(h.busy===token)h.busy=undefined;}
}
function saveMounted(a:Attempt):Promise<DentMountedSaveOutcome>{
 const h=a.handoff,c=a.candidate,refused=(reason:string):DentMountedSaveOutcome=>Object.freeze({kind:'refused',reason});
 if(!h||!c||h.phase!=='active'||h.busy||h.checking||h.renderScope||h.invalid||!h.claim||!h.live||!h.frame||!h.nonce)return Promise.resolve(refused('not-current'));
 const token=Object.freeze({});h.busy=token;let ticket:object|undefined;const row=h.row,frame=h.frame,nonce=h.nonce,claim=h.claim;
 const recovery=(reason:string):DentMountedSaveOutcome=>{h.invalid=true;return Object.freeze({kind:'recovery',reason});};
 let settle!:(v:DentMountedSaveOutcome)=>void;const job=new Promise<DentMountedSaveOutcome>(resolve=>{settle=resolve;});h.saveJob=job;
 const execute=async():Promise<DentMountedSaveOutcome>=>{try{
  let revoked=false;const current=()=>{try{if(revoked||h.phase!=='active'||h.busy!==token||h.row!==row||h.frame!==frame||h.nonce!==nonce||!presentedMountCurrent(a)||h.busy!==token||h.row!==row||h.frame!==frame||h.nonce!==nonce){revoked=true;return false;}return true;}catch{revoked=true;return false;}};
  if(!current())return recovery('authority');
  const raw=saveIdentifiedExpedition(c.subject.session,()=>{if(!current())throw Error('stale save');const opts=targetCodec(a);if(!current())throw Error('stale save');return opts;});
  if(!current())return recovery('authority');
  ticket=Object.freeze({});const view=Object.freeze({repo:a.dentRepo,massifRepo:a.massifRepo,identity:h.identity,row,raw,session:c.subject.session,claim,lease:h.lease,writerRef:h.writerRef,current});mountedSaves.set(ticket,{view,begun:false,checking:false});
  const result=await a.dentRepo.reviseMounted(ticket);
  if(result.kind!=='committed')return recovery(result.reason);
  if(!current())return recovery('authority');
  const ack=consumeCommittedDentRevision(result,ticket,a.dentRepo);
  if(!ack||!sameIdentifiedPair(ack.previous,row)||!sameIdentity(ack.identity,h.identity)||!sameIdentifiedPair(ack.row,result.row)||ack.row.primary!==raw||!current())return recovery('ack');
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
async function retireMount(a:Attempt,h:Handoff){
 h.phase='recovery';try{h.model?.retire();}catch{}disposeCandidate(a);
 // Never drain from inside either tracked stage operation.
 h.claim?.retire();if(!h.cut){a.owner.claim.retire();await a.owner.claim.drain();}
 if(h.claim)await h.claim.drain();h.lease.retire();const done=await h.lease.releaseAfterRetire();clear(a);return done;
}
export function inspectMountedIdentifiedDent(owner:unknown):MountedIdentifiedDentOwner|null{
 const a=reference(owner)&&mountedOwners.get(owner);return a&&a.handoff?.phase==='active'&&!a.handoff.busy&&presentedMountCurrent(a)?owner as MountedIdentifiedDentOwner:null;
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
   const mounted=await claim.run(async live=>{
    const guard=()=>live()&&mountCurrent(a!);
    reason='target-routes';if(!await exactRoutes(a!,h,guard))return false;
    reason='target-stage';const stage=c.stage!,receipt=c.stageReceipt!,model=h.model!;
    if(!stage.show(receipt)||!guard()||!model.attachStage(()=>stage.group())||!guard())return false;
    const lease=stage.acquireLive(receipt,()=>h.row.revision);if(!lease||!guard())return false;h.live=lease;
    const runtime:CanonicalRuntimeView=Object.freeze({session:c.subject.session,sync:()=>renderCurrent(a!)&&lease.sync(),frameToken:()=>renderCurrent(a!)?lease.frameToken():null});h.runtime=runtime;
    if(!model.bind(runtime,()=>stage.group())||!guard())return false;
    reason='first-draw';if(!a!.host.draw(runtime,0)||!guard())return false;
    const frame=runtime.frameToken(),root=stage.group();if(!frame||!root)return false;const nonce=presentedStageCurrent(model,root,frame,c.subject);if(!nonce)return false;h.frame=frame;h.nonce=nonce;
    reason='post-draw-routes';return await exactRoutes(a!,h,()=>live()&&presentedMountCurrent(a!));
   });
   if(mounted!==true||!h.runtime||!presentedMountCurrent(a!))throw Error(reason);
   const native=captureFrozenNativeFacts(c.subject.session);if(!native)throw Error('native-graph');h.native=native;h.phase='active';if(!presentedMountCurrent(a!))throw Error('native-graph');let abandonment:Promise<boolean>|undefined;
   const owner:MountedIdentifiedDentOwner=Object.freeze({identity:h.identity,get row(){return h.row;},session:c.subject.session,lease:h.lease,claim,writerRef:h.writerRef,repo:a!.dentRepo,massifRepo:a!.massifRepo,runtime:h.runtime,current:()=>h.phase==='active'&&!h.busy&&presentedMountCurrent(a!),step:(dt,helm,dir,sprint)=>stepMounted(a!,dt,helm,dir,sprint),interactDent:()=>activeOperation(a!,{ok:false,why:'Action indisponible.'},interactNativeDent),save:()=>saveMounted(a!),abandon:()=>abandonment??=(retireMount(a!,h))});
   mountedOwners.set(owner,a!);return Object.freeze({kind:'mounted',owner});
  }catch{await retireMount(a!,h);return Object.freeze({kind:'recovery',reason});}
 }
 a.mountJob=proceed();return a.mountJob;
}
function refused(a:Attempt,reason:string):Outcome{return Object.freeze({kind:'refused',reason,checkpointAttempted:a.checkpointAttempted,checkpointed:a.checkpointed,sourceFrozen:a.gate.locked()});}

export function createIdentifiedDentPreparation(gate:Gate,dentRepo:IdentifiedDentRepository,massifRepo:IdentifiedMassifRepository,host:CanonicalAlpineHost,options:Options={}){
 if(!isIdentifiedOrdinaryGate(gate)||!isIdentifiedDentRepository(dentRepo)||!isIdentifiedMassifRepository(massifRepo)||!identifiedReposShareCatalogue(dentRepo,massifRepo)||!isCanonicalAlpineHost(host))throw Error('Préparation Dent identifiée non émise.');
 const codec=options.codec??legacyExpeditionCodec,ordinaryOptions=options.ordinaryEntryOptions??(()=>({})),j6=options.j6Enabled===true,stageOptions={urls:options.urls,timeout:options.timeout};
 return Object.freeze({offer(){
  try{
   if(gate.locked()||reservations.has(gate))return null;const selectedOwner=gate.host.current();if(!selectedOwner||selectedOwner.address.profile!==dentRepo.profile||!nativeDentPassage(expeditionSession(selectedOwner.session)))return null;
   const owner:IdentifiedOrdinaryOwner=selectedOwner;
   const a:Attempt={gate,owner,dentRepo,massifRepo,host,codec,options:ordinaryOptions,j6,active:true,cancelled:false,attempted:false,beginning:false,sourceInvalid:false,started:false,checkpointAttempted:false,checkpointed:false,frozen:false};reservations.set(gate,a);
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
