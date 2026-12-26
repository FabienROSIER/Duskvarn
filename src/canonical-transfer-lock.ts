/** Canonical ordinary-owner transfer barrier. No route, model, UI, storage or scheduler.
 * The host supplies its real save entry, which must consume the one private permit. */
import type {OrdinaryDentOwner,OrdinaryDentCheckpointHost} from './expedition-ordinary-checkpoint.ts';
export type OrdinarySubject=Omit<OrdinaryDentOwner,'epoch'>;
type Hooks={subject:()=>OrdinarySubject|null;mayFreeze:()=>boolean;pause:()=>void;checkpoint:(permit:symbol)=>boolean;resume:()=>void};
type Held={owner:OrdinaryDentOwner;invalid:boolean;attempted:boolean;consumed:boolean;checkpointed:boolean;released:boolean;permit?:symbol;claim?:object};
const issuedLocks=new WeakSet<object>();
export const isCanonicalTransferLock=(value:unknown):value is ReturnType<typeof createCanonicalTransferLock> => !!value&&typeof value==='object'&&issuedLocks.has(value);
const sameSubject=(a:OrdinarySubject|null,b:OrdinarySubject|null)=>a===null&&b===null||!!a&&!!b&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer;
const sameOwner=(a:OrdinaryDentOwner|null,b:OrdinaryDentOwner)=>!!a&&a.epoch===b.epoch&&sameSubject(a,b);
export function createCanonicalTransferLock(hooks:Hooks){
 let observed:OrdinarySubject|null=null,epoch:object={},operation:symbol=Symbol('ordinary-operation'),held:Held|null=null;
 const invalidateOperations=()=>{operation=Symbol('ordinary-operation');};
 function quarantine(){invalidateOperations();if(held){held.invalid=true;delete held.permit;}}
 /** Call on every deliberate owner transition, including a return to the same references. */
 function ownerChanged(){observed=null;epoch={};quarantine();}
 function current():OrdinaryDentOwner|null{
  try{
   const next=hooks.subject();if(!sameSubject(observed,next)){observed=next?{...next}:null;epoch={};quarantine();}
   return held?.invalid||!observed?null:{...observed,epoch};
  }catch{quarantine();return null;}
 }
 const frozen=(owner:OrdinaryDentOwner)=>!!held&&!held.invalid&&sameOwner(held.owner,owner)&&sameOwner(current(),owner);
 function freeze(owner:OrdinaryDentOwner){
  try{
   if(held||!sameOwner(current(),owner)||!hooks.mayFreeze()||held||!sameOwner(current(),owner))return false;
   held={owner:{...owner},invalid:false,attempted:false,consumed:false,checkpointed:false,released:false};invalidateOperations();
   hooks.pause();return frozen(owner);
  }catch{quarantine();return false;}
 }
 /** Normal saves carry no permit. Only this synchronous private checkpoint can consume it. */
 function authorizeSave(permit?:symbol){
  if(!held)return permit===undefined;
  if(permit===undefined||held.permit!==permit||held.consumed||!frozen(held.owner))return false;
  held.consumed=true;delete held.permit;return true;
 }
 function checkpoint(owner:OrdinaryDentOwner){
  if(!frozen(owner)||!held||held.attempted||held.released)return false;
  const h=held,permit=Symbol('ordinary-checkpoint');h.attempted=true;h.permit=permit;
  try{h.checkpointed=hooks.checkpoint(permit)===true&&h.consumed&&frozen(owner);return h.checkpointed;}
  catch{return false;}finally{delete h.permit;}
 }
 /** The sole ordinary RAF stays frozen. Successful release retires its right to thaw. */
 async function release(owner:OrdinaryDentOwner){
  if(!frozen(owner)||!held?.checkpointed||held.released)return false;held.released=true;return true;
 }
 function thaw(owner:OrdinaryDentOwner){
  if(!frozen(owner)||!held||held.released)return;
  const old=held;held=null;invalidateOperations();
  try{hooks.resume();}catch{held=old;quarantine();}
 }
 /** Retire the release handoff authority exactly once, after a caller has
  * verified its actual target row and offstage model. This does not thaw,
  * install, or write anything; no public ordinary owner can be resumed here. */
 function claimReleased(owner:OrdinaryDentOwner):object|null{
  if(!frozen(owner)||!held?.checkpointed||!held.released||held.claim)return null;
  return held.claim=Object.freeze({});
 }
 function releasedClaimCurrent(claim:object):boolean{return !!held?.released&&held.claim===claim&&frozen(held.owner);}
 const host:OrdinaryDentCheckpointHost={current,freeze,frozen,checkpoint,release,thaw};
 const lock={host,claimReleased,releasedClaimCurrent,locked:()=>held!==null,quarantined:()=>!!held?.invalid,ownerChanged,quarantine,authorizeSave,
  captureOperation(){current();return held?null:operation;},
  operationCurrent(ticket:symbol|null){current();return !held&&ticket===operation;}
 };
 issuedLocks.add(lock);return lock;
}
