/** Native LAB owner admission. Actual P1b checkpoint, authentic static GLTF stage
 * and sealed Dent pair, one-shot released authority. No app entry, UI, actor,
 * renderer, scheduler, gameplay action or public activation in this module.
 * A static receipt is not a dynamic playable lease. */
import type {Object3D} from 'three';
import {createOrdinaryDentCheckpoint,type OrdinaryDentCheckpointHost,type OrdinaryDentOwner} from './expedition-ordinary-checkpoint.ts';
import {isCanonicalTransferLock,type createCanonicalTransferLock} from './canonical-transfer-lock.ts';
import {saveClochesSession} from './cloches-session.ts';
import {saveKey} from './carnets-accueil.ts';
import {slotBytes,type SlotBytes} from './carnet-ecriture.ts';
import {deriveDentCopy,saveExpedition} from './expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {interactNativeDent} from './expedition-dent.ts';
import type {Helm,NavPoint} from './navigation.ts';
import {readDentLabCopies,samePairRecord,type makeDentLabRepository,type ExpeditionRecord} from './expedition-dent-store.ts';
import {createExpeditionStaticStage,type AlpineLiveLease} from './alpine-static-stage.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
type Gate=ReturnType<typeof createCanonicalTransferLock>;type Repo=ReturnType<typeof makeDentLabRepository>;type Stage=ReturnType<typeof createExpeditionStaticStage>;type Receipt=NonNullable<Awaited<ReturnType<Stage['prepare']>>>;
type Subject={owner:object;epoch:object;session:ExpeditionSession};
type Prepared={subject:Subject;raw:string;storage:Storage;sourcePair:SlotBytes;generation:number;stage:Stage;receipt:Receipt|null};
type NativeDentRuntime=Readonly<{session:ExpeditionSession;actionReady():boolean;sync():boolean;step(dt:number,helm:Helm,dir?:NavPoint,sprint?:boolean):boolean;interact():{ok:boolean;why:string;visualReady:boolean};save():Promise<boolean>;close():Promise<boolean>;exportCopy():Promise<string|null>;abandon(explicit:boolean):Promise<boolean>}>;
type NativeDentOwner={readonly session:ExpeditionSession;acknowledged():ExpeditionRecord;visualAdmission():boolean;activateRuntime():NativeDentRuntime|null;save():Promise<boolean>;close():Promise<boolean>;abandon(explicit:boolean):Promise<boolean>;conflict():boolean;exportCopy():Promise<string|null>};
type Outcome={kind:'installed';owner:NativeDentOwner;checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean;reason:'installed'}|{kind:'refused'|'created';checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean;reason:string};
const sameOwner=(a:OrdinaryDentOwner|null,b:OrdinaryDentOwner)=>!!a&&a.epoch===b.epoch&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer;
const sameBytes=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
function nativeMount(subject:Subject,row:ExpeditionRecord,repo:Repo,stage:Stage,receipt:Receipt,current:()=>boolean,retire:()=>void):NativeDentOwner{
 let mounted=structuredClone(row),blocked=false,closed=false,closing=false,tail=Promise.resolve(true),departing:Promise<boolean>|null=null;
 let pending:{raw:string;promise:Promise<boolean>}|null=null,runtimeRequired=false,lease:AlpineLiveLease|null=null;
 const session=subject.session;
 const live=()=>!closed&&current();
 const fail=()=>{blocked=true;stage.dispose();return false;};
 // A1's isolated bench writer remains as previously qualified. Once a game
 // runtime is requested, there is no fallback to it, even on failed acquisition.
 const gameReady=(deep=true)=>!runtimeRequired||lease?.current(deep)===true;
 const actionReady=()=>live()&&!blocked&&!closing&&runtimeRequired&&gameReady();
 const stepReady=()=>live()&&!blocked&&!closing&&runtimeRequired&&gameReady(false);
 function snapshot(){try{return saveExpedition(session);}catch{fail();return null;}}
 function enqueue(raw:string):Promise<boolean>{
  if(!live()||blocked||!gameReady())return Promise.resolve(false);
  if(pending?.raw===raw)return pending.promise;
  const job=tail.then(async()=>{
   if(blocked||!live()||!gameReady())return false;
   try{
    const before=mounted,ack=await repo.save(structuredClone(before),raw),checked=await readDentLabCopies(ack);
    if(!live()||checked.kind!=='stable'||ack.id!==before.id||ack.origin!==before.origin||ack.primary!==raw||
     (raw===before.primary?!samePairRecord(ack,before):ack.revision!==before.revision+1||ack.backup!==before.primary||ack.backupSeal?.digest!==before.primarySeal?.digest))return fail();
    const actual=await repo.get(ack.id);
    if(!live()||!actual||!samePairRecord(actual,checked.sealed))return fail();
    mounted=checked.sealed;
    // The durable ACK is preserved even if the visual lease went stale
    // while the actual transaction was pending. Do not start another save.
    return !runtimeRequired||lease?.sync()===true;
   }catch{return fail();}
  });tail=job;pending={raw,promise:job};
  void job.then(()=>{if(pending?.promise===job)pending=null;});return job;
 }
 function save(){if(closing||!live()||blocked||!gameReady())return Promise.resolve(false);const raw=snapshot();return raw===null?Promise.resolve(false):enqueue(raw);}
 function close(){
  if(departing)return departing;if(!live()||blocked||closing||!gameReady())return Promise.resolve(false);
  const raw=snapshot();if(raw===null)return Promise.resolve(false);closing=true;
  const job=enqueue(raw).then(async ok=>{
   if(!ok||blocked||!live()||!gameReady())return false;
   try{
    const observed=await repo.get(mounted.id);
    if(!observed||!samePairRecord(observed,mounted)||!live()||saveExpedition(session)!==raw||mounted.primary!==raw)return fail();
    const verified=await readDentLabCopies(observed);
    if(verified.kind!=='stable'||!live()||saveExpedition(session)!==raw||!samePairRecord(verified.sealed,mounted))return fail();
    const final=await repo.get(mounted.id);
    if(!final||!samePairRecord(final,mounted)||!live()||saveExpedition(session)!==raw)return fail();if(!gameReady())return false;
    closed=true;stage.dispose();retire();return true;
   }catch{return fail();}
  }).finally(()=>{closing=false;departing=null;});
  departing=job;return job;
 }
 async function exportCopy(){try{return await repo.exportCopy(structuredClone(mounted));}catch{return null;}}
 async function abandon(explicit:boolean){
  if(explicit!==true||!runtimeRequired||!live()||closing)return false;
  closing=true;try{await tail;if(!live())return false;closed=true;stage.dispose();retire();return true;}catch{return false;}finally{closing=false;}
 }
 function activateRuntime():NativeDentRuntime|null{
  if(runtimeRequired||!live()||blocked||closing)return null;runtimeRequired=true;
  const actual=stage.acquireLive(receipt,()=>mounted.revision);if(!actual)return null;lease=actual;
  const sync=()=>live()&&!blocked&&!closing&&actual.sync();
  return Object.freeze({session,actionReady,sync,step(dt:number,helm:Helm,dir:NavPoint={x:0,z:0},sprint=false){
   if(!stepReady()||!Number.isFinite(dt)||dt<=0)return false;stepExpeditionSession(session,dt,helm,dir,sprint);return sync();
  },interact(){if(!actionReady())return {ok:false,why:'Stage visuel indisponible.',visualReady:false};const result=interactNativeDent(session);return {...result,visualReady:sync()};},save,close,exportCopy,abandon});
 }
 return Object.freeze({session,acknowledged:()=>structuredClone(mounted),visualAdmission:()=>live()&&!blocked&&(runtimeRequired?gameReady():stage.valid(receipt)),activateRuntime,save,close,abandon,conflict:()=>blocked,exportCopy});
}
export function createNativeDentAdmission(gate:Gate,repo:Repo,parent:Object3D,options:{urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number}={}){
 if(!isCanonicalTransferLock(gate))throw Error('Autorité canonique non émise.');
 let active:{subject:Subject;owner:NativeDentOwner}|null=null,pending:symbol|null=null;
 return {current:()=>active?.owner??null,offer(){
  try{
   if(active||pending)return null;
   const selectedOwner=gate.host.current();if(!selectedOwner)return null;const sourceOwner:OrdinaryDentOwner=selectedOwner;const token=Symbol('native-dent-admission');
   let prepared:Prepared|null=null,began=false,cancelled=false,releaseAck=false,installed=false;
   const selected=()=>pending===token&&!cancelled&&!active;
   const sameSource=()=>{try{
    if(!selected()||!prepared||!gate.host.frozen(sourceOwner)||!sameOwner(gate.host.current(),sourceOwner))return false;
    const ack=sourceOwner.writer.acknowledged(prepared.storage),exact=sourceOwner.writer.ackGeneration()===prepared.generation&&ack!==null&&sameBytes(ack,prepared.sourcePair)&&localStorage===prepared.storage&&sameBytes(slotBytes(prepared.storage,saveKey(sourceOwner.slotId)),prepared.sourcePair)&&saveClochesSession(sourceOwner.session)===prepared.sourcePair.raw;
    if(!exact)gate.quarantine();return exact;
   }catch{gate.quarantine();return false;}};
   const staged=()=>!!prepared?.receipt&&sameSource()&&saveExpedition(prepared.subject.session)===prepared.raw&&prepared.stage.group()?.parent===null&&prepared.stage.valid(prepared.receipt);
   const clear=()=>{if(pending===token)pending=null;};
   const host:OrdinaryDentCheckpointHost={...gate.host,async release(owner){
    if(!sameOwner(owner,sourceOwner)||!staged())return false;
    releaseAck=await gate.host.release(owner)===true;
    return releaseAck&&staged();
   }};
   const ordinary=createOrdinaryDentCheckpoint(host,repo).offer();if(!ordinary)return null;pending=token;
   const cancel=()=>{if(installed)return;cancelled=true;ordinary.cancel();prepared?.stage.dispose();if(!began)clear();};
   const refused=(reason:string):Outcome=>({kind:'refused',reason,checkpointAttempted:false,checkpointed:false,sourceFrozen:gate.host.frozen(sourceOwner)});
   async function ensureModels(){
    try{
     if(!selected()||!gate.host.frozen(sourceOwner)||!sameOwner(gate.host.current(),sourceOwner)||prepared)return false;
     const storage=localStorage,sourcePair=sourceOwner.writer.acknowledged(storage);
     if(!sourcePair?.raw||!sameBytes(slotBytes(storage,saveKey(sourceOwner.slotId)),sourcePair)||saveClochesSession(sourceOwner.session)!==sourcePair.raw)return false;
     const candidate=deriveDentCopy(sourcePair.raw,true);if(!candidate.ok)return false;
     const subject={owner:{},epoch:{},session:candidate.session},raw=saveExpedition(subject.session);
     const stage=createExpeditionStaticStage(parent,()=>active?.subject===subject?subject:sameSource()?subject:null,options);
     const work:Prepared={subject,raw,storage,sourcePair,generation:sourceOwner.writer.ackGeneration(),stage,receipt:null};prepared=work;
     work.receipt=await stage.prepare();return staged();
    }catch{return false;}
   }
   return {cancel,async confirm(explicit:boolean,targetId:string):Promise<Outcome>{
    if(began||!selected())return refused('not-current');began=true;
    let observedResult:Awaited<ReturnType<typeof ordinary.confirm>>|null=null;
    try{
     const result=observedResult=await ordinary.confirm(explicit,targetId,ensureModels);
     if(result.kind!=='ready')return {kind:result.kind,reason:result.reason,checkpointAttempted:result.checkpointAttempted,checkpointed:result.checkpointed,sourceFrozen:result.sourceFrozen};
     const created=():Outcome=>({kind:'created',reason:'created-unmounted',checkpointAttempted:result.checkpointAttempted,checkpointed:result.checkpointed,sourceFrozen:gate.host.frozen(sourceOwner)});
     const p=prepared;if(!p?.receipt||!releaseAck||!staged()||result.row.origin!=='legacy-'+sourceOwner.slotId||result.row.id!==targetId||result.row.revision!==1||result.row.primary!==p.raw||result.row.backup!==p.raw||saveExpedition(result.session)!==p.raw)return created();
     const observed=await repo.get(result.row.id);
     if(!observed||!samePairRecord(observed,result.row)||!staged())return created();
     const verified=await readDentLabCopies(observed);
     if(verified.kind!=='stable'||saveExpedition(verified.session)!==p.raw||!samePairRecord(verified.sealed,result.row)||!staged())return created();
     const final=await repo.get(result.row.id);
     if(!final||!samePairRecord(final,verified.sealed)||!staged())return created();
     const claim=gate.claimReleased(sourceOwner);
     if(!claim||!gate.releasedClaimCurrent(claim)||!staged()||!p.stage.show(p.receipt))return created();
     // Scene attachment dispatches synchronous events in Three; they may
     // retire the gate or replace scene/pose. Recheck after the actual attach.
     if(!gate.releasedClaimCurrent(claim)||!sameSource()||saveExpedition(p.subject.session)!==p.raw||p.stage.group()?.parent!==parent||!p.stage.valid(p.receipt))return created();
     const owner=nativeMount(p.subject,verified.sealed,repo,p.stage,p.receipt,()=>active?.subject===p.subject,()=>{if(active?.subject===p.subject)active=null;});
     active={subject:p.subject,owner};installed=true;
     return {kind:'installed',reason:'installed',owner,checkpointAttempted:result.checkpointAttempted,checkpointed:result.checkpointed,sourceFrozen:gate.host.frozen(sourceOwner)};
    }catch{return {kind:observedResult?.kind==='ready'||observedResult?.kind==='created'?'created':'refused',reason:observedResult?.kind==='ready'||observedResult?.kind==='created'?'created-unmounted':'admission-error',checkpointAttempted:observedResult?.checkpointAttempted??false,checkpointed:observedResult?.checkpointed??false,sourceFrozen:gate.host.frozen(sourceOwner)};}
    finally{if(!installed)prepared?.stage.dispose();clear();}
   }};
  }catch{return null;}
 }};
}
