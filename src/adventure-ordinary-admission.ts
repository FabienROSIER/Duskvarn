/** Identified ordinary TITLE admission. Never activates the simulation. The
 * eventual UI/model admission must separately bind the genuine returned subject
 * to its own gate and recheck the still-live claim before installing input/RAF. */
import {slotAddress,readSlotAddress,archiveDigest,archiveLegacyFile,lookupLegacyArchive,ARCHIVE_ORDINARY_MAX_BYTES,ARCHIVE_ORDINARY_IDENTIFIED_MAX_BYTES,type OrdinaryArchiveFormat,type StorageProfile,type StorageNamespace,type SlotAddress,type StorageUnknown} from './adventure-storage.ts';
import {stageIdFor,encodeIdentityEnvelope,parseIdentityEnvelope,proofOfOrdinary,type Selected,type Identity} from './adventure-identity.ts';
import {createAdventureOwnership,claimBelongsToLease,type OwnerLease,type StageClaim} from './adventure-ownership.ts';
import {createIdentifiedPairDriver,makeIdentifiedDentRepository,makeIdentifiedMassifRepository} from './adventure-pair-store.ts';
import {readCarnetBytes,readIdentifiedCarnetBytes,type WindowEntry} from './carnets-accueil.ts';
import {createIdentifiedSlotWriter,type IdentifiedOrdinarySubject} from './identified-ordinary-writer.ts';
import {identityOf,sameIdentity,saveIdentifiedClochesSession,saveClochesPayload} from './adventure-codec.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {clochesSession,type ClochesSession} from './cloches-session.ts';
import {newWorld} from './world.ts';
import type {SlotBytes} from './carnet-ecriture.ts';

type ObservedSlot=Readonly<{kind:'observed';address:SlotAddress;pair:Readonly<SlotBytes>}>;
type SlotObservation=ObservedSlot|StorageUnknown;
export type OrdinaryArchiveObservation=Readonly<{kind:'archived';id:string;byteLength:number;repeated:boolean;raw:string|null}>;
type ArchiveSnapshot=Readonly<{bytes:Uint8Array;format:OrdinaryArchiveFormat;pair:Readonly<SlotBytes>}>;
type CopySource=ObservedSlot|OrdinaryArchiveObservation;
export type OrdinaryArchiveOutcome=OrdinaryArchiveObservation|StorageUnknown|Readonly<{kind:'refused'}>;
type OperationKind='fresh'|'resume'|'copy'|'delete';
declare const ticketBrand:unique symbol;
export type OrdinaryAdmissionTicket=Readonly<{[ticketBrand]:true;kind:OperationKind;target:ObservedSlot}>;
export type OrdinaryAdmissionReason='authority'|'busy'|'cancelled'|'unknown'|'occupied'|'changed'|'codec'|'successor'|'lock'|'duplicate'|'readback';
export type OrdinaryAdmissionResult=Readonly<{kind:'qualified';subject:IdentifiedOrdinarySubject;row:Readonly<SlotBytes>}>|
 Readonly<{kind:'deleted'}>|Readonly<{kind:'refused'|'recovery'|'saved-not-mounted';reason:OrdinaryAdmissionReason}>;
type Intent={epoch:object;kind:OperationKind;target:ObservedSlot;seed?:number;source?:CopySource;selected?:Selected};
type Pending={cancelled:boolean;lease?:OwnerLease;sourceLease?:OwnerLease;attempted:boolean;persisted:boolean};
const exactPair=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
const emptyPair=(p:SlotBytes)=>p.raw===null&&p.backup===null;
const equalBytes=(a:Uint8Array,b:Uint8Array)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const ref=(v:unknown):v is object=>!!v&&typeof v==='object';
function actualStorage(){try{return globalThis.localStorage??null;}catch{return null;}}
function actualFactory(){try{return globalThis.indexedDB??undefined;}catch{return undefined;}}
const entryTuple=(e:WindowEntry)=>JSON.stringify([e.guardedEntry===true,e.modelReady===true,e.shuttersReady===true,e.j6LiveLabCodec===true]);
const codec=(entry:WindowEntry,j6:boolean)=>j6&&entry.j6LiveLabCodec===true?{j6LiveLabCodec:true as const}:{};
function refusal(reason:OrdinaryAdmissionReason):OrdinaryAdmissionResult{return Object.freeze({kind:'refused',reason});}
class AdmissionFailure extends Error {readonly reason:OrdinaryAdmissionReason;constructor(reason:OrdinaryAdmissionReason){super(reason);this.reason=reason;}}
function requireAdmission(v:unknown,reason:OrdinaryAdmissionReason):asserts v{if(!v)throw new AdmissionFailure(reason);}

