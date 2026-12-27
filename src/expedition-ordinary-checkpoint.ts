import {expeditionCodecOptions,expeditionCodecCurrent,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
/** P1b LAB-only consent coordinator. No main, DOM, renderer, scheduler or activation.
 * The future canonical host must supply the actual freeze/checkpoint/release barrier.
 * `ready` is a sealed candidate, not an installed owner. */
import {ids,readCarnet,saveKey,type WindowEntry} from './carnets-accueil.ts';
import {slotBytes,type SlotBytes,type slotWriter} from './carnet-ecriture.ts';
import type {ClochesSession} from './cloches-session.ts';
import {saveClochesSession} from './cloches-session.ts';
import {expeditionSession} from './expedition-session.ts';
import {nativeDentPassage} from './expedition-dent.ts';
import {readExpeditionSave} from './expedition-save.ts';
import {openOrdinaryDentSource} from './expedition-ordinary-dent-source.ts';
import {validPairId,type makeDentLabRepository} from './expedition-dent-store.ts';

export type OrdinaryDentOwner={epoch:object;slotId:string;session:ClochesSession;writer:ReturnType<typeof slotWriter>};
export type OrdinaryDentCheckpointHost={
 current:()=>OrdinaryDentOwner|null;
 /** Stop every ordinary input/tick/autosave/pagehide/visibility restore for this exact owner. */
 freeze:(owner:OrdinaryDentOwner)=>boolean;
 frozen:(owner:OrdinaryDentOwner)=>boolean;
 /** Exactly one real ordinary save while frozen, via its existing private checkpoint capability. */
 checkpoint:(owner:OrdinaryDentOwner)=>boolean;
 /** Release only this old scheduler, without write; owner identity remains until installation. */
 release:(owner:OrdinaryDentOwner)=>Promise<boolean>;
 /** Thaw only the same frozen, unreleased, byte-verified owner. */
 thaw:(owner:OrdinaryDentOwner)=>void;
};
type Source=NonNullable<ReturnType<typeof openOrdinaryDentSource>>;
type Handoff=Awaited<ReturnType<Source['handoff']>>;
type Status='not-current'|'declined'|'invalid-target'|'source-not-qualified'|'checkpoint-failed'|'checkpoint-not-acknowledged'|'handoff-refused'|'cancelled'|'candidate'|'created';
export type OrdinaryDentCheckpointOutcome=Handoff&{reason:Status;checkpointAttempted:boolean;checkpointed:boolean;sourceFrozen:boolean};
const samePair=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
const sameOwner=(a:OrdinaryDentOwner|null,b:OrdinaryDentOwner)=>a?.epoch===b.epoch&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer;
// Match the existing monotone ordinary progression rules, never infer progression
// from mutable buildings or construction capability tokens (they can be dismantled).
const sameLineage=(prior:ClochesSession,live:ClochesSession)=>prior.world.seed===live.world.seed&&prior.world.t<=live.world.t&&
 (!(prior.seen||prior.excursion)||!!(live.seen||live.excursion))&&(!prior.arpentage||!!live.arpentage&&(!!prior.arpentage.basic||!live.arpentage.basic))&&(!prior.ferrage||!!live.ferrage);

export function createOrdinaryDentCheckpoint(host:OrdinaryDentCheckpointHost,repo:ReturnType<typeof makeDentLabRepository>,codec:ExpeditionCodecProvider=legacyExpeditionCodec,entryOptions:()=>WindowEntry=()=>({})){
 let pending:symbol|null=null;
 return {offer(){
  try{
   const live=host.current();if(pending||!live||!ids.includes(live.slotId)||host.frozen(live)||!nativeDentPassage(expeditionSession(live.session)))return null;
   const owner={...live},token=Symbol('dent-consent');pending=token;
   let began=false,cancelled=false,source:Source|null=null;
   const selected=()=>{try{return pending===token&&!cancelled&&sameOwner(host.current(),owner);}catch{return false;}};
   const freezeHeld=()=>{try{return sameOwner(host.current(),owner)&&host.frozen(owner);}catch{return false;}};
   const clear=()=>{if(pending===token)pending=null;};
   const cancel=()=>{cancelled=true;source?.cancel();if(!began)clear();};
   const refused=(reason:Status):OrdinaryDentCheckpointOutcome=>({kind:'refused',reason,checkpointAttempted:false,checkpointed:false,sourceFrozen:freezeHeld()});
   return {cancel,async confirm(explicit:boolean,targetId:string,ensureModels:()=>Promise<boolean>):Promise<OrdinaryDentCheckpointOutcome>{
    if(began||!selected())return refused('not-current');
    began=true;
    if(explicit!==true){clear();return refused('declined');}
    if(!validPairId(targetId)){clear();return refused('invalid-target');}
    let verified:SlotBytes|null=null,verifiedLive:string|null=null,storage:Storage|undefined,checkpointAttempted=false,checkpointed=false,releaseAttempted=false,outcome:Handoff={kind:'refused'},reason:Status='source-not-qualified';
    const key=saveKey(owner.slotId);
    const guard=()=>selected()&&freezeHeld()&&storage!==undefined&&localStorage===storage&&expeditionCodecCurrent(codec,saveClochesSession(owner.session));
    const finish=():OrdinaryDentCheckpointOutcome=>{
     // A failed/partial writer or concurrently changed pair cannot be silently resumed.
     // Likewise, once release was invoked we leave the ownership barrier held for recovery.
     if(outcome.kind!=='ready'&&!releaseAttempted&&verified&&verifiedLive!==null&&storage&&freezeHeld())try{
      if(localStorage===storage&&samePair(slotBytes(storage,key),verified)&&saveClochesSession(owner.session)===verifiedLive)host.thaw(owner);
     }catch{/* preserve the frozen source rather than invent a rollback */}
     clear();return {...outcome,reason,checkpointAttempted,checkpointed,sourceFrozen:freezeHeld()};
    };
    try{
     storage=localStorage;
     if(!host.freeze(owner)||!guard()||!nativeDentPassage(expeditionSession(owner.session)))return finish();
     const entry=readCarnet(owner.slotId,true,{...entryOptions(),...expeditionCodecOptions(codec)}),pair=slotBytes(storage,key);
     if(!samePair(pair,entry.bytes)||!entry.session||entry.future||entry.divergent||pair.raw===null||
       entry.selectedRaw!==pair.raw||!entry.canRotate(pair.raw)||!sameLineage(entry.session,owner.session)||[pair.raw,pair.backup].some(raw=>raw!==null&&readExpeditionSave(raw,codec).kind!=='legacy')||
       owner.writer.changed(storage)||!guard())return finish();
     const intended=saveClochesSession(owner.session);
     if(readExpeditionSave(intended,codec).kind!=='legacy'||!samePair(slotBytes(storage,key),pair)||!guard())return finish();
     verified=pair;verifiedLive=intended;
     // No cached ACK can serve as confirmation: even a normal no-op must advance the receipt
     // by exactly one. This does not alter the historic non-atomic backup rotation policy.
     const generation=owner.writer.ackGeneration();reason='checkpoint-failed';checkpointAttempted=true;
     if(host.checkpoint(owner)!==true)return finish();
     reason='checkpoint-not-acknowledged';
     const ack=owner.writer.acknowledged(storage);
     if(owner.writer.ackGeneration()!==generation+1||!ack||!guard()||!samePair(slotBytes(storage,key),ack)||
       ack.raw!==intended||saveClochesSession(owner.session)!==intended)return finish();
     verified=ack;checkpointed=true;
     source=openOrdinaryDentSource(owner.slotId,owner.session,ack,{
      active:()=>selected()?{id:owner.slotId,session:owner.session}:null,
      locked:guard,
      leave:async()=>{if(!guard())return false;releaseAttempted=true;return await host.release(owner)&&guard();}
     },codec,entryOptions);
     reason='handoff-refused';
     if(!source||!source.confirm(true)||!guard())return finish();
     outcome=await source.handoff(repo,targetId,ensureModels);
     // The ready row is only a candidate, and may be invalidated before the future host installs it.
     if(outcome.kind==='ready'&&!guard())outcome={kind:'created'};
     reason=outcome.kind==='ready'?'candidate':outcome.kind==='created'?'created':cancelled?'cancelled':'handoff-refused';
     return finish();
    }catch{source?.cancel();return finish();}
   }};
  }catch{return null;}
 }};
}
