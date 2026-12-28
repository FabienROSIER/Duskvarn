/** Actual post-durable Massif installation and same-subject native operations.
 * No structural command or public menu authority is introduced here. */
import {cutCommittedMassif} from './adventure-massif-preparation.ts';
import {selectedNativeMassifTravel,type NativeMassifTravel} from './adventure-massif-travel-native.ts';
import {consumeCommittedMassifTravelPreparation,inspectMountedMassifCommandRevision,beginMountedMassifCommandRevision,consumeCommittedBorrowedReturnPreparation,inspectBorrowedMassifReturnRevision,beginBorrowedMassifReturnRevision,type MountedMassifCommandRevisionInspection,type BorrowedMassifReturnInspection} from './adventure-massif-commands.ts';
import {consumeCommittedMassifRepairPreparation,inspectMountedMassifRepairRevision,beginMountedMassifRepairRevision,type MountedMassifRepairRevisionInspection} from './adventure-massif-repair-preparation.ts';
import {consumeCommittedMassifCampPreparation,inspectMountedMassifCampRevision,beginMountedMassifCampRevision,type MountedMassifCampRevisionInspection} from './adventure-massif-camp-preparation.ts';
import {consumeCommittedMassifCapePreparation,inspectMountedMassifCapeRevision,beginMountedMassifCapeRevision,type MountedMassifCapeRevisionInspection} from './adventure-massif-cape-preparation.ts';
import {consumeCommittedMassifRevision,sameIdentifiedPair,isIdentifiedDentRepository,isIdentifiedMassifRepository,identifiedReposShareCatalogue,type SealedPair,type IdentifiedDentRepository,type IdentifiedMassifRepository} from './adventure-pair-store.ts';
import {identityOf,sameIdentity,saveIdentifiedExpedition} from './adventure-codec.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {claimBelongsToLease,createAdventureOwnership,type StageClaim,type OwnerLease} from './adventure-ownership.ts';
import {createIdentifiedMassifStaticStage,identifiedMassifStaticReceiptCurrent,identifiedDentLiveFrameCurrent,identifiedDentLiveMovementFrameCurrent,type AlpineLiveLease} from './alpine-static-stage.ts';
import {identifiedDentPreparedModelCurrent,identifiedDentClaimedModelCurrent,presentedStageCurrent,identifiedDentPresentedMovementCurrent,isCanonicalAlpineHost,type CanonicalAlpineHost,type CanonicalAlpineClaim,type CanonicalCampPick,type CanonicalCandidateSubject,type CanonicalRuntimeView} from './canonical-alpine-host.ts';
import {stepExpeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {interactNativeMassif,nativeMassifDockTarget,nativeMassifPassage,presentationNativeMassif} from './expedition-massif.ts';
import {interactNativeDent,nativeDentDockTarget} from './expedition-dent.ts';
import {gatherNativeCombe} from './expedition-massif-camp.ts';
import {previewNativeChantierRepair,previewNativeMassifCamp,type CampKind} from './expedition-massif-camp.ts';
import {presentationNativeAlpineOrdinary} from './alpine-ordinary-projection.ts';
import {presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import type {IdentifiedOrdinaryRenderBinding,IdentifiedOrdinaryRenderCheckpoint,IdentifiedOrdinaryRenderReceipt} from './render.ts';
import type {Helm} from './navigation.ts';
import {costs,type P} from './world.ts';
import {parseIdentityEnvelope,proofOfSealed,type Identity} from './adventure-identity.ts';
import {legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import {readNativeMassifChantierSave,saveExpedition} from './expedition-save.ts';
import {previewNativeChantierCape} from './expedition-massif-craft.ts';
import type {IdentifiedMassifCapeCandidate} from './adventure-massif-cape-preparation.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
export type IdentifiedMassifModelBinding=Readonly<{kind:'identified-massif-mounted';subject:CanonicalCandidateSubject;raw:string}>;
export type MountedIdentifiedMassifOwner=Readonly<{identity:Identity;row:SealedPair;session:ExpeditionSession;lease:OwnerLease;claim:StageClaim;writerRef:object;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;runtime:CanonicalRuntimeView;current():boolean;step(dt:number,helm:Helm,dir?:P,sprint?:boolean):boolean;interact():NativeResult;gather(id?:string):NativeResult;save():Promise<MassifMountedSaveOutcome>;close():Promise<MassifMountedCloseOutcome>;abandon():Promise<boolean>}>;
type NativeResult=Readonly<{ok:boolean;why:string}>;
export type MassifMountedSaveOutcome=Readonly<{kind:'saved'|'unchanged';row:SealedPair}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
type MountedMassifSaveInspection=Readonly<{kind:'save';repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;dentSourceRow:SealedPair;identity:Identity;row:SealedPair;raw:string;sourceRaw:string;session:ExpeditionSession;sourceSession:ExpeditionSession;owner:MountedIdentifiedMassifOwner|BorrowedIdentifiedMassifOwner;claim:StageClaim;lease:OwnerLease;writerRef:object;current():boolean;codecCurrent():boolean}>;
export type MassifMountedCloseOutcome=Readonly<{kind:'closed';row:SealedPair}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
export type MountedMassifRevisionInspection=MountedMassifSaveInspection|MountedMassifCommandRevisionInspection|MountedMassifRepairRevisionInspection|MountedMassifCampRevisionInspection|MountedMassifCapeRevisionInspection|BorrowedMassifReturnInspection;
type Outcome=Readonly<{kind:'mounted';owner:MountedIdentifiedMassifOwner}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
type Options={urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
type Stage=ReturnType<typeof createIdentifiedMassifStaticStage>;
type Candidate={host:CanonicalAlpineHost;lease:OwnerLease;claim:StageClaim;writerRef:object;identity:Identity;subject:CanonicalCandidateSubject;binding:IdentifiedMassifModelBinding;facts:()=>boolean;codec:ExpeditionCodecProvider;row:SealedPair;dentSourceRow:SealedPair;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;model?:CanonicalAlpineClaim;stage?:Stage;live?:AlpineLiveLease;runtime?:CanonicalRuntimeView;frame?:object;nonce?:object;phase:'preparing'|'installing'|'active'|'retired';pendingCurrent:()=>boolean;invalid:boolean;owner?:MountedIdentifiedMassifOwner;busy?:object;closing?:object;checking?:boolean;renderScope?:object;saveJob?:Promise<MassifMountedSaveOutcome>;closingPrior?:Promise<MassifMountedSaveOutcome>;closeJob?:Promise<MassifMountedCloseOutcome>;retirement?:Promise<boolean>;retirementMode?:'release'|'retain';closed?:boolean};
type FreshMassifContext={host:CanonicalAlpineHost;lease:OwnerLease;provider:ExpeditionCodecProvider;identity:Identity;row:SealedPair;sourceRow:SealedPair;dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;current:()=>boolean;finish:()=>void};
const bindings=new WeakMap<object,Candidate>(),owners=new WeakMap<object,Candidate>();
// Private page-lifetime pointer. Only true outer publication of an actual
// mounted owner can update it; a retired old owner cannot release its successor.
const latestByLease=new WeakMap<OwnerLease,MountedIdentifiedMassifOwner>();
const revisions=new WeakMap<object,{view:MountedMassifSaveInspection;begun:boolean;checking:boolean}>();
function reference(o:unknown):o is object{return !!o&&typeof o==='object';}
function accessRevision(ticket:unknown,repo:unknown,begin:boolean):MountedMassifSaveInspection|null{
 if(!reference(ticket))return null;const state=revisions.get(ticket);if(!state||state.checking||begin&&(state.begun||state.view.repo!==repo))return null;state.checking=true;
 try{if(!state.view.current())return null;if(begin)state.begun=true;return state.view;}catch{return null;}finally{state.checking=false;}
}
/** Disjoint actual issuer brands. Never fall back from a failed save ticket. */
export function inspectMountedMassifRevision(ticket:unknown):MountedMassifRevisionInspection|null{return reference(ticket)&&revisions.has(ticket)?accessRevision(ticket,null,false):inspectMountedMassifCommandRevision(ticket)??inspectMountedMassifRepairRevision(ticket)??inspectMountedMassifCampRevision(ticket)??inspectMountedMassifCapeRevision(ticket)??inspectBorrowedMassifReturnRevision(ticket);}
export function beginMountedMassifRevision(ticket:unknown,repo:unknown):MountedMassifRevisionInspection|null{return reference(ticket)&&revisions.has(ticket)?accessRevision(ticket,repo,true):beginMountedMassifCommandRevision(ticket,repo)??beginMountedMassifRepairRevision(ticket,repo)??beginMountedMassifCampRevision(ticket,repo)??beginMountedMassifCapeRevision(ticket,repo)??beginBorrowedMassifReturnRevision(ticket,repo);}
function refsOnly(a:Candidate){return !a.invalid&&a.phase!=='retired'&&a.pendingCurrent()&&bindings.get(a.binding)===a&&a.lease.current()&&a.lease.slot()===null&&claimBelongsToLease(a.claim,a.lease)&&a.claim.matches(a.identity.stageId,a.subject.session,a.writerRef)&&sameIdentity(identityOf(a.subject.session),a.identity);}
function refs(a:Candidate){return refsOnly(a)&&a.facts();}
function codec(a:Candidate){if(!refs(a))throw Error('Massif changé');const e=a.codec();if(!refs(a)||a.subject.session.cloches.world.j6?.version===2&&e.j6LiveLabCodec!==true)throw Error('Massif codec');return e;}
function modelCurrent(a:Candidate,deep:boolean){return !!a.model&&a.model.modelCurrent(deep)&&identifiedDentClaimedModelCurrent(a.model,a.binding,deep);}
function current(a:Candidate,deep=true){try{if(refs(a)&&!!codec(a)&&(a.phase==='preparing'||modelCurrent(a,deep))&&refs(a))return true;}catch{}a.invalid=true;return false;}
export function isCurrentIdentifiedMassifBinding(b:IdentifiedMassifModelBinding,host:CanonicalAlpineHost){const a=bindings.get(b);return !!a&&a.host===host&&a.binding===b&&a.phase==='preparing'&&current(a);}
/** Within the synchronous real renderer group, nested stage/frame getters use
 * exact actual references and shallow model evidence. The enclosing caller
 * owes a complete native graph and depth-appropriate proof before and after. */
function renderCurrent(a:Candidate){
 if(a.phase!=='active'||!a.renderScope)return current(a);
 const token=a.renderScope;try{if(!refsOnly(a)||!modelCurrent(a,false)||!refsOnly(a))throw Error('Massif model');const e=a.codec();if(a.renderScope!==token||!refsOnly(a)||a.subject.session.cloches.world.j6?.version===2&&e.j6LiveLabCodec!==true)throw Error('Massif renderer');return true;}catch{a.invalid=true;return false;}
}
function renderScope<T>(a:Candidate,work:()=>T):T|null{
 if(a.phase!=='active'||!a.owner)return work();if(a.renderScope)return null;const token=Object.freeze({});a.renderScope=token;try{return work();}finally{if(a.renderScope===token)a.renderScope=undefined;}
}
function presented(a:Candidate,deep=true){
 if(a.checking||a.renderScope)return false;a.checking=true;
 try{const root=a.stage?.group(),frame=a.frame,nonce=a.nonce;if(!root||!a.live||!a.model||!frame||!nonce||!current(a,deep))return false;
  const observed=renderScope(a,()=>deep?presentedStageCurrent(a.model!,root,frame,a.subject):identifiedDentPresentedMovementCurrent(a.model!,a.binding,root,frame,a.subject));
  return observed===nonce&&a.frame===frame&&a.nonce===nonce&&current(a,deep)&&(deep?identifiedDentLiveFrameCurrent(a.stage,a.live,frame):!!identifiedDentLiveMovementFrameCurrent(a.stage,a.live,frame))&&identifiedDentClaimedModelCurrent(a.model,a.binding,deep)&&refs(a);
 }catch{return false;}finally{a.checking=false;}
}
function playable(a:Candidate){return a.phase==='active'&&!a.busy&&!a.closing&&!a.checking&&!a.renderScope&&!a.invalid&&!!a.owner&&owners.get(a.owner)===a;}
export function inspectMountedIdentifiedMassif(owner:unknown):MountedIdentifiedMassifOwner|null{const a=reference(owner)&&owners.get(owner);return a&&playable(a)&&presented(a)?owner as MountedIdentifiedMassifOwner:null;}
function redraw(a:Candidate,dt:number,deep=true){try{
 if(!a.runtime||!a.model||!a.stage||!a.live||!current(a,deep))return false;
 const drawn=renderScope(a,()=>{if(!a.host.draw(a.runtime!,dt))return null;const frame=a.runtime!.frameToken(),root=a.stage!.group();if(!frame||!root)return null;const nonce=deep?presentedStageCurrent(a.model!,root,frame,a.subject):identifiedDentPresentedMovementCurrent(a.model!,a.binding,root,frame,a.subject);return nonce?{frame,nonce}:null;});
 if(!drawn)return false;const movement=identifiedDentLiveMovementFrameCurrent(a.stage,a.live,drawn.frame);if(!movement)return false;
 const exactDeep=deep||movement==='deep';if(!current(a,exactDeep)||(exactDeep&&!identifiedDentLiveFrameCurrent(a.stage,a.live,drawn.frame))||!refs(a))return false;
 a.frame=drawn.frame;a.nonce=drawn.nonce;return presented(a,exactDeep);
 }catch{return false;}}
function stepMounted(a:Candidate,dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false){
 if(!playable(a))return false;const token=Object.freeze({});a.busy=token;try{
  if(!presented(a,false))throw Error('Massif not presented');if(!reference(helm)||!reference(dir))return false;const controls={throttle:helm.throttle,steer:helm.steer},direction={x:dir.x,z:dir.z};
  // Even an invalid control may have run a caller getter; check the actual
  // native graph again before treating an invalid primitive as a clean refusal.
  if(!presented(a,false))throw Error('Massif input stale');
  if(![dt,controls.throttle,controls.steer,direction.x,direction.z].every(Number.isFinite)||dt<=0||dt>.25||typeof sprint!=='boolean'||Math.abs(controls.throttle)>1||Math.abs(controls.steer)>1||Math.abs(direction.x)>1||Math.abs(direction.z)>1)return false;
  stepExpeditionSession(a.subject.session,dt,controls,direction,sprint);
  const facts=captureFrozenNativeFacts(a.subject.session);if(!facts)throw Error('Massif native graph');a.facts=facts;
  if(!redraw(a,dt,false))throw Error('Massif presentation');return true;
 }catch{a.invalid=true;return false;}finally{if(a.busy===token)a.busy=undefined;}
}
const denied=():NativeResult=>Object.freeze({ok:false,why:'Action indisponible.'});
function localAction(a:Candidate,kind:'interact'|'gather',id?:string):NativeResult{
 if(!playable(a))return denied();const token=Object.freeze({});a.busy=token;try{
  if(!presented(a))throw Error('Massif not presented');const s=a.subject.session,before=a.facts;let result:NativeResult;
  if(kind==='gather'){if(id!==undefined&&typeof id!=='string')return denied();result=gatherNativeCombe(s,id);}
  else if(s.massif?.trip){if(nativeMassifDockTarget(s)!==null)return denied();result=interactNativeMassif(s);}
  else{if(presentationNativeAlpineOrdinary(s)||nativeDentDockTarget(s)==='goulet'||nativeMassifPassage(s))return denied();result=interactNativeDent(s);}
  if(!result.ok){if(!before()||!presented(a))throw Error('Refused native action changed');return Object.freeze({...result});}
  const facts=captureFrozenNativeFacts(s);if(!facts)throw Error('Massif native graph');a.facts=facts;
  if(!redraw(a,0))throw Error('Massif presentation');return Object.freeze({...result});
 }catch{a.invalid=true;return denied();}finally{if(a.busy===token)a.busy=undefined;}
}
function saveMounted(a:Candidate,closeToken?:object):Promise<MassifMountedSaveOutcome>{
 const refused=(reason:string):MassifMountedSaveOutcome=>Object.freeze({kind:'refused',reason});
 if(a.phase!=='active'||a.closing!==closeToken||a.busy||a.checking||a.renderScope||a.invalid||!a.owner||owners.get(a.owner)!==a||!a.live||!a.frame||!a.nonce)return Promise.resolve(refused('not-current'));
 const token=Object.freeze({}),owner=a.owner,row=a.row,frame=a.frame,nonce=a.nonce;let ticket:object|undefined;a.busy=token;
 const recovery=(reason:string):MassifMountedSaveOutcome=>{a.invalid=true;return Object.freeze({kind:'recovery',reason});};
 let settle!:(v:MassifMountedSaveOutcome)=>void;const job=new Promise<MassifMountedSaveOutcome>(resolve=>{settle=resolve;});a.saveJob=job;
 const execute=async():Promise<MassifMountedSaveOutcome>=>{try{
  let revoked=false;const guard=(deep:boolean)=>{try{const exact=()=>!revoked&&a.phase==='active'&&(a.closing===closeToken||closeToken===undefined&&a.closing!==undefined&&a.closingPrior===job)&&a.busy===token&&a.owner===owner&&owners.get(owner)===a&&a.row===row&&a.frame===frame&&a.nonce===nonce;if(!exact()||!presented(a,deep)||!exact()){revoked=true;return false;}return true;}catch{revoked=true;return false;}};
  const current=()=>guard(true),codecCurrent=()=>guard(false);if(!current())return recovery('authority');const session=a.subject.session;
  const raw=saveIdentifiedExpedition(session,()=>{if(!codecCurrent())throw Error('Massif save stale');const opts=codec(a);if(!codecCurrent())throw Error('Massif save stale');return opts;});
  if(!current())return recovery('authority');ticket=Object.freeze({});const view:MountedMassifSaveInspection=Object.freeze({kind:'save',repo:a.repo,dentRepo:a.dentRepo,dentSourceRow:a.dentSourceRow,identity:a.identity,row,raw,sourceRaw:raw,session,sourceSession:session,owner,claim:a.claim,lease:a.lease,writerRef:a.writerRef,current,codecCurrent});revisions.set(ticket,{view,begun:false,checking:false});
  const result=await a.repo.reviseMounted(ticket);if(result.kind!=='committed')return recovery(result.reason);
  if(!current())return recovery('authority');const ack=consumeCommittedMassifRevision(result,ticket,a.repo);
  if(!ack||ack.kind!=='save'||ack.owner!==owner||ack.session!==session||!sameIdentifiedPair(ack.dentSourceRow,a.dentSourceRow)||!sameIdentifiedPair(ack.previous,row)||!sameIdentity(ack.identity,a.identity)||!sameIdentifiedPair(ack.row,result.row)||ack.row.primary!==raw||!current())return recovery('ack');
  a.row=ack.row;if(!redraw(a,0))return recovery('presentation');return Object.freeze({kind:ack.unchanged?'unchanged':'saved',row:ack.row});
 }catch{return recovery('error');}};
 const finish=(out:MassifMountedSaveOutcome)=>{try{if((out.kind==='saved'||out.kind==='unchanged')&&(a.busy!==token||a.row!==out.row||!presented(a)))out=recovery('authority');}catch{out=recovery('authority');}finally{if(ticket)revisions.delete(ticket);if(a.busy===token)a.busy=undefined;if(a.saveJob===job)a.saveJob=undefined;}settle(out);};
 void execute().then(finish,()=>finish(recovery('error')));return job;
}
/** Purpose-specific hold on the actual mounted Massif source for native travel.
 * This cannot mint a detached subject, raw ticket, writer or committed target. */
export type HeldMassifTravelSource=Readonly<{owner:MountedIdentifiedMassifOwner;host:CanonicalAlpineHost;command:NativeMassifTravel;row:SealedPair;dentSourceRow:SealedPair;current(deep?:boolean):boolean;codec:ExpeditionCodecProvider;checkpointLive():string|null;verifyRoutes():Promise<boolean>;sealForPersistence():boolean;cancel(preserveRecovery?:boolean):Promise<boolean>}>;
type MassifTravelReservation=Readonly<{kind:'held';source:HeldMassifTravelSource}>|Readonly<{kind:'refused'|'recovery'}>;
export function reserveMountedMassifTravelSource(owner:unknown,command:NativeMassifTravel,explicit:boolean):MassifTravelReservation{
 const refused=Object.freeze({kind:'refused' as const}),needsRecovery=Object.freeze({kind:'recovery' as const});
 if(explicit!==true||!reference(owner))return refused;const actual=owners.get(owner);if(!actual||actual.phase!=='active'||actual.owner!==owner||actual.busy||actual.closing||actual.checking||actual.renderScope)return refused;const a=actual;
 if(a.invalid||!refs(a)){a.invalid=true;return needsRecovery;}
 if(selectedNativeMassifTravel(a.subject.session)!==command)return refused;
 const o=owner as MountedIdentifiedMassifOwner,claim=a.claim,row=a.row,historical=a.dentSourceRow,frame=a.frame,nonce=a.nonce,token=Object.freeze({});a.busy=token;
 let revoked=false,checking=false,attempted=false,routeUnsafe=false,sourceRaw:string|undefined,cleanup:Promise<boolean>|undefined;
 const exact=()=>!revoked&&a.phase==='active'&&!a.invalid&&a.busy===token&&!a.closing&&a.owner===o&&owners.get(o)===a&&a.claim===claim&&a.row===row&&a.dentSourceRow===historical&&a.frame===frame&&a.nonce===nonce&&refs(a)&&selectedNativeMassifTravel(a.subject.session)===command;
 const held=(deep=true)=>{if(checking)return false;checking=true;try{if(exact()&&presented(a,deep)&&exact())return true;}catch{}finally{checking=false;}revoked=true;return false;};
 const liveCodec:ExpeditionCodecProvider=()=>{if(!held(false))throw Error('Voyage Massif périmé');const e=codec(a);if(!held(false))throw Error('Voyage Massif périmé');return e;};
 function recover(){revoked=true;a.invalid=true;if(a.busy===token)a.busy=undefined;return false;}
 function checkpointLive(){try{if(!held())return null;if(sourceRaw!==undefined)return sourceRaw;const raw=saveIdentifiedExpedition(a.subject.session,liveCodec);if(!held())return null;sourceRaw=raw;return raw;}catch{revoked=true;return null;}}
 async function verifyRoutes(){try{
  const checkMassif=async()=>{if(!held())return false;const r=await a.repo.lookup(a.identity.adventureId);if(r.kind!=='stable'||!sameIdentity(r.identity,a.identity)||!sameIdentifiedPair(r.row,row)){routeUnsafe=true;return false;}return held();};
  if(!await checkMassif())return false;const d=await a.dentRepo.lookup(a.identity.adventureId);if(d.kind!=='stable'||!sameIdentifiedPair(d.row,historical)){routeUnsafe=true;return false;}if(!held())return false;return await checkMassif();
 }catch{routeUnsafe=true;return false;}}
 function cancel(preserveRecovery=false){if(cleanup)return cleanup;cleanup=(async()=>{try{if(preserveRecovery||attempted||routeUnsafe||!held())return recover();const ok=await claim.run(async live=>live()&&await verifyRoutes()&&live()&&held());if(ok!==true||!held())return recover();a.busy=undefined;revoked=true;return true;}catch{return recover();}})();return cleanup;}
 if(!held()){recover();return needsRecovery;}
 const source:HeldMassifTravelSource=Object.freeze({owner:o,host:a.host,command,row,dentSourceRow:historical,current:held,codec:liveCodec,checkpointLive,verifyRoutes,sealForPersistence:()=>{if(attempted||sourceRaw===undefined||routeUnsafe||!held())return false;attempted=true;return true;},cancel});return Object.freeze({kind:'held',source});
}
/** All actual model/claim retirement is terminal before invoking callbacks.
 * Retained mode is private for a future consumed structural revision only. */
function retireCandidate(a:Candidate,mode:'release'|'retain'='release'):Promise<boolean>{
 if(a.retirement)return a.retirementMode===mode?a.retirement:Promise.resolve(false);
 a.retirementMode=mode;a.phase='retired';bindings.delete(a.binding);if(a.owner&&latestByLease.get(a.lease)===a.owner)latestByLease.delete(a.lease);a.claim.retire();
 a.retirement=Promise.resolve().then(async()=>{
  let done=true,released=false;
  try{a.model?.retire();}catch{done=false;}
  try{if(a.model?.modelCurrent())done=false;}catch{done=false;}
  try{a.stage?.dispose();if(a.stage?.group())done=false;}catch{done=false;}
  try{a.host.cancel(a.binding);}catch{done=false;}
  try{if(!await a.claim.drain())done=false;}catch{done=false;}
  if(mode==='retain'&&done&&a.lease.current()&&a.lease.slot()===null)return true;
  try{a.lease.retire();released=await a.lease.releaseAfterRetire();}catch{done=false;}
  return mode==='release'&&done&&released;
 });return a.retirement;
}
/** Page lifecycle is terminal, even during a legitimate held operation.
 * Only the latest genuinely mounted owner may invalidate its exact lease.
 * An old owner surviving a retained structural cut must never retire the
 * replacement's lease. No save acknowledgement is implied. */
export function invalidateMountedIdentifiedMassifPage(owner:unknown):Promise<boolean>{
 if(!reference(owner))return Promise.resolve(false);
 const a=owners.get(owner);if(!a||a.owner!==owner||a.phase!=='active'||latestByLease.get(a.lease)!==owner)return Promise.resolve(false);
 a.invalid=true;a.lease.retire();return retireCandidate(a);
}
function abandonCandidate(a:Candidate){return a.closed||a.retirementMode==='retain'||a.busy||a.closing||a.checking||a.renderScope?Promise.resolve(false):retireCandidate(a);}
async function readExactMassif(identity:Identity,row:SealedPair,sourceRow:SealedPair,dentRepo:IdentifiedDentRepository,massifRepo:IdentifiedMassifRepository,guard:()=>boolean){
 if(!guard())return null;const m=await massifRepo.lookup(identity.adventureId);if(m.kind!=='stable'||!sameIdentifiedPair(m.row,row)||!sameIdentity(m.identity,identity)||!guard())return null;
 const d=await dentRepo.lookup(identity.adventureId);if(d.kind!=='stable'||!sameIdentifiedPair(d.row,sourceRow)||!guard())return null;
 const final=await massifRepo.lookup(identity.adventureId);return final.kind==='stable'&&sameIdentifiedPair(final.row,row)&&sameIdentity(final.identity,identity)&&guard()?m:null;
}
/** A fixed repair quote of the actual current ramp, without arbitrary
 * command/coordinate selection. Freeze the exact latest presented native
 * subject before any asynchronous asset or route read. No ticket/write here. */
export type HeldMassifRepairSource=Readonly<{owner:MountedIdentifiedMassifOwner;host:CanonicalAlpineHost;quote:Readonly<{kind:'repair-chantier';cost:3}>;row:SealedPair;dentSourceRow:SealedPair;current(deep?:boolean):boolean;codec:ExpeditionCodecProvider;checkpointLive():string|null;verifyRoutes():Promise<boolean>;sealForPersistence():boolean;cancel(preserveRecovery?:boolean):Promise<boolean>}>;
type RepairReservation=Readonly<{kind:'held';source:HeldMassifRepairSource}>|Readonly<{kind:'refused'|'recovery'}>;
export function reserveMountedMassifRepairSource(owner:unknown,explicit:boolean):RepairReservation{
 const refused=Object.freeze({kind:'refused' as const}),recovery=Object.freeze({kind:'recovery' as const});
 if(explicit!==true||!reference(owner))return refused;
 const actual=owners.get(owner);
 if(!actual||!playable(actual)||actual.owner!==owner||latestByLease.get(actual.lease)!==actual.owner)return refused;const a=actual;
 const quoteReady=()=>{const q=previewNativeChantierRepair(a.subject.session);return q.ok&&q.cost===3;};
 try{if(!presented(a)){a.invalid=true;return recovery;}if(!quoteReady())return refused;if(!playable(a)||!presented(a)){a.invalid=true;return recovery;}}
 catch{a.invalid=true;return recovery;}
 const o=owner as MountedIdentifiedMassifOwner,claim=a.claim,row=a.row,historical=a.dentSourceRow,frame=a.frame,nonce=a.nonce,token=Object.freeze({});a.busy=token;
 const quote=Object.freeze({kind:'repair-chantier' as const,cost:3 as const});
 let revoked=false,checking=false,attempted=false,routeUnsafe=false,sourceRaw:string|undefined,cleanup:Promise<boolean>|undefined;
 const exact=()=>!revoked&&a.phase==='active'&&!a.invalid&&a.busy===token&&!a.closing&&a.owner===o&&owners.get(o)===a&&latestByLease.get(a.lease)===o&&a.claim===claim&&a.row===row&&a.dentSourceRow===historical&&a.frame===frame&&a.nonce===nonce&&refs(a);
 const held=(deep=true)=>{if(checking)return false;checking=true;try{if(exact()&&presented(a,deep)&&exact())return true;}catch{}finally{checking=false;}revoked=true;return false;};
 const liveCodec:ExpeditionCodecProvider=()=>{if(!held(false))throw Error('Réparation Massif périmée');const e=codec(a);if(!held(false))throw Error('Réparation Massif périmée');return e;};
 function recover(){revoked=true;a.invalid=true;if(a.busy===token)a.busy=undefined;return false;}
 function checkpointLive(){try{if(!held())return null;if(sourceRaw!==undefined)return sourceRaw;if(!quoteReady())return null;const raw=saveIdentifiedExpedition(a.subject.session,liveCodec);if(!held()||!quoteReady())return null;sourceRaw=raw;return raw;}catch{revoked=true;return null;}}
 async function verifyRoutes(){try{const result=await readExactMassif(a.identity,row,historical,a.dentRepo,a.repo,held);if(result&&held())return true;}catch{}routeUnsafe=true;return false;}
 function cancel(preserveRecovery=false){if(cleanup)return cleanup;cleanup=(async()=>{try{if(preserveRecovery||attempted||routeUnsafe||!held())return recover();const ok=await claim.run(async live=>live()&&await verifyRoutes()&&live()&&held());if(ok!==true||!held())return recover();a.busy=undefined;revoked=true;return true;}catch{return recover();}})();return cleanup;}
 if(!held()||!quoteReady()){recover();return recovery;}
 const source:HeldMassifRepairSource=Object.freeze({owner:o,host:a.host,quote,row,dentSourceRow:historical,current:held,codec:liveCodec,checkpointLive,verifyRoutes,
  sealForPersistence:()=>{if(attempted||sourceRaw===undefined||routeUnsafe||!held()||!quoteReady()||!held())return false;attempted=true;return true;},cancel});
 return Object.freeze({kind:'held',source});
}
/** Camp placement is quoted only by the genuine canonical claim's CSS ray hit.
 * Quotes are exact object capabilities associated with the latest actual
 * owner/claim/frame/nonce/camera, never accepted as caller world coordinates. */
type CampPrice=Readonly<{bois:number;pierre:number;fibre:number}>;
export type MountedMassifCampQuote=Readonly<{kind:CampKind;point:Readonly<{x:number;z:number}>;angle:number;cost:CampPrice}>;
type CampQuoteResult=Readonly<{ok:true;why:string;quote:MountedMassifCampQuote}>|Readonly<{ok:false;why:string}>;
type CampQuoteRecord={owner:MountedIdentifiedMassifOwner;model:CanonicalAlpineClaim;frame:object;nonce:object;row:SealedPair;pick:CanonicalCampPick;quote:MountedMassifCampQuote};
const campQuotes=new WeakMap<object,CampQuoteRecord>();
function campPrice(kind:CampKind):CampPrice|null{
 const p=costs[kind];if(!p||p.baies!==0||(kind==='toit'?(p.bois!==4||p.pierre!==0||p.fibre!==3):(p.bois!==3||p.pierre!==3||p.fibre!==0)))return null;
 return Object.freeze({bois:p.bois,pierre:p.pierre,fibre:p.fibre});
}
function campPickExact(a:Candidate,record:CampQuoteRecord,deep=true){
 const same=()=>a.owner===record.owner&&owners.get(record.owner)===a&&latestByLease.get(a.lease)===record.owner&&a.model===record.model&&a.frame===record.frame&&a.nonce===record.nonce&&a.row===record.row&&refs(a);
 if(!same()||!presented(a,deep))return false;
 const picked=renderScope(a,()=>record.model.campPickCurrent(record.pick));
 return picked===true&&same()&&presented(a,deep)&&same();
}
function campPlanReady(a:Candidate,record:CampQuoteRecord){
 const q=record.quote,p=campPrice(q.kind);return !!p&&p.bois===q.cost.bois&&p.pierre===q.cost.pierre&&p.fibre===q.cost.fibre&&previewNativeMassifCamp(a.subject.session,q.kind,q.point,q.angle).ok;
}
export function quoteMountedMassifCamp(owner:unknown,kind:CampKind,clientX:number,clientY:number,angle=0):CampQuoteResult{
 const denied=(why:string)=>Object.freeze({ok:false as const,why});
 if(!reference(owner))return denied('Approche le chantier à pied.');campQuotes.delete(owner);
 if((kind!=='toit'&&kind!=='feu')||![clientX,clientY,angle].every(Number.isFinite))return denied('Visée invalide.');
 const a=owners.get(owner);
 if(!a||!playable(a)||a.owner!==owner||latestByLease.get(a.lease)!==a.owner||!a.model||!a.frame||!a.nonce)return denied('Rendu du chantier indisponible.');
 const token=Object.freeze({});a.busy=token;try{
  if(!presented(a))return denied('Rendu du chantier indisponible.');
  const model=a.model,frame=a.frame,nonce=a.nonce,row=a.row,pick=renderScope(a,()=>model.pickCamp(clientX,clientY));
  if(!pick||![pick.point.x,pick.point.y,pick.point.z].every(Number.isFinite)||!presented(a)||a.model!==model||a.frame!==frame||a.nonce!==nonce||a.row!==row)return denied('Vise le terrain en vue rapprochée.');
  const point=Object.freeze({x:pick.point.x,z:pick.point.z}),rotation=kind==='toit'?Math.atan2(Math.sin(angle),Math.cos(angle)):0,price=campPrice(kind);
  if(!price)return denied('Coût du chantier à vérifier.');
  const result=previewNativeMassifCamp(a.subject.session,kind,point,rotation);if(!result.ok)return denied(result.why);
  const quote:MountedMassifCampQuote=Object.freeze({kind,point,angle:rotation,cost:price}),record:CampQuoteRecord={owner:owner as MountedIdentifiedMassifOwner,model,frame,nonce,row,pick,quote};
  if(!campPickExact(a,record)||!campPlanReady(a,record)||!campPickExact(a,record))return denied('Visée périmée.');
  campQuotes.set(owner,record);return Object.freeze({ok:true as const,why:result.why,quote});
 }catch{return denied('Visée indisponible.');}finally{if(a.busy===token)a.busy=undefined;}
}
export function inspectMountedMassifCampQuote(owner:unknown,quote:unknown):boolean{
 if(!reference(owner))return false;const record=campQuotes.get(owner);if(!record||record.quote!==quote)return false;
 const a=owners.get(owner);try{if(a&&playable(a)&&campPickExact(a,record)&&campPlanReady(a,record)&&campPickExact(a,record)&&campQuotes.get(owner)===record)return true;}catch{}
 if(campQuotes.get(owner)===record)campQuotes.delete(owner);return false;
}
export function cancelMountedMassifCampQuote(owner:unknown,quote?:MountedMassifCampQuote){if(reference(owner)&&(!quote||campQuotes.get(owner)?.quote===quote))campQuotes.delete(owner);}
/** Actual present-only camera refresh while on foot at the Massif. No
 * simulation tick, arbitrary draw capability, persistent write or quote reuse. */
export function refreshMountedMassifPresentation(owner:unknown):boolean{
 if(!reference(owner))return false;
 const a=owners.get(owner);
 if(!a||!playable(a)||a.owner!==owner||latestByLease.get(a.lease)!==a.owner)return false;
 const view=presentationNativeMassif(a.subject.session);
 if(!view||view.atSea||!a.subject.session.massifCamp?.nodes)return false;
 const token=Object.freeze({}),facts=a.facts,row=a.row,nonce=a.nonce;a.busy=token;campQuotes.delete(owner);
 try{
  if(!nonce||!presented(a)||!facts()||!redraw(a,0)||a.nonce===nonce||a.row!==row||a.facts!==facts||!facts()||!presented(a)){
   a.invalid=true;return false;
  }
  return true;
 }catch{a.invalid=true;return false;}finally{if(a.busy===token)a.busy=undefined;}
}

/** Private, one-shot hold of the selected actual roof/fire quote; its
 * point never enters here except through the canonical branded ray hit. */
export type HeldMassifCampSource=Readonly<{owner:MountedIdentifiedMassifOwner;host:CanonicalAlpineHost;quote:MountedMassifCampQuote;row:SealedPair;dentSourceRow:SealedPair;current(deep?:boolean):boolean;codec:ExpeditionCodecProvider;checkpointLive():string|null;verifyRoutes():Promise<boolean>;sealForPersistence():boolean;cancel(preserveRecovery?:boolean):Promise<boolean>}>;
type CampReservation=Readonly<{kind:'held';source:HeldMassifCampSource}>|Readonly<{kind:'refused'|'recovery'}>;
export function reserveMountedMassifCampSource(owner:unknown,quote:unknown,explicit:boolean):CampReservation{
 const refused=Object.freeze({kind:'refused' as const}),recovery=Object.freeze({kind:'recovery' as const});
 if(explicit!==true||!reference(owner)||!inspectMountedMassifCampQuote(owner,quote))return refused;
 const actual=owners.get(owner),selected=campQuotes.get(owner);if(!actual||!selected||selected.quote!==quote||!playable(actual)||actual.owner!==owner)return refused;const a=actual,record=selected;
 // Irreversible selection of this exact quote precedes any provider/hit callback.
 campQuotes.delete(owner);
 const o=record.owner,claim=a.claim,row=a.row,historical=a.dentSourceRow,frame=a.frame,nonce=a.nonce,token=Object.freeze({});a.busy=token;
 let revoked=false,checking=false,attempted=false,routeUnsafe=false,sourceRaw:string|undefined,cleanup:Promise<boolean>|undefined;
 const exact=()=>!revoked&&a.phase==='active'&&!a.invalid&&a.busy===token&&!a.closing&&a.owner===o&&owners.get(o)===a&&latestByLease.get(a.lease)===o&&a.claim===claim&&a.row===row&&a.dentSourceRow===historical&&a.frame===frame&&a.nonce===nonce&&refs(a);
 const held=(deep=true)=>{if(checking)return false;checking=true;try{if(exact()&&campPickExact(a,record,deep)&&exact())return true;}catch{}finally{checking=false;}revoked=true;return false;};
 const liveCodec:ExpeditionCodecProvider=()=>{if(!held(false))throw Error('Pose Massif périmée');const e=codec(a);if(!held(false))throw Error('Pose Massif périmée');return e;};
 function recover(){revoked=true;a.invalid=true;if(a.busy===token)a.busy=undefined;return false;}
 function checkpointLive(){try{if(!held())return null;if(sourceRaw!==undefined)return sourceRaw;if(!campPlanReady(a,record))return null;const raw=saveIdentifiedExpedition(a.subject.session,liveCodec);if(!held()||!campPlanReady(a,record))return null;sourceRaw=raw;return raw;}catch{revoked=true;return null;}}
 async function verifyRoutes(){try{const result=await readExactMassif(a.identity,row,historical,a.dentRepo,a.repo,held);if(result&&held())return true;}catch{}routeUnsafe=true;return false;}
 function cancel(preserveRecovery=false){if(cleanup)return cleanup;cleanup=(async()=>{try{if(preserveRecovery||attempted||routeUnsafe||!held())return recover();const ok=await claim.run(async live=>live()&&await verifyRoutes()&&live()&&held());if(ok!==true||!held())return recover();a.busy=undefined;revoked=true;return true;}catch{return recover();}})();return cleanup;}
 if(!held()||!campPlanReady(a,record)){recover();return recovery;}
 const source:HeldMassifCampSource=Object.freeze({owner:o,host:a.host,quote:record.quote,row,dentSourceRow:historical,current:held,codec:liveCodec,checkpointLive,verifyRoutes,
  sealForPersistence:()=>{if(attempted||sourceRaw===undefined||routeUnsafe||!held()||!campPlanReady(a,record)||!held())return false;attempted=true;return true;},cancel});
 return Object.freeze({kind:'held',source});
}
/** Actual exclusive ordinary input authority, not a save ticket or frozen frame.
 * The future main port may mutate this same native session through normal
 * world actions, and must separately freeze and qualify every durable CAS. */
export type BorrowedIdentifiedMassifOwner=Readonly<{identity:Identity;row:SealedPair;session:ExpeditionSession;lease:OwnerLease;claim:StageClaim;writerRef:object;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;current():boolean;busy():boolean;save():Promise<MassifMountedSaveOutcome>;close():Promise<MassifMountedCloseOutcome>;abandon():Promise<boolean>;invalidatePage():Promise<boolean>}>;
type BorrowedRetainedCut={pending:boolean;cancelled:boolean;release?:Promise<boolean>};
type BorrowedMassifState={owner:BorrowedIdentifiedMassifOwner;session:ExpeditionSession;core:ExpeditionSession['cloches'];world:ExpeditionSession['cloches']['world'];identity:Identity;lease:OwnerLease;claim:StageClaim;writerRef:object;row:SealedPair;dentSourceRow:SealedPair;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;host:CanonicalAlpineHost;renderer:IdentifiedOrdinaryRenderCheckpoint;binding:IdentifiedOrdinaryRenderBinding;rendererCurrent:()=>boolean;pageCurrent:()=>boolean;provider:ExpeditionCodecProvider;retired:boolean;invalid:boolean;busy?:object;closing?:object;saveJob?:Promise<MassifMountedSaveOutcome>;closingPrior?:Promise<MassifMountedSaveOutcome>;closeJob?:Promise<MassifMountedCloseOutcome>;retirement?:Promise<boolean>;returnCut?:BorrowedRetainedCut};
const borrowedOwners=new WeakMap<object,BorrowedMassifState>(),latestBorrowedByLease=new WeakMap<OwnerLease,BorrowedIdentifiedMassifOwner>();
function borrowedCurrent(a:BorrowedMassifState){try{
 const exact=()=>!a.retired&&!a.invalid&&borrowedOwners.get(a.owner)===a&&latestBorrowedByLease.get(a.lease)===a.owner&&a.owner.session===a.session&&a.session.cloches===a.core&&a.core.world===a.world&&sameIdentity(identityOf(a.session),a.identity)&&a.lease.current()&&a.lease.slot()===null&&claimBelongsToLease(a.claim,a.lease)&&a.claim.matches(a.identity.stageId,a.session,a.writerRef)&&!!presentationNativeAlpineBorrowable(a.session);
 return exact()&&a.pageCurrent()&&a.rendererCurrent()&&exact();
 }catch{return false;}}
export function inspectBorrowedIdentifiedMassif(owner:unknown):BorrowedIdentifiedMassifOwner|null{const a=reference(owner)?borrowedOwners.get(owner):undefined;return a&&borrowedCurrent(a)?a.owner:null;}
function retireBorrowedMassif(a:BorrowedMassifState):Promise<boolean>{
 if(a.retired||latestBorrowedByLease.get(a.lease)!==a.owner||borrowedOwners.get(a.owner)!==a)return Promise.resolve(false);
 a.retired=true;latestBorrowedByLease.delete(a.lease);borrowedOwners.delete(a.owner);a.claim.retire();a.lease.retire();
 let display=true;try{a.renderer.retire(a.binding);}catch{display=false;}
 a.retirement=(async()=>{try{return await a.lease.releaseAfterRetire()&&display;}catch{return false;}})();return a.retirement;
}
/** An actual borrowed source can issue only the currently native enter-dent
 * command. The held candidate itself has no persistence or mount authority. */
export type HeldBorrowedMassifReturnSource=Readonly<{owner:BorrowedIdentifiedMassifOwner;host:CanonicalAlpineHost;command:'enter-dent';row:SealedPair;dentSourceRow:SealedPair;ready():Promise<boolean>;current(deep?:boolean):boolean;codec:ExpeditionCodecProvider;checkpointLive():string|null;verifyRoutes():Promise<boolean>;sealForPersistence():boolean;cancel(preserveRecovery?:boolean):Promise<boolean>}>;
type BorrowedMassifReturnReservation=Readonly<{kind:'held';source:HeldBorrowedMassifReturnSource}>|Readonly<{kind:'refused'|'recovery'}>;
export function reserveBorrowedMassifReturnSource(owner:unknown,explicit:boolean):BorrowedMassifReturnReservation{
 const refused=Object.freeze({kind:'refused' as const}),recovery=Object.freeze({kind:'recovery' as const});
 if(explicit!==true||!reference(owner))return refused;const actual=borrowedOwners.get(owner);if(!actual||actual.owner!==owner||actual.retired||actual.invalid||actual.busy||actual.closing||latestBorrowedByLease.get(actual.lease)!==owner)return refused;
 const a=actual,token=Object.freeze({});a.busy=token;const row=a.row,historical=a.dentSourceRow,session=a.session,claim=a.claim,facts=captureFrozenNativeFacts(session);
 let revoked=false,checking=false,attempted=false,routeUnsafe=false,sourceRaw:string|undefined,proof:IdentifiedOrdinaryRenderReceipt|null=null,readyJob:Promise<boolean>|undefined,cleanup:Promise<boolean>|undefined;
 const exact=()=>!revoked&&a.busy===token&&!a.closing&&a.row===row&&a.dentSourceRow===historical&&a.session===session&&a.claim===claim&&!!facts?.()&&borrowedCurrent(a)&&!!facts?.();
 const recover=()=>{revoked=true;a.invalid=true;if(a.busy===token)a.busy=undefined;if(!a.retired&&latestBorrowedByLease.get(a.lease)===a.owner)try{a.renderer.invalidate();}catch{}return false;};
 try{if(!exact()){recover();return recovery;}if(selectedNativeMassifTravel(session)!=='enter-dent'){if(!exact()){recover();return recovery;}a.busy=undefined;revoked=true;return refused;}}catch{recover();return recovery;}
 const admission=(frame:boolean)=>{if(checking)return null;checking=true;try{
  const held=()=>exact()&&selectedNativeMassifTravel(session)==='enter-dent'&&(!frame||!!proof&&a.renderer.current(a.binding,proof))&&exact();
  if(held()){const e=a.provider(),ready=session.cloches.world.j6?.version!==2||e.j6LiveLabCodec===true;if(ready&&held())return e;}
 }catch{}finally{checking=false;}revoked=true;return null;};
 const current=()=>!!admission(true),codec:ExpeditionCodecProvider=()=>{const e=admission(true);if(!e)throw Error('Retour ordinaire périmé');return e;};
 function ready(){if(readyJob)return readyJob;readyJob=(async()=>{try{if(!admission(false))return false;proof=await a.renderer.prepare(a.binding);if(proof&&current())return true;}catch{}revoked=true;return false;})();return readyJob;}
 function checkpointLive(){try{if(!current())return null;if(sourceRaw!==undefined)return sourceRaw;const raw=saveIdentifiedExpedition(session,codec);if(!current())return null;sourceRaw=raw;return raw;}catch{revoked=true;return null;}}
 async function verifyRoutes(){try{if(current()&&await readExactMassif(a.identity,row,historical,a.dentRepo,a.repo,current)&&current())return true;}catch{}routeUnsafe=true;return false;}
 function cancel(preserveRecovery=false){if(cleanup)return cleanup;cleanup=(async()=>{try{if(preserveRecovery||attempted||routeUnsafe||!current())return recover();const ok=await claim.run(async live=>live()&&await verifyRoutes()&&live()&&current());if(ok!==true||!current())return recover();a.busy=undefined;revoked=true;return true;}catch{return recover();}})();return cleanup;}
 const source:HeldBorrowedMassifReturnSource=Object.freeze({owner:a.owner,host:a.host,command:'enter-dent',row,dentSourceRow:historical,ready,current,codec,checkpointLive,verifyRoutes,sealForPersistence:()=>{if(attempted||sourceRaw===undefined||routeUnsafe||!current())return false;attempted=true;return true;},cancel});return Object.freeze({kind:'held',source});
}
function invalidateBorrowedMassifPage(a:BorrowedMassifState):Promise<boolean>{
 const cut=a.returnCut;
 // A real pagehide during this exact retained cut is still terminal. Once
 // the actual replacement is published, this old handle is stale forever.
 if(a.retired&&cut?.pending){cut.cancelled=true;a.lease.retire();if(!cut.release)cut.release=a.lease.releaseAfterRetire();return cut.release;}
 return retireBorrowedMassif(a);
}
/** Same private save-ticket issuer as the canonical Massif. The ordinary
 * main must hold input/RAF while busy; any real native mutation across this
 * frozen operation invalidates the ticket rather than refreshing the facts. */
function saveBorrowedMassif(a:BorrowedMassifState,closeToken?:object):Promise<MassifMountedSaveOutcome>{
 const refused=(reason:string):MassifMountedSaveOutcome=>Object.freeze({kind:'refused',reason});
 if(a.retired||a.invalid||a.busy||a.closing!==closeToken||borrowedOwners.get(a.owner)!==a||latestBorrowedByLease.get(a.lease)!==a.owner)return Promise.resolve(refused('not-current'));
 const token=Object.freeze({}),owner=a.owner,row=a.row,session=a.session;let ticket:object|undefined,proof:IdentifiedOrdinaryRenderReceipt|null=null;
 // Reserve and capture the complete native graph before invoking any callback.
 a.busy=token;const facts=captureFrozenNativeFacts(session);
 let settle!:(out:MassifMountedSaveOutcome)=>void;const job=new Promise<MassifMountedSaveOutcome>(resolve=>{settle=resolve;});a.saveJob=job;
 let revoked=false,checking=false;
 const owned=()=>!revoked&&a.busy===token&&a.saveJob===job&&a.owner===owner&&a.row===row&&a.session===session&&
  (a.closing===closeToken||closeToken===undefined&&a.closing!==undefined&&a.closingPrior===job)&&!!facts?.()&&borrowedCurrent(a)&&!!facts?.();
 const admission=(frame:boolean)=>{if(checking)return null;checking=true;try{
  const exact=()=>owned()&&(!frame||!!proof&&a.renderer.current(a.binding,proof))&&owned();
  if(exact()){const e=a.provider(),ready=a.world.j6?.version!==2||e.j6LiveLabCodec===true;if(ready&&exact())return e;}
 }catch{}finally{checking=false;}revoked=true;return null;};
 const current=()=>!!admission(true),codec:ExpeditionCodecProvider=()=>{const e=admission(true);if(!e)throw Error('Carnet ordinaire périmé');return e;};
 const recovery=(reason:string):MassifMountedSaveOutcome=>Object.freeze({kind:'recovery',reason});
 const execute=async():Promise<MassifMountedSaveOutcome>=>{try{
  if(!facts||!admission(false))return recovery('authority');
  proof=await a.renderer.prepare(a.binding);if(!proof||!current())return recovery('presentation');
  const raw=saveIdentifiedExpedition(session,codec);if(!current())return recovery('authority');
  ticket=Object.freeze({});const view:MountedMassifSaveInspection=Object.freeze({kind:'save',repo:a.repo,dentRepo:a.dentRepo,dentSourceRow:a.dentSourceRow,identity:a.identity,row,raw,sourceRaw:raw,session,sourceSession:session,owner,claim:a.claim,lease:a.lease,writerRef:a.writerRef,current,codecCurrent:current});
  revisions.set(ticket,{view,begun:false,checking:false});const result=await a.repo.reviseMounted(ticket);if(result.kind!=='committed')return recovery(result.reason);
  if(!current())return recovery('authority');const ack=consumeCommittedMassifRevision(result,ticket,a.repo);
  if(!ack||ack.kind!=='save'||ack.owner!==owner||ack.session!==session||ack.sourceSession!==session||!sameIdentifiedPair(ack.dentSourceRow,a.dentSourceRow)||!sameIdentifiedPair(ack.previous,row)||!sameIdentity(ack.identity,a.identity)||!sameIdentifiedPair(ack.row,result.row)||ack.row.primary!==raw||!current())return recovery('ack');
  // Even an actual ACK must survive the outer async publication boundary.
  return Object.freeze({kind:ack.unchanged?'unchanged':'saved',row:ack.row});
 }catch{return recovery('error');}};
 const finish=(out:MassifMountedSaveOutcome)=>{
  try{if(out.kind==='saved'||out.kind==='unchanged'){if(!current())out=recovery('authority');else a.row=out.row;}}
  catch{out=recovery('authority');}
  finally{if(ticket)revisions.delete(ticket);if(out.kind==='recovery'){a.invalid=true;if(!a.retired&&latestBorrowedByLease.get(a.lease)===owner)try{a.renderer.invalidate();}catch{}}if(a.busy===token)a.busy=undefined;if(a.saveJob===job)a.saveJob=undefined;}
  settle(out);
 };
 void execute().then(finish,()=>finish(recovery('error')));return job;
}
function closeBorrowedMassif(a:BorrowedMassifState):Promise<MassifMountedCloseOutcome>{
 if(a.closeJob)return a.closeJob;
 if(a.invalid)return Promise.resolve(Object.freeze({kind:'recovery',reason:'authority'}));
 if(a.retired||a.closing||a.busy&&!a.saveJob||borrowedOwners.get(a.owner)!==a||latestBorrowedByLease.get(a.lease)!==a.owner)return Promise.resolve(Object.freeze({kind:'refused',reason:'not-current'}));
 const token=Object.freeze({}),pending=a.saveJob;a.closing=token;a.closingPrior=pending;
 const recovery=(reason:string):MassifMountedCloseOutcome=>{a.invalid=true;return Object.freeze({kind:'recovery',reason});};
 const current=()=>a.closing===token&&borrowedCurrent(a);
 const execute=async():Promise<MassifMountedCloseOutcome>=>{try{
  if(pending){const saved=await pending;if('reason'in saved)return recovery(saved.reason);}
  if(!current())return recovery('authority');const final=await saveBorrowedMassif(a,token);
  if('reason'in final)return recovery(final.reason);
  if(!current()||a.row!==final.row)return recovery('ack');
  const row=final.row;if(!await retireBorrowedMassif(a))return recovery('release');return Object.freeze({kind:'closed',row});
 }catch{return recovery('error');}finally{if(a.closing===token){a.closing=undefined;a.closingPrior=undefined;}}};
 const job=Promise.resolve().then(execute);a.closeJob=job;return job;
}
type OrdinaryBorrowOutcome=Readonly<{kind:'borrowed';owner:BorrowedIdentifiedMassifOwner}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
/** One-shot actual source hold. No legacy slot, no second world, no write. */
export function createIdentifiedMassifOrdinaryBorrow(owner:unknown,renderer:unknown){
 if(!reference(owner))return null;const actual=owners.get(owner);if(!actual||actual.owner!==owner||!playable(actual)||latestByLease.get(actual.lease)!==owner)return null;const a:Candidate=actual;
 const sourceOwner=owner as MountedIdentifiedMassifOwner,token=Object.freeze({});
 let phase:'offered'|'held'|'retiring'|'published'|'ended'='offered',cancelled=false,pageDead=false,job:Promise<OrdinaryBorrowOutcome>|undefined,newClaim:StageClaim|undefined,port:IdentifiedOrdinaryRenderCheckpoint|undefined,binding:IdentifiedOrdinaryRenderBinding|undefined;
 const refused=(reason:string):OrdinaryBorrowOutcome=>Object.freeze({kind:'refused',reason});
 function confirm(explicit:boolean):Promise<OrdinaryBorrowOutcome>{
  if(job&&phase!=='published'&&phase!=='ended')return job;
  if(explicit!==true||phase!=='offered'||cancelled||!playable(a)||a.owner!==sourceOwner||latestByLease.get(a.lease)!==sourceOwner)return Promise.resolve(refused('not-current'));
  // Reserve before any real renderer/codec/owner callback or await.
  phase='held';a.busy=token;const {lease,claim,identity,row,dentSourceRow,repo,dentRepo,host,codec:provider,pendingCurrent:pageCurrent}=a,session=a.subject.session,core=session.cloches,world=core.world;let sourceRevoked=false;
  const sourceExact=()=>!sourceRevoked&&!pageDead&&phase==='held'&&!a.invalid&&a.phase==='active'&&a.owner===sourceOwner&&owners.get(sourceOwner)===a&&latestByLease.get(lease)===sourceOwner&&a.busy===token&&a.row===row&&a.dentSourceRow===dentSourceRow&&a.subject.session===session&&session.cloches===core&&core.world===world&&refs(a);
  const held=(deep=true)=>{try{if(sourceExact()&&presented(a,deep)&&sourceExact())return true;}catch{}sourceRevoked=true;return false;};
  const readSource=async(ignoreCancel=false)=>{const guard=()=>!pageDead&&(ignoreCancel||!cancelled)&&held();try{const ok=await claim.run(live=>readExactMassif(identity,row,dentSourceRow,dentRepo,repo,()=>live()&&guard()));return !!ok&&guard();}catch{return false;}};
  const recover=async(reason:string):Promise<OrdinaryBorrowOutcome>=>{
   if(phase==='held'){a.invalid=true;lease.retire();try{await retireCandidate(a);}catch{}}
   else{try{if(binding)port?.retire(binding);newClaim?.retire();lease.retire();await lease.releaseAfterRetire();}catch{}}
   phase='ended';return Object.freeze({kind:'recovery',reason});
  };
  const decline=async(reason:string):Promise<OrdinaryBorrowOutcome>=>{if(phase==='held'&&!pageDead&&held()&&await readSource(true)&&held()){a.busy=undefined;phase='ended';return refused(reason);}return recover(reason);};
  const execute=async():Promise<OrdinaryBorrowOutcome>=>{let reason='source-authority';try{
   if(!held()||!presentationNativeAlpineBorrowable(session))return await decline('not-ordinary');
   const {isIdentifiedOrdinaryCheckpointForHost}=await import('./render.ts');
   if(cancelled)return await decline('cancelled');
   if(!isIdentifiedOrdinaryCheckpointForHost(renderer,host))return await decline('renderer');port=renderer;
   if(!held())return recover(reason);
   const exactRaw=saveIdentifiedExpedition(session,()=>{if(!held(false))throw Error('Source ordinaire périmée');const e=codec(a);if(!held(false))throw Error('Source ordinaire périmée');return e;});
   if(!held())return recover(reason);
   if(exactRaw!==row.primary)return await decline('source-dirty'); // explicit prior save belongs to the real owner
   reason='source-routes';if(!await readSource()||!held()||cancelled)return await decline(cancelled?'cancelled':reason);
   const facts=captureFrozenNativeFacts(session);if(!facts||!facts()||!held()||cancelled)return await decline('source-facts');
   // Genuine old claim and canonical scene become terminal before a new claim.
   reason='source-retirement';phase='retiring';const retired=await retireCandidate(a,'retain');
   let targetRevoked=false;
   const retainedBase=()=>!targetRevoked&&phase==='retiring'&&!pageDead&&!cancelled&&lease.current()&&lease.slot()===null&&pageCurrent()&&isIdentifiedOrdinaryCheckpointForHost(port,host)&&session.cloches===core&&core.world===world&&sameIdentity(identityOf(session),identity)&&facts()&&!!presentationNativeAlpineBorrowable(session);
   // The genuine mounted owner may have a stricter live codec than its
   // repository. Its authority must survive every post-retirement boundary.
   const retained=()=>{try{if(retainedBase()){const e=provider(),ready=world.j6?.version!==2||e.j6LiveLabCodec===true;if(ready&&retainedBase())return true;}}catch{}targetRevoked=true;return false;};
   if(!retired||!retained()||claim.current()||a.stage?.group())return recover(reason);
   const writerRef=Object.freeze({});newClaim=lease.claim(identity.stageId,session,writerRef)??undefined;if(!newClaim||!retained())return recover('target-claim');const targetClaim=newClaim;
   const exactBinding:IdentifiedOrdinaryRenderBinding=Object.freeze({session,identity,lease,claim:targetClaim,writerRef});binding=exactBinding;
   const target=()=>retained()&&claimBelongsToLease(targetClaim,lease)&&targetClaim.matches(identity.stageId,session,writerRef);
   let proof:IdentifiedOrdinaryRenderReceipt|null=null;
   reason='first-draw';const mounted=await targetClaim.run(async live=>{
    const current=()=>live()&&target();if(!current())return false;
    proof=await port!.prepare(exactBinding);if(!proof||!current()||!port!.current(exactBinding,proof)||!current())return false;
    reason='post-draw-routes';return !!await readExactMassif(identity,row,dentSourceRow,dentRepo,repo,()=>current()&&!!proof&&port!.current(exactBinding,proof)&&current());
   });
   if(mounted!==true||!proof||!target()||!port.current(exactBinding,proof)||!target())return recover(reason);
   // This is the outer publication; no receipt/row alone can mint this handle.
   let state!:BorrowedMassifState;const borrowed:BorrowedIdentifiedMassifOwner=Object.freeze({identity,get row(){return state.row;},session,lease,claim:targetClaim,writerRef,repo,dentRepo,current:()=>borrowedCurrent(state),busy:()=>!!state.busy||!!state.closing,save:()=>saveBorrowedMassif(state),close:()=>closeBorrowedMassif(state),abandon:()=>retireBorrowedMassif(state),invalidatePage:()=>invalidateBorrowedMassifPage(state)});
   const actualRenderer=port;state={owner:borrowed,session,core,world,identity,lease,claim:targetClaim,writerRef,row,dentSourceRow,repo,dentRepo,host,renderer:actualRenderer,binding:exactBinding,rendererCurrent:()=>isIdentifiedOrdinaryCheckpointForHost(actualRenderer,host),pageCurrent,provider,retired:false,invalid:false};
   borrowedOwners.set(borrowed,state);latestBorrowedByLease.set(lease,borrowed);
   if(!borrowedCurrent(state)||!port.current(exactBinding,proof)||!target()){await retireBorrowedMassif(state);phase='ended';return Object.freeze({kind:'recovery',reason:'post-install-authority'});}
   phase='published';return Object.freeze({kind:'borrowed',owner:borrowed});
  }catch{return phase==='held'?await decline(reason):await recover(reason);}};
  job=Promise.resolve().then(execute);return job;
 }
 async function cancel(){if(phase==='published'||phase==='ended')return false;if(phase==='offered'){phase='ended';cancelled=true;return true;}cancelled=true;return (await job)?.kind==='refused';}
 async function invalidatePage(){
  if(phase!=='held'&&phase!=='retiring')return false;pageDead=cancelled=true;
  // Only this actual pending reservation may retire the lease; no stale
  // offered/published object can invalidate the subsequent true owner.
  if(phase==='held'&&a.busy===token&&latestByLease.get(a.lease)===sourceOwner){a.invalid=true;a.lease.retire();void retireCandidate(a).catch(()=>{});}
  else if(phase==='retiring'){try{if(binding)port?.retire(binding);newClaim?.retire();a.lease.retire();}catch{}}
  await job;return !a.lease.current();
 }
 return Object.freeze({confirm,cancel,invalidatePage});
}
/** The legacy Cape quote reads v11 only, so an actual identified owner
 * obtains its bench/price quote on a strictly decoded, unbound native clone.
 * Nothing is paid or shown by a quote. */
function quoteNativeCapeRaw(raw:string,provider:ExpeditionCodecProvider){
 const parsed=parseIdentityEnvelope(raw,'massif');if(parsed.kind!=='identified')return null;
 const n=readNativeMassifChantierSave(parsed.payload,provider);
 if(n.kind!=='composite'||identityOf(n.session)!==null||saveExpedition(n.session,provider)!==parsed.payload)return null;
 return previewNativeChantierCape(n.session);
}
export function quoteMountedMassifCape(owner:unknown){
 const denied=(why:string)=>Object.freeze({ok:false as const,why});
 if(!reference(owner))return denied('Approche l’établi restauré.');const a=owners.get(owner);
 if(!a||!playable(a)||a.owner!==owner||latestByLease.get(a.lease)!==a.owner)return denied('Rendu du chantier indisponible.');
 const token=Object.freeze({});a.busy=token;try{
  if(!presented(a))return denied('Rendu du chantier indisponible.');
  const raw=saveIdentifiedExpedition(a.subject.session,()=>codec(a)),quote=quoteNativeCapeRaw(raw,()=>codec(a));
  if(!quote||!presented(a))return denied('Carnet Chantier natif requis.');
  if(!quote.ok)return denied(quote.why);
  return Object.freeze({ok:true as const,why:quote.why,parts:Object.freeze(quote.parts.map(p=>Object.freeze({...p})))});
 }catch{return denied('Cape indisponible.');}finally{if(a.busy===token)a.busy=undefined;}
}
export type HeldMassifCapeSource=Readonly<{owner:MountedIdentifiedMassifOwner;host:CanonicalAlpineHost;row:SealedPair;dentSourceRow:SealedPair;current(deep?:boolean):boolean;codec:ExpeditionCodecProvider;checkpointLive():string|null;verifyRoutes():Promise<boolean>;matchesBinding(binding:IdentifiedMassifModelBinding):boolean;prepareGear(ticket:IdentifiedMassifCapeCandidate):Promise<object|null>;gearReady(receipt:object,ticket:IdentifiedMassifCapeCandidate,deep?:boolean):boolean;sealForPersistence():boolean;cancel(preserveRecovery?:boolean):Promise<boolean>}>;
type CapeReservation=Readonly<{kind:'held';source:HeldMassifCapeSource}>|Readonly<{kind:'refused'|'recovery'}>;
export function reserveMountedMassifCapeSource(owner:unknown,explicit:boolean):CapeReservation{
 const refused=Object.freeze({kind:'refused' as const}),recovery=Object.freeze({kind:'recovery' as const});
 if(explicit!==true||!reference(owner)||!quoteMountedMassifCape(owner).ok)return refused;
 const actual=owners.get(owner);if(!actual||!playable(actual)||actual.owner!==owner||latestByLease.get(actual.lease)!==actual.owner||!actual.model)return refused;const a=actual,model=actual.model;
 const o=owner as MountedIdentifiedMassifOwner,claim=a.claim,row=a.row,historical=a.dentSourceRow,frame=a.frame,nonce=a.nonce,token=Object.freeze({});a.busy=token;
 let revoked=false,checking=false,attempted=false,routeUnsafe=false,sourceRaw:string|undefined,cleanup:Promise<boolean>|undefined;
 const exact=()=>!revoked&&a.phase==='active'&&!a.invalid&&a.busy===token&&!a.closing&&a.owner===o&&owners.get(o)===a&&latestByLease.get(a.lease)===o&&a.claim===claim&&a.model===model&&a.row===row&&a.dentSourceRow===historical&&a.frame===frame&&a.nonce===nonce&&refs(a);
 const held=(deep=true)=>{if(checking)return false;checking=true;try{if(exact()&&presented(a,deep)&&exact())return true;}catch{}finally{checking=false;}revoked=true;return false;};
 const liveCodec:ExpeditionCodecProvider=()=>{if(!held(false))throw Error('Cape Massif périmée');const e=codec(a);if(!held(false))throw Error('Cape Massif périmée');return e;};
 const quoteReady=(raw:string)=>{const q=quoteNativeCapeRaw(raw,liveCodec);return !!q?.ok&&q.parts.length===2&&q.parts[0].key==='corde'&&q.parts[0].need===2&&q.parts[1].key==='fibre'&&q.parts[1].need===2;};
 function recover(){revoked=true;a.invalid=true;if(a.busy===token)a.busy=undefined;return false;}
 function checkpointLive(){try{if(!held())return null;if(sourceRaw!==undefined)return sourceRaw;const raw=saveIdentifiedExpedition(a.subject.session,liveCodec);if(!held()||!quoteReady(raw)||!held())return null;sourceRaw=raw;return raw;}catch{revoked=true;return null;}}
 async function verifyRoutes(){try{const result=await readExactMassif(a.identity,row,historical,a.dentRepo,a.repo,held);if(result&&held())return true;}catch{}routeUnsafe=true;return false;}
 function cancel(preserveRecovery=false){if(cleanup)return cleanup;cleanup=(async()=>{try{if(preserveRecovery||attempted||routeUnsafe||!held())return recover();const ok=await claim.run(async live=>live()&&await verifyRoutes()&&live()&&held());if(ok!==true||!held())return recover();a.busy=undefined;revoked=true;return true;}catch{return recover();}})();return cleanup;}
 if(!held()){recover();return recovery;}
 const source:HeldMassifCapeSource=Object.freeze({owner:o,host:a.host,row,dentSourceRow:historical,current:held,codec:liveCodec,checkpointLive,verifyRoutes,matchesBinding:binding=>binding===a.binding&&exact(),
  async prepareGear(ticket){if(!held())return null;const receipt=await model.prepareIdentifiedCape(ticket);return receipt&&held()&&model.identifiedCapeReady(receipt,ticket,true)&&held()?receipt:null;},
  // The actual host's Cape proof independently invokes the issuer base guard
  // (which includes held(deep)) on both sides of prospective asset evidence.
  // Exact binding/native references bracket it without repeating that whole
  // nested presentation proof yet again for every codec callback.
  gearReady(receipt,ticket,deep=true){return exact()&&model.identifiedCapeReady(receipt,ticket,deep)&&exact();},
  sealForPersistence:()=>{if(attempted||sourceRaw===undefined||routeUnsafe||!held()||!quoteReady(sourceRaw)||!held())return false;attempted=true;return true;},cancel});
 return Object.freeze({kind:'held',source});
}
function closeMounted(a:Candidate):Promise<MassifMountedCloseOutcome>{
 if(a.closeJob)return a.closeJob;
 const refused=(reason:string):MassifMountedCloseOutcome=>Object.freeze({kind:'refused',reason});
 if(a.phase!=='active'||a.invalid||a.checking||a.renderScope||a.closing||a.busy&&!a.saveJob||!a.owner||owners.get(a.owner)!==a)return Promise.resolve(refused('not-current'));
 const token=Object.freeze({}),pending=a.saveJob;a.closing=token;a.closingPrior=pending;
 const recovery=(reason:string):MassifMountedCloseOutcome=>{a.invalid=true;return Object.freeze({kind:'recovery',reason});};
 const owns=()=>a.phase==='active'&&a.closing===token&&!a.invalid;
 const execute=async():Promise<MassifMountedCloseOutcome>=>{try{
  if(pending){const prior=await pending;if(prior.kind!=='saved'&&prior.kind!=='unchanged')return recovery('pending-save');}
  a.closingPrior=undefined;
  if(!owns()||a.busy||!presented(a))return recovery('authority');
  const saved=await saveMounted(a,token);if(saved.kind!=='saved'&&saved.kind!=='unchanged')return recovery('final-save');
  const row=saved.row,guard=()=>owns()&&!a.busy&&a.row===row&&presented(a);
  const verified=await a.claim.run(live=>readExactMassif(a.identity,row,a.dentSourceRow,a.dentRepo,a.repo,()=>live()&&guard()));
  if(!verified||!guard())return recovery('final-read');
  if(!await retireCandidate(a)||a.invalid)return recovery('release');
  a.closed=true;return Object.freeze({kind:'closed',row});
 }catch{return recovery('error');}finally{if(a.closing===token){a.closing=undefined;a.closingPrior=undefined;}}};
 const job=Promise.resolve().then(execute);a.closeJob=job;return job;
}
export async function mountPreparedIdentifiedMassif(result:unknown,ticket:unknown,prepared:unknown,options:Options={}):Promise<Outcome>{
 const cut=await cutCommittedMassif(result,ticket,prepared);
 if(cut.kind!=='cut')return {kind:cut.kind,reason:'source-cut'};
 const {host,lease,codec:provider,current,finish}=cut.context,{identity,row,sourceRow,dentRepo,massifRepo}=cut;
 const mounted=await installFreshMassif({host,lease,provider,identity,row,sourceRow,dentRepo,massifRepo,current,finish},options);
 // The private installer introduces an asynchronous publication boundary.
 // A real final model/provider callback may have queued retirement before
 // this continuation. Do not hand a stale mounted owner to the caller.
 if(mounted.kind==='mounted'){
  // The original D3 offer remains cancellable until this true outer
  // publication. Finishing inside the installer would ignore a queued cancel.
  if(!current()||!mounted.owner.current()||!current()||!mounted.owner.claim.current()||!mounted.owner.lease.current()){
   finish();const a=owners.get(mounted.owner);if(a)await retireCandidate(a);
   return Object.freeze({kind:'recovery',reason:'post-install-authority'});
  }
  finish();latestByLease.set(mounted.owner.lease,mounted.owner);
 }
 return mounted;
}
/** Genuine committed same-adventure travel replacement only. No public row or
 * arbitrary lease can reach the private fresh installer. */
export async function mountCommittedMassifTravel(result:unknown,ticket:unknown,prepared:unknown,options:Options={}):Promise<Outcome>{
 const cut=await consumeCommittedMassifTravelPreparation(result,ticket,prepared);if(cut.kind!=='cut')return Object.freeze({kind:cut.kind,reason:cut.reason});
 const c=cut.context,old=owners.get(c.owner);
 const refusedAfterConsume=async(reason:string):Promise<Outcome>=>{await c.abortBeforeRetire();return Object.freeze({kind:'recovery',reason});};
 if(!old||old.owner!==c.owner||old.phase!=='active'||old.row!==c.previous||old.lease!==c.lease||old.claim!==c.claim||old.writerRef!==c.writerRef||old.repo!==c.repo||old.dentRepo!==c.dentRepo||!sameIdentity(old.identity,c.identity)||!sameIdentifiedPair(old.dentSourceRow,c.historical)||!c.beforeRetire())return refusedAfterConsume('source-cut');
 // Capture the actual underlying provider and page lifetime while the old
 // owner is still held; never use its source-bound codec after terminal cut.
 const {host,lease,codec:provider,pendingCurrent:pageCurrent}=old,current=()=>c.current()&&pageCurrent();
 if(!current()||!c.markRetiring())return refusedAfterConsume('source-cut');
 // The actual old owner/claim become terminal synchronously before teardown
 // callbacks; retain the SAME adventure lease only on successful real drain.
 const retired=await retireCandidate(old,'retain'),disposed=c.disposePreview();
 const failed=async(reason:string):Promise<Outcome>=>{c.finish();try{lease.retire();await lease.releaseAfterRetire();}catch{}return Object.freeze({kind:'recovery',reason});};
 if(!retired||!disposed||!current()||!lease.current()||lease.slot()!==null)return failed('source-retirement');
 const mounted=await installFreshMassif({host,lease,provider,identity:c.identity,row:c.row,sourceRow:c.historical,dentRepo:c.dentRepo,massifRepo:c.repo,current,finish:c.finish},options);
 if(mounted.kind==='mounted'){
  // Same true asynchronous publication boundary as D3 and D5; pending old
  // offer cancellation is live until the actual new frame/claim is published.
  if(!current()||!mounted.owner.current()||!current()||!mounted.owner.claim.current()||!mounted.owner.lease.current()){
   c.finish();const a=owners.get(mounted.owner);if(a)await retireCandidate(a);return Object.freeze({kind:'recovery',reason:'post-install-authority'});
  }
  c.finish();latestByLease.set(mounted.owner.lease,mounted.owner);
 }
 return mounted;
}
/** Narrow repair-only retained cut. Reuse the private terminal retirement and
 * actual fresh installer, with the final publication guard in this outer
 * function (no additional async wrapper can publish before caller ACK). */
export async function mountCommittedMassifRepair(result:unknown,ticket:unknown,prepared:unknown,options:Options={}):Promise<Outcome>{
 const cut=await consumeCommittedMassifRepairPreparation(result,ticket,prepared);if(cut.kind!=='cut')return Object.freeze({kind:cut.kind,reason:cut.reason});
 const c=cut.context,old=owners.get(c.owner);
 const refusedAfterConsume=async(reason:string):Promise<Outcome>=>{await c.abortBeforeRetire();return Object.freeze({kind:'recovery',reason});};
 if(!old||old.owner!==c.owner||old.phase!=='active'||old.row!==c.previous||old.lease!==c.lease||old.claim!==c.claim||old.writerRef!==c.writerRef||old.repo!==c.repo||old.dentRepo!==c.dentRepo||!sameIdentity(old.identity,c.identity)||!sameIdentifiedPair(old.dentSourceRow,c.historical)||!c.beforeRetire())return refusedAfterConsume('source-cut');
 // Capture the actual underlying provider and page lifetime while the old
 // owner is still held; never use its source-bound codec after terminal cut.
 const {host,lease,codec:provider,pendingCurrent:pageCurrent}=old,current=()=>c.current()&&pageCurrent();
 if(!current()||!c.markRetiring())return refusedAfterConsume('source-cut');
 // The actual old owner/claim become terminal synchronously before teardown
 // callbacks; retain the SAME adventure lease only on successful real drain.
 const retired=await retireCandidate(old,'retain'),disposed=c.disposePreview();
 const failed=async(reason:string):Promise<Outcome>=>{c.finish();try{lease.retire();await lease.releaseAfterRetire();}catch{}return Object.freeze({kind:'recovery',reason});};
 if(!retired||!disposed||!current()||!lease.current()||lease.slot()!==null)return failed('source-retirement');
 const mounted=await installFreshMassif({host,lease,provider,identity:c.identity,row:c.row,sourceRow:c.historical,dentRepo:c.dentRepo,massifRepo:c.repo,current,finish:c.finish},options);
 if(mounted.kind==='mounted'){
  // Same true asynchronous publication boundary as D3 and D5; pending old
  // offer cancellation is live until the actual new frame/claim is published.
  if(!current()||!mounted.owner.current()||!current()||!mounted.owner.claim.current()||!mounted.owner.lease.current()){
   c.finish();const a=owners.get(mounted.owner);if(a)await retireCandidate(a);return Object.freeze({kind:'recovery',reason:'post-install-authority'});
  }
  c.finish();latestByLease.set(mounted.owner.lease,mounted.owner);
 }
 return mounted;
}
/** Narrow Cape-only equipped cut, real fresh installer draws the actual gear. */
export async function mountCommittedMassifCape(result:unknown,ticket:unknown,prepared:unknown,options:Options={}):Promise<Outcome>{
 const cut=await consumeCommittedMassifCapePreparation(result,ticket,prepared);if(cut.kind!=='cut')return Object.freeze({kind:cut.kind,reason:cut.reason});
 const c=cut.context,old=owners.get(c.owner);
 const refusedAfterConsume=async(reason:string):Promise<Outcome>=>{await c.abortBeforeRetire();return Object.freeze({kind:'recovery',reason});};
 if(!old||old.owner!==c.owner||old.phase!=='active'||old.row!==c.previous||old.lease!==c.lease||old.claim!==c.claim||old.writerRef!==c.writerRef||old.repo!==c.repo||old.dentRepo!==c.dentRepo||!sameIdentity(old.identity,c.identity)||!sameIdentifiedPair(old.dentSourceRow,c.historical)||!c.beforeRetire())return refusedAfterConsume('source-cut');
 // Capture the actual underlying provider and page lifetime while the old
 // owner is still held; never use its source-bound codec after terminal cut.
 const {host,lease,codec:provider,pendingCurrent:pageCurrent}=old,current=()=>c.current()&&pageCurrent();
 if(!current()||!c.markRetiring())return refusedAfterConsume('source-cut');
 // The actual old owner/claim become terminal synchronously before teardown
 // callbacks; retain the SAME adventure lease only on successful real drain.
 const retired=await retireCandidate(old,'retain'),disposed=c.disposePreview();
 const failed=async(reason:string):Promise<Outcome>=>{c.finish();try{lease.retire();await lease.releaseAfterRetire();}catch{}return Object.freeze({kind:'recovery',reason});};
 if(!retired||!disposed||!current()||!lease.current()||lease.slot()!==null)return failed('source-retirement');
 const mounted=await installFreshMassif({host,lease,provider,identity:c.identity,row:c.row,sourceRow:c.historical,dentRepo:c.dentRepo,massifRepo:c.repo,current,finish:c.finish},options);
 if(mounted.kind==='mounted'){
  // Same true asynchronous publication boundary as D3 and D5; pending old
  // offer cancellation is live until the actual new frame/claim is published.
  if(!current()||!mounted.owner.current()||!current()||!mounted.owner.claim.current()||!mounted.owner.lease.current()){
   c.finish();const a=owners.get(mounted.owner);if(a)await retireCandidate(a);return Object.freeze({kind:'recovery',reason:'post-install-authority'});
  }
  c.finish();latestByLease.set(mounted.owner.lease,mounted.owner);
 }
 return mounted;
}
/** Narrow canonical roof/fire placement cut, same private installer. */
export async function mountCommittedMassifCamp(result:unknown,ticket:unknown,prepared:unknown,options:Options={}):Promise<Outcome>{
 const cut=await consumeCommittedMassifCampPreparation(result,ticket,prepared);if(cut.kind!=='cut')return Object.freeze({kind:cut.kind,reason:cut.reason});
 const c=cut.context,old=owners.get(c.owner);
 const refusedAfterConsume=async(reason:string):Promise<Outcome>=>{await c.abortBeforeRetire();return Object.freeze({kind:'recovery',reason});};
 if(!old||old.owner!==c.owner||old.phase!=='active'||old.row!==c.previous||old.lease!==c.lease||old.claim!==c.claim||old.writerRef!==c.writerRef||old.repo!==c.repo||old.dentRepo!==c.dentRepo||!sameIdentity(old.identity,c.identity)||!sameIdentifiedPair(old.dentSourceRow,c.historical)||!c.beforeRetire())return refusedAfterConsume('source-cut');
 // Capture the actual underlying provider and page lifetime while the old
 // owner is still held; never use its source-bound codec after terminal cut.
 const {host,lease,codec:provider,pendingCurrent:pageCurrent}=old,current=()=>c.current()&&pageCurrent();
 if(!current()||!c.markRetiring())return refusedAfterConsume('source-cut');
 // The actual old owner/claim become terminal synchronously before teardown
 // callbacks; retain the SAME adventure lease only on successful real drain.
 const retired=await retireCandidate(old,'retain'),disposed=c.disposePreview();
 const failed=async(reason:string):Promise<Outcome>=>{c.finish();try{lease.retire();await lease.releaseAfterRetire();}catch{}return Object.freeze({kind:'recovery',reason});};
 if(!retired||!disposed||!current()||!lease.current()||lease.slot()!==null)return failed('source-retirement');
 const mounted=await installFreshMassif({host,lease,provider,identity:c.identity,row:c.row,sourceRow:c.historical,dentRepo:c.dentRepo,massifRepo:c.repo,current,finish:c.finish},options);
 if(mounted.kind==='mounted'){
  // Same true asynchronous publication boundary as D3 and D5; pending old
  // offer cancellation is live until the actual new frame/claim is published.
  if(!current()||!mounted.owner.current()||!current()||!mounted.owner.claim.current()||!mounted.owner.lease.current()){
   c.finish();const a=owners.get(mounted.owner);if(a)await retireCandidate(a);return Object.freeze({kind:'recovery',reason:'post-install-authority'});
  }
  c.finish();latestByLease.set(mounted.owner.lease,mounted.owner);
 }
 return mounted;
}
/** Consumed borrowed enter-dent receipt only: no old native slot, no interim
 * save, exact same retained adventure lease and a fresh actual canonical draw. */
export async function mountCommittedBorrowedMassifReturn(result:unknown,ticket:unknown,prepared:unknown,options:Options={}):Promise<Outcome>{
 const consumed=await consumeCommittedBorrowedReturnPreparation(result,ticket,prepared);if(consumed.kind!=='cut')return Object.freeze({kind:consumed.kind,reason:consumed.reason});
 const c=consumed.context,old=borrowedOwners.get(c.owner);
 const refusedAfterConsume=async(reason:string):Promise<Outcome>=>{await c.abortBeforeRetire();return Object.freeze({kind:'recovery',reason});};
 if(!old||old.owner!==c.owner||old.retired||old.invalid||!old.busy||latestBorrowedByLease.get(old.lease)!==c.owner||old.row!==c.previous||old.lease!==c.lease||old.claim!==c.claim||old.writerRef!==c.writerRef||old.repo!==c.repo||old.dentRepo!==c.dentRepo||!sameIdentity(old.identity,c.identity)||!sameIdentifiedPair(old.dentSourceRow,c.historical)||!c.beforeRetire())return refusedAfterConsume('source-cut');
 const facts=captureFrozenNativeFacts(old.session);if(!facts||!facts()||!c.beforeRetire())return refusedAfterConsume('source-facts');
 const {host,lease,provider,pageCurrent}=old,cut:BorrowedRetainedCut={pending:true,cancelled:false};let revoked=false;
 const base=()=>!revoked&&!cut.cancelled&&c.current()&&pageCurrent()&&lease.current()&&lease.slot()===null&&(!cut.pending||facts());
 // After publication, the fresh canonical owner checks its own codec and
 // native graph. A retired source graph cannot revoke that new authority.
 const current=()=>{try{if(base()){if(!cut.pending)return true;const e=provider(),ready=old.world.j6?.version!==2||e.j6LiveLabCodec===true;if(ready&&base())return true;}}catch{}revoked=true;return false;};
 if(!current()||!c.markRetiring())return refusedAfterConsume('source-cut');
 old.returnCut=cut;old.retired=true;latestBorrowedByLease.delete(lease);borrowedOwners.delete(old.owner);old.claim.retire();
 const failed=async(reason:string):Promise<Outcome>=>{cut.pending=false;c.finish();try{lease.retire();await lease.releaseAfterRetire();}catch{}return Object.freeze({kind:'recovery',reason});};
 let retired=false,disposed=false;try{const hidden=old.renderer.retire(old.binding);retired=hidden&&await old.claim.drain()&&lease.current()&&lease.slot()===null;disposed=c.disposePreview();}catch{}
 if(!retired||!disposed||!current())return failed('source-retirement');
 const mounted=await installFreshMassif({host,lease,provider,identity:c.identity,row:c.row,sourceRow:c.historical,dentRepo:c.dentRepo,massifRepo:c.repo,current,finish:()=>{cut.pending=false;c.finish();}},options);
 if(mounted.kind!=='mounted'){cut.pending=false;c.finish();return mounted;}
 if(!current()||!mounted.owner.current()||!current()||!mounted.owner.claim.current()||!mounted.owner.lease.current()){
  cut.pending=false;c.finish();const a=owners.get(mounted.owner);if(a)await retireCandidate(a);return Object.freeze({kind:'recovery',reason:'post-install-authority'});
 }
 cut.pending=false;c.finish();latestByLease.set(lease,mounted.owner);return mounted;
}
/** Never exported: only a consumed real D3 cut or strict fresh local resume
 * creates this context, and future command replacement must prove its own ACK. */
async function installFreshMassif(input:FreshMassifContext,options:Options={}):Promise<Outcome>{
 const {host,lease,provider,identity,row,sourceRow,dentRepo,massifRepo}=input;let a:Candidate|undefined,reason='target-routes';
 const release=async()=>{input.finish();if(a)return retireCandidate(a);try{lease.retire();return await lease.releaseAfterRetire();}catch{return false;}};
 const leaseCurrent=()=>input.current()&&lease.current()&&lease.slot()===null;
 const readExact=(guard:()=>boolean)=>readExactMassif(identity,row,sourceRow,dentRepo,massifRepo,guard);
 try{
  const exact=await readExact(leaseCurrent);if(!exact)throw Error(reason);const session=exact.session,facts=captureFrozenNativeFacts(session);if(!facts)throw Error('native facts');
  const subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session}),binding:IdentifiedMassifModelBinding=Object.freeze({kind:'identified-massif-mounted',subject,raw:row.primary}),writerRef=Object.freeze({});
  const claim=lease.claim(identity.stageId,session,writerRef);if(!claim)throw Error('claim');
  const candidate:Candidate={host,lease,claim,writerRef,identity,subject,binding,facts,codec:provider,row,dentSourceRow:sourceRow,repo:massifRepo,dentRepo,phase:'preparing',pendingCurrent:input.current,invalid:false};a=candidate;bindings.set(binding,a);
  const mounted=await claim.run(async live=>{
   const guard=()=>live()&&current(candidate);
   if(!guard()||saveIdentifiedExpedition(session,()=>codec(candidate))!==row.primary) return false;
   reason='model-preparation';const stage=createIdentifiedMassifStaticStage(host.scene,()=>renderCurrent(candidate)?subject:null,()=>codec(candidate),options);candidate.stage=stage;
   const [receipt,proof]=await Promise.all([stage.prepare(),host.prepare(binding)]);
   if(!receipt||!proof||!await readExact(guard)||!stage.valid(receipt)||!host.ready(proof,binding)||!guard()||!identifiedMassifStaticReceiptCurrent(stage,receipt)||!identifiedDentPreparedModelCurrent(host,proof,binding))return false;
   const model=host.claim(proof,binding);if(!model)return false;candidate.model=model;candidate.phase='installing';
   reason='target-stage';if(!guard()||!stage.show(receipt)||!guard()||!model.attachStage(stage.group))return false;
   const liveStage=stage.acquireLive(receipt,()=>candidate.row.revision);if(!liveStage||!guard())return false;candidate.live=liveStage;
   const runtime=Object.freeze({session,sync:()=>renderCurrent(candidate)&&liveStage.sync(),frameToken:()=>renderCurrent(candidate)?liveStage.frameToken():null});candidate.runtime=runtime;
   if(!model.bind(runtime,stage.group)||!guard())return false;
   reason='first-draw';if(!host.draw(runtime,0)||!guard())return false;const frame=runtime.frameToken(),root=stage.group();if(!frame||!root)return false;const nonce=presentedStageCurrent(model,root,frame,subject);if(!nonce)return false;candidate.frame=frame;candidate.nonce=nonce;
   reason='post-draw-routes';return !!await readExact(()=>live()&&presented(candidate));
  });
  if(mounted!==true||!candidate.runtime||!presented(candidate))throw Error(reason);
  candidate.phase='active';if(!presented(candidate))throw Error('final authority');
  const owner:MountedIdentifiedMassifOwner=Object.freeze({identity,get row(){return candidate.row;},session,lease,claim,writerRef,repo:massifRepo,dentRepo,runtime:candidate.runtime,current:()=>playable(candidate)&&presented(candidate),step:(dt,helm,dir,sprint)=>stepMounted(candidate,dt,helm,dir,sprint),interact:()=>localAction(candidate,'interact'),gather:id=>localAction(candidate,'gather',id),save:()=>saveMounted(candidate),close:()=>closeMounted(candidate),abandon:()=>abandonCandidate(candidate)});candidate.owner=owner;owners.set(owner,candidate);return Object.freeze({kind:'mounted',owner});
 }catch{await release();return Object.freeze({kind:'recovery',reason});}
}

type ResumeAttempt={cancelled:boolean;lease?:OwnerLease};
const resumeReservations=new WeakMap<CanonicalAlpineHost,ResumeAttempt>();
/** Local lineage only. A standalone explicit import requires its own future
 * branded provenance, never inferred from absence of the historical Dent. */
export function createIdentifiedMassifResume(dentRepo:IdentifiedDentRepository,massifRepo:IdentifiedMassifRepository,host:CanonicalAlpineHost,options:Options&{codec?:ExpeditionCodecProvider}={}){
 if(!isIdentifiedDentRepository(dentRepo)||!isIdentifiedMassifRepository(massifRepo)||!identifiedReposShareCatalogue(dentRepo,massifRepo)||!isCanonicalAlpineHost(host))throw Error('Reprise Massif identifiée non émise.');
 const ownership=createAdventureOwnership(),provider=options.codec??legacyExpeditionCodec,stageOptions={urls:options.urls,timeout:options.timeout};let pending:ResumeAttempt|undefined,active:MountedIdentifiedMassifOwner|undefined,disposed=false;
 const refused=(reason:string):Outcome=>Object.freeze({kind:'refused',reason});
 async function open(expected:SealedPair,explicit:boolean):Promise<Outcome>{
  if(explicit!==true||disposed||pending||resumeReservations.has(host)||active?.lease.current())return refused('not-current');
  // Reserve before even reading external selected data.
  const attempt:ResumeAttempt={cancelled:false};pending=attempt;resumeReservations.set(host,attempt);
  let installed=false,started=false,owner:MountedIdentifiedMassifOwner|undefined,reason='selection';
  const current=()=>!disposed&&!attempt.cancelled;
  try{
   if(!sameIdentifiedPair(expected,expected)||!current())return refused(reason);
   const row=Object.freeze({...expected,primarySeal:Object.freeze({...expected.primarySeal}),backupSeal:Object.freeze({...expected.backupSeal})});
   if(!sameIdentifiedPair(row,expected)||!current())return refused(reason);
   const parsed=parseIdentityEnvelope(row.primary,'massif');if(parsed.kind!=='identified'||parsed.identity.parent?.relation!=='massif')return refused('local-lineage');
   const identity=parsed.identity,parent=identity.parent!;reason='lease';
   const lease=await ownership.acquire(identity.adventureId);if(!lease)return refused(reason);attempt.lease=lease;started=true;
   const live=()=>current()&&lease.current()&&lease.slot()===null;
   reason='target-routes';if(!live())throw Error(reason);
   const target=await massifRepo.lookup(identity.adventureId);if(target.kind!=='stable'||!sameIdentifiedPair(target.row,row)||!sameIdentity(target.identity,identity)||!live())throw Error(reason);
   reason='local-lineage';const source=await dentRepo.lookup(identity.adventureId);
   if(source.kind!=='stable'||source.identity.stage!=='dent'||source.identity.adventureId!==identity.adventureId||source.identity.stageId!==parent.stageId||!live())throw Error(reason);
   const proof=await proofOfSealed(source.row,'primary');if(!live()||!sameIdentity(identity,{...identity,parent:{relation:'massif',adventureId:source.identity.adventureId,stageId:source.identity.stageId,evidence:proof}}))throw Error(reason);
   const result=await installFreshMassif({host,lease,provider,identity,row:target.row,sourceRow:source.row,dentRepo,massifRepo,current,finish:()=>{}},stageOptions);
   if(result.kind!=='mounted'){reason=result.reason;throw Error(reason);}owner=result.owner;reason='post-install-authority';
   if(!current()||!owner.current()||!current()||!owner.claim.current()||!owner.lease.current())throw Error(reason);
   active=owner;latestByLease.set(owner.lease,owner);installed=true;return result;
  }catch{return Object.freeze({kind:started?'recovery':'refused',reason});}
  finally{
   if(!installed){const a=owner&&owners.get(owner);if(a)await retireCandidate(a);else if(attempt.lease){attempt.lease.retire();await attempt.lease.releaseAfterRetire();}}
   if(pending===attempt)pending=undefined;if(resumeReservations.get(host)===attempt)resumeReservations.delete(host);
  }
 }
 function cancel(){if(pending){pending.cancelled=true;pending.lease?.retire();}}
 function invalidatePage(){if(disposed)return;disposed=true;cancel();ownership.invalidatePage();const latest=active&&(latestByLease.get(active.lease)??active),a=latest&&owners.get(latest);if(a&&!a.retirement){a.invalid=true;void retireCandidate(a).catch(()=>{});}}
 return Object.freeze({open,cancel,invalidatePage,current:()=>active&&!disposed?inspectMountedIdentifiedMassif(latestByLease.get(active.lease)??active):null});
}
