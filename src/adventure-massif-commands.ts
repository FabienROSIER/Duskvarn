/** Actual typed Massif travel preparation. Source stays frozen on its real old
 * claim while a strictly qualified native detached candidate is prepared.
 * No physical write, structural mount/retirement or generic command binder.
 * The later cut consumes only the genuine committed command receipt. */
import {inspectMountedIdentifiedMassif,reserveMountedMassifTravelSource,inspectBorrowedIdentifiedMassif,reserveBorrowedMassifReturnSource,type MountedIdentifiedMassifOwner,type HeldMassifTravelSource,type BorrowedIdentifiedMassifOwner,type HeldBorrowedMassifReturnSource} from './adventure-massif-runtime.ts';
import {selectedNativeMassifTravel,applySelectedNativeMassifTravel,type NativeMassifTravel} from './adventure-massif-travel-native.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {identityOf,sameIdentity,readIdentifiedMassifChantierSave,saveIdentifiedExpedition} from './adventure-codec.ts';
import {parseIdentityEnvelope,encodeIdentityEnvelope,type Identity} from './adventure-identity.ts';
import {readNativeMassifChantierSave,saveExpedition} from './expedition-save.ts';
import {createIdentifiedMassifStaticStage,identifiedMassifStaticReceiptCurrent} from './alpine-static-stage.ts';
import type {CanonicalCandidateSubject} from './canonical-alpine-host.ts';
import {sameIdentifiedPair,inspectCommittedMassifRevision,consumeCommittedMassifRevision,type CommittedMassifRevisionInspection,type SealedPair,type IdentifiedDentRepository,type IdentifiedMassifRepository} from './adventure-pair-store.ts';
import type {OwnerLease,StageClaim} from './adventure-ownership.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
declare const ticketBrand:unique symbol,receiptBrand:unique symbol;
export type MassifTravelTicket=Readonly<{[ticketBrand]:true}>;
export type PreparedMassifTravelReceipt=Readonly<{[receiptBrand]:true}>;
export type MountedMassifCommandRevisionInspection=Readonly<{kind:'command';command:NativeMassifTravel;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;dentSourceRow:SealedPair;identity:Identity;row:SealedPair;raw:string;sourceRaw:string;session:ExpeditionSession;sourceSession:ExpeditionSession;owner:MountedIdentifiedMassifOwner;claim:StageClaim;lease:OwnerLease;writerRef:object;current():boolean;codecCurrent():boolean}>;
export type BorrowedMassifReturnInspection=Readonly<{kind:'borrow-return';command:'enter-dent';repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;dentSourceRow:SealedPair;identity:Identity;row:SealedPair;raw:string;sourceRaw:string;session:ExpeditionSession;sourceSession:ExpeditionSession;owner:BorrowedIdentifiedMassifOwner;claim:StageClaim;lease:OwnerLease;writerRef:object;current():boolean;codecCurrent():boolean}>;
type TravelInspection=MountedMassifCommandRevisionInspection|BorrowedMassifReturnInspection;
type TravelKind=TravelInspection['kind'];
type Options={urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
type Outcome=Readonly<{kind:'prepared';command:NativeMassifTravel;ticket:MassifTravelTicket;prepared:PreparedMassifTravelReceipt;why:string;sourceFrozen:true}>|Readonly<{kind:'refused'|'recovery';reason:string;sourceFrozen:boolean}>;
type Stage=ReturnType<typeof createIdentifiedMassifStaticStage>;
type Receipt=NonNullable<Awaited<ReturnType<Stage['prepare']>>>;
type CutState={pending:boolean;cancelled:boolean;retiring:boolean};
type Attempt={kind:TravelKind;source:HeldMassifTravelSource|HeldBorrowedMassifReturnSource;cutting?:boolean;cutState?:CutState;transferring?:boolean;cancelled:boolean;invalid:boolean;attempted:boolean;checking:boolean;beginning:boolean;preserveRecovery:boolean;sourceRaw?:string;identity?:Identity;subject?:CanonicalCandidateSubject;raw?:string;facts?:()=>boolean;stage?:Stage;receipt?:Receipt;prepared?:PreparedMassifTravelReceipt;view?:TravelInspection;cleanup?:Promise<boolean>};
const tickets=new WeakMap<object,Attempt>();
const ref=(v:unknown):v is object=>!!v&&typeof v==='object';
const gear=(s:ExpeditionSession)=>{const w=s.cloches.world;return JSON.stringify([!!w.axe,!!w.atelier?.lame,!!w.atelier?.axe2,!!w.atelier?.pic,!!w.atelier?.pick2,!!w.atelier?.cape,!!w.atelier?.jacket2]);};
function candidateCurrent(a:Attempt,deep=false){
 if(a.cancelled||a.invalid||a.checking)return false;a.checking=true;try{
 const exact=()=>!!a.sourceRaw&&a.source.owner.row===a.source.row&&!!a.subject&&!!a.identity&&identityOf(a.subject.session)===a.identity&&!!a.facts?.()&&(!a.receipt||!!a.stage?.group()&&a.stage.group()!.parent===null&&!a.stage.group()!.visible&&(!deep||identifiedMassifStaticReceiptCurrent(a.stage,a.receipt)));
 if(exact()&&a.source.current(deep)&&exact()&&!a.cancelled)return true;
 }catch{}finally{a.checking=false;}a.invalid=true;return false;
}
function access(ticket:unknown,repo:unknown,begin:boolean,kind:TravelKind):TravelInspection|null{
 if(!ref(ticket))return null;const a=tickets.get(ticket);if(!a||a.kind!==kind||!a.prepared||!a.receipt||!a.view||a.view.kind!==kind||a.checking||a.beginning||begin&&(a.attempted||repo!==a.view.repo))return null;
 if(begin)a.beginning=true;try{if(!candidateCurrent(a,true))return null;
 if(begin){if(saveIdentifiedExpedition(a.view.session,()=>{if(!candidateCurrent(a))throw Error('Voyage périmé');return a.source.codec();})!==a.raw||!candidateCurrent(a,true)||!a.source.sealForPersistence())return null;
  // Exactly as D2: terminal begin must be visible even after last callback revokes.
  a.attempted=true;candidateCurrent(a,true);}
 return a.view;
 }catch{a.invalid=true;return begin&&a.attempted?a.view:null;}finally{if(begin)a.beginning=false;}
}
export function inspectMountedMassifCommandRevision(ticket:unknown){const v=access(ticket,null,false,'command');return v?.kind==='command'?v:null;}
export function beginMountedMassifCommandRevision(ticket:unknown,repo:unknown){const v=access(ticket,repo,true,'command');return v?.kind==='command'?v:null;}
export function inspectBorrowedMassifReturnRevision(ticket:unknown){const v=access(ticket,null,false,'borrow-return');return v?.kind==='borrow-return'?v:null;}
export function beginBorrowedMassifReturnRevision(ticket:unknown,repo:unknown){const v=access(ticket,repo,true,'borrow-return');return v?.kind==='borrow-return'?v:null;}
export function inspectPreparedMassifTravel(ticket:unknown,prepared:unknown){if(!ref(ticket))return null;const a=tickets.get(ticket);return a?.prepared===prepared?inspectMountedMassifCommandRevision(ticket):null;}
function disposeStage(a:Attempt){try{a.stage?.dispose();if(a.stage?.group())a.preserveRecovery=true;}catch{a.preserveRecovery=true;}}
function cleanup(a:Attempt){if(a.cleanup)return a.cleanup;a.cancelled=true;disposeStage(a);a.cleanup=a.source.cancel(a.preserveRecovery);return a.cleanup;}
export function createIdentifiedMassifTravelPreparation(owner:MountedIdentifiedMassifOwner,options:Options={}){return createTravelPreparation(owner,options,'command');}
export function createBorrowedIdentifiedMassifReturnPreparation(owner:BorrowedIdentifiedMassifOwner,options:Options={}){return createTravelPreparation(owner,options,'borrow-return');}
/** Shared exact native replay and detached target model preparation; the
 * source holds and the revision/ACK variants remain disjoint. */
function createTravelPreparation(owner:MountedIdentifiedMassifOwner|BorrowedIdentifiedMassifOwner,options:Options,kind:TravelKind){
 let active:Attempt|undefined;
 function offer(){if(active||!(kind==='command'?inspectMountedIdentifiedMassif(owner):inspectBorrowedIdentifiedMassif(owner))||kind==='borrow-return'&&'busy'in owner&&owner.busy())return null;const selectedCommand=selectedNativeMassifTravel(owner.session);if(!selectedCommand||kind==='borrow-return'&&selectedCommand!=='enter-dent')return null;const command:NativeMassifTravel=selectedCommand;
 let job:Promise<Outcome>|undefined,selected:Attempt|undefined,cancelled=false;
 const refused=(reason:string,kind:'refused'|'recovery'='refused'):Outcome=>Object.freeze({kind,reason,sourceFrozen:kind==='recovery'});
 function confirm(explicit:boolean):Promise<Outcome>{if(cancelled)return Promise.resolve(refused('not-current'));if(job)return job;if(explicit!==true||active)return Promise.resolve(refused('not-current'));
 const reservation=kind==='command'?reserveMountedMassifTravelSource(owner,command,true):reserveBorrowedMassifReturnSource(owner,true);if(reservation.kind!=='held')return Promise.resolve(refused('not-current',reservation.kind));
 const source=reservation.source,a:Attempt={kind,source,cancelled:false,invalid:false,attempted:false,checking:false,beginning:false,preserveRecovery:false};selected=active=a;
 const execute=async():Promise<Outcome>=>{let reason='source-routes',why='';try{
 const ok=await owner.claim.run(async live=>{
  if('ready'in source){reason='ordinary-checkpoint';if(!await source.ready())return false;reason='source-routes';}
  const held=()=>live()&&!a.cancelled&&source.current();if(!held()||!await source.verifyRoutes()||!held())return false;
  reason='source-checkpoint';const sourceRaw=source.checkpointLive();if(!sourceRaw||!held())return false;a.sourceRaw=sourceRaw;
  const parsed=parseIdentityEnvelope(sourceRaw,'massif');if(parsed.kind!=='identified'||!sameIdentity(parsed.identity,owner.identity))return false;
  reason='native-travel';const old=readNativeMassifChantierSave(parsed.payload,source.codec);if(old.kind!=='composite'||!held())return false;
  const time=old.session.cloches.world.t,equipment=gear(old.session);if(time!==owner.session.cloches.world.t||equipment!==gear(owner.session)||selectedNativeMassifTravel(old.session)!==command)return false;
  const result=applySelectedNativeMassifTravel(old.session,command);if(!result.ok){reason=result.why;return false;}why=result.why;
  if(old.session.cloches.world.t!==time||gear(old.session)!==equipment||!held())return false;
  const payload=saveExpedition(old.session,source.codec),raw=encodeIdentityEnvelope(parsed.identity,payload);if(raw===sourceRaw||raw===source.row.primary||!held())return false;
  const r=readIdentifiedMassifChantierSave(raw,source.codec);if(r.kind!=='composite'||!held()||r.session.cloches.world.t!==time||gear(r.session)!==equipment)return false;
  const bound=identityOf(r.session),facts=captureFrozenNativeFacts(r.session);if(!bound||!facts||!sameIdentity(bound,owner.identity))return false;
  a.identity=bound;a.raw=raw;a.facts=facts;a.subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:r.session});
  if(saveIdentifiedExpedition(r.session,source.codec)!==raw||!candidateCurrent(a,true))return false;
  reason='target-assets';const stage=createIdentifiedMassifStaticStage(source.host.scene,()=>live()&&candidateCurrent(a)?a.subject!:null,()=>{if(!candidateCurrent(a))throw Error('Voyage périmé');const e=source.codec();if(!candidateCurrent(a))throw Error('Voyage périmé');return e;},options);a.stage=stage;
  const receipt=await stage.prepare();if(!receipt||!held())return false;a.receipt=receipt;
  reason='final-proof';return candidateCurrent(a,true)&&saveIdentifiedExpedition(r.session,source.codec)===raw&&await source.verifyRoutes()&&live()&&candidateCurrent(a,true);
 });
 if(ok!==true||!candidateCurrent(a,true))throw Error(reason);
 const ticket=Object.freeze({}) as MassifTravelTicket,prepared=Object.freeze({}) as PreparedMassifTravelReceipt;a.prepared=prepared;
 const common={repo:owner.repo,dentRepo:owner.dentRepo,dentSourceRow:source.dentSourceRow,identity:a.identity!,row:source.row,raw:a.raw!,sourceRaw:a.sourceRaw!,session:a.subject!.session,sourceSession:owner.session,claim:owner.claim,lease:owner.lease,writerRef:owner.writerRef,current:()=>candidateCurrent(a,true),codecCurrent:()=>candidateCurrent(a)};
 if(kind==='borrow-return'&&'ready'in source&&command==='enter-dent')a.view=Object.freeze({kind:'borrow-return',command,owner:source.owner,...common});
 else if(kind==='command'&&!('ready'in source))a.view=Object.freeze({kind:'command',command,owner:source.owner,...common});
 else throw Error('Source de voyage non émise');tickets.set(ticket,a);
 return Object.freeze({kind:'prepared',command,ticket,prepared,why,sourceFrozen:true});
 }catch{const thaw=await cleanup(a);if(active===a)active=undefined;return refused(reason,thaw?'refused':'recovery');}};
 job=execute();return job;
 }
 async function cancel(){cancelled=true;const a=selected;if(!a)return;if(a.transferring){if(a.cutState?.pending)a.cutState.cancelled=true;return;}a.cancelled=true;disposeStage(a);if(job)await job;await cleanup(a);if(active===a)active=undefined;}
 return Object.freeze({confirm,cancel});
 }
 return Object.freeze({offer});
}

