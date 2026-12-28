/** Actual repair-only source preparation. This isolated issuer has no
 * generic dispatcher: its private receipt proves a detached native candidate;
 * only the real repair committed ACK may later mint a structural cut. */
import {inspectMountedIdentifiedMassif,reserveMountedMassifRepairSource,type MountedIdentifiedMassifOwner,type HeldMassifRepairSource} from './adventure-massif-runtime.ts';
import {previewNativeChantierRepair,repairNativeChantier} from './expedition-massif-camp.ts';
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
export type MassifRepairTicket=Readonly<{[ticketBrand]:true}>;
export type PreparedMassifRepairReceipt=Readonly<{[receiptBrand]:true}>;
const command=Object.freeze({kind:'repair-chantier' as const});
export type MountedMassifRepairRevisionInspection=Readonly<{kind:'local';command:typeof command;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;dentSourceRow:SealedPair;identity:Identity;row:SealedPair;raw:string;sourceRaw:string;session:ExpeditionSession;sourceSession:ExpeditionSession;owner:MountedIdentifiedMassifOwner;claim:StageClaim;lease:OwnerLease;writerRef:object;current():boolean;codecCurrent():boolean}>;
type Options={urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
type Outcome=Readonly<{kind:'prepared';command:typeof command;ticket:MassifRepairTicket;prepared:PreparedMassifRepairReceipt;why:string;sourceFrozen:true}>|Readonly<{kind:'refused'|'recovery';reason:string;sourceFrozen:boolean}>;
type Stage=ReturnType<typeof createIdentifiedMassifStaticStage>;
type Receipt=NonNullable<Awaited<ReturnType<Stage['prepare']>>>;
type CutState={pending:boolean;cancelled:boolean;retiring:boolean};
type Attempt={source:HeldMassifRepairSource;cutting?:boolean;cutState?:CutState;transferring?:boolean;cancelled:boolean;invalid:boolean;attempted:boolean;checking:boolean;beginning:boolean;preserveRecovery:boolean;sourceRaw?:string;identity?:Identity;subject?:CanonicalCandidateSubject;raw?:string;facts?:()=>boolean;stage?:Stage;receipt?:Receipt;prepared?:PreparedMassifRepairReceipt;view?:MountedMassifRepairRevisionInspection;cleanup?:Promise<boolean>};
const tickets=new WeakMap<object,Attempt>();
const ref=(v:unknown):v is object=>!!v&&typeof v==='object';
const ready=(s:ExpeditionSession)=>{const q=previewNativeChantierRepair(s);return q.ok&&q.cost===3;};
const gear=(s:ExpeditionSession)=>{const w=s.cloches.world;return JSON.stringify([!!w.axe,!!w.atelier?.lame,!!w.atelier?.axe2,!!w.atelier?.pic,!!w.atelier?.pick2,!!w.atelier?.cape,!!w.atelier?.jacket2]);};
function candidateCurrent(a:Attempt,deep=false){
 if(a.cancelled||a.invalid||a.checking)return false;a.checking=true;try{
 const exact=()=>!!a.sourceRaw&&a.source.owner.row===a.source.row&&!!a.subject&&!!a.identity&&identityOf(a.subject.session)===a.identity&&!!a.facts?.()&&(!a.receipt||!!a.stage?.group()&&a.stage.group()!.parent===null&&!a.stage.group()!.visible&&(!deep||identifiedMassifStaticReceiptCurrent(a.stage,a.receipt)));
 if(exact()&&a.source.current(deep)&&exact()&&!a.cancelled)return true;
 }catch{}finally{a.checking=false;}a.invalid=true;return false;
}
function access(ticket:unknown,repo:unknown,begin:boolean):MountedMassifRepairRevisionInspection|null{
 if(!ref(ticket))return null;const a=tickets.get(ticket);if(!a||!a.prepared||!a.receipt||!a.view||a.checking||a.beginning||begin&&(a.attempted||repo!==a.view.repo))return null;
 if(begin)a.beginning=true;try{if(!candidateCurrent(a,true))return null;
 if(begin){
  if(saveIdentifiedExpedition(a.view.session,()=>{if(!candidateCurrent(a))throw Error('Réparation périmée');return a.source.codec();})!==a.raw||!candidateCurrent(a,true)||!a.source.sealForPersistence())return null;
  // Irrevocable begin even if a last provider/model callback invalidates us.
  a.attempted=true;candidateCurrent(a,true);
 }
 return a.view;
 }catch{a.invalid=true;return begin&&a.attempted?a.view:null;}finally{if(begin)a.beginning=false;}
}
export function inspectMountedMassifRepairRevision(ticket:unknown){return access(ticket,null,false);}
export function beginMountedMassifRepairRevision(ticket:unknown,repo:unknown){return access(ticket,repo,true);}
export function inspectPreparedMassifRepair(ticket:unknown,prepared:unknown){if(!ref(ticket))return null;const a=tickets.get(ticket);return a?.prepared===prepared?access(ticket,null,false):null;}
function disposeStage(a:Attempt){try{a.stage?.dispose();if(a.stage?.group())a.preserveRecovery=true;}catch{a.preserveRecovery=true;}}
function cleanup(a:Attempt){if(a.cleanup)return a.cleanup;a.cancelled=true;disposeStage(a);a.cleanup=a.source.cancel(a.preserveRecovery);return a.cleanup;}
export function createIdentifiedMassifRepairPreparation(owner:MountedIdentifiedMassifOwner,options:Options={}){
 let active:Attempt|undefined;
 function offer(){
 if(active||!inspectMountedIdentifiedMassif(owner)||!ready(owner.session))return null;
 let job:Promise<Outcome>|undefined,selected:Attempt|undefined,cancelled=false;
 const refused=(reason:string,kind:'refused'|'recovery'='refused'):Outcome=>Object.freeze({kind,reason,sourceFrozen:kind==='recovery'});
 function confirm(explicit:boolean):Promise<Outcome>{
 if(cancelled)return Promise.resolve(refused('not-current'));if(job)return job;if(explicit!==true||active)return Promise.resolve(refused('not-current'));
 const reservation=reserveMountedMassifRepairSource(owner,true);if(reservation.kind!=='held')return Promise.resolve(refused('not-current',reservation.kind));
 const source=reservation.source,a:Attempt={source,cancelled:false,invalid:false,attempted:false,checking:false,beginning:false,preserveRecovery:false};selected=active=a;
 const execute=async():Promise<Outcome>=>{let reason='source-routes',why='';try{
 const ok=await owner.claim.run(async live=>{
  const held=()=>live()&&!a.cancelled&&source.current();if(!held()||!await source.verifyRoutes()||!held())return false;
  reason='source-checkpoint';const sourceRaw=source.checkpointLive();if(!sourceRaw||!held())return false;a.sourceRaw=sourceRaw;
  const parsed=parseIdentityEnvelope(sourceRaw,'massif');if(parsed.kind!=='identified'||!sameIdentity(parsed.identity,owner.identity))return false;
  reason='native-repair';const old=readNativeMassifChantierSave(parsed.payload,source.codec);
  if(old.kind!=='composite'||identityOf(old.session)!==null||saveExpedition(old.session,source.codec)!==parsed.payload||!held())return false;
  const w=old.session.cloches.world,time=w.t,equipment=gear(old.session),bag={...w.bag};
  if(time!==owner.session.cloches.world.t||equipment!==gear(owner.session)||!ready(old.session))return false;
  const result=repairNativeChantier(old.session,true);if(!result.ok){reason=result.why;return false;}why=result.why;
  if(result.cost!==3||w.t!==time||gear(old.session)!==equipment||w.bag.bois!==bag.bois-3||w.bag.pierre!==bag.pierre||w.bag.fibre!==bag.fibre||w.bag.baies!==bag.baies||old.session.massifChantier?.phase!=='restaure'||!held())return false;
  const payload=saveExpedition(old.session,source.codec),raw=encodeIdentityEnvelope(parsed.identity,payload);if(raw===sourceRaw||raw===source.row.primary||!held())return false;
  const r=readIdentifiedMassifChantierSave(raw,source.codec);if(r.kind!=='composite'||!held()||r.session.cloches.world.t!==time||gear(r.session)!==equipment)return false;
  const bound=identityOf(r.session),facts=captureFrozenNativeFacts(r.session);if(!bound||!facts||!sameIdentity(bound,owner.identity))return false;
  a.identity=bound;a.raw=raw;a.facts=facts;a.subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:r.session});
  if(saveIdentifiedExpedition(r.session,source.codec)!==raw||!candidateCurrent(a,true))return false;
  reason='target-assets';
  const stage=createIdentifiedMassifStaticStage(source.host.scene,()=>live()&&candidateCurrent(a)?a.subject!:null,()=>{if(!candidateCurrent(a))throw Error('Réparation périmée');const e=source.codec();if(!candidateCurrent(a))throw Error('Réparation périmée');return e;},options);a.stage=stage;
  const receipt=await stage.prepare();if(!receipt||!held())return false;a.receipt=receipt;
  reason='final-proof';return candidateCurrent(a,true)&&saveIdentifiedExpedition(r.session,source.codec)===raw&&await source.verifyRoutes()&&live()&&candidateCurrent(a,true);
 });
 if(ok!==true||!candidateCurrent(a,true))throw Error(reason);
 const ticket=Object.freeze({}) as MassifRepairTicket,prepared=Object.freeze({}) as PreparedMassifRepairReceipt;a.prepared=prepared;
 a.view=Object.freeze({kind:'local',command,repo:owner.repo,dentRepo:owner.dentRepo,dentSourceRow:source.dentSourceRow,identity:a.identity!,row:source.row,raw:a.raw!,sourceRaw:a.sourceRaw!,session:a.subject!.session,sourceSession:owner.session,owner,claim:owner.claim,lease:owner.lease,writerRef:owner.writerRef,current:()=>candidateCurrent(a,true),codecCurrent:()=>candidateCurrent(a)});tickets.set(ticket,a);
 return Object.freeze({kind:'prepared',command,ticket,prepared,why,sourceFrozen:true});
 }catch{const thaw=await cleanup(a);if(active===a)active=undefined;return refused(reason,thaw?'refused':'recovery');}};
 job=execute();return job;
 }
 async function cancel(){cancelled=true;const a=selected;if(!a)return;if(a.transferring){if(a.cutState?.pending)a.cutState.cancelled=true;return;}a.cancelled=true;disposeStage(a);if(job)await job;await cleanup(a);if(active===a)active=undefined;}
 return Object.freeze({confirm,cancel});
 }
 return Object.freeze({offer});
}

