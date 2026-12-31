/** Identified catalogue: read-only observations, unkeyed pair integrity and
 * one-shot first Dent genesis from an actual prepared source. A stable pair is
 * never a gameplay claim; no generic write or update API. */
import {catalogueDatabase,type AlpineKind,type StorageProfile,type StorageUnknown} from './adventure-storage.ts';
import {stageIdFor,parseIdentityEnvelope,proofOfSealed,encodeIdentityEnvelope,type Identity,OUTER_COMPOSITE_MAX,PAIR_12_MAX} from './adventure-identity.ts';
import {readIdentifiedDentSave,readIdentifiedMassifChantierSave,identityOf,sameIdentity} from './adventure-codec.ts';
import {expeditionCodecCurrent,expeditionCodecOptions,expeditionNeedsJ6,expeditionJ6Forward,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import {inspectDentCopy,beginDentCopy} from './adventure-dent-copy.ts';
import {inspectPreparedDentTransition,beginPreparedDentCommit,inspectMountedDentSave,beginMountedDentSave,type MountedIdentifiedDentOwner,type BorrowedIdentifiedDentOwner} from './adventure-dent-preparation.ts';
import {prepareIdentifiedDentTravelRevision} from './adventure-dent-travel-revision.ts';
import type {NativeDentTravel} from './adventure-dent-travel-native.ts';
import {claimBelongsToLease} from './adventure-ownership.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {nativeMassifChantierForward} from './expedition-massif-store.ts';
import {inspectPreparedMassifTransition,beginPreparedMassifCommit} from './adventure-massif-preparation.ts';
import {inspectMountedMassifRevision,beginMountedMassifRevision,type MountedIdentifiedMassifOwner,type BorrowedIdentifiedMassifOwner} from './adventure-massif-runtime.ts';
import {applySelectedNativeMassifTravel,type NativeMassifTravel} from './adventure-massif-travel-native.ts';
import {prepareIdentifiedMassifLocalRevision} from './adventure-massif-local-native.ts';
import type {MountedMassifRepairRevisionInspection} from './adventure-massif-repair-preparation.ts';
import type {MountedMassifCampRevisionInspection} from './adventure-massif-camp-preparation.ts';
import type {MountedMassifCapeRevisionInspection} from './adventure-massif-cape-preparation.ts';
import {readNativeMassifChantierSave,saveExpedition} from './expedition-save.ts';

export type PairSeal=Readonly<{revision:number;parent:string|null;digest:string}>;
export type SealedPair=Readonly<{schema:1;id:string;origin:string;revision:number;primary:string;backup:string;primarySeal:PairSeal;backupSeal:PairSeal}>;
type PreserveReason='shape'|'identity'|'seal'|'codec'|'collision'|'forward';
type Absent=Readonly<{kind:'absent'}>;
type Preserve=Readonly<{kind:'preserve';reason:PreserveReason;observed:unknown}>;
type Stable=Readonly<{kind:'stable';row:SealedPair;identity:Identity;session:ExpeditionSession}>;
export type PairLookup=StorageUnknown|Absent|Preserve|Stable;
export type PairList=StorageUnknown|Absent|Readonly<{kind:'present';observations:readonly unknown[]}>;
const absent:Absent=Object.freeze({kind:'absent'});
const unknown=(reason:StorageUnknown['reason']):StorageUnknown=>Object.freeze({kind:'unknown',reason});
const preserve=(observed:unknown,reason:PreserveReason):Preserve=>Object.freeze({kind:'preserve',reason,observed});
const exact=(x:unknown,keys:readonly string[]):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x))&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)&&'value' in Object.getOwnPropertyDescriptor(x,k)!);
const sealKeys=['revision','parent','digest'] as const;
const rowKeys=['schema','id','origin','revision','primary','backup','primarySeal','backupSeal'] as const;
const utf8=new TextEncoder();
const bounded=(x:unknown,max:number):x is string=>typeof x==='string'&&x.length<=max&&utf8.encode(x).length<=max;
const revision=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=1;
const digest=(x:unknown):x is string=>typeof x==='string'&&x.length===64&&/^[a-f0-9]{64}$/.test(x);
const sealShape=(x:unknown):x is PairSeal=>exact(x,sealKeys)&&revision(x.revision)&&digest(x.digest)&&(x.revision===1?x.parent===null:digest(x.parent));
const sameSeal=(a:PairSeal,b:PairSeal)=>a.revision===b.revision&&a.parent===b.parent&&a.digest===b.digest;
function frozenSeal(s:PairSeal):PairSeal{return Object.freeze({revision:s.revision,parent:s.parent,digest:s.digest});}
function snapshot(x:unknown):SealedPair|null{
 if(!exact(x,rowKeys)||x.schema!==1||!bounded(x.id,72)||!bounded(x.origin,42)||!revision(x.revision)||!bounded(x.primary,OUTER_COMPOSITE_MAX)||!bounded(x.backup,OUTER_COMPOSITE_MAX)||!sealShape(x.primarySeal)||!sealShape(x.backupSeal))return null;
 const row=Object.freeze({schema:1 as const,id:x.id,origin:x.origin,revision:x.revision,primary:x.primary,backup:x.backup,primarySeal:frozenSeal(x.primarySeal),backupSeal:frozenSeal(x.backupSeal)});
 return bounded(JSON.stringify(row),PAIR_12_MAX)?row:null;
}
export function sameIdentifiedPair(a:unknown,b:unknown):boolean{
 try{const x=snapshot(a),y=snapshot(b);return !!x&&!!y&&x.id===y.id&&x.origin===y.origin&&x.revision===y.revision&&x.primary===y.primary&&x.backup===y.backup&&sameSeal(x.primarySeal,y.primarySeal)&&sameSeal(x.backupSeal,y.backupSeal);}catch{return false;}
}
function pairDomain(profile:StorageProfile,stage:AlpineKind):string{
 if(!catalogueDatabase('identified',stage,profile))throw Error('Profil ou étape invalide.');
 return 'duskvarn-'+(profile==='j6-lab'?'j6-lab-':'')+stage+'-identity-pair-v1';
}
function pairFormat(profile:StorageProfile,stage:AlpineKind):string{return pairDomain(profile,stage).replace(/-v1$/u,'.v1');}
/** Hashing bytes is not permission to insert or replace a stored pair. */
export async function computeIdentifiedPairSeal(profile:StorageProfile,stage:AlpineKind,id:string,origin:string,r:number,parent:string|null,bytes:string):Promise<PairSeal>{
 const domain=pairDomain(profile,stage),parsed=parseIdentityEnvelope(bytes,stage);
 if(parsed.kind!=='identified'||parsed.identity.stageId!==id||origin!=='avent-'+parsed.identity.adventureId||!revision(r)||(r===1?parent!==null:!digest(parent)))throw Error('Paire identifiée invalide.');
 const input=utf8.encode(JSON.stringify([domain,id,origin,r,parent,bytes]));
 const hash=await crypto.subtle.digest('SHA-256',input);
 return Object.freeze({revision:r,parent,digest:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')});
}
// Preserve the historical native Dent forward rules, plus fixed imported Moulin capability.
function forward(older:ExpeditionSession,newer:ExpeditionSession):boolean{
 const a=older.cloches,b=newer.cloches;
 return !!older.dent&&!!newer.dent&&(!older.dent.seen||newer.dent.seen)&&
  (older.activated===true)===(newer.activated===true)&&!!older.moulin===!!newer.moulin&&a.world.seed===b.world.seed&&a.world.t<=b.world.t&&
  (!a.seen||!!b.seen)&&(!a.ferrage||!!b.ferrage)&&(!a.arpentage||!!b.arpentage&&(!!a.arpentage.basic||!b.arpentage.basic))&&expeditionJ6Forward(older,newer);
}
// Opaque observations are detached where structuredClone permits, never advertised as a playable or exact JSON export.
function opaqueSnapshot(value:unknown):unknown{try{return structuredClone(value)}catch{return Object.freeze({unclonable:true});}}
/** Row and seals detached before the first callback or asynchronous SHA. Native
 * results are independently decoded and only returned after current admission. */
type NativeDentRead=ReturnType<typeof readIdentifiedDentSave>;
type NativeDentDecoder=(raw:string,provider:ExpeditionCodecProvider)=>NativeDentRead;
async function qualifyIdentifiedDentPair(observed:unknown,profile:StorageProfile,provider:ExpeditionCodecProvider,decode:NativeDentDecoder):Promise<Stable|Preserve>{
 let row:SealedPair|null=null;
 try{
  row=snapshot(observed);if(!row)return preserve(opaqueSnapshot(observed),'shape');
  const {revision:r,primarySeal:p,backupSeal:b,primary,backup,id,origin}=row;
  if(p.revision!==r||b.revision!==(r===1?1:r-1)||(r===1?primary!==backup||!sameSeal(p,b):p.parent!==b.digest))return preserve(row,'seal');
  const pi=parseIdentityEnvelope(primary,'dent'),bi=parseIdentityEnvelope(backup,'dent');
  if(pi.kind!=='identified'||bi.kind!=='identified'||!sameIdentity(pi.identity,bi.identity)||pi.identity.stageId!==id||origin!=='avent-'+pi.identity.adventureId)return preserve(row,'identity');
  if(!expeditionCodecCurrent(provider,primary,backup))return preserve(row,'codec');
  const [expectedP,expectedB]=await Promise.all([computeIdentifiedPairSeal(profile,'dent',id,origin,r,p.parent,primary),computeIdentifiedPairSeal(profile,'dent',id,origin,b.revision,b.parent,backup)]);
  if(!sameSeal(p,expectedP)||!sameSeal(b,expectedB))return preserve(row,'seal');
  if(!expeditionCodecCurrent(provider,primary,backup))return preserve(row,'codec');
  const newer=decode(primary,provider),older=decode(backup,provider);
  if(newer.kind!=='composite'||older.kind!=='composite'||!sameIdentity(identityOf(newer.session),pi.identity)||!sameIdentity(identityOf(older.session),bi.identity))return preserve(row,'codec');
  if(!forward(older.session,newer.session))return preserve(row,'forward');
  if(!expeditionCodecCurrent(provider,primary,backup))return preserve(row,'codec');
  return Object.freeze({kind:'stable',row,identity:pi.identity,session:newer.session});
 }catch{return preserve(row??opaqueSnapshot(observed),'codec');}
}

export function readIdentifiedDentPair(observed:unknown,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<Stable|Preserve>{return qualifyIdentifiedDentPair(observed,profile,provider,readIdentifiedDentSave);}

/** A pure preparation cannot reactivate a renderer revoked during native decode
 * or hashing. The caller still owes current-owner and exact-row CAS checks. */
function candidateAdmission(provider:ExpeditionCodecProvider,...raws:string[]){
 const requires=raws.some(expeditionNeedsJ6);let revoked=false;
 const codec:ExpeditionCodecProvider=()=>{
  const options=expeditionCodecOptions(provider);
  if(requires&&options.j6LiveLabCodec!==true)revoked=true;
  return revoked?{}:options;
 };
 return {codec,current:()=>!requires||codec().j6LiveLabCodec===true&&!revoked};
}
/** Strict read-only native Massif Chantier pair. Route-only/camp are opaque,
 * and no stable observation is a write/mount permit. The older copy must obey
 * precisely the same historical native progression plus J6 policy. */
export async function readIdentifiedMassifPair(observed:unknown,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<Stable|Preserve>{
 let row:SealedPair|null=null;
 try{
  row=snapshot(observed);if(!row)return preserve(opaqueSnapshot(observed),'shape');
  const {revision:r,primarySeal:p,backupSeal:b,primary,backup,id,origin}=row;
  if(p.revision!==r||b.revision!==(r===1?1:r-1)||(r===1?primary!==backup||!sameSeal(p,b):p.parent!==b.digest))return preserve(row,'seal');
  const pi=parseIdentityEnvelope(primary,'massif'),bi=parseIdentityEnvelope(backup,'massif');
  if(pi.kind!=='identified'||bi.kind!=='identified'||!sameIdentity(pi.identity,bi.identity)||pi.identity.stageId!==id||origin!=='avent-'+pi.identity.adventureId)return preserve(row,'identity');
  const admission=candidateAdmission(provider,primary,backup);
  if(!admission.current())return preserve(row,'codec');
  const [expectedP,expectedB]=await Promise.all([computeIdentifiedPairSeal(profile,'massif',id,origin,r,p.parent,primary),computeIdentifiedPairSeal(profile,'massif',id,origin,b.revision,b.parent,backup)]);
  if(!sameSeal(p,expectedP)||!sameSeal(b,expectedB))return preserve(row,'seal');
  if(!admission.current())return preserve(row,'codec');
  const newer=readIdentifiedMassifChantierSave(primary,admission.codec);
  if(newer.kind!=='composite'||!sameIdentity(identityOf(newer.session),pi.identity)||!admission.current())return preserve(row,'codec');
  const older=readIdentifiedMassifChantierSave(backup,admission.codec);
  if(older.kind!=='composite'||!sameIdentity(identityOf(older.session),bi.identity)||!admission.current())return preserve(row,'codec');
  if(!nativeMassifChantierForward(older.session,newer.session)||!expeditionJ6Forward(older.session,newer.session))return preserve(row,'forward');
  if(!admission.current())return preserve(row,'codec');
  return Object.freeze({kind:'stable',row,identity:pi.identity,session:newer.session});
 }catch{return preserve(row??opaqueSnapshot(observed),'codec');}
}

/** Prepare an immutable native Dent genesis pair. Neither this candidate nor a
 * null result is a storage observation, ACK, permit, or permission to write. */
export async function prepareIdentifiedDentGenesis(raw:string,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<SealedPair|null>{
 try{
  const parsed=parseIdentityEnvelope(raw,'dent');if(parsed.kind!=='identified')return null;
  const admission=candidateAdmission(provider,raw),native=readIdentifiedDentSave(raw,admission.codec);
  if(native.kind!=='composite'||!sameIdentity(identityOf(native.session),parsed.identity)||!admission.current())return null;
  const id=parsed.identity.stageId,origin='avent-'+parsed.identity.adventureId;
  const seal=await computeIdentifiedPairSeal(profile,'dent',id,origin,1,null,raw);
  if(!admission.current())return null;
  const candidate:SealedPair=Object.freeze({schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal});
  const checked=await readIdentifiedDentPair(candidate,profile,admission.codec);
  return checked.kind==='stable'&&sameIdentifiedPair(candidate,checked.row)&&admission.current()?candidate:null;
 }catch{return null;}
}
export type PreparedDentRevision=Readonly<{row:SealedPair;unchanged:boolean}>;
/** The expected historical row is detached synchronously. A later caller/data
 * mutation cannot swap its bytes under SHA; the actual writer must compare the
 * original exact observation in its transaction. Null is not a storage outcome. */
async function prepareDentRevision(observed:unknown,nextRaw:string,profile:StorageProfile,provider:ExpeditionCodecProvider,decode:NativeDentDecoder):Promise<PreparedDentRevision|null>{
 try{
  const expected=snapshot(observed);if(!expected)return null;
  const next=parseIdentityEnvelope(nextRaw,'dent');if(next.kind!=='identified')return null;
  const admission=candidateAdmission(provider,expected.primary,expected.backup,nextRaw);
  const old=await qualifyIdentifiedDentPair(expected,profile,admission.codec,decode);
  if(old.kind!=='stable'||!sameIdentifiedPair(expected,old.row)||!sameIdentity(old.identity,next.identity)||!admission.current())return null;
  // Match historical write refusal at exhausted revision; read/export remain available.
  if(expected.revision>=Number.MAX_SAFE_INTEGER)return null;
  // Byte-identical no-op is requalified, never re-sealed or incremented.
  if(nextRaw===expected.primary)return Object.freeze({row:expected,unchanged:true});
  const native=decode(nextRaw,admission.codec);
  if(native.kind!=='composite'||!sameIdentity(identityOf(native.session),old.identity)||!forward(old.session,native.session)||!admission.current())return null;
  const r=expected.revision+1,seal=await computeIdentifiedPairSeal(profile,'dent',expected.id,expected.origin,r,expected.primarySeal.digest,nextRaw);
  if(!admission.current())return null;
  const candidate:SealedPair=Object.freeze({schema:1,id:expected.id,origin:expected.origin,revision:r,primary:nextRaw,backup:expected.primary,primarySeal:seal,backupSeal:expected.primarySeal});
  const checked=await qualifyIdentifiedDentPair(candidate,profile,admission.codec,decode);
  return checked.kind==='stable'&&sameIdentifiedPair(candidate,checked.row)&&admission.current()?Object.freeze({row:candidate,unchanged:false}):null;
 }catch{return null;}
}

export function prepareIdentifiedDentRevision(observed:unknown,nextRaw:string,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<PreparedDentRevision|null>{return prepareDentRevision(observed,nextRaw,profile,provider,readIdentifiedDentSave);}

/** Pure Massif revision candidate, never a write permit. Full native forward
 * policy, identity (including the historical Dent parent), and pair seals
 * are independently qualified; the actual writer owes the two-key CAS. */
export async function prepareIdentifiedMassifRevision(observed:unknown,nextRaw:string,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<PreparedDentRevision|null>{
 try{
  const expected=snapshot(observed);if(!expected)return null;
  const next=parseIdentityEnvelope(nextRaw,'massif');if(next.kind!=='identified')return null;
  const admission=candidateAdmission(provider,expected.primary,expected.backup,nextRaw);
  const old=await readIdentifiedMassifPair(expected,profile,admission.codec);
  if(old.kind!=='stable'||!sameIdentifiedPair(expected,old.row)||!sameIdentity(old.identity,next.identity)||!admission.current()||expected.revision>=Number.MAX_SAFE_INTEGER)return null;
  if(nextRaw===expected.primary)return Object.freeze({row:expected,unchanged:true});
  const native=readIdentifiedMassifChantierSave(nextRaw,admission.codec);
  if(native.kind!=='composite'||!sameIdentity(identityOf(native.session),old.identity)||!nativeMassifChantierForward(old.session,native.session)||!expeditionJ6Forward(old.session,native.session)||!admission.current())return null;
  const r=expected.revision+1,seal=await computeIdentifiedPairSeal(profile,'massif',expected.id,expected.origin,r,expected.primarySeal.digest,nextRaw);
  if(!admission.current())return null;
  const candidate:SealedPair=Object.freeze({schema:1,id:expected.id,origin:expected.origin,revision:r,primary:nextRaw,backup:expected.primary,primarySeal:seal,backupSeal:expected.primarySeal});
  const checked=await readIdentifiedMassifPair(candidate,profile,admission.codec);
  return checked.kind==='stable'&&sameIdentifiedPair(candidate,checked.row)&&admission.current()?Object.freeze({row:candidate,unchanged:false}):null;
 }catch{return null;}
}

/** Actual typed travel is a pure detached revision candidate, never a permit.
 * Preserve unsaved source movement, then independently replay ONLY the selected
 * native route action on a private unbound clone. Exact canonical target bytes
 * must equal that replay; neither the live source nor prepared candidate is
 * passed to the mutating native action. */
export async function prepareIdentifiedMassifTravelRevision(observed:unknown,sourceRaw:string,nextRaw:string,command:NativeMassifTravel,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<PreparedDentRevision|null>{
 try{
  const expected=snapshot(observed);if(!expected||sourceRaw===nextRaw||nextRaw===expected.primary||expected.revision>=Number.MAX_SAFE_INTEGER)return null;
  const source=parseIdentityEnvelope(sourceRaw,'massif'),next=parseIdentityEnvelope(nextRaw,'massif');
  if(source.kind!=='identified'||next.kind!=='identified'||!sameIdentity(source.identity,next.identity))return null;
  const admission=candidateAdmission(provider,expected.primary,expected.backup,sourceRaw,nextRaw);
  const old=await readIdentifiedMassifPair(expected,profile,admission.codec);
  if(old.kind!=='stable'||!sameIdentifiedPair(expected,old.row)||!sameIdentity(old.identity,source.identity)||!admission.current())return null;
  const live=readIdentifiedMassifChantierSave(sourceRaw,admission.codec),target=readIdentifiedMassifChantierSave(nextRaw,admission.codec);
  if(live.kind!=='composite'||target.kind!=='composite'||!sameIdentity(identityOf(live.session),source.identity)||!sameIdentity(identityOf(target.session),source.identity)||!admission.current())return null;
  if(!nativeMassifChantierForward(old.session,live.session)||!expeditionJ6Forward(old.session,live.session)||!nativeMassifChantierForward(live.session,target.session)||!expeditionJ6Forward(live.session,target.session))return null;
  const clock=live.session.cloches.world.t;if(target.session.cloches.world.t!==clock)return null;
  const replay=readNativeMassifChantierSave(source.payload,admission.codec);
  if(replay.kind!=='composite'||identityOf(replay.session)!==null||replay.session.cloches.world.t!==clock||!admission.current())return null;
  if(!applySelectedNativeMassifTravel(replay.session,command).ok||replay.session.cloches.world.t!==clock||!admission.current())return null;
  const actual=encodeIdentityEnvelope(source.identity,saveExpedition(replay.session,admission.codec));
  if(actual!==nextRaw||!admission.current())return null;
  const r=expected.revision+1,seal=await computeIdentifiedPairSeal(profile,'massif',expected.id,expected.origin,r,expected.primarySeal.digest,nextRaw);
  if(!admission.current())return null;
  const candidate:SealedPair=Object.freeze({schema:1,id:expected.id,origin:expected.origin,revision:r,primary:nextRaw,backup:expected.primary,primarySeal:seal,backupSeal:expected.primarySeal});
  const checked=await readIdentifiedMassifPair(candidate,profile,admission.codec);
  return checked.kind==='stable'&&sameIdentifiedPair(candidate,checked.row)&&admission.current()?Object.freeze({row:candidate,unchanged:false}):null;
 }catch{return null;}
}

const STORE='carnets',INDEX='origine',DEFAULT_TIMEOUT=5000;
type DriverInfo=Readonly<{factory:IDBFactory|undefined;profile:StorageProfile;stage:AlpineKind;name:string;ms:number}>;
export type IdentifiedPairDriver=Readonly<{profile:StorageProfile;stage:AlpineKind;name:string}>;
const drivers=new WeakMap<object,DriverInfo>();
export function createIdentifiedPairDriver(factory:IDBFactory|undefined,profile:StorageProfile,stage:AlpineKind,ms=DEFAULT_TIMEOUT):IdentifiedPairDriver{
 const name=catalogueDatabase('identified',stage,profile);if(!name||!Number.isSafeInteger(ms)||ms<1||ms>60_000)throw Error('Adresse de catalogue invalide.');
 const driver=Object.freeze({profile,stage,name});drivers.set(driver,Object.freeze({factory,profile,stage,name,ms}));return driver;
}
function close(db:IDBDatabase|undefined){try{db?.close()}catch{/* read outcome is not inferred */}}
type OpenResult=StorageUnknown|Absent|{kind:'open';db:IDBDatabase};
function openRead(info:DriverInfo):Promise<OpenResult>{
 if(!info.factory)return Promise.resolve(unknown('unavailable'));
 return new Promise(resolve=>{
  let terminal=false,abortAbsent=false,request:IDBOpenDBRequest;
  const finish=(v:OpenResult)=>{if(!terminal){terminal=true;clearTimeout(timer);resolve(v);}};
  const timer=setTimeout(()=>finish(unknown('timeout')),info.ms);
  try{
   request=info.factory!.open(info.name);
   request.onblocked=()=>finish(unknown('blocked'));
   request.onupgradeneeded=e=>{try{abortAbsent=!terminal&&e.oldVersion===0;if(!request.transaction)throw Error('upgrade absent');request.transaction.abort();}catch{abortAbsent=false;finish(unknown('error'));}};
   request.onerror=e=>{if(abortAbsent&&request.error?.name==='AbortError'){e.preventDefault?.();finish(absent);}else finish(unknown('error'));};
   request.onsuccess=()=>{const db=request.result;if(terminal){close(db);return;}if(db.name!==info.name||db.version!==1||db.objectStoreNames.length!==1||!db.objectStoreNames.contains(STORE)){close(db);finish(unknown('shape'));return;}finish({kind:'open',db});};
  }catch{finish(unknown('error'));}
 });
}
type TxResult<T>=StorageUnknown|{kind:'read';value:T};
function readTransaction<T>(db:IDBDatabase,ms:number,body:(store:IDBObjectStore,record:(value:T)=>void,fail:()=>void)=>void):Promise<TxResult<T>>{
 return new Promise(resolve=>{
  let terminal=false,tx:IDBTransaction|undefined,recorded=false,value:T;
  const finish=(v:TxResult<T>)=>{if(!terminal){terminal=true;clearTimeout(timer);close(db);resolve(v);}};
  const abort=(reason:StorageUnknown['reason'])=>{finish(unknown(reason));try{tx?.abort()}catch{/* already closed */}};
  const fail=()=>abort('error');const timer=setTimeout(()=>abort('timeout'),ms);
  db.onversionchange=()=>abort('shape');
  try{
   tx=db.transaction(STORE,'readonly');tx.oncomplete=()=>finish(recorded?{kind:'read',value}:unknown('error'));tx.onabort=fail;tx.onerror=fail;
   const store=tx.objectStore(STORE);
   if(store.keyPath!=='id'||store.autoIncrement||store.indexNames.length!==1||!store.indexNames.contains(INDEX)){abort('shape');return;}
   const index=store.index(INDEX);if(index.keyPath!=='origin'||!index.unique||index.multiEntry){abort('shape');return;}
   body(store,v=>{if(!terminal){value=v;recorded=true;}},fail);
  }catch{fail();}
 });
}

/** Only called after actual prepared persistence was irreversibly begun.
 * Plain observations never call this function. Do not request a higher version:
 * a foreign schema is preserved, rather than automatically upgraded. */
function openGenesis(info:DriverInfo,current:()=>boolean):Promise<OpenResult>{
 if(!info.factory)return Promise.resolve(unknown('unavailable'));
 return new Promise(resolve=>{
  let terminal=false,request:IDBOpenDBRequest;
  const finish=(v:OpenResult)=>{if(!terminal){terminal=true;clearTimeout(timer);resolve(v);}};
  const timer=setTimeout(()=>finish(unknown('timeout')),info.ms);
  try{
   if(!current()){finish(unknown('error'));return;}
   request=info.factory!.open(info.name);
   request.onblocked=()=>finish(unknown('blocked'));
   request.onupgradeneeded=e=>{
    const abort=()=>{try{request.transaction?.abort()}catch{/* already inactive */}finish(unknown('error'));};
    try{
     const db=request.result;
     if(terminal||!request.transaction||e.oldVersion!==0||db.name!==info.name||db.version!==1||db.objectStoreNames.length!==0||!current()){abort();return;}
     const store=db.createObjectStore(STORE,{keyPath:'id'});
     if(!current()){abort();return;}
     store.createIndex(INDEX,'origin',{unique:true});
     if(!current())abort();
    }catch{abort();}
   };
   request.onerror=()=>finish(unknown('error'));
   request.onsuccess=()=>{const db=request.result;try{
    if(terminal){close(db);return;}
    if(db.name!==info.name||db.version!==1||db.objectStoreNames.length!==1||!db.objectStoreNames.contains(STORE)){close(db);finish(unknown('shape'));return;}
    if(!current()){close(db);finish(unknown('error'));return;}
    finish({kind:'open',db});
   }catch{close(db);finish(unknown('error'));}};
  }catch{finish(unknown('error'));}
 });
}
/** The two absent keys are checked in the SAME readwrite transaction as add.
 * Request success is not commit. A lost oncomplete is uncertain even if the
 * row is durably present: never retry or overwrite. No SHA awaits in the txn. */
function insertGenesis(db:IDBDatabase,info:DriverInfo,row:SealedPair,current:()=>boolean):Promise<StorageUnknown|{kind:'inserted'}>{
 return new Promise(resolve=>{
  let terminal=false,tx:IDBTransaction|undefined,added=false;
  const finish=(v:StorageUnknown|{kind:'inserted'})=>{if(!terminal){terminal=true;clearTimeout(timer);close(db);resolve(v);}};
  const abort=(reason:StorageUnknown['reason'])=>{finish(unknown(reason));try{tx?.abort()}catch{/* uncertain: no ACK */}};
  const fail=()=>abort('error'),timer=setTimeout(()=>abort('timeout'),info.ms);
  db.onversionchange=()=>abort('shape');
  try{
   if(!current()){fail();return;}
   tx=db.transaction(STORE,'readwrite');
   tx.onabort=fail;tx.onerror=fail;
   tx.oncomplete=()=>finish(added&&current()?{kind:'inserted'}:unknown('error'));
   const store=tx.objectStore(STORE);
   if(store.keyPath!=='id'||store.autoIncrement||store.indexNames.length!==1||!store.indexNames.contains(INDEX)){abort('shape');return;}
   const index=store.index(INDEX);if(index.keyPath!=='origin'||!index.unique||index.multiEntry){abort('shape');return;}
   let byId:unknown,byOrigin:unknown,first=false,second=false;
   const both=()=>{if(terminal||!first||!second)return;try{
    if(byId!==undefined||byOrigin!==undefined){abort('collision');return;}
    if(!current()||terminal){fail();return;}
    const put=store.add(row);put.onerror=fail;
    put.onsuccess=()=>{if(terminal)return;if(put.result!==row.id||!current()){fail();return;}added=true;};
   }catch{fail();}};
   if(!current()){fail();return;}
   const q=store.get(row.id),i=index.get(row.origin);q.onerror=fail;i.onerror=fail;
   q.onsuccess=()=>{if(terminal)return;byId=q.result;first=true;both();};i.onsuccess=()=>{if(terminal)return;byOrigin=i.result;second=true;both();};
  }catch{fail();}
 });
}

/** Exact old id + unique origin CAS, including both copies and seals. No-op
 * still needs an actual transaction completion; only changed native rows put. */
function reviseExisting(db:IDBDatabase,info:DriverInfo,expected:SealedPair,candidate:PreparedDentRevision,current:()=>boolean):Promise<StorageUnknown|{kind:'revised'}>{
 return new Promise(resolve=>{
  let terminal=false,tx:IDBTransaction|undefined,matched=false;
  const finish=(v:StorageUnknown|{kind:'revised'})=>{if(!terminal){terminal=true;clearTimeout(timer);close(db);resolve(v);}};
  const abort=(reason:StorageUnknown['reason'])=>{finish(unknown(reason));try{tx?.abort()}catch{/* completed or uncertain */}};
  const fail=()=>abort('error'),timer=setTimeout(()=>abort('timeout'),info.ms);db.onversionchange=()=>abort('shape');
  try{
   if(!current()){fail();return;}tx=db.transaction(STORE,'readwrite');tx.onabort=fail;tx.onerror=fail;
   tx.oncomplete=()=>finish(matched&&current()?{kind:'revised'}:unknown('error'));
   const store=tx.objectStore(STORE);if(store.keyPath!=='id'||store.autoIncrement||store.indexNames.length!==1||!store.indexNames.contains(INDEX)){abort('shape');return;}
   const index=store.index(INDEX);if(index.keyPath!=='origin'||!index.unique||index.multiEntry){abort('shape');return;}
   let byId:unknown,byOrigin:unknown,first=false,second=false;
   const both=()=>{if(terminal||!first||!second)return;try{
    if(!sameIdentifiedPair(byId,expected)||!sameIdentifiedPair(byOrigin,expected)){abort('collision');return;}
    if(!current()||terminal){fail();return;}
    if(candidate.unchanged){matched=true;return;}
    const request=store.put(candidate.row);request.onerror=fail;
    request.onsuccess=()=>{if(terminal)return;if(request.result!==expected.id||!current()){fail();return;}matched=true;};
   }catch{fail();}};
   if(!current()){fail();return;}
   const q=store.get(expected.id),i=index.get(expected.origin);q.onerror=fail;i.onerror=fail;
   q.onsuccess=()=>{if(terminal)return;byId=q.result;first=true;both();};i.onsuccess=()=>{if(terminal)return;byOrigin=i.result;second=true;both();};
  }catch{fail();}
 });
}
export type DentRevisionResult=Readonly<{kind:'committed';row:SealedPair;unchanged:boolean}>|Readonly<{kind:'refused'|'recovery';reason:'authority'|'codec'|'occupied'|StorageUnknown['reason']}>;

export type DentGenesisResult=Readonly<{kind:'committed';row:SealedPair}>|Readonly<{kind:'refused'|'recovery';reason:'authority'|'codec'|'occupied'|StorageUnknown['reason']}>;
export type IdentifiedDentRepository=Readonly<{stage:'dent';profile:StorageProfile;lookup:(id:string)=>Promise<PairLookup>;list:()=>Promise<PairList>;exportExact:(row:SealedPair)=>Promise<string|null>;copyDent:(ticket:unknown)=>Promise<DentGenesisResult>;deriveOrdinary:(ticket:unknown,prepared:unknown)=>Promise<DentGenesisResult>;reviseMounted:(ticket:unknown)=>Promise<DentRevisionResult>}>;
export type MassifGenesisResult=DentGenesisResult;
export type MassifRevisionResult=DentRevisionResult;
export type IdentifiedMassifRepository=Readonly<{stage:'massif';profile:StorageProfile;lookup:(id:string)=>Promise<PairLookup>;list:()=>Promise<PairList>;exportExact:(row:SealedPair)=>Promise<string|null>;deriveDent:(ticket:unknown,prepared:unknown)=>Promise<MassifGenesisResult>;reviseMounted:(ticket:unknown)=>Promise<MassifRevisionResult>}>;
/** Exact first-commit provenance, not a row lookup or a general save permit.
 * These references are issued only by the actual outer committed ACK. */
export type CommittedDentGenesisInspection=Readonly<{repo:IdentifiedDentRepository;ticket:unknown;prepared:unknown;identity:Identity;row:SealedPair}>;
type CommittedGenesisState={view:CommittedDentGenesisInspection;current:()=>boolean;checking:boolean};
const committedGenesis=new WeakMap<object,CommittedGenesisState>();
function accessCommittedDentGenesis(result:unknown,ticket:unknown,prepared:unknown,repo:unknown,consume:boolean):CommittedDentGenesisInspection|null{
 if(typeof result!=='object'||result===null)return null;
 const state=committedGenesis.get(result);if(!state||state.checking)return null;
 const v=state.view;if(v.ticket!==ticket||v.prepared!==prepared||v.repo!==repo)return null;
 state.checking=true;
 try{
  if(!state.current()){committedGenesis.delete(result);return null;}
  if(consume)committedGenesis.delete(result);
  return v;
 }catch{committedGenesis.delete(result);return null;}finally{state.checking=false;}
}
export function inspectCommittedDentGenesis(result:unknown,ticket:unknown,prepared:unknown,repo:unknown):CommittedDentGenesisInspection|null{return accessCommittedDentGenesis(result,ticket,prepared,repo,false);}
/** Caller must independently re-read both routes before cut, inside the actual
 * source claim. Consumption does not release a slot or mount the target. */
export function consumeCommittedDentGenesis(result:unknown,ticket:unknown,prepared:unknown,repo:unknown):CommittedDentGenesisInspection|null{return accessCommittedDentGenesis(result,ticket,prepared,repo,true);}
type CommittedDentRevisionBase=Readonly<{repo:IdentifiedDentRepository;ticket:unknown;identity:Identity;previous:SealedPair;row:SealedPair;unchanged:boolean;sourceSession:ExpeditionSession;session:ExpeditionSession}>;
export type CommittedDentRevisionInspection=(CommittedDentRevisionBase&Readonly<{kind:'save';owner?:BorrowedIdentifiedDentOwner}>)|(CommittedDentRevisionBase&Readonly<{kind:'travel';owner:MountedIdentifiedDentOwner|BorrowedIdentifiedDentOwner;command:NativeDentTravel;unchanged:false}>);
const committedRevisions=new WeakMap<object,{view:CommittedDentRevisionInspection;current:()=>boolean;checking:boolean}>();
function accessCommittedDentRevision(result:unknown,ticket:unknown,repo:unknown,consume:boolean):CommittedDentRevisionInspection|null{
 if(typeof result!=='object'||result===null)return null;const state=committedRevisions.get(result);if(!state||state.checking||state.view.ticket!==ticket||state.view.repo!==repo)return null;
 state.checking=true;try{if(!state.current()){committedRevisions.delete(result);return null;}if(consume)committedRevisions.delete(result);return state.view;}catch{committedRevisions.delete(result);return null;}finally{state.checking=false;}
}
export function inspectCommittedDentRevision(result:unknown,ticket:unknown,repo:unknown):CommittedDentRevisionInspection|null{return accessCommittedDentRevision(result,ticket,repo,false);}
export function consumeCommittedDentRevision(result:unknown,ticket:unknown,repo:unknown):CommittedDentRevisionInspection|null{return accessCommittedDentRevision(result,ticket,repo,true);}
/** First Massif genesis, exact committed result object only. No stable lookup,
 * raw pair or unkeyed seal can mint a handoff. Consumption is provenance, not
 * source retirement, target installation, or gameplay authority. */
export type CommittedMassifGenesisInspection=Readonly<{repo:IdentifiedMassifRepository;ticket:unknown;prepared:unknown;identity:Identity;sourceIdentity:Identity;sourceRow:SealedPair;row:SealedPair}>;
const committedMassifGenesis=new WeakMap<object,{view:CommittedMassifGenesisInspection;current:()=>boolean;checking:boolean}>();
function accessCommittedMassifGenesis(result:unknown,ticket:unknown,prepared:unknown,repo:unknown,consume:boolean):CommittedMassifGenesisInspection|null{
 if(typeof result!=='object'||result===null)return null;const state=committedMassifGenesis.get(result);if(!state||state.checking||state.view.ticket!==ticket||state.view.prepared!==prepared||state.view.repo!==repo)return null;
 state.checking=true;try{if(!state.current()){committedMassifGenesis.delete(result);return null;}if(consume)committedMassifGenesis.delete(result);return state.view;}catch{committedMassifGenesis.delete(result);return null;}finally{state.checking=false;}
}
export function inspectCommittedMassifGenesis(result:unknown,ticket:unknown,prepared:unknown,repo:unknown):CommittedMassifGenesisInspection|null{return accessCommittedMassifGenesis(result,ticket,prepared,repo,false);}
export function consumeCommittedMassifGenesis(result:unknown,ticket:unknown,prepared:unknown,repo:unknown):CommittedMassifGenesisInspection|null{return accessCommittedMassifGenesis(result,ticket,prepared,repo,true);}
/** Actual mounted-save receipt; a public row or lookup cannot mint it. */
type CommittedMassifRevisionBase=Readonly<{repo:IdentifiedMassifRepository;ticket:unknown;identity:Identity;previous:SealedPair;row:SealedPair;unchanged:boolean;sourceSession:ExpeditionSession;session:ExpeditionSession;dentSourceRow:SealedPair}>;
export type CommittedMassifRevisionInspection=(CommittedMassifRevisionBase&Readonly<{kind:'save';owner:MountedIdentifiedMassifOwner|BorrowedIdentifiedMassifOwner}>)|(CommittedMassifRevisionBase&Readonly<{kind:'command';owner:MountedIdentifiedMassifOwner;command:NativeMassifTravel;unchanged:false}>)|(CommittedMassifRevisionBase&Readonly<{kind:'local';owner:MountedIdentifiedMassifOwner;command:MountedMassifRepairRevisionInspection['command']|MountedMassifCampRevisionInspection['command']|MountedMassifCapeRevisionInspection['command'];unchanged:false}>)|(CommittedMassifRevisionBase&Readonly<{kind:'borrow-return';owner:BorrowedIdentifiedMassifOwner;command:'enter-dent';unchanged:false}>);
const committedMassifRevisions=new WeakMap<object,{view:CommittedMassifRevisionInspection;current:()=>boolean;checking:boolean}>();
function accessCommittedMassifRevision(result:unknown,ticket:unknown,repo:unknown,consume:boolean):CommittedMassifRevisionInspection|null{
 if(typeof result!=='object'||result===null)return null;const state=committedMassifRevisions.get(result);if(!state||state.checking||state.view.ticket!==ticket||state.view.repo!==repo)return null;
 state.checking=true;try{if(!state.current()){committedMassifRevisions.delete(result);return null;}if(consume)committedMassifRevisions.delete(result);return state.view;}catch{committedMassifRevisions.delete(result);return null;}finally{state.checking=false;}
}
export function inspectCommittedMassifRevision(result:unknown,ticket:unknown,repo:unknown):CommittedMassifRevisionInspection|null{return accessCommittedMassifRevision(result,ticket,repo,false);}
export function consumeCommittedMassifRevision(result:unknown,ticket:unknown,repo:unknown):CommittedMassifRevisionInspection|null{return accessCommittedMassifRevision(result,ticket,repo,true);}
const dentRepos=new WeakMap<object,DriverInfo>(),massifRepos=new WeakMap<object,DriverInfo>();
export function isIdentifiedDentRepository(value:unknown):value is IdentifiedDentRepository{return typeof value==='object'&&value!==null&&dentRepos.has(value);}
export function isIdentifiedMassifRepository(value:unknown):value is IdentifiedMassifRepository{return typeof value==='object'&&value!==null&&massifRepos.has(value);}
/** Both route observations must use the same actual factory and profile, not
 * merely separately issued repositories with matching public labels. */
export function identifiedReposShareCatalogue(dent:unknown,massif:unknown):boolean{
 if(!isIdentifiedDentRepository(dent)||!isIdentifiedMassifRepository(massif))return false;
 const a=dentRepos.get(dent)!,b=massifRepos.get(massif)!;
 return a.factory!==undefined&&a.factory===b.factory&&a.profile===b.profile;
}
/** Copy admission must use the exact same genuine database factory/profile
 * for historical observations, source routes and the new Dent writer. */
export function identifiedDentCopyCatalogueMatches(dent:unknown,massif:unknown,factory:IDBFactory|undefined){return factory!==undefined&&isIdentifiedDentRepository(dent)&&identifiedReposShareCatalogue(dent,massif)&&dentRepos.get(dent)?.factory===factory;}
function observationRepo(info:DriverInfo,provider:ExpeditionCodecProvider){
 async function observe(adventureId:string):Promise<StorageUnknown|Absent|Preserve|{kind:'observed';row:SealedPair}>{
  let id:string;try{id=stageIdFor(adventureId,info.stage);}catch{return unknown('shape');}
  const origin='avent-'+adventureId,opened=await openRead(info);if(opened.kind!=='open')return opened;
  const found=await readTransaction<{byId:unknown;byOrigin:unknown}>(opened.db,info.ms,(store,record,fail)=>{
   let byId:unknown,byOrigin:unknown,first=false,second=false;
   const both=()=>{if(first&&second)record({byId,byOrigin});};
   const q=store.get(id),i=store.index(INDEX).get(origin);
   q.onerror=fail;i.onerror=fail;q.onsuccess=()=>{byId=q.result;first=true;both();};i.onsuccess=()=>{byOrigin=i.result;second=true;both();};
  });
  if(found.kind!=='read')return found;
  const {byId,byOrigin}=found.value;
  if(byId===undefined&&byOrigin===undefined)return absent;
  if(byId===undefined||byOrigin===undefined||!sameIdentifiedPair(byId,byOrigin))return preserve(Object.freeze({byId,byOrigin}),'collision');
  const row=snapshot(byId);if(!row||row.id!==id||row.origin!==origin)return preserve(opaqueSnapshot(byId),'identity');
  return {kind:'observed',row};
 }
 async function lookup(adventureId:string):Promise<PairLookup>{
  const result=await observe(adventureId);if(result.kind!=='observed')return result;
  // Internal Dent lookup path. The Massif factory below requires its own
  // strict chantier admission and exact final physical re-observation.
  if(info.stage==='massif')return preserve(result.row,'codec');
  return readIdentifiedDentPair(result.row,info.profile,provider);
 }
 async function list():Promise<PairList>{
  const opened=await openRead(info);if(opened.kind!=='open')return opened;
  const found=await readTransaction<unknown[]>(opened.db,info.ms,(store,record,fail)=>{const q=store.getAll();q.onerror=fail;q.onsuccess=()=>{if(Array.isArray(q.result))record(q.result);else fail();};});
  if(found.kind!=='read')return found;
  return Object.freeze({kind:'present',observations:Object.freeze(found.value.map(value=>snapshot(value)??opaqueSnapshot(value)))});
 }
 return {lookup,list,observe};
}
function driverInfo(driver:IdentifiedPairDriver,stage:AlpineKind):DriverInfo{
 const info=drivers.get(driver);if(!info||info.stage!==stage||driver.stage!==stage||info.profile!==driver.profile||info.name!==driver.name)throw Error('Catalogue non admis.');return info;
}
export function makeIdentifiedDentRepository(driver:IdentifiedPairDriver,provider:ExpeditionCodecProvider=legacyExpeditionCodec):IdentifiedDentRepository{
 const info=driverInfo(driver,'dent'),reads=observationRepo(info,provider);
 const repo:IdentifiedDentRepository=Object.freeze({stage:'dent' as const,profile:info.profile,lookup:reads.lookup,list:reads.list,
 /** A separate add-only branch from an explicitly qualified historical or
  * identified source. This result never issues the transfer mount receipt. */
 async copyDent(ticket:unknown):Promise<DentGenesisResult>{
  let attempted=false;const failure=(reason:Extract<DentGenesisResult,{kind:'refused'|'recovery'}>['reason']):DentGenesisResult=>Object.freeze({kind:attempted?'recovery':'refused',reason});
  try{
   const first=inspectDentCopy(ticket,repo);if(!first||!identifiedReposShareCatalogue(repo,first.massifRepo)||first.identity.stage!=='dent'||first.identity.parent?.relation!=='copy'||!first.current())return failure('authority');
   const {claim,lease,identity,raw,session,writerRef,massifRepo}=first;
   if(!claimBelongsToLease(claim,lease)||!claim.matches(identity.stageId,session,writerRef)||lease.slot()!==null||!sameIdentity(identityOf(session),identity))return failure('authority');
   let outerCurrent=()=>false;
   const done=await claim.run(async live=>{
    let receipt=first,revoked=false;const requires=expeditionNeedsJ6(raw);
    const authority=()=>{try{if(revoked||!live()||!claim.matches(identity.stageId,session,writerRef)||!lease.current()||lease.slot()!==null||!receipt.current()||!live()){revoked=true;return false;}return true;}catch{revoked=true;return false;}};
    const codec:ExpeditionCodecProvider=()=>{if(!authority())return {};const options=expeditionCodecOptions(provider);if(!authority()||requires&&options.j6LiveLabCodec!==true){revoked=true;return {};}return options;};
    const current=()=>authority()&&(!requires||codec().j6LiveLabCodec===true);outerCurrent=current;
    const verify=async()=>current()&&await receipt.verifySource(codec)&&current();
    if(!current())return failure('authority');const candidate=await prepareIdentifiedDentGenesis(raw,info.profile,codec);
    if(!candidate||!current())return failure('codec');
    const d=await reads.observe(identity.adventureId);if(!current())return failure('authority');if(d.kind!=='absent')return failure(d.kind==='unknown'?d.reason:'occupied');
    const m=await massifRepo.lookup(identity.adventureId);if(!current())return failure('authority');if(m.kind!=='absent')return failure(m.kind==='unknown'?m.reason:'occupied');
    if(!await verify())return failure('authority');const begun=beginDentCopy(ticket,repo);if(!begun)return failure('authority');attempted=true;receipt=begun;
    if(receipt!==first||!current())return failure('authority');
    const opened=await openGenesis(info,current);if(opened.kind!=='open')return failure(opened.kind==='unknown'?opened.reason:'error');
    if(!current()||!await verify()){close(opened.db);return failure('authority');}
    // Legacy storage has no shared lock/transaction with this database. The
    // exact observed source is checked as late as possible, then the two
    // target keys are CAS-tested in one add-only transaction. No old write.
    const wrote=await insertGenesis(opened.db,info,candidate,current);if(wrote.kind!=='inserted'){/* Read-only recovery observation; never infer a successful copy or retry add. */if(current())await reads.observe(identity.adventureId);return failure(wrote.reason);}
    if(!await verify())return failure('authority');const read=await reads.lookup(identity.adventureId);if(!current())return failure('authority');
    if(read.kind!=='stable'||!sameIdentifiedPair(read.row,candidate)||!sameIdentity(read.identity,identity))return failure(read.kind==='unknown'?read.reason:'codec');
    const sister=await massifRepo.lookup(identity.adventureId);if(!current()||sister.kind!=='absent')return failure(sister.kind==='unknown'?sister.reason:'occupied');
    if(!await verify())return failure('authority');const final=await reads.observe(identity.adventureId);if(!current()||final.kind!=='observed'||!sameIdentifiedPair(final.row,candidate))return failure(final.kind==='unknown'?final.reason:'authority');
    return Object.freeze({kind:'committed' as const,row:final.row});
   });
   if(done?.kind==='committed'&&!outerCurrent())return failure('authority');return done??failure('authority');
  }catch{return failure('error');}
 }, async deriveOrdinary(ticket:unknown,prepared:unknown):Promise<DentGenesisResult>{
  let attempted=false,confirmCurrent=()=>false;
  const failure=(reason:Extract<DentGenesisResult,{kind:'refused'|'recovery'}>['reason']):DentGenesisResult=>Object.freeze({kind:attempted?'recovery':'refused',reason});
  try{
   const inspection=inspectPreparedDentTransition(ticket,prepared);
   if(!inspection||inspection.dentRepo!==repo||inspection.profile!==info.profile||!identifiedReposShareCatalogue(repo,inspection.massifRepo)||!inspection.current())return failure('authority');
   const {owner,identity,raw,session,massifRepo}=inspection,claim=owner.claim;
   if(!claimBelongsToLease(claim,owner.lease)||!claim.current()||!owner.lease.current()||identity.stage!=='dent'||!sameIdentity(identityOf(session),identity))return failure('authority');
   const done=await claim.run(async live=>{
    let receipt=inspection,revoked=false;const requiresJ6=expeditionNeedsJ6(raw);
    // Stickily lose authority if any awaited phase, model callback, or live
    // claim no longer proves this exact prepared session and source.
    const source=()=>{try{if(revoked||!live()||!claim.current()||!owner.lease.current()||!receipt.current()||!live()||!claim.current()||!owner.lease.current()){revoked=true;return false;}return true;}catch{revoked=true;return false;}};
    const codec:ExpeditionCodecProvider=()=>{
     if(!source())return {};
     const options=expeditionCodecOptions(provider);
     if(!source()||(requiresJ6&&options.j6LiveLabCodec!==true)){revoked=true;return {};}
     return options;
    };
    const current=()=>source()&&(!requiresJ6||codec().j6LiveLabCodec===true);
    confirmCurrent=current;
    if(!current())return failure('authority');
    const candidate=await prepareIdentifiedDentGenesis(raw,info.profile,codec);
    if(!candidate||!current())return failure('codec');
    // Both genuine routes must be absent; old or opaque rows block new travel.
    const d=await reads.observe(identity.adventureId);
    if(!current())return failure('authority');
    if(d.kind!=='absent')return failure(d.kind==='unknown'?d.reason:'occupied');
    const m=await massifRepo.lookup(identity.adventureId);
    if(!current())return failure('authority');
    if(m.kind!=='absent')return failure(m.kind==='unknown'?m.reason:'occupied');
    // Begin is the irreversible source gate boundary, BEFORE even an IDB
    // initialization attempt; it cannot be replayed and does not permit thaw.
    const begun=beginPreparedDentCommit(ticket,prepared,repo);
    if(!begun)return failure('authority');
    attempted=true;receipt=begun;
    if(receipt.owner!==owner||receipt.session!==session||receipt.raw!==raw||receipt.dentRepo!==repo||receipt.massifRepo!==massifRepo||receipt.profile!==info.profile||!sameIdentity(receipt.identity,identity)||!current())return failure('authority');
    const opened=await openGenesis(info,current);
    if(opened.kind!=='open')return failure(opened.kind==='unknown'?opened.reason:'error');
    if(!current()){close(opened.db);return failure('authority');}
    const wrote=await insertGenesis(opened.db,info,candidate,current);
    if(wrote.kind!=='inserted')return failure(wrote.reason);
    if(!current())return failure('authority');
    // Re-read committed exact row, independently qualify native bytes and both
    // seals, and compare the unmodified physical row once more after SHA.
    const reread=await reads.observe(identity.adventureId);
    if(!current())return failure('authority');
    if(reread.kind!=='observed'||!sameIdentifiedPair(candidate,reread.row))return failure(reread.kind==='unknown'?reread.reason:'collision');
    const checked=await readIdentifiedDentPair(reread.row,info.profile,codec);
    if(!current()||checked.kind!=='stable'||!sameIdentifiedPair(checked.row,candidate))return failure('codec');
    const sister=await massifRepo.lookup(identity.adventureId);
    if(!current())return failure('authority');
    if(sister.kind!=='absent')return failure(sister.kind==='unknown'?sister.reason:'occupied');
    const final=await reads.observe(identity.adventureId);
    if(!current()||final.kind!=='observed'||!sameIdentifiedPair(final.row,candidate))return failure(final.kind==='unknown'?final.reason:'collision');
    return Object.freeze({kind:'committed' as const,row:final.row});
   });
   // The tracked job itself is another await: a still-live claim alone
   // cannot attest that the source/model/provider remained unchanged.
   if(done?.kind==='committed'){
    if(!confirmCurrent())return failure('authority');
    const view=Object.freeze({repo,ticket,prepared,identity,row:done.row});
    committedGenesis.set(done,{view,current:confirmCurrent,checking:false});
   }
   return done??failure('authority');
  }catch{return failure('error');}
 },async reviseMounted(ticket:unknown):Promise<DentRevisionResult>{
  let attempted=false,confirmCurrent=()=>false;
  const failure=(reason:Extract<DentRevisionResult,{kind:'refused'|'recovery'}>['reason']):DentRevisionResult=>Object.freeze({kind:attempted?'recovery':'refused',reason});
  try{
   const initial=inspectMountedDentSave(ticket);if(!initial||initial.repo!==repo||!identifiedReposShareCatalogue(repo,initial.massifRepo)||!initial.current())return failure('authority');
   // Detached exact old row before first await: never infer it from new backup.
   const expected=snapshot(initial.row);if(!expected)return failure('codec');
   const {claim,lease,identity,session,sourceSession,writerRef,raw,massifRepo}=initial;
   if(!claimBelongsToLease(claim,lease)||!claim.matches(identity.stageId,sourceSession,writerRef)||lease.slot()!==null||!sameIdentity(identityOf(sourceSession),identity)||!sameIdentity(identityOf(session),identity)||initial.kind==='save'&&session!==sourceSession||initial.kind==='travel'&&session===sourceSession)return failure('authority');
   const done=await claim.run(async live=>{
    let receipt=initial,revoked=false;const requiresJ6=[expected.primary,expected.backup,raw].some(expeditionNeedsJ6);
    const owner=(deep:boolean)=>{try{if(revoked||!live()||!claim.matches(identity.stageId,sourceSession,writerRef)||!lease.current()||lease.slot()!==null||!(deep?receipt.current():receipt.codecCurrent())||!live()||!claim.matches(identity.stageId,sourceSession,writerRef)||!lease.current()){revoked=true;return false;}return true;}catch{revoked=true;return false;}};
    const admission=(deep:boolean)=>{if(!owner(deep))return {};const options=expeditionCodecOptions(provider);if(!owner(deep)||(requiresJ6&&options.j6LiveLabCodec!==true)){revoked=true;return {};}return options;};
    // The shallow callback guard is only for pure immutable-byte codec work.
    // The actual async/physical authority edges all use deep current(), and
    // pure preparation/readback qualification is bracketed by those edges.
    const codec:ExpeditionCodecProvider=()=>admission(false);
    const current=()=>{admission(true);return !revoked;};
    // Per ONE genuine tracked save: immutable native bytes may be decoded
    // repeatedly for old/new pairs and physical readback. Only deterministic
    // qualification is reused, never a storage observation, ACK or readiness.
    // These sessions never leave the private preparation/readback. A complete
    // exact native witness is required for every cache hit, including facts
    // omitted from canonical bytes. All provider invocations still pass the
    // actual guarded adapter supplied by the internal pure qualification.
    const decoded=new Map<string,Readonly<{j6:boolean;read:Extract<NativeDentRead,{kind:'composite'|'legacy'}>;identity:Identity|null;facts:()=>boolean}>>();
    const invalid=():NativeDentRead=>({kind:'invalid'});
    const decode:NativeDentDecoder=(bytes,guardedProvider)=>{
     try{
      if(revoked)return invalid();
      const before=expeditionCodecOptions(guardedProvider).j6LiveLabCodec===true;
      if(revoked||expeditionNeedsJ6(bytes)&&!before){revoked=true;return invalid();}
      const hit=decoded.get(bytes);
      if(hit&&hit.j6===before){
       if(!hit.facts()||identityOf(hit.read.session)!==hit.identity){revoked=true;return invalid();}
       const after=expeditionCodecOptions(guardedProvider).j6LiveLabCodec===true;
       if(revoked||before!==after||!hit.facts()||identityOf(hit.read.session)!==hit.identity){revoked=true;return invalid();}
       return hit.read;
      }
      const read=readIdentifiedDentSave(bytes,guardedProvider);
      if(read.kind!=='composite'){
       const after=expeditionCodecOptions(guardedProvider).j6LiveLabCodec===true;
       if(revoked||before!==after){revoked=true;return invalid();}return read;
      }
      const identity=identityOf(read.session),facts=captureFrozenNativeFacts(read.session);
      const after=expeditionCodecOptions(guardedProvider).j6LiveLabCodec===true;
      if(revoked||before!==after||!identity||identityOf(read.session)!==identity||facts&&!facts()){revoked=true;return invalid();}
      // Unsupported native graphs retain the full original decoding route;
      // they never receive a private memo witness or hit.
      if(!facts)return read;
      const qualified=Object.freeze({kind:read.kind,session:read.session});decoded.set(bytes,Object.freeze({j6:before,read:qualified,identity,facts}));
      return qualified;
     }catch{revoked=true;return invalid();}
    };
    try{
    confirmCurrent=current;
    if(!current())return failure('authority');
    const candidate=initial.kind==='travel'?await prepareIdentifiedDentTravelRevision(expected,initial.sourceRaw,raw,initial.command,info.profile,codec):await prepareDentRevision(expected,raw,info.profile,codec,decode);
    if(!candidate||initial.kind==='travel'&&candidate.unchanged||!current())return failure('codec');
    const prior=await reads.observe(identity.adventureId);
    if(!current())return failure('authority');
    if(prior.kind!=='observed'||!sameIdentifiedPair(expected,prior.row))return failure(prior.kind==='unknown'?prior.reason:'collision');
    const sister=await massifRepo.lookup(identity.adventureId);
    if(!current())return failure('authority');if(sister.kind!=='absent')return failure(sister.kind==='unknown'?sister.reason:'occupied');
    const begun=beginMountedDentSave(ticket,repo);if(!begun)return failure('authority');attempted=true;receipt=begun;
    if(receipt!==initial||!current())return failure('authority');
    const opened=await openRead(info);if(opened.kind!=='open')return failure(opened.kind==='unknown'?opened.reason:'collision');
    if(!current()){close(opened.db);return failure('authority');}
    const wrote=await reviseExisting(opened.db,info,expected,candidate,current);if(wrote.kind!=='revised')return failure(wrote.reason);
    if(!current())return failure('authority');const reread=await reads.observe(identity.adventureId);
    if(!current()||reread.kind!=='observed'||!sameIdentifiedPair(candidate.row,reread.row))return failure(reread.kind==='unknown'?reread.reason:'collision');
    const qualified=await qualifyIdentifiedDentPair(reread.row,info.profile,codec,decode);
    if(!current()||qualified.kind!=='stable'||!sameIdentifiedPair(qualified.row,candidate.row))return failure('codec');
    const m=await massifRepo.lookup(identity.adventureId);if(!current()||m.kind!=='absent')return failure(m.kind==='unknown'?m.reason:'occupied');
    const final=await reads.observe(identity.adventureId);if(!current()||final.kind!=='observed'||!sameIdentifiedPair(final.row,candidate.row))return failure(final.kind==='unknown'?final.reason:'collision');
    return Object.freeze({kind:'committed' as const,row:final.row,unchanged:candidate.unchanged});
    }finally{decoded.clear();}
   });
   if(done?.kind==='committed'){
    if(!confirmCurrent())return failure('authority');const common={repo,ticket,identity,previous:expected,row:done.row,sourceSession,session};const view:CommittedDentRevisionInspection=initial.kind==='travel'?Object.freeze({...common,kind:'travel',owner:initial.owner,command:initial.command,unchanged:false}):Object.freeze({...common,kind:'save',owner:initial.owner,unchanged:done.unchanged});committedRevisions.set(done,{view,current:confirmCurrent,checking:false});
   }
   return done??failure('authority');
  }catch{return failure('error');}
 },async exportExact(observed:SealedPair):Promise<string|null>{
  try{const row=snapshot(observed);if(!row)return null;const p=parseIdentityEnvelope(row.primary,'dent');if(p.kind!=='identified')return null;
   const result=await reads.lookup(p.identity.adventureId);if(result.kind!=='stable'||!sameIdentifiedPair(row,result.row)||!expeditionCodecCurrent(provider,row.primary,row.backup))return null;
   const reread=await reads.observe(p.identity.adventureId);
   if(reread.kind!=='observed'||!sameIdentifiedPair(result.row,reread.row)||!expeditionCodecCurrent(provider,row.primary,row.backup))return null;
   return JSON.stringify({format:pairFormat(info.profile,'dent'),record:reread.row});
  }catch{return null;}
 }});dentRepos.set(repo,info);return repo;
}
export function makeIdentifiedMassifRepository(driver:IdentifiedPairDriver,provider:ExpeditionCodecProvider=legacyExpeditionCodec):IdentifiedMassifRepository{
 const info=driverInfo(driver,'massif'),reads=observationRepo(info,provider);
 async function qualify(adventureId:string,expected?:SealedPair,codec:ExpeditionCodecProvider=provider):Promise<PairLookup>{
  const observed=await reads.observe(adventureId);if(observed.kind!=='observed')return observed;
  if(expected&&!sameIdentifiedPair(expected,observed.row))return preserve(observed.row,'collision');
  const row=observed.row,admission=candidateAdmission(codec,row.primary,row.backup);
  const checked=await readIdentifiedMassifPair(row,info.profile,admission.codec);if(checked.kind!=='stable')return checked;
  if(!admission.current())return preserve(row,'codec');
  const final=await reads.observe(adventureId);if(final.kind==='unknown')return final;
  if(final.kind!=='observed'||!sameIdentifiedPair(final.row,row))return preserve(Object.freeze({previous:row,current:final.kind==='observed'?final.row:final.kind==='preserve'?final.observed:null}),'collision');
  if(!admission.current())return preserve(row,'codec');
  return checked;
 }
 const repo:IdentifiedMassifRepository=Object.freeze({stage:'massif' as const,profile:info.profile,lookup:(id:string)=>qualify(id),list:reads.list,
  async deriveDent(ticket:unknown,prepared:unknown):Promise<MassifGenesisResult>{
   let attempted=false,confirmCurrent=()=>false;
   const failure=(reason:Extract<MassifGenesisResult,{kind:'refused'|'recovery'}>['reason']):MassifGenesisResult=>Object.freeze({kind:attempted?'recovery':'refused',reason});
   try{
    const initial=inspectPreparedMassifTransition(ticket,prepared);
    if(!initial||initial.massifRepo!==repo||initial.profile!==info.profile||!identifiedReposShareCatalogue(initial.dentRepo,repo)||!initial.current())return failure('authority');
    const {owner,claim,lease,writerRef,identity,sourceIdentity,source:sourceRow,raw,session,dentRepo}=initial;
    // Exact detached acknowledged source before any target async work, never
    // infer the parent from seed, target raw, or just a primary seal digest.
    const expected=snapshot(sourceRow);if(!expected)return failure('codec');
    if(owner.repo!==dentRepo||owner.massifRepo!==repo||owner.claim!==claim||owner.lease!==lease||owner.writerRef!==writerRef||owner.row!==sourceRow||!sameIdentity(owner.identity,sourceIdentity)||!sameIdentity(identityOf(owner.session),sourceIdentity)||!claimBelongsToLease(claim,lease)||!claim.matches(sourceIdentity.stageId,owner.session,writerRef)||lease.slot()!==null||!lease.current()||sourceIdentity.stage!=='dent'||identity.stage!=='massif'||identity.adventureId!==sourceIdentity.adventureId||identity.stageId!==stageIdFor(sourceIdentity.adventureId,'massif')||!sameIdentity(identityOf(session),identity))return failure('authority');
    const prior=parseIdentityEnvelope(expected.primary,'dent'),target=parseIdentityEnvelope(raw,'massif');
    if(prior.kind!=='identified'||target.kind!=='identified'||!sameIdentity(prior.identity,sourceIdentity)||!sameIdentity(target.identity,identity)||expected.id!==sourceIdentity.stageId||expected.origin!=='avent-'+sourceIdentity.adventureId||JSON.parse(prior.payload).prior!==JSON.parse(target.payload).prior)return failure('codec');
    const done=await claim.run(async live=>{
     let receipt=initial,revoked=false;const requiresJ6=[expected.primary,expected.backup,raw].some(expeditionNeedsJ6);
     const source=(deep:boolean)=>{try{
      const exact=()=>!revoked&&live()&&claim.matches(sourceIdentity.stageId,owner.session,writerRef)&&lease.current()&&lease.slot()===null&&owner.row===sourceRow&&sameIdentity(identityOf(owner.session),sourceIdentity);
      if(!exact()||!(deep?receipt.current():receipt.codecCurrent())||!exact()){revoked=true;return false;}return true;
     }catch{revoked=true;return false;}};
     const admission=(deep:boolean)=>{if(!source(deep))return {};const options=expeditionCodecOptions(provider);if(!source(deep)||(requiresJ6&&options.j6LiveLabCodec!==true)){revoked=true;return {};}return options;};
     const codec:ExpeditionCodecProvider=()=>admission(false),current=()=>{admission(true);return !revoked;};confirmCurrent=current;
     // Exact native source lookup + independent both-key physical reread via
     // the genuine issued Dent repository. This read-only export is evidence,
     // not authority, and never mutates the selected source or historical DB.
     const exactSource=async()=>{try{
      if(!current())return false;const exported=await dentRepo.exportExact(expected);
      if(!current()||exported===null)return false;
      const parsed=JSON.parse(exported);return parsed?.format===pairFormat(info.profile,'dent')&&sameIdentifiedPair(parsed.record,expected);
     }catch{return false;}};
     if(!await exactSource())return failure('collision');
     const proof=await proofOfSealed(expected,'primary');if(!current())return failure('authority');
     const parentIdentity:Identity={adventureId:sourceIdentity.adventureId,stage:'massif',stageId:stageIdFor(sourceIdentity.adventureId,'massif'),parent:{relation:'massif',adventureId:sourceIdentity.adventureId,stageId:sourceIdentity.stageId,evidence:proof}};
     if(!sameIdentity(parentIdentity,identity))return failure('codec');
     const id=identity.stageId,origin='avent-'+identity.adventureId;
     const seal=await computeIdentifiedPairSeal(info.profile,'massif',id,origin,1,null,raw);if(!current())return failure('authority');
     const candidate:SealedPair=Object.freeze({schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal});
     const qualified=await readIdentifiedMassifPair(candidate,info.profile,codec);
     if(!current()||qualified.kind!=='stable'||!sameIdentifiedPair(qualified.row,candidate)||!sameIdentity(qualified.identity,identity))return failure('codec');
     const priorTarget=await reads.observe(identity.adventureId);if(!current())return failure('authority');
     if(priorTarget.kind!=='absent')return failure(priorTarget.kind==='unknown'?priorTarget.reason:'occupied');
     if(!await exactSource())return failure('collision');
     // This genuine one-shot mark precedes even opening/initializing the target.
     const begun=beginPreparedMassifCommit(ticket,prepared,repo);if(!begun)return failure('authority');attempted=true;receipt=begun;
     if(receipt!==initial||!current())return failure('authority');
     const opened=await openGenesis(info,current);if(opened.kind!=='open')return failure(opened.kind==='unknown'?opened.reason:'error');
     if(!current()){close(opened.db);return failure('authority');}
     if(!await exactSource()){close(opened.db);return failure('collision');}
     const wrote=await insertGenesis(opened.db,info,candidate,current);if(wrote.kind!=='inserted')return failure(wrote.reason);
     if(!current())return failure('authority');
     const observed=await reads.observe(identity.adventureId);if(!current()||observed.kind!=='observed'||!sameIdentifiedPair(observed.row,candidate))return failure(observed.kind==='unknown'?observed.reason:'collision');
     const verified=await readIdentifiedMassifPair(observed.row,info.profile,codec);
     if(!current()||verified.kind!=='stable'||!sameIdentifiedPair(verified.row,candidate)||!sameIdentity(verified.identity,identity))return failure('codec');
     if(!await exactSource())return failure('collision');
     const final=await reads.observe(identity.adventureId);if(!current()||final.kind!=='observed'||!sameIdentifiedPair(final.row,candidate))return failure(final.kind==='unknown'?final.reason:'collision');
     return Object.freeze({kind:'committed' as const,row:final.row});
    });
    // Tracked-job completion is itself an await. Never mint an ACK when
    // actual source/candidate/model/provider departed in its final window.
    if(done?.kind==='committed'){
     if(!confirmCurrent())return failure('authority');
     committedMassifGenesis.set(done,{view:Object.freeze({repo,ticket,prepared,identity,sourceIdentity,sourceRow:expected,row:done.row}),current:confirmCurrent,checking:false});
    }
    return done??failure('authority');
   }catch{return failure('error');}
  },async reviseMounted(ticket:unknown):Promise<MassifRevisionResult>{
   let attempted=false,confirmCurrent=()=>false;
   const failure=(reason:Extract<MassifRevisionResult,{kind:'refused'|'recovery'}>['reason']):MassifRevisionResult=>Object.freeze({kind:attempted?'recovery':'refused',reason});
   try{
    const initial=inspectMountedMassifRevision(ticket);
    if(!initial||(initial.kind!=='save'&&initial.kind!=='command'&&initial.kind!=='borrow-return'&&(initial.kind!=='local'||initial.command.kind!=='repair-chantier'&&initial.command.kind!=='place-toit'&&initial.command.kind!=='place-feu'&&initial.command.kind!=='craft-cape'))||initial.kind==='borrow-return'&&initial.command!=='enter-dent'||initial.repo!==repo||!identifiedReposShareCatalogue(initial.dentRepo,repo)||!initial.current())return failure('authority');
    const {owner,claim,lease,writerRef,identity,row,raw,sourceRaw,session,sourceSession,dentRepo,dentSourceRow}=initial;
    // Freeze both actual historical rows before any asynchronous operation.
    const expected=snapshot(row),historical=snapshot(dentSourceRow);
    if(!expected||!historical)return failure('codec');
    // A genuine same-subject save and a genuine detached typed command are
    // distinct capabilities. Both retain the actual source claim until ACK;
    // the detached candidate never acquires that claim in the writer.
    if(initial.kind==='save'?(sourceSession!==session||sourceRaw!==raw):(sourceSession===session||sourceRaw===raw||raw===expected.primary))return failure('authority');
    if(owner.repo!==repo||owner.dentRepo!==dentRepo||owner.session!==sourceSession||owner.claim!==claim||owner.lease!==lease||owner.writerRef!==writerRef||owner.row!==row||!sameIdentity(owner.identity,identity)||!claimBelongsToLease(claim,lease)||!claim.matches(identity.stageId,sourceSession,writerRef)||lease.slot()!==null||!lease.current()||identity.stage!=='massif'||!sameIdentity(identityOf(sourceSession),identity)||sourceSession!==session&&!sameIdentity(identityOf(session),identity))return failure('authority');
    const prior=parseIdentityEnvelope(historical.primary,'dent'),target=parseIdentityEnvelope(raw,'massif');
    if(prior.kind!=='identified'||target.kind!=='identified'||!sameIdentity(target.identity,identity)||prior.identity.adventureId!==identity.adventureId||historical.id!==prior.identity.stageId||historical.origin!=='avent-'+identity.adventureId)return failure('codec');
    const done=await claim.run(async live=>{
     let receipt=initial,revoked=false;const requiresJ6=[expected.primary,expected.backup,historical.primary,historical.backup,raw,...(initial.kind!=='save'?[sourceRaw]:[])].some(expeditionNeedsJ6);
     const source=(deep:boolean)=>{try{
      const exact=()=>!revoked&&live()&&claim.matches(identity.stageId,sourceSession,writerRef)&&lease.current()&&lease.slot()===null&&owner.row===row&&owner.session===sourceSession&&sameIdentity(identityOf(sourceSession),identity)&&(sourceSession===session||sameIdentity(identityOf(session),identity));
      if(!exact()||!(deep?receipt.current():receipt.codecCurrent())||!exact()){revoked=true;return false;}return true;
     }catch{revoked=true;return false;}};
     const admission=(deep:boolean)=>{if(!source(deep))return {};const options=expeditionCodecOptions(provider);if(!source(deep)||(requiresJ6&&options.j6LiveLabCodec!==true)){revoked=true;return {};}return options;};
     const codec:ExpeditionCodecProvider=()=>admission(false),current=()=>{admission(true);return !revoked;};confirmCurrent=current;
     const exactDent=async()=>{try{
      if(!current())return false;const exported=await dentRepo.exportExact(historical);
      if(!current()||exported===null)return false;
      const parsed=JSON.parse(exported);return parsed?.format===pairFormat(info.profile,'dent')&&sameIdentifiedPair(parsed.record,historical);
     }catch{return false;}};
     if(!await exactDent())return failure('collision');
     const proof=await proofOfSealed(historical,'primary');if(!current())return failure('authority');
     const parentIdentity:Identity={adventureId:prior.identity.adventureId,stage:'massif',stageId:stageIdFor(prior.identity.adventureId,'massif'),parent:{relation:'massif',adventureId:prior.identity.adventureId,stageId:prior.identity.stageId,evidence:proof}};
     if(!sameIdentity(parentIdentity,identity))return failure('codec');
     const candidate=initial.kind==='save'?await prepareIdentifiedMassifRevision(expected,raw,info.profile,codec):
      initial.kind==='command'||initial.kind==='borrow-return'?await prepareIdentifiedMassifTravelRevision(expected,sourceRaw,raw,initial.command,info.profile,codec):
      await prepareIdentifiedMassifLocalRevision(expected,sourceRaw,raw,initial.command,info.profile,codec);
     if(!candidate||(initial.kind!=='save'&&candidate.unchanged)||!current())return failure('codec');
     const observed=await reads.observe(identity.adventureId);
     if(!current()||observed.kind!=='observed'||!sameIdentifiedPair(expected,observed.row))return failure(observed.kind==='unknown'?observed.reason:'collision');
     if(!await exactDent())return failure('collision');
     const begun=beginMountedMassifRevision(ticket,repo);if(!begun)return failure('authority');attempted=true;receipt=begun;
     if(receipt!==initial||!current())return failure('authority');
     const opened=await openRead(info);if(opened.kind!=='open')return failure(opened.kind==='unknown'?opened.reason:'collision');
     if(!current()){close(opened.db);return failure('authority');}
     if(!await exactDent()){close(opened.db);return failure('collision');}
     const wrote=await reviseExisting(opened.db,info,expected,candidate,current);if(wrote.kind!=='revised')return failure(wrote.reason);
     if(!current())return failure('authority');
     const reread=await reads.observe(identity.adventureId);if(!current()||reread.kind!=='observed'||!sameIdentifiedPair(candidate.row,reread.row))return failure(reread.kind==='unknown'?reread.reason:'collision');
     const qualified=await readIdentifiedMassifPair(reread.row,info.profile,codec);
     if(!current()||qualified.kind!=='stable'||!sameIdentifiedPair(qualified.row,candidate.row)||!sameIdentity(qualified.identity,identity))return failure('codec');
     if(!await exactDent())return failure('collision');
     const final=await reads.observe(identity.adventureId);if(!current()||final.kind!=='observed'||!sameIdentifiedPair(final.row,candidate.row))return failure(final.kind==='unknown'?final.reason:'collision');
     return Object.freeze({kind:'committed' as const,row:final.row,unchanged:candidate.unchanged});
    });
    if(done?.kind==='committed'){
     if(!confirmCurrent())return failure('authority');
     const base={repo,ticket,identity,previous:expected,row:done.row,unchanged:done.unchanged,owner,sourceSession,session,dentSourceRow:historical};
     const view:CommittedMassifRevisionInspection|null=initial.kind==='save'?Object.freeze({kind:'save',...base,owner:initial.owner}):done.unchanged?null:
      initial.kind==='borrow-return'?Object.freeze({kind:'borrow-return',...base,owner:initial.owner,command:initial.command,unchanged:false}):
      initial.kind==='command'?Object.freeze({kind:'command',...base,owner:initial.owner,command:initial.command,unchanged:false}):
      Object.freeze({kind:'local',...base,owner:initial.owner,command:initial.command,unchanged:false});
     if(!view)return failure('codec');
     committedMassifRevisions.set(done,{view,current:confirmCurrent,checking:false});
    }
    return done??failure('authority');
   }catch{return failure('error');}
  },async exportExact(observed:SealedPair):Promise<string|null>{
   try{const row=snapshot(observed);if(!row)return null;const p=parseIdentityEnvelope(row.primary,'massif');if(p.kind!=='identified')return null;
    const admission=candidateAdmission(provider,row.primary,row.backup);
    const result=await qualify(p.identity.adventureId,row,admission.codec);if(result.kind!=='stable'||!sameIdentifiedPair(result.row,row)||!admission.current())return null;
    const final=await reads.observe(p.identity.adventureId);
    if(final.kind!=='observed'||!sameIdentifiedPair(final.row,row)||!admission.current())return null;
    return JSON.stringify({format:pairFormat(info.profile,'massif'),record:final.row});
   }catch{return null;}
  }});massifRepos.set(repo,info);return repo;
}
