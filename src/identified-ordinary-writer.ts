/** Identified ordinary owner/persistence only. No UI, catalogue mutation, new
 * save genesis, alpine admission, or authority to promote a historical copy. */
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {slotAddress,type SlotAddress,type StorageProfile} from './adventure-storage.ts';
import {type SlotBytes} from './carnet-ecriture.ts';
import {parseIdentityEnvelope,type Identity} from './adventure-identity.ts';
import {identityOf,sameIdentity,saveIdentifiedClochesSession,saveClochesPayload} from './adventure-codec.ts';
import {readIdentifiedCarnetBytes,type WindowEntry} from './carnets-accueil.ts';
import type {ClochesSession} from './cloches-session.ts';
import {isOwnerLease,isStageClaim,claimBelongsToLease,type OwnerLease,type StageClaim} from './adventure-ownership.ts';
const pairEqual=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
const addressEqual=(a:SlotAddress,b:SlotAddress)=>a.namespace===b.namespace&&a.profile===b.profile&&a.slot===b.slot&&a.primary===b.primary&&a.backup===b.backup;
const canonicalAddress=(a:SlotAddress)=>{try{const expected=slotAddress('identified',a.profile,a.slot);return expected&&addressEqual(expected,a)?expected:null;}catch{return null;}};
const actualStorage=(s:Storage)=>{try{return globalThis.localStorage===s;}catch{return false;}};
function read(s:Storage,a:SlotAddress):SlotBytes|null{try{if(!actualStorage(s))return null;const raw=s.getItem(a.primary),backup=s.getItem(a.backup);return actualStorage(s)&&(raw===null||typeof raw==='string')&&(backup===null||typeof backup==='string')?{raw,backup}:null;}catch{return null;}}
const exact=(s:Storage,a:SlotAddress,p:SlotBytes)=>{const actual=read(s,a);return !!actual&&pairEqual(actual,p);};
function optionsOf(readOptions:()=>WindowEntry):WindowEntry{
 const o=readOptions();return {guardedEntry:o.guardedEntry===true,modelReady:o.modelReady===true,shuttersReady:o.shuttersReady===true,...(o.j6LiveLabCodec===true?{j6LiveLabCodec:true as const}:{})};
}
const codec=(entry:WindowEntry,j6:boolean)=>j6&&entry.j6LiveLabCodec?{j6LiveLabCodec:true as const}:{};
const entryTuple=(e:WindowEntry)=>JSON.stringify([e.guardedEntry===true,e.modelReady===true,e.shuttersReady===true,e.j6LiveLabCodec===true]);
function qualified(p:SlotBytes,id:Identity,entry:WindowEntry,j6:boolean,next?:string){
 if(p.raw===null)return false;
 const q=readIdentifiedCarnetBytes(p,entry,j6);
 return !q.preserve&&!q.future&&!q.divergent&&q.selectedRaw===p.raw&&sameIdentity(q.identity,id)&&!!q.session&&q.canRotate(p.raw)&&(next===undefined||next===p.raw||q.canRotate(next));
}
declare const writerBrand:unique symbol;
export type IdentifiedSlotWriter=Readonly<{
 [writerBrand]:true;
 changed(store:Storage):boolean;
 ackGeneration():number;
 acknowledged(store:Storage):SlotBytes|null;
}>;
type Binding={gate:object;epoch:object;claim:StageClaim;live:()=>boolean};
type WriterState={address:SlotAddress;storage:Storage;session:ClochesSession;world:ClochesSession['world'];seed:number;identity:Identity;remembered:SlotBytes;stale:boolean;ack:boolean;generation:number;binding?:Binding};
const writers=new WeakMap<object,WriterState>();
export const isIdentifiedSlotWriter=(o:unknown):o is IdentifiedSlotWriter=>!!o&&typeof o==='object'&&writers.has(o);
const fail=(s:WriterState)=>{s.stale=true;s.ack=false;};
function changed(s:WriterState,storage:Storage){if(!s.stale&&(storage!==s.storage||!exact(s.storage,s.address,s.remembered)))fail(s);return s.stale;}
/** Binds an already-qualified native ordinary session reference to its precise
 * physical address. It carries no mutation method. Existing primary required;
 * genesis/explicit import/delete belong to a separate future authority. */