/** A factory owns one page generation, its observation/ticket issuer and actual
 * Web Locks acquisitions. It does not expose a mutation through a row shape, a
 * caller-supplied lock/claim/storage adapter or a consent boolean alone. */
export function createOrdinaryAdmission(config:{profile:StorageProfile;j6Enabled:boolean;entryOptions:()=>WindowEntry}){
 const profile=config.profile,j6=config.j6Enabled===true,entryOptions=config.entryOptions;
 if(!slotAddress('identified',profile,'1'))throw Error('Profil ordinaire invalide.');
 const storage=actualStorage(),factory=actualFactory(),ownership=createAdventureOwnership();
 const entries=new WeakSet<object>(),archives=new WeakMap<object,ArchiveSnapshot>(),tickets=new WeakMap<object,Intent>();
 let valid=true,epoch:object={},pending:Pending|null=null;
 function readOptions():WindowEntry{const o=entryOptions();return {guardedEntry:o.guardedEntry===true,modelReady:o.modelReady===true,shuttersReady:o.shuttersReady===true,...(o.j6LiveLabCodec===true?{j6LiveLabCodec:true as const}:{})};}
 const dentRepo=makeIdentifiedDentRepository(createIdentifiedPairDriver(factory,profile,'dent'),()=>codec(readOptions(),j6));
 const massifRepo=makeIdentifiedMassifRepository(createIdentifiedPairDriver(factory,profile,'massif'),()=>codec(readOptions(),j6));
 function liveStorage(){return !!storage&&actualStorage()===storage&&actualFactory()===factory&&factory!==undefined;}
 function read(address:SlotAddress):Readonly<SlotBytes>|null{
  if(!storage||actualStorage()!==storage)return null;
  const r=readSlotAddress(storage,address);
  return r.kind==='observed'&&actualStorage()===storage?Object.freeze({raw:r.primary,backup:r.backup}):null;
 }
 function observe(namespace:StorageNamespace,slot:string):SlotObservation{
  const address=slotAddress(namespace,profile,slot);if(!valid||!address)return {kind:'unknown',reason:'shape'};
  const pair=read(address);if(!pair)return {kind:'unknown',reason:'error'};
  const observation=Object.freeze({kind:'observed' as const,address,pair});entries.add(observation);return observation;
 }
 function ownTarget(x:unknown):x is ObservedSlot{return ref(x)&&entries.has(x)&&(x as ObservedSlot).address.namespace==='identified';}
 function prepareFresh(target:unknown,seed:number):OrdinaryAdmissionTicket|null{
  if(!valid||pending||!ownTarget(target)||!emptyPair(target.pair)||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)return null;
  const t=Object.freeze({kind:'fresh' as const,target}) as OrdinaryAdmissionTicket;tickets.set(t,{epoch,kind:'fresh',target,seed});return t;
 }
 function prepareResume(target:unknown):OrdinaryAdmissionTicket|null{
  if(!valid||pending||!ownTarget(target)||parseIdentityEnvelope(target.pair.raw,'ordinary').kind!=='identified')return null;
  const t=Object.freeze({kind:'resume' as const,target}) as OrdinaryAdmissionTicket;tickets.set(t,{epoch,kind:'resume',target});return t;
 }
 /** Preservation is separate from all playable tickets. An exact repeated
  * archive produces an observation, never a new UUID, implicit branch or
  * promise that a lost previous import target is identifiable from a hash. */
 async function archiveFile(raw:Uint8Array,explicit:boolean):Promise<OrdinaryArchiveOutcome>{
  const unavailable=():StorageUnknown=>({kind:'unknown',reason:'error'});
  if(!valid||pending||explicit!==true||!(raw instanceof Uint8Array)||raw.byteLength===0||raw.byteLength>ARCHIVE_ORDINARY_IDENTIFIED_MAX_BYTES)return {kind:'refused'};
  epoch={};const p:Pending={cancelled:false,attempted:false,persisted:false};pending=p;
  try{
   const bytes=Uint8Array.from(raw),current=()=>valid&&pending===p&&!p.cancelled&&actualFactory()===factory&&factory!==undefined;
   let decoded:string|null=null;try{decoded=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{/* exact archive is still preserved */}
   // The existing canonical v12 envelope is the selected-snapshot file format.
   // Its internal archive namespace allows the bounded wrapper size; unknown
   // and historical bytes retain the existing legacy size cap.
   const format:OrdinaryArchiveFormat=parseIdentityEnvelope(decoded,'ordinary').kind==='identified'?'ordinary-identified':'ordinary';
   if(format==='ordinary'&&bytes.byteLength>ARCHIVE_ORDINARY_MAX_BYTES)return {kind:'refused'};
   if(!current())return unavailable();const id=await archiveDigest(format,bytes);if(!current())return unavailable();
   let archive=await lookupLegacyArchive(factory,profile,format,id);if(!current())return unavailable();
   const repeated=archive.kind==='preserved';
   if(archive.kind==='unknown')return archive;
   if(archive.kind==='absent'){
    const result=await archiveLegacyFile(factory,profile,format,bytes,true);if(!current())return unavailable();
    if(result.kind==='unknown'||result.kind==='refused')return result;archive=result;
   }
   if(archive.kind!=='preserved'||archive.id!==id||archive.format!==format||!equalBytes(archive.bytes,bytes))return {kind:'unknown',reason:'collision'};
   if(!current())return unavailable();const a=Object.freeze({kind:'archived' as const,id,byteLength:bytes.length,repeated,raw:decoded});
   archives.set(a,{bytes,format,pair:Object.freeze({raw:decoded,backup:null})});return a;
  }catch{return unavailable();}finally{if(pending===p)pending=null;}
 }
 function prepareCopy(source:unknown,selected:Selected,target:unknown):OrdinaryAdmissionTicket|null{
  if(!valid||pending||!ref(source)||!ownTarget(target)||!emptyPair(target.pair)||selected!=='primary'&&selected!=='backup')return null;
  const a=archives.get(source),from=source as CopySource;
  if(entries.has(source)&&from.kind==='observed'){
   if(from.address.namespace==='identified'&&from.address.slot===target.address.slot||from.pair[selected==='primary'?'raw':'backup']===null)return null;
  }else if(!a||from.kind!=='archived'||selected!=='primary'||parseIdentityEnvelope(a.pair.raw,'ordinary').kind!==(a.format==='ordinary-identified'?'identified':'legacy'))return null;
  const t=Object.freeze({kind:'copy' as const,target}) as OrdinaryAdmissionTicket;tickets.set(t,{epoch,kind:'copy',target,source:from,selected});return t;
 }
 function prepareDelete(target:unknown):OrdinaryAdmissionTicket|null{
  if(!valid||pending||!ownTarget(target)||parseIdentityEnvelope(target.pair.raw,'ordinary').kind!=='identified')return null;
  const t=Object.freeze({kind:'delete' as const,target}) as OrdinaryAdmissionTicket;tickets.set(t,{epoch,kind:'delete',target});return t;
 }
 function cancel(){epoch={};if(pending){pending.cancelled=true;pending.lease?.retire();pending.sourceLease?.retire();}}
 function invalidatePage(){valid=false;cancel();ownership.invalidatePage();}
 /** Read all three physical addresses while holding this adventure. A different
  * slot advertising the same identifiable UUID is not a second continuation.
  * Other opaque entries are preserved, not assigned an inferred identity. */
 function uniqueSlot(slot:SlotAddress['slot'],id:Identity){
  for(const other of ['1','2','3']){if(other===slot)continue;const p=read(slotAddress('identified',profile,other)!);requireAdmission(p,'unknown');
   for(const value of [p.raw,p.backup]){const r=parseIdentityEnvelope(value);requireAdmission(r.kind!=='identified'||r.identity.adventureId!==id.adventureId,'duplicate');}}
 }
 async function confirm(ticket:unknown,explicit:boolean):Promise<OrdinaryAdmissionResult>{
  if(!valid||!ref(ticket)||explicit!==true)return refusal('authority');if(pending)return refusal('busy');
  const intent=tickets.get(ticket);if(!intent||intent.epoch!==epoch)return refusal('authority');
  tickets.delete(ticket);epoch={};const p:Pending={cancelled:false,attempted:false,persisted:false};pending=p;
  let claim:StageClaim|null=null,subject:IdentifiedOrdinarySubject|null=null;
  let reason:OrdinaryAdmissionReason='authority',outcome:OrdinaryAdmissionResult|null=null;
  const target=intent.target,address=target.address,source=intent.source,sourceSlot=source?.kind==='observed'?source:null,sourceArchive=source?.kind==='archived'?archives.get(source):undefined;let expected=target.pair,sourceReleased=false;
  const opCurrent=()=>valid&&pending===p&&!p.cancelled&&liveStorage();
  function physical(){requireAdmission(opCurrent(),'cancelled');
   if(sourceSlot&&!sourceReleased){const check=read(sourceSlot.address);requireAdmission(check,'unknown');requireAdmission(exactPair(check,sourceSlot.pair),'changed');}
   if(p.sourceLease&&!sourceReleased)requireAdmission(p.sourceLease.current()&&p.sourceLease.slot()===(sourceSlot?.address.slot??null),'lock');
   // Observe the mutation target LAST. A source-read callback can alter the
   // target; never let a stale target observation authorize a physical write.
   const actual=read(address);requireAdmission(actual,'unknown');requireAdmission(exactPair(actual,expected),'changed');requireAdmission(opCurrent(),'cancelled');} 
  async function checkArchive(){
   if(!sourceArchive)return;requireAdmission(source?.kind==='archived','authority');physical();
   const a=await lookupLegacyArchive(factory,profile,sourceArchive.format,source.id);physical();
   requireAdmission(a.kind==='preserved'&&a.id===source.id&&a.format===sourceArchive.format&&equalBytes(a.bytes,sourceArchive.bytes),a.kind==='unknown'?'unknown':'changed');
  }
  const creates=intent.kind==='fresh'||intent.kind==='copy',deleting=intent.kind==='delete';
  try{
   physical();const parsed=parseIdentityEnvelope(target.pair.raw,'ordinary');
   let parent:Identity['parent']=null,selectedRaw:string|null=null,sourceIdentity:Identity|null=null;
   if(intent.kind==='copy'){
    requireAdmission(source&&intent.selected,'authority');const sourcePair=sourceSlot?.pair??sourceArchive?.pair;requireAdmission(sourcePair,'authority');selectedRaw=intent.selected==='primary'?sourcePair.raw:sourcePair.backup;requireAdmission(selectedRaw,'codec');
    const from=parseIdentityEnvelope(selectedRaw,'ordinary');
    if(sourceSlot?.address.namespace==='identified'||sourceArchive?.format==='ordinary-identified'){
     requireAdmission(from.kind==='identified','codec');sourceIdentity=from.identity;
     // A raw v12 file is an independent selected snapshot; never join or
     // overwrite a local source slot. Its old UUID lock is still respected.
     p.sourceLease=await ownership.acquire(sourceIdentity.adventureId,sourceSlot?.address.slot)??undefined;requireAdmission(p.sourceLease?.current(),'lock');physical();
    }else requireAdmission(from.kind==='legacy','codec');
    if(sourceArchive){await checkArchive();physical();}
    const evidence=await proofOfOrdinary(sourcePair,intent.selected);physical();
    parent=Object.freeze({relation:'copy',adventureId:sourceIdentity?.adventureId??null,stageId:sourceIdentity?.stageId??null,evidence});
   }
   const id:Identity=creates?(()=>{const adventureId=crypto.randomUUID();return Object.freeze({adventureId,stage:'ordinary',stageId:stageIdFor(adventureId,'ordinary'),parent});})():parsed.kind==='identified'?parsed.identity: (()=>{throw new AdmissionFailure('codec');})();
   if(creates){requireAdmission(emptyPair(expected),'occupied');requireAdmission(!sourceIdentity||id.adventureId!==sourceIdentity.adventureId,'duplicate');}
   p.lease=await ownership.acquire(id.adventureId,address.slot)??undefined;
   requireAdmission(opCurrent(),'cancelled');const lease=p.lease;requireAdmission(lease?.current()&&lease.slot()===address.slot,'lock');
   const ownedLease=lease!;
   const before=()=>{requireAdmission(ownedLease.current()&&ownedLease.slot()===address.slot,'lock');physical();requireAdmission(ownedLease.current(),'lock');};
   before();const entry=readOptions();before();
   let payload:string|null=null,copyCanonical:string|null=null;
   if(intent.kind==='copy'){
    // Explicit selected primary/backup copy: qualify that native state alone,
    // never select another member through an implicit fallback. The untouched
    // exact source pair supplies parent evidence; only the NEW copy is encoded.
    const one={raw:selectedRaw,backup:null};const chosen=sourceIdentity?readIdentifiedCarnetBytes(one,entry,j6):readCarnetBytes(one,true,entry,j6);
    requireAdmission(chosen.session&&!chosen.future&&!chosen.divergent&&chosen.selectedRaw===selectedRaw&&chosen.canRotate(selectedRaw!),'codec');
    copyCanonical=saveClochesPayload(chosen.session);payload=copyCanonical;
    if(sourceArchive?.format==='ordinary-identified'){
     // A raw v12 export is already the chosen transport snapshot. The
     // existing native reader may compute derived facts during restoration
     // (e.g. discover nearby terrain); retain the original payload bytes and
     // require that its unchanged native session still serializes to that
     // exact source envelope. The destination must decode to the same native
     // canonical state, not silently rewrite the chosen snapshot.
     const original=parseIdentityEnvelope(selectedRaw,'ordinary');requireAdmission(original.kind==='identified'&&sameIdentity(original.identity,sourceIdentity),'codec');
     requireAdmission(saveIdentifiedClochesSession(chosen.session,()=>{before();const now=readOptions();before();requireAdmission(entryTuple(now)===entryTuple(entry),'codec');return codec(now,j6);})===selectedRaw,'codec');
     payload=original.payload;
    }
    before();
   }
   const next=intent.kind==='fresh'?encodeIdentityEnvelope(id,saveClochesPayload(clochesSession(newWorld(intent.seed!)))):intent.kind==='copy'?encodeIdentityEnvelope(id,payload):target.pair.raw!;
   const candidatePair:Readonly<SlotBytes>=creates?Object.freeze({raw:next,backup:next}):target.pair;
   const q=readIdentifiedCarnetBytes(candidatePair,entry,j6);
   requireAdmission(!q.preserve&&!q.future&&!q.divergent&&q.selectedRaw===next&&q.canRotate(next)&&q.session&&sameIdentity(q.identity,id),'codec');
   const session:ClochesSession=q.session!,exactId=identityOf(session);requireAdmission(exactId&&sameIdentity(exactId,id)&&(payload===null||saveClochesPayload(session)===copyCanonical),'codec');
   // A provisional session is private and not mounted. Full graph observation
   // also covers native facts not roundtripped by serialization; no callbacks
   // can replace or mutate it during this exact admission operation.
   const facts=captureFrozenNativeFacts(session);requireAdmission(facts,'codec');const world=session.world;
   const stat=()=>opCurrent()&&ownedLease.current()&&ownedLease.slot()===address.slot&&session.world===world&&identityOf(session)===exactId&&facts();
   const writerRef=Object.freeze({});claim=ownedLease.claim(id.stageId,session,writerRef);requireAdmission(claim,'lock');
   let writer:object=writerRef;
   const structural=()=>stat()&&!!claim&&claimBelongsToLease(claim,ownedLease)&&claim.matches(id.stageId,session,writer);
   function boundary(checkProvider=true){
    requireAdmission(structural(),'authority');physical();requireAdmission(structural(),'authority');
    if(checkProvider){const now=readOptions();requireAdmission(structural(),'authority');physical();requireAdmission(structural(),'authority');requireAdmission(entryTuple(now)===entryTuple(entry),'codec');}
   }
   function full(){boundary();requireAdmission(saveIdentifiedClochesSession(session,()=>{boundary();return codec(entry,j6);})===next,'codec');boundary();}
   const granted=claim;let innerReason:OrdinaryAdmissionReason='authority';
   const admitted=await granted.run(async guard=>{
    try{
     boundary();requireAdmission(guard(),'authority');uniqueSlot(address.slot,id);boundary();
     const dent=await dentRepo.lookup(id.adventureId);boundary();requireAdmission(guard(),'authority');requireAdmission(dent.kind==='absent'||deleting&&dent.kind==='stable',dent.kind==='unknown'?'unknown':'successor');
     const massif=await massifRepo.lookup(id.adventureId);boundary();requireAdmission(guard(),'authority');requireAdmission(massif.kind==='absent'||deleting&&massif.kind==='stable',massif.kind==='unknown'?'unknown':'successor');
     if(sourceArchive){await checkArchive();boundary();requireAdmission(guard(),'authority');}
     full();
     if(creates){
      // localStorage writes are NOT atomic. Record attempted before each actual
      // mutation; uncertainty or partial physical bytes are preservation only.
      p.attempted=true;storage!.setItem(address.backup,next);expected=Object.freeze({raw:null,backup:next});boundary();
      requireAdmission(guard(),'authority');storage!.setItem(address.primary,next);expected=candidatePair;boundary();
     }else if(deleting){
      // This operation deletes only the selected physical ordinary address.
      // Descendant records and every other slot/namespace remain untouched.
      p.attempted=true;storage!.removeItem(address.primary);expected=Object.freeze({raw:null,backup:expected.backup});boundary();
      if(expected.backup!==null){requireAdmission(guard(),'authority');storage!.removeItem(address.backup);expected=Object.freeze({raw:null,backup:null});boundary();}
     }
     if(sourceArchive){await checkArchive();boundary();}
     requireAdmission(guard(),'authority');uniqueSlot(address.slot,id);full();
     // Exact final pair must be native-qualified, not simply two equal strings.
     const check=readIdentifiedCarnetBytes(deleting?candidatePair:expected,entry,j6);requireAdmission(!check.preserve&&!check.future&&!check.divergent&&check.selectedRaw===next&&check.canRotate(next)&&sameIdentity(check.identity,id),'codec');boundary();
     return true;
    }catch(e){innerReason=e instanceof AdmissionFailure?e.reason:'readback';return false;}
   });
   requireAdmission(admitted===true,admitted===null?'authority':innerReason);boundary();
   if(p.attempted)p.persisted=true;
   if(deleting){outcome=Object.freeze({kind:'deleted'});}
   else {
   if(p.sourceLease){
    // The chosen old source was verified through the confirmed target commit.
    // Keep its read-only lock until that cut, then release it WITHOUT consulting
    // the old physical address again (a legitimate owner may now reuse it).
    sourceReleased=true;p.sourceLease.retire();requireAdmission(await p.sourceLease.releaseAfterRetire(),'lock');boundary();
   }else if(sourceSlot)sourceReleased=true;
   // No scheduler existed under the provisional claim. Retire and await drain
   // outside its tracked operation, keep both lease locks, then issue the real
   // ordinary writer on the actual confirmed pair and claim it separately.
   granted.retire();requireAdmission(await granted.drain(),'lock');requireAdmission(stat(),'authority');physical();requireAdmission(stat(),'authority');
   const finalEntry=readOptions();requireAdmission(stat(),'authority');physical();requireAdmission(stat()&&entryTuple(finalEntry)===entryTuple(entry),'codec');
   const issued=createIdentifiedSlotWriter(address,expected,storage!,session);requireAdmission(issued,'readback');writer=issued;
   claim=ownedLease.claim(id.stageId,session,issued);requireAdmission(claim,'lock');
   // Finish provider/physical admission inside the actual new writer claim.
   // A late cancellation microtask queued by the final real provider callback
   // must retire the claim before we publish even this non-mounted subject.
   const ready=await claim.run(guard=>{boundary();uniqueSlot(address.slot,id);boundary();requireAdmission(!issued.changed(storage!),'changed');boundary();return guard();});
   requireAdmission(ready===true,'authority');
   // Re-enter the actual model provider synchronously at the outer boundary:
   // its last callback in claim.run may have queued a capability revocation.
   // No await follows this final provider/refs/physical observation. This
   // publishes a non-mounted subject at this instant, not permanent model
   // admission: the consuming gate must check the actual provider again.
   boundary();
   subject=Object.freeze({mode:'identified' as const,slotId:address.slot,address,identity:exactId,session,writer:issued,lease:ownedLease,claim});
   outcome=Object.freeze({kind:'qualified' as const,subject,row:Object.freeze({...expected})});
   }
  }catch(e){reason=e instanceof AdmissionFailure?e.reason:'readback';}
  finally{
   if(p.sourceLease&&!sourceReleased){p.sourceLease.retire();try{if(!await p.sourceLease.releaseAfterRetire()){reason='lock';outcome=null;}}catch{reason='lock';outcome=null;}}
   if(!subject&&p.lease){p.lease.retire();let released=false;try{released=await p.lease.releaseAfterRetire();}catch{}if(!released){reason='lock';outcome=null;}else if(!valid||p.cancelled){reason='cancelled';outcome=null;}}
   // Success is not inferred from a failed await, a matching string after lost
   // authority, or a later reuse of this consumed operation/ticket.
   if(pending===p)pending=null;
  }
  if(outcome)return outcome;
  return Object.freeze({kind:p.attempted?'recovery':'refused',reason});
 }
 return Object.freeze({dentRepo,massifRepo,observe,archiveFile,prepareFresh,prepareResume,prepareCopy,prepareDelete,confirm,cancel,invalidatePage});
}
