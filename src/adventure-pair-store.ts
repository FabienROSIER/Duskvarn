/** Identified catalogue, A0c2a: read-only observation and unkeyed pair integrity.
 * No write/admission/owner API. A stable observation is never a gameplay claim. */
import {catalogueDatabase,type AlpineKind,type StorageProfile,type StorageUnknown} from './adventure-storage.ts';
import {stageIdFor,parseIdentityEnvelope,type Identity,OUTER_COMPOSITE_MAX,PAIR_12_MAX} from './adventure-identity.ts';
import {readIdentifiedDentSave,identityOf,sameIdentity} from './adventure-codec.ts';
import {expeditionCodecCurrent,expeditionCodecOptions,expeditionNeedsJ6,expeditionJ6Forward,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import type {ExpeditionSession} from './expedition-session.ts';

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
export async function readIdentifiedDentPair(observed:unknown,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<Stable|Preserve>{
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
  const newer=readIdentifiedDentSave(primary,provider),older=readIdentifiedDentSave(backup,provider);
  if(newer.kind!=='composite'||older.kind!=='composite'||!sameIdentity(identityOf(newer.session),pi.identity)||!sameIdentity(identityOf(older.session),bi.identity))return preserve(row,'codec');
  if(!forward(older.session,newer.session))return preserve(row,'forward');
  if(!expeditionCodecCurrent(provider,primary,backup))return preserve(row,'codec');
  return Object.freeze({kind:'stable',row,identity:pi.identity,session:newer.session});
 }catch{return preserve(row??opaqueSnapshot(observed),'codec');}
}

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
export async function prepareIdentifiedDentRevision(observed:unknown,nextRaw:string,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<PreparedDentRevision|null>{
 try{
  const expected=snapshot(observed);if(!expected)return null;
  const next=parseIdentityEnvelope(nextRaw,'dent');if(next.kind!=='identified')return null;
  const admission=candidateAdmission(provider,expected.primary,expected.backup,nextRaw);
  const old=await readIdentifiedDentPair(expected,profile,admission.codec);
  if(old.kind!=='stable'||!sameIdentifiedPair(expected,old.row)||!sameIdentity(old.identity,next.identity)||!admission.current())return null;
  // Match historical write refusal at exhausted revision; read/export remain available.
  if(expected.revision>=Number.MAX_SAFE_INTEGER)return null;
  // Byte-identical no-op is requalified, never re-sealed or incremented.
  if(nextRaw===expected.primary)return Object.freeze({row:expected,unchanged:true});
  const native=readIdentifiedDentSave(nextRaw,admission.codec);
  if(native.kind!=='composite'||!sameIdentity(identityOf(native.session),old.identity)||!forward(old.session,native.session)||!admission.current())return null;
  const r=expected.revision+1,seal=await computeIdentifiedPairSeal(profile,'dent',expected.id,expected.origin,r,expected.primarySeal.digest,nextRaw);
  if(!admission.current())return null;
  const candidate:SealedPair=Object.freeze({schema:1,id:expected.id,origin:expected.origin,revision:r,primary:nextRaw,backup:expected.primary,primarySeal:seal,backupSeal:expected.primarySeal});
  const checked=await readIdentifiedDentPair(candidate,profile,admission.codec);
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

export type IdentifiedDentRepository=Readonly<{stage:'dent';profile:StorageProfile;lookup:(id:string)=>Promise<PairLookup>;list:()=>Promise<PairList>;exportExact:(row:SealedPair)=>Promise<string|null>}>;
export type IdentifiedMassifRepository=Readonly<{stage:'massif';profile:StorageProfile;lookup:(id:string)=>Promise<PairLookup>;list:()=>Promise<PairList>}>;
const dentRepos=new WeakSet<object>();
export function isIdentifiedDentRepository(value:unknown):value is IdentifiedDentRepository{return typeof value==='object'&&value!==null&&dentRepos.has(value);}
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
  // Massif native identified readers are deliberately unavailable until A0d.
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
 const repo=Object.freeze({stage:'dent' as const,profile:info.profile,lookup:reads.lookup,list:reads.list,async exportExact(observed:SealedPair):Promise<string|null>{
  try{const row=snapshot(observed);if(!row)return null;const p=parseIdentityEnvelope(row.primary,'dent');if(p.kind!=='identified')return null;
   const result=await reads.lookup(p.identity.adventureId);if(result.kind!=='stable'||!sameIdentifiedPair(row,result.row)||!expeditionCodecCurrent(provider,row.primary,row.backup))return null;
   const reread=await reads.observe(p.identity.adventureId);
   if(reread.kind!=='observed'||!sameIdentifiedPair(result.row,reread.row)||!expeditionCodecCurrent(provider,row.primary,row.backup))return null;
   return JSON.stringify({format:pairFormat(info.profile,'dent'),record:reread.row});
  }catch{return null;}
 }});dentRepos.add(repo);return repo;
}
export function makeIdentifiedMassifRepository(driver:IdentifiedPairDriver):IdentifiedMassifRepository{
 const info=driverInfo(driver,'massif'),reads=observationRepo(info,legacyExpeditionCodec);return Object.freeze({stage:'massif',profile:info.profile,lookup:reads.lookup,list:reads.list});
}
