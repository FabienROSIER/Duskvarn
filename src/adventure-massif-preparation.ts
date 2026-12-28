/** Explicit identified Dent → native Massif chantier preparation only.
 * No genesis write, target lease claim, display installation or source retirement. */
import {reserveMountedDentMassifSource,inspectMountedIdentifiedDent,type MountedIdentifiedDentOwner,type HeldDentMassifSource} from './adventure-dent-preparation.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {inspectCommittedMassifGenesis,sameIdentifiedPair,type SealedPair,type IdentifiedMassifRepository,type IdentifiedDentRepository} from './adventure-pair-store.ts';
import {encodeIdentityEnvelope,parseIdentityEnvelope,proofOfSealed,stageIdFor,type Identity} from './adventure-identity.ts';
import {identityOf,sameIdentity,saveIdentifiedExpedition,readIdentifiedMassifChantierSave} from './adventure-codec.ts';
import {deriveMassifChantierCopy,saveExpedition} from './expedition-save.ts';
import {nativeMassifPassage} from './expedition-massif.ts';
import {createIdentifiedMassifStaticStage,identifiedMassifStaticReceiptCurrent} from './alpine-static-stage.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import type {CanonicalCandidateSubject} from './canonical-alpine-host.ts';
import type {OwnerLease,StageClaim} from './adventure-ownership.ts';
import type {StorageProfile} from './adventure-storage.ts';