export function createIdentifiedSlotWriter(address:SlotAddress,initial:SlotBytes,storage:Storage,session:ClochesSession):IdentifiedSlotWriter|null{
 try{
  const a=canonicalAddress(address),id=identityOf(session),p={raw:initial.raw,backup:initial.backup},parsed=parseIdentityEnvelope(p.raw,'ordinary');
  if(!a||id?.stage!=='ordinary'||parsed.kind!=='identified'||!sameIdentity(parsed.identity,id)||!exact(storage,a,p))return null;
  const s:WriterState={address:a,storage,session,world:session.world,seed:session.world.seed,identity:id,remembered:p,stale:false,ack:false,generation:0};
  const writer=Object.freeze({changed:(store:Storage)=>changed(s,store),ackGeneration:()=>s.generation,acknowledged(store:Storage){
    if(store!==storage||!s.ack||s.stale||!s.binding?.live())return null;
    if(changed(s,store)||!s.binding.live())return null;
    return {...s.remembered};
   }}) as IdentifiedSlotWriter;
  writers.set(writer,s);return writer;
 }catch{return null;}
}
export type IdentifiedOrdinarySubject=Readonly<{mode:'identified';slotId:SlotAddress['slot'];address:SlotAddress;identity:Identity;session:ClochesSession;writer:IdentifiedSlotWriter;lease:OwnerLease;claim:StageClaim}>;
export type IdentifiedOrdinaryOwner=IdentifiedOrdinarySubject&Readonly<{epoch:object}>;
type Hooks={subject:()=>IdentifiedOrdinarySubject|null;profile:StorageProfile;j6Enabled:boolean;entryOptions:()=>WindowEntry;mayFreeze:()=>boolean;pause:()=>void;checkpoint:(permit:symbol)=>boolean;resume:()=>void};
type Checkpoint=Readonly<{generation:number;pair:Readonly<SlotBytes>}>;
type SourceSnapshot=Checkpoint&Readonly<{raw:string;facts?:(()=>boolean);qualifiedTuple?:string}>;
type Held={owner:IdentifiedOrdinaryOwner;baseline:SourceSnapshot;invalid:boolean;attempted:boolean;consumed:boolean;checkpointed:boolean;released:boolean;persistenceAttempted?:boolean;permit?:symbol;proof?:Checkpoint};
const gates=new WeakSet<object>();
export const isIdentifiedOrdinaryGate=(o:unknown):o is ReturnType<typeof createIdentifiedOrdinaryGate>=>!!o&&typeof o==='object'&&gates.has(o);
const sameSubject=(a:IdentifiedOrdinarySubject|null,b:IdentifiedOrdinarySubject|null)=>a===null&&b===null||!!a&&!!b&&a.mode==='identified'&&b.mode==='identified'&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer&&a.lease===b.lease&&a.claim===b.claim&&a.identity===b.identity&&addressEqual(a.address,b.address);
const sameOwner=(a:IdentifiedOrdinaryOwner|null,b:IdentifiedOrdinaryOwner)=>!!a&&a.epoch===b.epoch&&sameSubject(a,b);
function actualOwner(a:IdentifiedOrdinarySubject,profile:StorageProfile){
 try{
  const s=writers.get(a.writer),address=canonicalAddress(a.address);
  return !!s&&!s.stale&&a.mode==='identified'&&!!address&&addressEqual(s.address,address)&&a.slotId===address.slot&&address.profile===profile&&
   s.session===a.session&&s.world===a.session.world&&s.seed===a.session.world.seed&&s.identity===a.identity&&identityOf(a.session)===a.identity&&actualStorage(s.storage)&&
   isOwnerLease(a.lease)&&isStageClaim(a.claim)&&claimBelongsToLease(a.claim,a.lease)&&a.lease.current()&&a.lease.slot()===a.slotId&&a.claim.matches(a.identity.stageId,a.session,a.writer);
 }catch{return false;}
}
/** Identified path deliberately separate from the legacy transfer lock. Only
 * this gate can mutate its permanently bound writer, while the actual claim
 * and selected native slot remain current. */
