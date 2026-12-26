import {expeditionCodecFor,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
/** Native LAB owner admission. Actual P1b checkpoint, authentic static GLTF stage
 * and sealed Dent pair, one-shot released authority. No app entry, UI, actor,
 * renderer, scheduler, gameplay action or public activation in this module.
 * A static receipt is not a dynamic playable lease. */
import type {Object3D} from 'three';
import {createOrdinaryDentCheckpoint,type OrdinaryDentCheckpointHost,type OrdinaryDentOwner} from './expedition-ordinary-checkpoint.ts';
import {isCanonicalTransferLock,type createCanonicalTransferLock} from './canonical-transfer-lock.ts';
import {saveClochesSession} from './cloches-session.ts';
import {saveKey,type WindowEntry} from './carnets-accueil.ts';
import {slotBytes,type SlotBytes} from './carnet-ecriture.ts';
import {deriveDentCopy,deriveMassifChantierCopy,saveExpedition,readNativeDentSave} from './expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {interactNativeDent,nativeDentDockTarget,presentationNativeDent,nativeDentPassage} from './expedition-dent.ts';
import {applyOrdinaryFieldCommand,isOrdinaryFieldCommand,refuseOrdinaryField,type OrdinaryFieldCommand,type OrdinaryFieldReceipt} from './alpine-ordinary-actions.ts';
import {presentationNativeAlpineOrdinary,presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import {acquireOrdinaryCompositeLease,ordinaryBorrowHeld,type OrdinaryCompositeLease} from './expedition-ordinary-borrow.ts';
import {act,choosePassage,place} from './world.ts';
import {nativeMassifPassage} from './expedition-massif.ts';
import {isMassifChantierLabRepository,readMassifChantierLabCopies,type MassifChantierLabRepository} from './expedition-massif-store.ts';
import {presentedStageCurrent,isCanonicalAlpineHost,type CanonicalAlpineHost,type CanonicalAlpineBinding,type CanonicalAlpineClaim,type CanonicalOrdinaryHearthQuote} from './canonical-alpine-host.ts';
import type {Helm,NavPoint} from './navigation.ts';
import {validPairId,readDentLabCopies,samePairRecord,isDentLabRepository,type makeDentLabRepository,type ExpeditionRecord} from './expedition-dent-store.ts';
import {createExpeditionStaticStage,type AlpineLiveLease} from './alpine-static-stage.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
type Gate=ReturnType<typeof createCanonicalTransferLock>;type Repo=ReturnType<typeof makeDentLabRepository>;type Stage=ReturnType<typeof createExpeditionStaticStage>;type Receipt=NonNullable<Awaited<ReturnType<Stage['prepare']>>>;
type Subject={owner:object;epoch:object;session:ExpeditionSession};
type ModelReceipt=NonNullable<Awaited<ReturnType<CanonicalAlpineHost['prepare']>>>;
type Prepared={subject:Subject;raw:string;storage:Storage;sourcePair:SlotBytes;generation:number;stage:Stage;receipt:Receipt|null;binding?:CanonicalAlpineBinding;modelReceipt?:ModelReceipt|null;canonicalClaim?:CanonicalAlpineClaim};
export type MassifHandoff=Readonly<{status:'refused'|'ready'|'created-unmounted'|'uncertain-recovery';row?:ExpeditionRecord}>;
export type DentOrdinaryTransition=Readonly<{status:'refused-no-write'|'uncertain-recovery'|'committed-unmounted';row?:ExpeditionRecord;why?:string}>;
type NativeDentRuntime=Readonly<{borrowOrdinary(explicit:boolean):Promise<OrdinaryCompositeLease|null>;ordinaryHearth(quote:CanonicalOrdinaryHearthQuote):OrdinaryFieldReceipt;ordinaryField(command:OrdinaryFieldCommand):OrdinaryFieldReceipt;ordinaryTransition(kind:'travel'|'act'|'chenal'|'large',explicit:boolean):Promise<DentOrdinaryTransition>;handoffMassif(repo:MassifChantierLabRepository,id:string,explicit:boolean,options?:AdmissionOptions):Promise<MassifHandoff>;session:ExpeditionSession;actionReady():boolean;sync():boolean;frameToken():object|null;step(dt:number,helm:Helm,dir?:NavPoint,sprint?:boolean):boolean;interact():{ok:boolean;why:string;visualReady:boolean};save():Promise<boolean>;close():Promise<boolean>;exportCopy():Promise<string|null>;abandon(explicit:boolean):Promise<boolean>}>;
type NativeDentOwner={readonly session:ExpeditionSession;acknowledged():ExpeditionRecord;visualAdmission():boolean;activateRuntime():NativeDentRuntime|null;save():Promise<boolean>;close():Promise<boolean>;abandon(explicit:boolean):Promise<boolean>;conflict():boolean;exportCopy():Promise<string|null>};
type Outcome={kind:'installed';owner:NativeDentOwner;checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean;reason:'installed'}|{kind:'refused'|'created';checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean;reason:string};
const sameOwner=(a:OrdinaryDentOwner|null,b:OrdinaryDentOwner)=>!!a&&a.epoch===b.epoch&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer;
const sameBytes=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
function nativeMount(subject:Subject,row:ExpeditionRecord,repo:Repo,stage:Stage,receipt:Receipt,current:()=>boolean,retire:()=>void,canonical?:CanonicalAlpineClaim,strictResume=false,options:AdmissionOptions={}):NativeDentOwner{
 let mounted=structuredClone(row),blocked=false,closed=false,closing=false,tail=Promise.resolve(true),departing:Promise<boolean>|null=null;
 let pending:{raw:string;promise:Promise<boolean>}|null=null,runtimeRequired=false,lease:AlpineLiveLease|null=null,fieldRunning=false;
 const session=subject.session;let strictStamp=strictResume?JSON.stringify(session):'';
 const live=()=>!closed&&current();
 const fail=()=>{blocked=true;stage.dispose();canonical?.retire();return false;};
 const nativeCurrent=()=>{if(!strictResume)return true;if(blocked)return false;try{if(JSON.stringify(session)===strictStamp)return true;}catch{}return fail();};
 const nativeMutated=()=>{if(strictResume)strictStamp=JSON.stringify(session);};
 // A1's isolated bench writer remains as previously qualified. Once a game
 // runtime is requested, there is no fallback to it, even on failed acquisition.
 const gameReady=(deep=true)=>nativeCurrent()&&(runtimeRequired?lease?.current(deep)===true&&(!canonical||canonical.actionReady(deep)):!canonical);
 const actionReady=()=>live()&&!blocked&&!closing&&runtimeRequired&&gameReady();
 const stepReady=()=>live()&&!blocked&&!closing&&!fieldRunning&&nativeCurrent()&&runtimeRequired&&lease?.current()===true&&(!canonical||canonical.stepReady());
 function snapshot(){try{return saveExpedition(session);}catch{fail();return null;}}
 function enqueue(raw:string):Promise<boolean>{
  if(!live()||blocked||!gameReady())return Promise.resolve(false);
  if(pending?.raw===raw)return pending.promise;
  const job=tail.then(async()=>{
   if(blocked||!live()||!gameReady())return false;
   try{
    const before=mounted,ack=await repo.save(structuredClone(before),raw),checked=await readDentLabCopies(ack,expeditionCodecFor(session));
    if(!live()||checked.kind!=='stable'||ack.id!==before.id||ack.origin!==before.origin||ack.primary!==raw||
     (raw===before.primary?!samePairRecord(ack,before):ack.revision!==before.revision+1||ack.backup!==before.primary||ack.backupSeal?.digest!==before.primarySeal?.digest))return fail();
    const actual=await repo.get(ack.id);
    if(!live()||!actual||!samePairRecord(actual,checked.sealed))return fail();
    mounted=checked.sealed;
    // The durable ACK is preserved even if the visual lease went stale
    // while the actual transaction was pending. Do not start another save.
    return !runtimeRequired||lease?.sync()===true&&(!canonical||canonical.modelCurrent(false));
   }catch{return fail();}
  });tail=job;pending={raw,promise:job};
  void job.then(()=>{if(pending?.promise===job)pending=null;});return job;
 }
 function save(){if(fieldRunning||closing||!live()||blocked||!gameReady())return Promise.resolve(false);const raw=snapshot();return raw===null?Promise.resolve(false):enqueue(raw);}
 function close(){
  if(departing)return departing;if(fieldRunning||!live()||blocked||closing||!gameReady())return Promise.resolve(false);
  const raw=snapshot();if(raw===null)return Promise.resolve(false);closing=true;
  const job=enqueue(raw).then(async ok=>{
   if(!ok||blocked||!live()||runtimeRequired&&(!lease?.current(true)||canonical&&!canonical.modelCurrent(true)))return false;
   try{
    const observed=await repo.get(mounted.id);
    if(!observed||!samePairRecord(observed,mounted)||!live()||saveExpedition(session)!==raw||mounted.primary!==raw)return fail();
    const verified=await readDentLabCopies(observed,expeditionCodecFor(session));
    if(verified.kind!=='stable'||!live()||saveExpedition(session)!==raw||!samePairRecord(verified.sealed,mounted))return fail();
    const final=await repo.get(mounted.id);
    if(!final||!samePairRecord(final,mounted)||!live()||saveExpedition(session)!==raw)return fail();if(runtimeRequired&&(!lease?.current(true)||canonical&&!canonical.modelCurrent(true)))return false;
    closed=true;stage.dispose();canonical?.retire();retire();return true;
   }catch{return fail();}
  }).finally(()=>{closing=false;departing=null;});
  departing=job;return job;
 }
 async function exportCopy(){try{return await repo.exportCopy(structuredClone(mounted));}catch{return null;}}
 async function abandon(explicit:boolean){
  if(explicit!==true||fieldRunning||(!runtimeRequired&&!canonical)||!live()||closing)return false;
  closing=true;try{await tail;if(!live())return false;closed=true;stage.dispose();canonical?.retire();retire();return true;}catch{return false;}finally{closing=false;}
 }
 /** A real, saved Dent owner at the physical north passage may derive a
  * sealed independent Massif row. Never overwrite or thaw the ordinary slot.
  * Target scene is prepared while the current Dent remains visible. */
 async function handoffMassif(targetRepo:MassifChantierLabRepository,id:string,explicit:boolean,options:AdmissionOptions={}):Promise<MassifHandoff>{
  const refused=():MassifHandoff=>Object.freeze({status:'refused'});
  if(explicit!==true||fieldRunning||closing||closed||blocked||!nativeCurrent()||!runtimeRequired||pending||!canonical||!lease||!isMassifChantierLabRepository(targetRepo)||!validPairId(id))return refused();
  closing=true;let targetStage:Stage|undefined,attempted=false,createdRaw:string|undefined,expected:ExpeditionRecord|undefined;
  const retireSource=()=>{if(closed)return;closed=true;try{stage.dispose();}catch{}try{canonical.retire();}catch{}try{retire();}catch{}};
  const safeFail=()=>{try{fail();}catch{}};
  async function verifiedTarget(row:ExpeditionRecord|null){
   if(!row||!expected||!createdRaw||row.id!==id||row.origin!=='dent-'+expected.id||row.revision!==1||row.primary!==createdRaw||row.backup!==createdRaw)return null;
   const verified=await readMassifChantierLabCopies(row,expeditionCodecFor(session));if(verified.kind!=='stable'||!samePairRecord(row,verified.sealed)||saveExpedition(verified.session)!==createdRaw)return null;
   const observed=await targetRepo.get(id);return observed&&samePairRecord(observed,verified.sealed)?verified.sealed:null;
  }
  try{
   const expectedRef=mounted;expected=structuredClone(mounted);const raw=saveExpedition(session);
   if(!live()||raw!==expected.primary||!nativeMassifPassage(session)||!lease.current(true)||!canonical.actionReady(true))return refused();
   const root=stage.group(),parent=root?.parent,frame=lease.frameToken();if(!root||!parent||!frame)return refused();
   const nonce=presentedStageCurrent(canonical,root,frame,subject);if(!nonce)return refused();
   const still=()=>{try{return live()&&!blocked&&closing&&mounted===expectedRef&&saveExpedition(session)===raw&&nativeMassifPassage(session)&&lease!.current(true)&&lease!.frameToken()===frame&&presentedStageCurrent(canonical,root,frame,subject)===nonce&&root.parent===parent&&live()&&saveExpedition(session)===raw;}catch{return false;}};
   const sourceExact=async()=>{if(!still())return false;const observed=await repo.get(expected!.id);if(!observed||!samePairRecord(observed,expected!))return false;const verified=await readDentLabCopies(observed,expeditionCodecFor(session));if(verified.kind!=='stable'||!samePairRecord(verified.sealed,expected!)||!still())return false;const now=await repo.get(expected!.id);return !!now&&samePairRecord(now,expected!)&&still();};
   if(!await sourceExact()){safeFail();return refused();}
   const derived=deriveMassifChantierCopy(raw,true,expeditionCodecFor(session));if(!derived.ok||saveClochesSession(derived.session.cloches)!==saveClochesSession(session.cloches))return refused();
   createdRaw=saveExpedition(derived.session);
   const targetSubject={owner:Object.freeze({}),epoch:Object.freeze({}),session:derived.session};
   const candidateCurrent=()=>{try{return still()&&saveExpedition(derived.session)===createdRaw;}catch{return false;}};
   targetStage=createExpeditionStaticStage(parent,()=>candidateCurrent()?targetSubject:null,options);
   const targetReceipt=await targetStage.prepare();
   if(!targetReceipt||!candidateCurrent()||!targetStage.valid(targetReceipt))return refused();
   const guard=()=>candidateCurrent()&&targetStage!.valid(targetReceipt)&&candidateCurrent();
   if(!await sourceExact()||!guard()){safeFail();return refused();}
   attempted=true;let target:ExpeditionRecord|null=null;
   try{target=await verifiedTarget(await targetRepo.deriveDent(id,expected,repo.get,true,guard));}catch{}
   if(!target){
    try{target=await verifiedTarget(await targetRepo.get(id));}catch{}
    if(target){retireSource();return Object.freeze({status:'created-unmounted',row:structuredClone(target)});}
    // No target acknowledgement: never retry a creation automatically.
    if(await sourceExact())return Object.freeze({status:'uncertain-recovery'});
    safeFail();return Object.freeze({status:'uncertain-recovery'});
   }
   if(!await sourceExact()||!guard()){retireSource();return Object.freeze({status:'created-unmounted',row:structuredClone(target)});}
   // Confirm the target again after the last asynchronous source observation.
   // A concurrent valid target revision is recoverable, not a ready genesis.
   const finalTarget=await targetRepo.get(id);
   if(!finalTarget||!samePairRecord(finalTarget,target)||!guard()){
    retireSource();
    if(finalTarget&&finalTarget.id===id&&finalTarget.origin==='dent-'+expected.id){
     const verified=await readMassifChantierLabCopies(finalTarget,expeditionCodecFor(session)),again=await targetRepo.get(id);
     if(verified.kind==='stable'&&again&&samePairRecord(again,verified.sealed))
      return Object.freeze({status:'created-unmounted',row:structuredClone(verified.sealed)});
    }
    return Object.freeze({status:'uncertain-recovery'});
   }
   retireSource();return Object.freeze({status:'ready',row:structuredClone(target)});
  }catch{
   if(attempted){try{const target=await verifiedTarget(await targetRepo.get(id));if(target){retireSource();return Object.freeze({status:'created-unmounted',row:structuredClone(target)});}}catch{}safeFail();return Object.freeze({status:'uncertain-recovery'});}
   return refused();
  }finally{try{targetStage?.dispose();}catch{}closing=false;}
 }
 /** One explicit destination/ordinary command in the same Dent pair. The
  * old visible runtime is never transformed in place across scene boundaries.
  * The caller must mount the acknowledged destination through canonical resume. */
 async function ordinaryTransition(kind:'travel'|'act'|'chenal'|'large',explicit:boolean):Promise<DentOrdinaryTransition>{
  const refused=(why?:string):DentOrdinaryTransition=>Object.freeze({status:'refused-no-write',...(why?{why}:{})});
  if(explicit!==true||fieldRunning||closing||closed||blocked||pending||!canonical||!lease||!runtimeRequired||!isDentLabRepository(repo)||!['travel','act','chenal','large'].includes(kind)||!actionReady())return refused();
  closing=true;let detached:Stage|undefined,attempted=false,raw='',expected:ExpeditionRecord|undefined;
  const dropOld=()=>{if(closed)return;closed=true;try{stage.dispose();}catch{}try{canonical.retire();}catch{}try{retire();}catch{}};
  const verified=async(row:ExpeditionRecord|null)=>{if(!row||!expected||row.id!==expected.id||row.origin!==expected.origin||row.revision!==expected.revision+1||row.primary!==raw||row.backup!==expected.primary||row.backupSeal?.digest!==expected.primarySeal?.digest||row.primarySeal?.parent!==expected.primarySeal?.digest)return null;const read=await readDentLabCopies(row,expeditionCodecFor(session));return read.kind==='stable'&&samePairRecord(row,read.sealed)&&saveExpedition(read.session)===raw?read.sealed:null;};
  try{
   const expectedRef=mounted;expected=structuredClone(mounted);const sourceRaw=saveExpedition(session),source=readNativeDentSave(sourceRaw,expeditionCodecFor(session));
   const root=stage.group(),frame=lease.frameToken();if(!root||!frame||source.kind!=='composite'||!source.session.dent)return refused();
   const nonce=presentedStageCurrent(canonical,root,frame,subject);if(!nonce)return refused();
   const still=()=>{try{return live()&&!blocked&&closing&&mounted===expectedRef&&nativeCurrent()&&saveExpedition(session)===sourceRaw&&lease!.current(true)&&lease!.frameToken()===frame&&presentedStageCurrent(canonical,root,frame,subject)===nonce;}catch{return false;}};
   if(!still())return refused();
   const next=source.session,ordinary=presentationNativeAlpineOrdinary(next);
   let result:{ok:boolean;why:string}|string;
   if(kind==='travel'){
    if(nativeDentDockTarget(next)!=='goulet'&&!(ordinary&&nativeDentPassage(next)))return refused();
    result=interactNativeDent(next);
   }else{
    if(!ordinary)return refused();
    result=kind==='act'?act(next.cloches.world):choosePassage(next.cloches.world,kind);
    if(!presentationNativeAlpineOrdinary(next))return refused();
   }
   if(typeof result==='string'||!result.ok)return refused(typeof result==='string'?'Choix explicite requis.':result.why);
   raw=saveExpedition(next);if(raw===expected.primary||raw===sourceRaw)return refused();
   // Ordinary contextual actions do not acquire equipment. A future crafting
   // command must support an authentic prospective gear receipt like Massif.
   const gear=(w:typeof next.cloches.world)=>JSON.stringify([!!w.axe,!!w.atelier?.lame,!!w.atelier?.axe2,!!w.atelier?.pic,!!w.atelier?.pick2,!!w.atelier?.cape,!!w.atelier?.jacket2]);
   if(gear(next.cloches.world)!==gear(session.cloches.world))return refused();
   const nextSubject={owner:Object.freeze({}),epoch:Object.freeze({}),session:next};
   const candidateCurrent=()=>{try{return still()&&saveExpedition(next)===raw;}catch{return false;}};
   detached=createExpeditionStaticStage(root.parent!,()=>candidateCurrent()?nextSubject:null,options);
   const preview=await detached.prepare();if(!preview||!candidateCurrent()||!detached.valid(preview))return refused();
   const guard=()=>candidateCurrent()&&detached!.valid(preview)&&candidateCurrent();
   if(!guard())return refused();attempted=true;
   let durable:ExpeditionRecord|null=null;
   try{const ack=await repo.save(expected,raw,guard),observed=await repo.get(expected.id);if(await verified(ack)&&observed&&samePairRecord(observed,ack))durable=observed;}catch{}
   if(!durable){const observed=await repo.get(expected.id);if(observed&&samePairRecord(expected,observed))return refused();durable=await verified(observed);if(!durable){dropOld();return Object.freeze({status:'uncertain-recovery'});}}
   dropOld();return Object.freeze({status:'committed-unmounted',row:structuredClone(durable),why:result.why});
  }catch{if(attempted&&expected){try{const durable=await verified(await repo.get(expected.id));if(durable){dropOld();return Object.freeze({status:'committed-unmounted',row:structuredClone(durable)});}}catch{}dropOld();return Object.freeze({status:'uncertain-recovery'});}return refused();}
  finally{try{detached?.dispose();}catch{}closing=false;}
 }
 function activateRuntime():NativeDentRuntime|null{
  if(runtimeRequired||!live()||blocked||closing||!nativeCurrent())return null;runtimeRequired=true;
  const actual=stage.acquireLive(receipt,()=>mounted.revision);if(!actual)return null;lease=actual;
  const sync=()=>live()&&!blocked&&!closing&&nativeCurrent()&&(!canonical||canonical.modelCurrent(false))&&actual.sync();
  function ordinaryField(command:OrdinaryFieldCommand):OrdinaryFieldReceipt{
   if(!strictResume||pending||fieldRunning||!isOrdinaryFieldCommand(command)||!canonical||!presentationNativeAlpineOrdinary(session))return refuseOrdinaryField();
   fieldRunning=true;
   // This is a private native mutation on the same live owner, not a zone
   // transaction. Native fight/hit timers are not serialized and must never
   // be reset by creating a new owner after each combat or craft gesture.
   try{if(!actionReady())return refuseOrdinaryField();if((command.kind==='cite-caisson'||command.kind==='cite-confirm')&&!canonical.ordinaryCiteCurrent())return refuseOrdinaryField('Modèles de la Cité en attente.');const before=JSON.stringify(session),result=applyOrdinaryFieldCommand(session,command),changed=before!==JSON.stringify(session);nativeMutated();
    if(!sync())return refuseOrdinaryField('Rendu à rétablir avant de sauvegarder.');
    return Object.freeze({...result,applied:changed});
   }catch{fail();return refuseOrdinaryField('Carnet Dent à préserver.');}finally{fieldRunning=false;}
  }
  function ordinaryHearth(quote:CanonicalOrdinaryHearthQuote):OrdinaryFieldReceipt{
   if(!strictResume||pending||fieldRunning||!canonical||!presentationNativeAlpineOrdinary(session))return refuseOrdinaryField();fieldRunning=true;
   try{if(!actionReady())return refuseOrdinaryField();const plan=canonical.takeOrdinaryHearth(quote);if(!plan)return refuseOrdinaryField('Aperçu périmé · vise de nouveau.');
    const result=place(session.cloches.world,'feu',plan.point,plan.angle);nativeMutated();if(!sync())return refuseOrdinaryField('Rendu à rétablir avant sauvegarde.');return Object.freeze({...result,applied:result.ok});
   }catch{fail();return refuseOrdinaryField('Carnet Dent à préserver.');}finally{fieldRunning=false;}
  }
  async function borrowOrdinary(explicit:boolean){
   if(explicit!==true||closing||fieldRunning||pending||!strictResume||!canonical||!lease||!actionReady()||!presentationNativeAlpineBorrowable(session)||ordinaryBorrowHeld(repo))return null;
   const root=stage.group(),frame=lease.frameToken(),expected=mounted;if(!root||!frame||snapshot()!==expected.primary)return null;closing=true;
   try{return await acquireOrdinaryCompositeLease({repo,row:expected,subject,claim:canonical,root,frame,current:()=>live()&&!blocked&&closing&&mounted===expected&&nativeCurrent()&&lease?.current(true)===true,retire(){closed=true;stage.dispose();canonical.retire();retire();}},true);}
   finally{closing=false;}
  }
  const runtime=Object.freeze({borrowOrdinary,ordinaryHearth,ordinaryField,ordinaryTransition,handoffMassif,session,actionReady,sync,frameToken:()=>live()&&!blocked&&nativeCurrent()?actual.frameToken():null,step(dt:number,helm:Helm,dir:NavPoint={x:0,z:0},sprint=false){
   if(!stepReady()||!Number.isFinite(dt)||dt<=0)return false;stepExpeditionSession(session,dt,helm,dir,sprint);nativeMutated();return sync();
  },interact(){if(fieldRunning||!actionReady())return {ok:false,why:'Stage visuel indisponible.',visualReady:false};
   // A departure to another scene needs its own authentic preflight. Do not
   // mutate the real native dock anchor and then report an invisible success.
   if(nativeDentDockTarget(session)==='goulet'||presentationNativeAlpineOrdinary(session))return {ok:false,why:'Le rendu de destination doit être préparé.',visualReady:true};
   const result=interactNativeDent(session);if(result.ok)nativeMutated();return {...result,visualReady:sync()};},save,close,exportCopy,abandon});
  if(canonical&&!canonical.bind(runtime,()=>stage.group())){actual.dispose();canonical.retire();return null;}return runtime;
 }
 return Object.freeze({session,acknowledged:()=>structuredClone(mounted),visualAdmission:()=>live()&&!blocked&&(runtimeRequired?gameReady():stage.valid(receipt)),activateRuntime,save,close,abandon,conflict:()=>blocked,exportCopy});
}
type AdmissionOptions={codec?:ExpeditionCodecProvider;ordinaryEntryOptions?:()=>WindowEntry;urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
export function createNativeDentAdmission(gate:Gate,repo:Repo,parent:Object3D,options:AdmissionOptions={}){return createAdmission(gate,repo,parent,options);}
export function createCanonicalNativeDentAdmission(gate:Gate,repo:Repo,host:CanonicalAlpineHost,options:AdmissionOptions={}){
 if(!isCanonicalAlpineHost(host))throw Error('Hôte alpin canonique non émis.');return createAdmission(gate,repo,host.scene,options,host);
}
function createAdmission(gate:Gate,repo:Repo,parent:Object3D,options:AdmissionOptions,canonical?:CanonicalAlpineHost){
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
   const stageReady=()=>!!prepared?.receipt&&sameSource()&&saveExpedition(prepared.subject.session)===prepared.raw&&prepared.stage.group()?.parent===null&&prepared.stage.valid(prepared.receipt);
   const staged=()=>stageReady()&&(!canonical||!!prepared?.binding&&!!prepared.modelReceipt&&canonical.ready(prepared.modelReceipt,prepared.binding));
   const clear=()=>{if(pending===token)pending=null;};
   const host:OrdinaryDentCheckpointHost={...gate.host,async release(owner){
    if(!sameOwner(owner,sourceOwner)||!staged())return false;
    releaseAck=await gate.host.release(owner)===true;
    return releaseAck&&staged();
   }};
   const ordinary=createOrdinaryDentCheckpoint(host,repo,options.codec??legacyExpeditionCodec,options.ordinaryEntryOptions).offer();if(!ordinary)return null;pending=token;
   const cancel=()=>{if(installed)return;cancelled=true;ordinary.cancel();prepared?.stage.dispose();if(prepared?.binding)canonical?.cancel(prepared.binding);if(!began)clear();};
   const refused=(reason:string):Outcome=>({kind:'refused',reason,checkpointAttempted:false,checkpointed:false,sourceFrozen:gate.host.frozen(sourceOwner)});
   async function ensureModels(){
    try{
     if(!selected()||!gate.host.frozen(sourceOwner)||!sameOwner(gate.host.current(),sourceOwner)||prepared)return false;
     const storage=localStorage,sourcePair=sourceOwner.writer.acknowledged(storage);
     if(!sourcePair?.raw||!sameBytes(slotBytes(storage,saveKey(sourceOwner.slotId)),sourcePair)||saveClochesSession(sourceOwner.session)!==sourcePair.raw)return false;
     const candidate=deriveDentCopy(sourcePair.raw,true,options.codec??legacyExpeditionCodec);if(!candidate.ok)return false;
     const subject={owner:{},epoch:{},session:candidate.session},raw=saveExpedition(subject.session);
     const stage=createExpeditionStaticStage(parent,()=>active?.subject===subject?subject:sameSource()?subject:null,options);
     const work:Prepared={subject,raw,storage,sourcePair,generation:sourceOwner.writer.ackGeneration(),stage,receipt:null};prepared=work;
     if(canonical){work.binding={source:sourceOwner,sourceRaw:sourcePair.raw,subject,raw,current:sameSource};const [r,m]=await Promise.all([stage.prepare(),canonical.prepare(work.binding)]);work.receipt=r;work.modelReceipt=m;}else work.receipt=await stage.prepare();return staged();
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
     const verified=await readDentLabCopies(observed,options.codec??legacyExpeditionCodec);
     if(verified.kind!=='stable'||saveExpedition(verified.session)!==p.raw||!samePairRecord(verified.sealed,result.row)||!staged())return created();
     const final=await repo.get(result.row.id);
     if(!final||!samePairRecord(final,verified.sealed)||!staged())return created();
     const claim=gate.claimReleased(sourceOwner);
     if(!claim||!gate.releasedClaimCurrent(claim)||!staged())return created();
     if(canonical){if(!p.binding||!p.modelReceipt)return created();const modelClaim=canonical.claim(p.modelReceipt,p.binding);if(!modelClaim)return created();p.canonicalClaim=modelClaim;}
     if(!stageReady()||p.canonicalClaim&&!p.canonicalClaim.modelCurrent(true)||!p.stage.show(p.receipt))return created();
     if(p.canonicalClaim&&!p.canonicalClaim.attachStage(()=>p.stage.group()))return created();
     // Scene attachment dispatches synchronous events in Three; they may
     // retire the gate or replace scene/pose. Recheck after the actual attach.
     if(!gate.releasedClaimCurrent(claim)||!sameSource()||saveExpedition(p.subject.session)!==p.raw||p.stage.group()?.parent!==parent||!p.stage.valid(p.receipt)||p.canonicalClaim&&!p.canonicalClaim.modelCurrent(true))return created();
     const owner=nativeMount(p.subject,verified.sealed,repo,p.stage,p.receipt,()=>active?.subject===p.subject,()=>{if(active?.subject===p.subject)active=null;},p.canonicalClaim,false,options);
     active={subject:p.subject,owner};installed=true;
     return {kind:'installed',reason:'installed',owner,checkpointAttempted:result.checkpointAttempted,checkpointed:result.checkpointed,sourceFrozen:gate.host.frozen(sourceOwner)};
    }catch{return {kind:observedResult?.kind==='ready'||observedResult?.kind==='created'?'created':'refused',reason:observedResult?.kind==='ready'||observedResult?.kind==='created'?'created-unmounted':'admission-error',checkpointAttempted:observedResult?.checkpointAttempted??false,checkpointed:observedResult?.checkpointed??false,sourceFrozen:gate.host.frozen(sourceOwner)};}
    finally{if(!installed){prepared?.stage.dispose();prepared?.canonicalClaim?.retire();if(prepared?.binding)canonical?.cancel(prepared.binding);}clear();}
   }};
  }catch{return null;}
 }};
}