declare const ticketBrand:unique symbol,receiptBrand:unique symbol;
export type MassifTransitionTicket=Readonly<{[ticketBrand]:true}>;
export type PreparedMassifReceipt=Readonly<{[receiptBrand]:true}>;
export type IdentifiedMassifTransferStaticBinding=Readonly<{kind:'identified-massif-transfer'}>;
export type PreparedMassifInspection=Readonly<{identity:Identity;sourceIdentity:Identity;source:SealedPair;raw:string;session:ExpeditionSession;owner:MountedIdentifiedDentOwner;claim:StageClaim;lease:OwnerLease;writerRef:object;profile:StorageProfile;dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;current():boolean;codecCurrent():boolean}>;
type Outcome=Readonly<{kind:'refused'|'recovery';reason:string;checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean}>|Readonly<{kind:'prepared';ticket:MassifTransitionTicket;prepared:PreparedMassifReceipt;checkpointAttempted:true;checkpointed:true;sourceFrozen:true}>;
type Options={urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
type Stage=ReturnType<typeof createIdentifiedMassifStaticStage>;
type Receipt=NonNullable<Awaited<ReturnType<Stage['prepare']>>>;
type Attempt={cutting?:boolean;transferring?:boolean;cutState?:{pending:boolean;cancelled:boolean};source:HeldDentMassifSource;cancelled:boolean;invalid:boolean;attempted:boolean;beginning:boolean;checking:boolean;preserveRecovery:boolean;checkpointAttempted:boolean;row?:SealedPair;subject?:CanonicalCandidateSubject;raw?:string;identity?:Identity;facts?:()=>boolean;stage?:Stage;receipt?:Receipt;binding?:IdentifiedMassifTransferStaticBinding;ticket?:MassifTransitionTicket;prepared?:PreparedMassifReceipt;view?:PreparedMassifInspection;cleanup?:Promise<boolean>};
const tickets=new WeakMap<object,Attempt>(),bindings=new WeakMap<object,Attempt>();
const ref=(v:unknown):v is object=>!!v&&typeof v==='object';
function candidateCurrent(a:Attempt,deep=false){
 if(a.checking||a.cancelled||a.invalid)return false;a.checking=true;
 try{const exact=()=>!!a.row&&a.source.owner.row===a.row&&!!a.subject&&!!a.identity&&identityOf(a.subject.session)===a.identity&&!!a.facts?.()&&(!a.receipt||!!a.stage?.group()&&a.stage.group()!.parent===null&&!a.stage.group()!.visible&&(!deep||identifiedMassifStaticReceiptCurrent(a.stage,a.receipt)));
  if(exact()&&a.source.current(deep)&&exact()&&!a.cancelled)return true;
 }catch{}finally{a.checking=false;}a.invalid=true;return false;
}
export function readIssuedIdentifiedMassifOffstageRaw(binding:unknown,stage:unknown,parent:unknown,session:ExpeditionSession):string|null{
 if(!ref(binding))return null;const a=bindings.get(binding);if(!a||a.binding!==binding||a.stage!==stage||a.source.host.scene!==parent||a.subject?.session!==session||!candidateCurrent(a))return null;
 // Exact provider is observed before AND after the callback, from the frozen source.
 try{a.source.codec();return candidateCurrent(a)?a.raw!:null;}catch{a.invalid=true;return null;}
}
function access(ticket:unknown,prepared:unknown,repo:unknown,begin:boolean):PreparedMassifInspection|null{
 if(!ref(ticket))return null;const a=tickets.get(ticket);if(!a||a.prepared!==prepared||!a.receipt||!a.view||a.checking||a.beginning||begin&&(a.attempted||repo!==a.view.massifRepo))return null;
 if(begin)a.beginning=true;
 try{if(!candidateCurrent(a,true))return null;
  if(begin){if(saveIdentifiedExpedition(a.view.session,()=>{if(!candidateCurrent(a))throw Error('Massif périmé');return a.source.codec();})!==a.raw||!candidateCurrent(a,true)||!a.source.sealForMassifPersistence())return null;
   // The genuine source has crossed its irreversible boundary. Publish the
   // terminal attempt before any callback, even when the last guard revokes.
   // The actual writer must now check current() and report recovery, not refusal.
   a.attempted=true;candidateCurrent(a,true);}
  return a.view;
 }catch{a.invalid=true;return begin&&a.attempted?a.view:null;}finally{if(begin)a.beginning=false;}
}
export function inspectPreparedMassifTransition(ticket:unknown,prepared:unknown){return access(ticket,prepared,null,false);}
export function beginPreparedMassifCommit(ticket:unknown,prepared:unknown,repo:unknown){return access(ticket,prepared,repo,true);}
function cleanup(a:Attempt){if(a.cleanup)return a.cleanup;a.cancelled=true;try{a.stage?.dispose();}catch{a.preserveRecovery=true;}a.cleanup=a.source.cancel(a.preserveRecovery);return a.cleanup;}
export function createIdentifiedMassifPreparation(owner:MountedIdentifiedDentOwner,options:Options={}){
 let active:Attempt|undefined;
 function offer(){if(active||!inspectMountedIdentifiedDent(owner)||!nativeMassifPassage(owner.session))return null;
  let job:Promise<Outcome>|undefined,selected:Attempt|undefined,offerCancelled=false;
  const refused=(reason:string,kind:'refused'|'recovery'='refused',a?:Attempt):Outcome=>Object.freeze({kind,reason,checkpointAttempted:!!a?.checkpointAttempted,checkpointed:!!a?.row,sourceFrozen:kind==='recovery'});
  function confirm(explicit:boolean):Promise<Outcome>{if(offerCancelled)return Promise.resolve(refused('not-current'));if(job)return job;if(explicit!==true||active)return Promise.resolve(refused('not-current'));
   const reservation=reserveMountedDentMassifSource(owner,true);if(reservation.kind!=='held')return Promise.resolve(refused('not-current',reservation.kind));
   const source=reservation.source;
   const a:Attempt={source,cancelled:false,invalid:false,attempted:false,beginning:false,checking:false,preserveRecovery:false,checkpointAttempted:false};selected=active=a;
   const execute=async():Promise<Outcome>=>{let reason='target-route';try{
    const uuid=owner.identity.adventureId,live=()=>!a.cancelled&&source.current();
    const absent=await owner.massifRepo.lookup(uuid);if(absent.kind!=='absent'){a.preserveRecovery=true;throw Error(reason);}if(!live())throw Error(reason);
    reason='source-checkpoint';a.checkpointAttempted=true;const row=await source.checkpoint();if(row)a.row=row;if(!row||!live())throw Error(reason);
    const result=await owner.claim.run(async guard=>{
     const held=()=>guard()&&live(),exactDent=async()=>{if(!held())return false;const r=await owner.repo.lookup(uuid);if(r.kind!=='stable'||!sameIdentity(r.identity,owner.identity)||!sameIdentifiedPair(r.row,row)){a.preserveRecovery=true;return false;}return held();};
     const exactMassif=async()=>{if(!held())return false;const r=await owner.massifRepo.lookup(uuid);if(r.kind!=='absent'){a.preserveRecovery=true;return false;}return held();};
     reason='source-proof';if(!await exactDent()||!await exactMassif())return false;
     const proof=await proofOfSealed(row,'primary');if(!held())return false;
     const identity:Identity=Object.freeze({adventureId:uuid,stage:'massif',stageId:stageIdFor(uuid,'massif'),parent:Object.freeze({relation:'massif',adventureId:uuid,stageId:owner.identity.stageId,evidence:proof})});
     const parsed=parseIdentityEnvelope(row.primary,'dent');if(parsed.kind!=='identified'||!sameIdentity(parsed.identity,owner.identity))return false;
     reason='native-derive';const d=deriveMassifChantierCopy(parsed.payload,true,source.codec);if(!d.ok||!held())return false;
     const payload=saveExpedition(d.session,source.codec);if(JSON.parse(payload).prior!==JSON.parse(parsed.payload).prior||!held())return false;
     const raw=encodeIdentityEnvelope(identity,payload),r=readIdentifiedMassifChantierSave(raw,source.codec);if(r.kind!=='composite'||!held())return false;
     const facts=captureFrozenNativeFacts(r.session),bound=identityOf(r.session);if(!facts||!bound||!sameIdentity(bound,identity))return false;
     a.subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:r.session});a.raw=raw;a.identity=bound;a.facts=facts;
     if(saveIdentifiedExpedition(r.session,source.codec)!==raw||!candidateCurrent(a,true))return false;
     reason='static-assets';const binding=Object.freeze({kind:'identified-massif-transfer' as const});a.binding=binding;bindings.set(binding,a);
     const stage=createIdentifiedMassifStaticStage(source.host.scene,()=>guard()&&!a.cancelled&&source.current(false)?a.subject!:null,source.codec,options,binding);a.stage=stage;
     const receipt=await stage.prepare();if(!receipt||!held())return false;a.receipt=receipt;
     reason='final-proof';if(!candidateCurrent(a,true)||saveIdentifiedExpedition(r.session,source.codec)!==raw||!await exactMassif()||!await exactDent()||!candidateCurrent(a,true))return false;
     return true;
    });
    if(result!==true||!candidateCurrent(a,true))throw Error(reason);
    const ticket=Object.freeze({}) as MassifTransitionTicket,prepared=Object.freeze({}) as PreparedMassifReceipt;
    a.ticket=ticket;a.prepared=prepared;a.view=Object.freeze({identity:a.identity!,sourceIdentity:owner.identity,source:row,raw:a.raw!,session:a.subject!.session,owner,claim:owner.claim,lease:owner.lease,writerRef:owner.writerRef,profile:owner.repo.profile,dentRepo:owner.repo,massifRepo:owner.massifRepo,current:()=>candidateCurrent(a,true),codecCurrent:()=>candidateCurrent(a)});tickets.set(ticket,a);
    return Object.freeze({kind:'prepared',ticket,prepared,checkpointAttempted:true,checkpointed:true,sourceFrozen:true});
   }catch{const thaw=await cleanup(a);if(active===a)active=undefined;return refused(reason,thaw?'refused':'recovery',a);}};
   job=execute();return job;
  }
  async function cancel(){offerCancelled=true;const a=selected;if(!a)return;if(a.transferring){if(a.cutState?.pending)a.cutState.cancelled=true;return;}a.cancelled=true;try{a.stage?.dispose();}catch{a.preserveRecovery=true;}if(job)await job;await cleanup(a);if(active===a)active=undefined;}
  return Object.freeze({confirm,cancel});
 }
 return Object.freeze({offer});
}

