/** Cooperative ownership of identified adventures only, within one Web Locks
 * origin. A lease is not a storage CAS, a checkpoint receipt, or model
 * admission. Historical non-cooperating writers must use separate keys. */
export type OwnershipLockManager={
 request(name:string,options:{mode:'exclusive';ifAvailable:true},callback:(lock:Pick<Lock,'name'|'mode'>|null)=>Promise<void>):Promise<void>;
};
type Slot='1'|'2'|'3';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const validId=(id:unknown):id is string=>typeof id==='string'&&id.length===36&&uuid.test(id);
const validSlot=(slot:unknown):slot is Slot=>slot==='1'||slot==='2'||slot==='3';
const reference=(v:unknown):v is object=>!!v&&typeof v==='object';
const namespace='duskvarn-identity:';
const deferred=<T>()=>{let resolve!:(v:T)=>void;const promise=new Promise<T>(r=>{resolve=r;});return {promise,resolve};};
const defaultLocks=():OwnershipLockManager|null=>{try{return globalThis.navigator?.locks??null;}catch{return null;}};
declare const ownerBrand:unique symbol,stageBrand:unique symbol;
export type StageClaim=Readonly<{
 [stageBrand]:true;
 current():boolean;
 matches(stageId:string,session:object,writer:object):boolean;
 /** Guard is rechecked by the caller before actual mutation and after each await.
  * Retiring invalidates it immediately. Tracked work keeps the lock until drain;
  * a stale or failed operation never publishes a result through this method. */
 run<T>(work:(current:()=>boolean)=>T|Promise<T>):Promise<T|null>;
 retire():void;
 drain():Promise<boolean>;
}>;
export type OwnerLease=Readonly<{
 [ownerBrand]:true;
 current():boolean;
 slot():Slot|null;
 claim(stageId:string,session:object,writer:object):StageClaim|null;
 /** Caller must first retire and drain the ordinary stage, and have separately
  * verified source checkpoint/release. This releases the slot, not adventure. */
 releaseSlotAfterRetire():Promise<boolean>;
 retire():void;
 drain():Promise<boolean>;
 releaseAfterRetire():Promise<boolean>;
}>;
const owners=new WeakSet<object>(),stages=new WeakSet<object>(),stageOwners=new WeakMap<object,OwnerLease>();
export const isOwnerLease=(value:unknown):value is OwnerLease=>reference(value)&&owners.has(value);
export const isStageClaim=(value:unknown):value is StageClaim=>reference(value)&&stages.has(value);
/** Immutable issuer relation only; callers still require both live guards and
 * exact stage/session/writer matches. Separate genuine leases are not composable. */
export const claimBelongsToLease=(claim:unknown,lease:unknown):boolean=>isStageClaim(claim)&&isOwnerLease(lease)&&stageOwners.get(claim)===lease;

/** Keep the Web Locks request unsettled until release. A delayed or invalid
 * callback can never resurrect a stopped attempt. Completion/rejection without
 * intentional release revokes authority; there is no timeout-based fallback. */
function hold(manager:OwnershipLockManager,name:string,lost:()=>void){
 const ready=deferred<boolean>(),done=deferred<boolean>(),release=deferred<void>();
 let callbackSeen=false,started=false,everGranted=false,held=false,stopped=false,finished=false;
 function finish(ok:boolean,unexpected:boolean){
  if(finished)return;finished=true;held=false;ready.resolve(false);done.resolve(ok);
  // Even a broken adapter may reject while its callback still holds a lock.
  // Revoke authority now, but let the coordinator's retire/drain/stop signal
  // callback release rather than releasing surviving work prematurely.
  if(unexpected)lost();else release.resolve();
 }
 function stop(){
  stopped=true;held=false;ready.resolve(false);release.resolve();
  // A cancelled pending request may have no callback yet. Its late callback
  // will return immediately; there is no authority to wait for or publish.
  return everGranted?done.promise:Promise.resolve(true);
 }
 try{
  const request=manager.request(name,{mode:'exclusive',ifAvailable:true},async lock=>{
   if(stopped||finished)return;
   if(callbackSeen){finish(false,true);return;}
   callbackSeen=true;
   if(!lock||lock.name!==name||lock.mode!=='exclusive'){ready.resolve(false);return;}
   held=everGranted=true;if(started)ready.resolve(true);
   await release.promise;
  });
  // Attach completion observers before publishing a synchronous adapter grant.
  void Promise.resolve(request).then(()=>{
   const unexpected=everGranted&&!stopped;finish(!unexpected,unexpected);
  },()=>finish(false,true));
  started=true;if(held)ready.resolve(true);
 }catch{finish(false,true);}
 return {ready:ready.promise,current:()=>held&&!finished&&!stopped,stop};
}
type Held=ReturnType<typeof hold>;
type Entry={cancelled:boolean;failed:boolean;slot?:Held;adventure?:Held;lease?:OwnerLease};
type StageState={api:StageClaim;ordinary:boolean;drained:()=>boolean};

/** One coordinator per page generation. Its invalidation is irreversible:
 * pagehide (including bfcache) retires the coordinator synchronously; pageshow
 * must create a new coordinator/acquire/recheck before restoring input.
 * Neither event is a durable-save acknowledgement. */