/** Actual sealed Dent title resume, no ordinary slot or caller-issued authority. */
export type DentResumeBinding=Readonly<{kind:'dent-resume';subject:Subject;raw:string}>;
const dentResumeBindings=new WeakMap<DentResumeBinding,()=>boolean>(),dentResumeReservations=new WeakMap<Repo,object>();
export function isCurrentDentResumeBinding(binding:DentResumeBinding){try{return dentResumeBindings.get(binding)?.()===true;}catch{return false;}}
type ResumeAttempt={token:object;cancelled:boolean;binding?:DentResumeBinding;stage?:Stage;claim?:CanonicalAlpineClaim};
export function createCanonicalDentResume(repo:Repo,host:CanonicalAlpineHost,options:AdmissionOptions={}){
 if(!isDentLabRepository(repo)||!isCanonicalAlpineHost(host))throw Error('Propriétaire Dent non émis.');
 let pending:ResumeAttempt|undefined,active:{attempt:ResumeAttempt;owner:NativeDentOwner}|undefined;
 function retire(a:ResumeAttempt){
  a.cancelled=true;if(a.binding)dentResumeBindings.delete(a.binding);
  try{a.stage?.dispose();}catch{}try{a.claim?.retire();}catch{}try{if(a.binding)host.cancel(a.binding);}catch{}
 }
 function release(a:ResumeAttempt){if(dentResumeReservations.get(repo)===a.token)dentResumeReservations.delete(repo);}
 function cancel(){if(pending)retire(pending);}
 async function open(selected:ExpeditionRecord,explicit:boolean):Promise<NativeDentOwner|null>{
  if(explicit!==true||pending||active||dentResumeReservations.has(repo)||ordinaryBorrowHeld(repo))return null;
  const a:ResumeAttempt={token:Object.freeze({}),cancelled:false};pending=a;dentResumeReservations.set(repo,a.token);
  let expected:ExpeditionRecord,subject:Subject|undefined,installed=false,invalid=false;
  const installing=()=>!a.cancelled&&!invalid&&pending===a&&dentResumeReservations.get(repo)===a.token;
  const exact=()=>{if(!installing()||!subject)return false;try{if(saveExpedition(subject.session)===expected.primary)return true;}catch{}invalid=true;return false;};
  async function readExact(){
   if(!installing())return null;const observed=await repo.get(expected.id);
   if(!installing()||!observed||!samePairRecord(observed,expected))return null;
   const verified=await readDentLabCopies(observed,options.codec??legacyExpeditionCodec);
   if(!installing()||verified.kind!=='stable'||!samePairRecord(verified.sealed,expected)||saveExpedition(verified.session)!==expected.primary||(!presentationNativeDent(verified.session)&&!presentationNativeAlpineBorrowable(verified.session)))return null;
   const again=await repo.get(expected.id);return installing()&&again&&samePairRecord(again,expected)?verified.session:null;
  }
  try{
   expected=structuredClone(selected);if(!installing()||!validPairId(expected.id))return null;
   const session=await readExact();if(!session)return null;
   subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session});
   const binding:DentResumeBinding=Object.freeze({kind:'dent-resume',subject,raw:expected.primary});a.binding=binding;dentResumeBindings.set(binding,exact);
   const stage=createExpeditionStaticStage(host.scene,()=>active?.attempt===a?subject!:exact()?subject!:null,options);a.stage=stage;
   const [receipt,proof]=await Promise.all([stage.prepare(),host.prepare(binding)]);
   if(!receipt||!proof||!exact()||!await readExact()||!exact()||!stage.valid(receipt)||!host.ready(proof,binding))return null;
   const claim=host.claim(proof,binding);if(!claim)return null;a.claim=claim;
   if(!stage.show(receipt)||!exact()||!claim.attachStage(()=>stage.group())||!stage.valid(receipt)||!claim.modelCurrent(true))return null;
   if(!await readExact()||!exact()||!stage.valid(receipt)||!claim.modelCurrent(true)||!exact())return null;
   const owner=nativeMount(subject,expected,repo,stage,receipt,()=>active?.attempt===a,()=>{if(active?.attempt===a)active=undefined;dentResumeBindings.delete(binding);release(a);},claim,true,options);
   active={attempt:a,owner};installed=true;return owner;
  }catch{return null;}finally{if(!installed){retire(a);release(a);}if(pending===a)pending=undefined;}
 }
 return Object.freeze({current:()=>active?.owner??null,open,cancel});
}