/** Only this actual prepared attempt can request the terminal cut. No old
 * source callback survives the returned target context. */
export async function cutCommittedMassif(result:unknown,ticket:unknown,prepared:unknown){
 if(!ref(ticket))return {kind:'refused' as const};
 const a=tickets.get(ticket),v=a?.view;
 if(!a||!v||a.cutting||a.prepared!==prepared||!a.attempted)return {kind:'refused' as const};
 const committed=inspectCommittedMassifGenesis(result,ticket,prepared,v.massifRepo);
 if(!committed)return {kind:'refused' as const};
 a.cutting=true;
 const uuid=v.identity.adventureId,guard=()=>candidateCurrent(a,true);
 try{
  const permit=await v.claim.run(async live=>{
   if(!live()||!guard())return null;
   const d=await v.dentRepo.lookup(uuid);if(d.kind!=='stable'||!sameIdentifiedPair(d.row,committed.sourceRow)||!live()||!guard())return null;
   const m=await v.massifRepo.lookup(uuid);if(m.kind!=='stable'||!sameIdentifiedPair(m.row,committed.row)||!live()||!guard())return null;
   const final=await v.dentRepo.lookup(uuid);if(final.kind!=='stable'||!sameIdentifiedPair(final.row,committed.sourceRow)||!live()||!guard())return null;
   return a.source.authorizeMassifCut(result,ticket,prepared);
  });
  if(!permit||!guard())throw Error('source cut');
  const state={pending:true,cancelled:false};a.cutState=state;a.transferring=true;const context=await a.source.retireForMassif(permit);if(!context){a.transferring=false;throw Error("retirement");}
  // The old candidate stage is still detached and source-bound. Never reuse.
  bindings.delete(a.binding!);tickets.delete(a.ticket!);
  try{a.stage?.dispose();}catch{if(context){context.lease.retire();await context.lease.releaseAfterRetire();}return {kind:'recovery' as const};}
  if(!context||state.cancelled||!context.lease.current()){if(context){context.lease.retire();await context.lease.releaseAfterRetire();}return {kind:'recovery' as const};}
  return {kind:'cut' as const,context:Object.freeze({...context,current:()=>!state.cancelled,finish:()=>{state.pending=false;}}),identity:permit.identity,row:permit.row,sourceRow:permit.sourceRow,dentRepo:v.dentRepo,massifRepo:v.massifRepo};
 }catch{await cleanup(a);await v.owner.abandon();return {kind:'recovery' as const};}
}