/** Private bridge for the actual post-durable runtime cut. No selected row or
 * structural candidate alone can mint a replacement owner. */
type TravelCutCommon=Readonly<{previous:SealedPair;row:SealedPair;historical:SealedPair;identity:Identity;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;lease:OwnerLease;claim:StageClaim;writerRef:object;beforeRetire():boolean;markRetiring():boolean;disposePreview():boolean;abortBeforeRetire():Promise<void>;current():boolean;finish():void}>;
type TravelCutContext=TravelCutCommon&Readonly<{kind:'command';owner:MountedIdentifiedMassifOwner;command:NativeMassifTravel}>;
type BorrowedReturnCutContext=TravelCutCommon&Readonly<{kind:'borrow-return';owner:BorrowedIdentifiedMassifOwner;command:'enter-dent'}>;
type TravelCutFailure=Readonly<{kind:'refused'|'recovery';reason:string}>;
type TravelCutOutcome=Readonly<{kind:'cut';context:TravelCutContext}>|TravelCutFailure;
type BorrowedReturnCutOutcome=Readonly<{kind:'cut';context:BorrowedReturnCutContext}>|TravelCutFailure;
type AnyTravelCutOutcome=TravelCutOutcome|BorrowedReturnCutOutcome;
function matchesCommitted(v:TravelInspection,ack:CommittedMassifRevisionInspection|null):ack is Extract<CommittedMassifRevisionInspection,{kind:'command'|'borrow-return'}>{
 return !!ack&&(ack.kind==='command'||ack.kind==='borrow-return')&&ack.kind===v.kind&&ack.command===v.command&&ack.repo===v.repo&&ack.owner===v.owner&&ack.sourceSession===v.sourceSession&&ack.session===v.session&&sameIdentity(ack.identity,v.identity)&&sameIdentifiedPair(ack.previous,v.row)&&sameIdentifiedPair(ack.dentSourceRow,v.dentSourceRow)&&ack.unchanged===false&&ack.row.primary===v.raw&&ack.row.revision===v.row.revision+1&&ack.row.backup===v.row.primary&&ack.row.backupSeal.digest===v.row.primarySeal.digest&&ack.row.primarySeal.parent===v.row.primarySeal.digest;
}
export async function consumeCommittedMassifTravelPreparation(result:unknown,ticket:unknown,prepared:unknown):Promise<TravelCutOutcome>{
 const r=await consumeTravel(result,ticket,prepared,'command');return r.kind==='cut'?r.context.kind==='command'?Object.freeze({kind:'cut',context:r.context}):Object.freeze({kind:'recovery',reason:'ticket'}):r;
}
export async function consumeCommittedBorrowedReturnPreparation(result:unknown,ticket:unknown,prepared:unknown):Promise<BorrowedReturnCutOutcome>{
 const r=await consumeTravel(result,ticket,prepared,'borrow-return');return r.kind==='cut'?r.context.kind==='borrow-return'?Object.freeze({kind:'cut',context:r.context}):Object.freeze({kind:'recovery',reason:'ticket'}):r;
}
async function consumeTravel(result:unknown,ticket:unknown,prepared:unknown,kind:TravelKind):Promise<AnyTravelCutOutcome>{
 const refused=(reason:string):TravelCutFailure=>Object.freeze({kind:'refused',reason});
 if(!ref(ticket))return refused('ticket');const a=tickets.get(ticket),v=a?.view;if(!a||!v||a.kind!==kind||v.kind!==kind||a.cutting||a.transferring||a.prepared!==prepared||!a.attempted)return refused('ticket');
 // Reserve before any actual brand/current/provider callback can reenter.
 a.cutting=true;
 const recover=async(reason:string):Promise<TravelCutFailure>=>{a.preserveRecovery=true;await cleanup(a);await v.owner.abandon();return Object.freeze({kind:'recovery',reason});};
 try{
  const inspected=inspectCommittedMassifRevision(result,ticket,v.repo);
  if(!matchesCommitted(v,inspected)){
   if(!candidateCurrent(a,true))return recover('source-authority');
   // A forged result must not consume a legitimate pending committed receipt.
   a.cutting=false;return refused('receipt');
  }
  const uuid=v.identity.adventureId,guard=()=>candidateCurrent(a,true);
  const verified=await v.claim.run(async live=>{
   const held=()=>live()&&guard();if(!held())return false;
   const m=await v.repo.lookup(uuid);if(m.kind!=='stable'||!sameIdentity(m.identity,v.identity)||!sameIdentifiedPair(m.row,inspected.row)||!held())return false;
   const d=await v.dentRepo.lookup(uuid);if(d.kind!=='stable'||!sameIdentifiedPair(d.row,v.dentSourceRow)||!held())return false;
   const final=await v.repo.lookup(uuid);return final.kind==='stable'&&sameIdentity(final.identity,v.identity)&&sameIdentifiedPair(final.row,inspected.row)&&held();
  });
  // The old physical Massif pair has already been replaced by the actual CAS;
  // the receipt's exact previous pair and new linked backup prove that cut.
  if(verified!==true||!guard())return recover('durable-routes');
  const ack=consumeCommittedMassifRevision(result,ticket,v.repo);
  if(!matchesCommitted(v,ack)||!sameIdentifiedPair(ack.row,inspected.row))return recover('receipt');
  // Genuine receipt consumed: terminal pending context before any callback.
  const state:CutState={pending:true,cancelled:false,retiring:false};a.cutState=state;a.transferring=true;tickets.delete(ticket);
  const common:TravelCutCommon=Object.freeze({previous:v.row,row:ack.row,historical:v.dentSourceRow,identity:v.identity,repo:v.repo,dentRepo:v.dentRepo,lease:v.lease,claim:v.claim,writerRef:v.writerRef,
   beforeRetire:()=>state.pending&&!state.cancelled&&!state.retiring&&candidateCurrent(a,true),
   markRetiring:()=>{if(!state.pending||state.cancelled||state.retiring)return false;state.retiring=true;return true;},
   disposePreview:()=>{if(!state.retiring)return false;disposeStage(a);return !a.preserveRecovery;},
   abortBeforeRetire:async()=>{if(state.retiring)return;state.cancelled=true;state.pending=false;await recover('source-cut');},
   current:()=>!state.cancelled,finish:()=>{state.pending=false;}});
  return v.kind==='command'?Object.freeze({kind:'cut',context:Object.freeze({kind:'command',owner:v.owner,command:v.command,...common})}):Object.freeze({kind:'cut',context:Object.freeze({kind:'borrow-return',owner:v.owner,command:v.command,...common})});
 }catch{return recover('source-cut');}
}