export function createAdventureOwnership(manager:OwnershipLockManager|null=defaultLocks()){
 let valid=true;const entries=new Set<Entry>();
 function invalidate(entry:Entry,lost=false){
  if(lost)entry.failed=true;
  entry.cancelled=true;
  if(entry.lease){entry.lease.retire();void entry.lease.releaseAfterRetire();}
  else{void entry.slot?.stop();void entry.adventure?.stop();}
 }
 function makeLease(entry:Entry,id:string,slot:Slot|undefined):OwnerLease{
  let retired=false,stage:StageState|undefined,slotDetach:Promise<boolean>|undefined,releasePromise:Promise<boolean>|undefined;
  const current=()=>valid&&!entry.cancelled&&!entry.failed&&!retired&&entry.adventure?.current()===true&&
   (!entry.slot||!!slotDetach||entry.slot.current());
  function claim(stageId:string,session:object,writer:object):StageClaim|null{
   if(!current()||slotDetach||stage&&!stage.drained()||!reference(session)||!reference(writer))return null;
   const ordinary=stageId==='o-'+id;
   if(ordinary?(!slot||entry.slot?.current()!==true):!!slot||stageId!=='dent-'+id&&stageId!=='massif-'+id)return null;
   let stageRetired=false,drained=false;
   const pending=new Set<Promise<void>>();
   let api!:StageClaim;
   const live=()=>current()&&!stageRetired&&stage?.api===api;
   async function run<T>(work:(guard:()=>boolean)=>T|Promise<T>):Promise<T|null>{
    if(!live()||typeof work!=='function')return null;
    // Register before invoking user code: it may retire synchronously, start
    // release, or throw before returning its promise.
    const operation=deferred<void>();pending.add(operation.promise);
    try{const value=await work(live);return live()?value:null;}
    catch{return null;}finally{pending.delete(operation.promise);operation.resolve();}
   }
   function retire(){stageRetired=true;}
   async function drain(){
    if(!stageRetired)return false;
    await Promise.all(pending);drained=true;return true;
   }
   api=Object.freeze({current:live,matches:(s:string,w:object,r:object)=>live()&&stageId===s&&session===w&&writer===r,run,retire,drain}) as StageClaim;
   stages.add(api);stageOwners.set(api,lease);stage={api,ordinary,drained:()=>drained};return api;
  }
  function releaseSlotAfterRetire():Promise<boolean>{
   if(slotDetach)return slotDetach;
   if(!current()||!slot||!entry.slot||!stage?.ordinary||!stage.drained())return Promise.resolve(false);
   const held=entry.slot;
   // Block new claims before yielding or releasing a physical lock.
   const completion=deferred<boolean>();slotDetach=completion.promise;
   void (async()=>{
    const ok=await held.stop();entry.slot=undefined;slot=undefined;slotDetach=undefined;
    if(!ok)invalidate(entry,true);completion.resolve(ok&&current());
   })();
   return completion.promise;
  }
  function retire(){retired=true;stage?.api.retire();}
  async function drain(){return retired&&(!stage||await stage.api.drain());}
  function releaseAfterRetire():Promise<boolean>{
   if(!retired)return Promise.resolve(false);
   if(releasePromise)return releasePromise;
   releasePromise=(async()=>{
    await drain();if(slotDetach)await slotDetach;
    // No claim can start now; wait for lock manager acknowledgement of both
    // requests. A rejected/lost lock is not a graceful release receipt.
    const results=await Promise.all([entry.adventure?.stop()??true,entry.slot?.stop()??true]);
    entries.delete(entry);return !entry.failed&&results.every(v=>v);
   })();
   return releasePromise;
  }
  const lease=Object.freeze({current,slot:()=>current()?slot??null:null,claim,releaseSlotAfterRetire,retire,drain,releaseAfterRetire}) as OwnerLease;
  owners.add(lease);return lease;
 }
 async function acquire(id:string,slot?:string):Promise<OwnerLease|null>{
  if(!valid||!manager||!validId(id)||slot!==undefined&&!validSlot(slot))return null;
  const entry:Entry={cancelled:false,failed:false};entries.add(entry);
  const current=()=>valid&&!entry.cancelled&&!entry.failed;
  try{
   if(slot!==undefined){
    entry.slot=hold(manager,namespace+'slot:'+slot,()=>invalidate(entry,true));
    if(!await entry.slot.ready||!current()||!entry.slot.current())return null;
   }
   entry.adventure=hold(manager,namespace+'adventure:'+id,()=>invalidate(entry,true));
   if(!await entry.adventure.ready||!current()||!entry.adventure.current()||entry.slot&&!entry.slot.current())return null;
   const lease=makeLease(entry,id,slot as Slot|undefined);entry.lease=lease;
   return lease;
  }finally{
   if(!entry.lease){entry.cancelled=true;await Promise.all([entry.adventure?.stop(),entry.slot?.stop()]);entries.delete(entry);}
  }
 }
 function invalidatePage(){
  if(!valid)return;valid=false;for(const entry of entries)invalidate(entry);
 }
 return Object.freeze({acquire,invalidatePage});
}