/** Private repair-only post-durable bridge. An ordinary physical read or
 * detached candidate alone is not a committed receipt and cannot cut. */
type RepairCutContext=Readonly<{owner:MountedIdentifiedMassifOwner;previous:SealedPair;row:SealedPair;historical:SealedPair;identity:Identity;command:typeof command;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;lease:OwnerLease;claim:StageClaim;writerRef:object;beforeRetire():boolean;markRetiring():boolean;disposePreview():boolean;abortBeforeRetire():Promise<void>;current():boolean;finish():void}>;
type RepairCutOutcome=Readonly<{kind:'cut';context:RepairCutContext}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
function matchesCommitted(v:MountedMassifRepairRevisionInspection,ack:CommittedMassifRevisionInspection|null):ack is Extract<CommittedMassifRevisionInspection,{kind:'local'}>{
 return !!ack&&ack.kind==='local'&&ack.command===v.command&&ack.command.kind==='repair-chantier'&&ack.repo===v.repo&&ack.owner===v.owner&&ack.sourceSession===v.sourceSession&&ack.session===v.session&&sameIdentity(ack.identity,v.identity)&&sameIdentifiedPair(ack.previous,v.row)&&sameIdentifiedPair(ack.dentSourceRow,v.dentSourceRow)&&ack.unchanged===false&&ack.row.primary===v.raw&&ack.row.revision===v.row.revision+1&&ack.row.backup===v.row.primary&&ack.row.backupSeal.digest===v.row.primarySeal.digest&&ack.row.primarySeal.parent===v.row.primarySeal.digest;
}
export async function consumeCommittedMassifRepairPreparation(result:unknown,ticket:unknown,prepared:unknown):Promise<RepairCutOutcome>{
 const refused=(reason:string):RepairCutOutcome=>Object.freeze({kind:'refused',reason});
 if(!ref(ticket))return refused('ticket');const a=tickets.get(ticket),v=a?.view;
 if(!a||!v||a.cutting||a.transferring||a.prepared!==prepared||!a.attempted)return refused('ticket');
 a.cutting=true;
 const recover=async(reason:string):Promise<RepairCutOutcome>=>{a.preserveRecovery=true;await cleanup(a);await v.owner.abandon();return Object.freeze({kind:'recovery',reason});};
 try{
  const inspected=inspectCommittedMassifRevision(result,ticket,v.repo);
  if(!matchesCommitted(v,inspected)){
   if(!candidateCurrent(a,true))return recover('source-authority');
   a.cutting=false;return refused('receipt');
  }
  const uuid=v.identity.adventureId,guard=()=>candidateCurrent(a,true);
  const verified=await v.claim.run(async live=>{
   const held=()=>live()&&guard();if(!held())return false;
   const m=await v.repo.lookup(uuid);if(m.kind!=='stable'||!sameIdentity(m.identity,v.identity)||!sameIdentifiedPair(m.row,inspected.row)||!held())return false;
   const d=await v.dentRepo.lookup(uuid);if(d.kind!=='stable'||!sameIdentifiedPair(d.row,v.dentSourceRow)||!held())return false;
   const final=await v.repo.lookup(uuid);return final.kind==='stable'&&sameIdentity(final.identity,v.identity)&&sameIdentifiedPair(final.row,inspected.row)&&held();
  });
  if(verified!==true||!guard())return recover('durable-routes');
  const ack=consumeCommittedMassifRevision(result,ticket,v.repo);
  if(!matchesCommitted(v,ack)||!sameIdentifiedPair(ack.row,inspected.row))return recover('receipt');
  const state:CutState={pending:true,cancelled:false,retiring:false};a.cutState=state;a.transferring=true;tickets.delete(ticket);
  const context:RepairCutContext=Object.freeze({owner:v.owner,previous:v.row,row:ack.row,historical:v.dentSourceRow,identity:v.identity,command:v.command,repo:v.repo,dentRepo:v.dentRepo,lease:v.lease,claim:v.claim,writerRef:v.writerRef,
   beforeRetire:()=>state.pending&&!state.cancelled&&!state.retiring&&candidateCurrent(a,true),
   markRetiring:()=>{if(!state.pending||state.cancelled||state.retiring)return false;state.retiring=true;return true;},
   disposePreview:()=>{if(!state.retiring)return false;disposeStage(a);return !a.preserveRecovery;},
   abortBeforeRetire:async()=>{if(state.retiring)return;state.cancelled=true;state.pending=false;await recover('source-cut');},
   current:()=>!state.cancelled,finish:()=>{state.pending=false;}});
  return Object.freeze({kind:'cut',context});
 }catch{return recover('source-cut');}
}