export function createIdentifiedOrdinaryGate(hooks:Hooks){
 const gateId=Object.freeze({}),profile=hooks.profile,j6=hooks.j6Enabled;
 let observed:IdentifiedOrdinarySubject|null=null,epoch:object={},held:Held|null=null,blocked=false,observing=false,writing=false,invalidation=0;
 let barrierBusy:'freeze'|'checkpoint'|'release'|'thaw'|'persistence'|null=null;
 const releaseReceipts=new WeakMap<object,Held>();
 function invalidate(){invalidation++;blocked=true;if(observed){const s=writers.get(observed.writer);if(s)fail(s);}if(held){held.invalid=true;delete held.permit;}}
 function quarantine(){invalidate();}
 function ownerChanged(){invalidate();observed=null;epoch={};blocked=false;}
 function structurallyHeld(owner:IdentifiedOrdinaryOwner){try{return !!held&&!held.invalid&&held.owner.epoch===epoch&&sameOwner(held.owner,owner);}catch{return false;}}
 const structuralCurrent=(s:WriterState,owner:IdentifiedOrdinaryOwner)=>!blocked&&!held?.invalid&&epoch===owner.epoch&&sameSubject(observed,owner)&&s.binding?.gate===gateId&&s.binding.epoch===epoch&&s.binding.claim===owner.claim&&actualOwner(owner,profile);
 function current():IdentifiedOrdinaryOwner|null{
  if(observing){invalidate();return null;}
  observing=true;const originalEpoch=epoch,observation=invalidation;
  try{
   const next=hooks.subject();if(epoch!==originalEpoch||observation!==invalidation){const stale=next&&writers.get(next.writer);if(stale)fail(stale);return null;}
   if(!sameSubject(observed,next)){
    if(held){invalidate();return null;}
    if(observed){const old=writers.get(observed.writer);if(old)fail(old);}
    if(writing){invalidate();return null;}
    const writer=next&&actualOwner(next,profile)?writers.get(next.writer):undefined;
    observed=next&&writer?Object.freeze({...next,address:writer.address}):null;
    epoch={};blocked=false;
   }
   if(blocked||held?.invalid||!observed||!actualOwner(observed,profile))return null;
   const owner=Object.freeze({...observed,epoch}),s=writers.get(owner.writer)!;
   if(s.binding)return structuralCurrent(s,owner)?owner:null;
   // First publication requires exact actual qualified primary, not just a
   // native session object. Provider can reenter, retire or replace the source.
   // A paid ordinary native graph may use the same exact, operation-local
   // plain-data witness as a frozen transfer. It is an equality observation,
   // not an admission or a retained codec/readiness result. Keep the first
   // canonical serialization and the last full native qualification below.
   // Unsupported objects retain the original serializer at every boundary.
   const facts=s.session.world.j6?.version===2?captureFrozenNativeFacts(s.session):null;
   const stamp=saveClochesPayload(s.session),e=epoch,revision=invalidation,generation=s.generation;
   const bindingCurrent=()=>revision===invalidation&&!blocked&&!held?.invalid&&epoch===e&&sameSubject(observed,owner)&&!s.binding&&s.generation===generation&&actualOwner(owner,profile);
   const stateCurrent=()=>bindingCurrent()&&(facts?facts():saveClochesPayload(s.session)===stamp);
   const still=()=>stateCurrent()&&exact(s.storage,s.address,s.remembered)&&stateCurrent();
   if(!still())return null;
   const first=optionsOf(hooks.entryOptions);if(!still()||!qualified(s.remembered,s.identity,first,j6))return null;
   const raw=saveIdentifiedClochesSession(s.session,()=>{if(!still())throw Error('owner changed');const o=optionsOf(hooks.entryOptions);if(!still())throw Error('owner changed');return codec(o,j6);});
   const last=optionsOf(hooks.entryOptions);
   // Reobserve the exact source after arbitrary synchronous provider callbacks.
   if(!sameSubject(hooks.subject(),owner)||!still()||!qualified(s.remembered,s.identity,last,j6)||raw!==s.remembered.raw||saveIdentifiedClochesSession(s.session,()=>codec(last,j6))!==raw||!still())return null;
   // A final actual physical read has occurred in still(). Re-run the
   // canonical native validator after that read, before publishing a binding.
   if(facts&&(saveClochesPayload(s.session)!==stamp||!facts()||!bindingCurrent()))return null;
   s.binding={gate:gateId,epoch:e,claim:owner.claim,live:()=>structuralCurrent(s,owner)};return owner;
  }catch{invalidate();return null;}finally{observing=false;}
 }
 const frozen=(owner:IdentifiedOrdinaryOwner)=>structurallyHeld(owner)&&sameOwner(current(),owner);
 /** Byte-qualified source observation, without a write or an ACK. The current
  * native raw may legitimately differ from the persisted primary (unsaved). */
 function sourceSnapshot(owner:IdentifiedOrdinaryOwner,expected?:SourceSnapshot):SourceSnapshot|null{
  try{
   const s=writers.get(owner.writer),phase=held;
   if(!s||!sameOwner(current(),owner)||!structuralCurrent(s,owner))return null;
   const pair=Object.freeze({...s.remembered}),generation=s.generation,inherited=expected?.facts??phase?.baseline.facts;
   if(expected&&(expected.generation!==generation||!pairEqual(expected.pair,pair))||inherited&&!inherited())return null;
   const paid=s.session.world.j6?.version===2,facts=inherited??(paid?captureFrozenNativeFacts(s.session):null);
   // The identified paid transfer must certify nonserialized native geometry.
   // An unsupported graph cannot certify a freeze even with valid save bytes.
   // Observe before a serializer can touch an unsupported data accessor.
   if(barrierBusy==='freeze'&&paid&&!facts)return null;
   const stamp=inherited?null:saveClochesPayload(s.session);
   const stateCurrent=()=>held===phase&&structuralCurrent(s,owner)&&s.generation===generation&&pairEqual(s.remembered,pair)&&(facts?facts():saveClochesPayload(s.session)===stamp);
   const stat=()=>stateCurrent()&&exact(s.storage,s.address,pair)&&stateCurrent();
   function fresh(){if(!sameOwner(current(),owner)||!stat())throw Error('source changed');const o=optionsOf(hooks.entryOptions);if(!sameOwner(current(),owner)||!stat())throw Error('source changed');return o;}
   if(!stat())return null;
   // Only the genuine Held baseline of a fully qualified paid native freeze
   // can reuse its deterministic byte/pair qualification. The graph and actual
   // bytes, owner, claim and dynamic provider are observed anew on both sides.
   // A changed tuple gets full native qualification (a lost paid model refuses).
   // Writer/ACK/post-ACK/precommit proof below never uses this memo.
   if(phase&&expected===phase.baseline&&expected.facts&&expected.qualifiedTuple!==undefined){
    const first=fresh(),last=fresh();if(!codec(first,j6).j6LiveLabCodec||!codec(last,j6).j6LiveLabCodec)return null;
    if(entryTuple(first)===expected.qualifiedTuple&&entryTuple(last)===expected.qualifiedTuple&&stat())return expected;
   }
   const raw=saveIdentifiedClochesSession(s.session,()=>codec(fresh(),j6)),entry=fresh();
   if(expected&&raw!==expected.raw||!qualified(pair,s.identity,entry,j6,raw)||saveIdentifiedClochesSession(s.session,()=>codec(entry,j6))!==raw||!stat())return null;
   return Object.freeze({generation,pair,raw,...(facts?{facts,qualifiedTuple:entryTuple(entry)}:{})});
  }catch{return null;}
 }
 function freeze(owner:IdentifiedOrdinaryOwner){
  if(barrierBusy||writing)return false;barrierBusy='freeze';
  try{if(held||!sameOwner(current(),owner)||!hooks.mayFreeze()||held)return false;
   const live=current();if(!live||!sameOwner(live,owner))return false;
   const baseline=sourceSnapshot(live);if(!baseline){invalidate();return false;}
   held={owner:live,baseline,invalid:false,attempted:false,consumed:false,checkpointed:false,released:false};hooks.pause();
   if(!sourceSnapshot(live,baseline)){invalidate();return false;}return frozen(owner);
  }catch{invalidate();return false;}finally{barrierBusy=null;}
 }
 function write(owner:IdentifiedOrdinaryOwner,permit?:symbol){
  if(writing){invalidate();return false;}
  if(barrierBusy&&barrierBusy!=='checkpoint')return false;
  writing=true;let s:WriterState|undefined,authorized=false;
  try{
   if(!sameOwner(current(),owner))return false;
   if(held){if(permit===undefined||held.permit!==permit||held.consumed||held.released||!frozen(owner))return false;if(held.baseline.facts&&!held.baseline.facts()){invalidate();return false;}held.consumed=true;delete held.permit;}
   else if(permit!==undefined)return false;
   s=writers.get(owner.writer);if(!s||!structuralCurrent(s,owner))return false;
   authorized=true;s.ack=false;
   const w=s,original={...w.remembered},phase=held,generation=w.generation;
   // Ordinary paid saves are synchronous too. Observe the actual graph only
   // for this write; a subsequent save must capture it anew. Keep the frozen
   // transfer path unchanged. Nothing is retained in writer/ACK state.
   const ordinaryFacts=!phase&&w.session.world.j6?.version===2?captureFrozenNativeFacts(w.session):null;
   const stamp=saveClochesPayload(w.session),facts=phase?.baseline.facts??(phase&&w.session.world.j6?.version===2?captureFrozenNativeFacts(w.session):ordinaryFacts);
   let expected=original;
   const stat=()=>structuralCurrent(w,owner)&&held===phase&&(!phase||!phase.invalid&&!phase.released)&&(facts?facts():saveClochesPayload(w.session)===stamp);
   function boundary(){if(!sameOwner(current(),owner)||!stat()||!exact(w.storage,w.address,expected)||!stat())throw Error('source changed');}
   function freshOptions(){boundary();const entry=optionsOf(hooks.entryOptions);boundary();return entry;}
   boundary();
   const next=saveIdentifiedClochesSession(w.session,()=>codec(freshOptions(),j6));
   if(phase&&(phase.baseline.raw!==next||phase.baseline.generation!==w.generation||!pairEqual(phase.baseline.pair,original)))throw Error('frozen source changed');
   /** No bool can fall through to a legacy primary write. Every individual
    * setItem has fresh source/pair/native options and a final exact check. */
   function qualify(){
    const entry=freshOptions();
    if(!qualified(expected,w.identity,entry,j6,next)||saveIdentifiedClochesSession(w.session,()=>codec(entry,j6))!==next)throw Error('unqualified slot');
    // Last checks are data/brand/claim checks, not another external provider.
    if(!stat()||!exact(w.storage,w.address,expected)||!stat())throw Error('source changed');
    // Keep a full canonical geometry revalidation after the actual physical
    // pair read and before each setItem or ACK. Codec qualification, live
    // provider callbacks, owner/claim tests and partial-write handling above
    // are unchanged; only repeated synchronous equality comparisons use facts.
    if(ordinaryFacts&&(saveClochesPayload(w.session)!==stamp||!ordinaryFacts()||!structuralCurrent(w,owner)||held!==phase||w.generation!==generation))throw Error('source changed');
   }
   qualify();
   if(expected.raw!==next){
    if(expected.raw===null)throw Error('genesis not authorized');
    if(expected.backup!==expected.raw){
     const backup=expected.raw;w.storage.setItem(w.address.backup,backup);expected={raw:expected.raw,backup};
     qualify(); // refresh for the second physical mutation, expected partial pair
    }
    w.storage.setItem(w.address.primary,next);expected={raw:next,backup:expected.backup};
    qualify(); // fresh confirmation after the actual write, not just before it
   }
   // No-op was freshly qualified immediately above; no intervening callback.
   // A revoked/partial writer never publishes ACK even if bytes match.
   w.remembered={...expected};w.generation++;w.ack=true;return true;
  }catch{if(authorized&&s){fail(s);invalidate();}return false;}
  finally{writing=false;}
 }
 // A hook's return is not an ACK. Requalify the physically acknowledged pair
 // against the same live native source after the hook and again on release.
 function checkpointProof(owner:IdentifiedOrdinaryOwner,generation:number,expected?:Readonly<SlotBytes>):Checkpoint|null{
  try{
  const h=held,s=writers.get(owner.writer);
  if(!h||!s||!h.consumed||h.released||!frozen(owner)||s.generation!==generation||h.baseline.facts&&!h.baseline.facts())return null;
  const ack=owner.writer.acknowledged(s.storage);if(!ack||ack.raw===null||expected&&!pairEqual(expected,ack))return null;
  const pair=Object.freeze({...ack}),stamp=saveClochesPayload(s.session),facts=h.baseline.facts??(s.session.world.j6?.version===2?captureFrozenNativeFacts(s.session):null);
  const stateCurrent=()=>held===h&&!h.invalid&&!h.released&&structuralCurrent(s,owner)&&s.generation===generation&&s.ack&&pairEqual(s.remembered,pair)&&(facts?facts():saveClochesPayload(s.session)===stamp);
  const stat=()=>stateCurrent()&&exact(s.storage,s.address,pair)&&stateCurrent();
  function fresh(){if(!frozen(owner)||!stat())throw Error('checkpoint changed');const o=optionsOf(hooks.entryOptions);if(!frozen(owner)||!stat())throw Error('checkpoint changed');return o;}
   const current=saveIdentifiedClochesSession(s.session,()=>codec(fresh(),j6)),entry=fresh();
   if(current!==pair.raw||!qualified(pair,s.identity,entry,j6)||saveIdentifiedClochesSession(s.session,()=>codec(entry,j6))!==current||!stat())return null;
   return Object.freeze({generation,pair});
  }catch{return null;}
 }
 function checkpoint(owner:IdentifiedOrdinaryOwner){
  if(barrierBusy||writing)return false;barrierBusy='checkpoint';
  let h:Held|null=null;
  try{
   if(!frozen(owner)||!held||held.attempted||held.released)return false;
   h=held;if(!sourceSnapshot(owner,h.baseline)){invalidate();return false;}
   const s=writers.get(owner.writer)!,before=s.generation,permit=Symbol('identified-ordinary-checkpoint');h.attempted=true;h.permit=permit;
   if(hooks.checkpoint(permit)!==true||!h.consumed){if(h.consumed||!sourceSnapshot(owner,h.baseline))invalidate();return false;}
   const proof=checkpointProof(owner,before+1);if(!proof||proof.pair.raw!==h.baseline.raw){invalidate();return false;}
   h.proof=proof;h.checkpointed=true;return true;
  }catch{invalidate();return false;}finally{if(h)delete h.permit;barrierBusy=null;}
 }
 async function release(owner:IdentifiedOrdinaryOwner){
  if(barrierBusy||writing)return false;barrierBusy='release';
  try{
   if(!frozen(owner)||!held?.checkpointed||held.released||!held.proof)return false;
   const h=held,previous=held.proof,proof=checkpointProof(owner,previous.generation,previous.pair);if(!proof){invalidate();return false;}
   h.released=true;return true;
  }catch{invalidate();return false;}finally{barrierBusy=null;}
 }
 /** Structural terminal proof, issued only after the actual source ACK and
  * irreversible persistence attempt. This does not itself authorize a target
  * or claim; the genuine confirmed destination is separately consumed. */
 function releaseForHandoff(owner:IdentifiedOrdinaryOwner):object|null{
  if(barrierBusy||writing)return null;barrierBusy='release';
  try{const h=held;if(!h?.persistenceAttempted||!h.checkpointed||h.released||!h.proof||!frozen(owner))return null;
   const proof=checkpointProof(owner,h.proof.generation,h.proof.pair);if(!proof){invalidate();return null;}
   h.released=true;const receipt=Object.freeze({});releaseReceipts.set(receipt,h);return receipt;
  }catch{invalidate();return null;}finally{barrierBusy=null;}
 }
 /** After source claim retirement this is structural evidence only: never
  * invoke the old slot, writer, current subject hook or physical storage. */
 function terminalReleaseCurrent(receipt:unknown,owner:IdentifiedOrdinaryOwner){
  try{const h=held;return !!h&&typeof receipt==='object'&&receipt!==null&&releaseReceipts.get(receipt)===h&&h.released&&h.persistenceAttempted===true&&h.checkpointed&&h.consumed&&!blocked&&structurallyHeld(owner);}catch{return false;}
 }
 /** Irreversible conservative boundary before target persistence. This is
  * not a write ticket and cannot authorize a target add or a mount. */
 function sealForPersistence(owner:IdentifiedOrdinaryOwner){
  if(barrierBusy||writing)return false;barrierBusy='persistence';
  try{
   if(!frozen(owner)||!held?.checkpointed||held.released||held.persistenceAttempted||!held.proof)return false;
   const h=held,previous=held.proof,proof=checkpointProof(owner,previous.generation,previous.pair);if(!proof){invalidate();return false;}
   h.persistenceAttempted=true;return true;
  }catch{invalidate();return false;}finally{barrierBusy=null;}
 }
 function thaw(owner:IdentifiedOrdinaryOwner){
  if(barrierBusy||writing)return;barrierBusy='thaw';let old:Held|null=null;
  try{
   if(!frozen(owner)||!held||held.released||held.persistenceAttempted)return;old=held;
   // A clean failed pre-permit attempt may keep an unsaved native snapshot.
   // A consumed/failed checkpoint is not a thaw receipt; a successful one
   // requires its exact fresh ACK, with the original frozen native bytes.
   const expected:SourceSnapshot|null=old.checkpointed&&old.proof?{...old.proof,raw:old.baseline.raw,...(old.baseline.facts?{facts:old.baseline.facts}:{})}:!old.consumed?old.baseline:null;
   if(!expected||!sourceSnapshot(owner,expected)){invalidate();return;}
   held=null;hooks.resume();
   if(!sourceSnapshot(owner,expected)){held=old;invalidate();}
  }catch{if(old)held=old;invalidate();}finally{barrierBusy=null;}
 }
 const host=Object.freeze({current,freeze,frozen,checkpoint,release,thaw});
 const gate=Object.freeze({host,write,sealForPersistence,releaseForHandoff,terminalReleaseCurrent,structurallyHeld,locked:()=>held!==null,quarantined:()=>blocked||!!held?.invalid,ownerChanged,quarantine});gates.add(gate);return gate;
}
