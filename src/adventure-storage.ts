/** A0b3: names, historical read-only observations and immutable file archive.
 * No native codec, owner, migration, gameplay, or authority to promote an import. */
import {OUTER_ORDINARY_MAX} from './adventure-identity.ts';
export type StorageProfile='production'|'j6-lab';
export type StorageNamespace='legacy'|'identified';
export type AlpineKind='dent'|'massif';
export type OrdinaryArchiveFormat='ordinary'|'ordinary-identified';
export type ArchiveFormat=OrdinaryArchiveFormat|AlpineKind;
type Slot='1'|'2'|'3';
export type SlotAddress=Readonly<{namespace:StorageNamespace;profile:StorageProfile;slot:Slot;primary:string;backup:string}>;
export type StorageUnknown={kind:'unknown';reason:'blocked'|'error'|'timeout'|'shape'|'collision'|'unavailable'};
type Absent={kind:'absent'};
const unknown=(reason:StorageUnknown['reason']):StorageUnknown=>({kind:'unknown',reason});
const isProfile=(p:unknown):p is StorageProfile=>p==='production'||p==='j6-lab';
const isNamespace=(n:unknown):n is StorageNamespace=>n==='legacy'||n==='identified';
const isSlot=(s:unknown):s is Slot=>s==='1'||s==='2'||s==='3';
const isAlpine=(k:unknown):k is AlpineKind=>k==='dent'||k==='massif';
const isFormat=(f:unknown):f is ArchiveFormat=>f==='ordinary'||f==='ordinary-identified'||isAlpine(f);
export function slotAddress(namespace:StorageNamespace,profile:StorageProfile,slot:string):SlotAddress|null{
  if(!isNamespace(namespace)||!isProfile(profile)||!isSlot(slot))return null;
  const prefix=namespace==='legacy'?(profile==='production'?'duskvarn-v1-':'duskvarn-j6-lab-v2-'):
    (profile==='production'?'duskvarn-identity-v1-':'duskvarn-identity-j6-lab-v1-');
  const primary=prefix+slot;
  return Object.freeze({namespace,profile,slot,primary,backup:primary+'-backup'});
}
/** A read failure cannot authorize a writer to claim an allegedly free slot.
 * Observation only: even two successful getItem calls are not an atomic snapshot. */
export function readSlotAddress(storage:Pick<Storage,'getItem'>,address:SlotAddress):StorageUnknown|{kind:'observed';primary:string|null;backup:string|null}{
  try{
    const expected=slotAddress(address.namespace,address.profile,address.slot);
    if(!expected||expected.primary!==address.primary||expected.backup!==address.backup)return unknown('shape');
    const primary=storage.getItem(expected.primary),backup=storage.getItem(expected.backup);
    if((primary!==null&&typeof primary!=='string')||(backup!==null&&typeof backup!=='string'))return unknown('shape');
    return {kind:'observed',primary,backup};
  }catch{return unknown('error');}
}
/** The historic Dent and Massif Chantier names in .144 were shared by its
 * public and experimental callers; do not invent historical namespace isolation. */
export function catalogueDatabase(namespace:StorageNamespace,kind:AlpineKind,profile:StorageProfile):string|null{
  if(!isNamespace(namespace)||!isProfile(profile)||!isAlpine(kind))return null;
  if(namespace==='legacy')return kind==='dent'?'duskvarn-lab-native-dent-v11':'duskvarn-lab-native-massif-chantier-v11';
  return 'duskvarn-identity-'+(profile==='j6-lab'?'j6-lab-':'')+kind+'-v1';
}
export function archiveDatabase(profile:StorageProfile):string|null{
  if(!isProfile(profile))return null;
  return 'duskvarn-identity-'+(profile==='j6-lab'?'j6-lab-':'')+'legacy-archive-v1';
}
const DEFAULT_TIMEOUT=5000;
const timeoutValid=(ms:number)=>Number.isSafeInteger(ms)&&ms>0&&ms<=60_000;
const HISTORIC_STORE='carnets',ARCHIVE_STORE='archives';
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const ownKeys=(x:Record<string,unknown>,keys:readonly string[])=>Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9-]{1,72}$/.test(id);
const validDigest=(hash:unknown):hash is string=>typeof hash==='string'&&/^[0-9a-f]{64}$/.test(hash);
const revision=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=1;
function sealShape(s:unknown):s is {revision:number;parent:string|null;digest:string}{
  return object(s)&&ownKeys(s,['revision','parent','digest'])&&revision(s.revision)&&
    validDigest(s.digest)&&(s.revision===1?s.parent===null:validDigest(s.parent));
}
/** Shape is NOT seal verification or native qualification. Opaque entries
 * remain visible, including unrecognized metadata or corruption. */
function historicalShape(row:unknown,kind:AlpineKind):boolean{
  if(!object(row)||!ownKeys(row,['id','origin','schema','revision','primary','backup','primarySeal','backupSeal'])||
    !validId(row.id)||typeof row.origin!=='string'||row.schema!==1||!revision(row.revision)||
    typeof row.primary!=='string'||typeof row.backup!=='string'||!sealShape(row.primarySeal)||!sealShape(row.backupSeal))return false;
  if(!(kind==='dent'?/^(?:legacy-[123]|moulin-[a-z0-9-]{1,72})$/.test(row.origin):/^dent-[a-z0-9-]{1,72}$/.test(row.origin)))return false;
  const p=row.primarySeal,b=row.backupSeal,r=row.revision;
  return p.revision===r&&b.revision===(r===1?1:r-1)&&
    (r===1?row.primary===row.backup&&p.digest===b.digest&&p.parent===b.parent:p.parent===b.digest);
}
type OpenResult=StorageUnknown|Absent|{kind:'open';db:IDBDatabase};
function close(db:IDBDatabase|undefined){try{db?.close()}catch{/* best effort, no success inferred */}}
/** Read-only historical and archive lookup never create a missing store.
 * IDB has no cancellable open; discard late success and abort late upgrades. */
function openDatabase(factory:IDBFactory|undefined,name:string,createArchive:boolean,ms:number):Promise<OpenResult>{
  if(!factory||!timeoutValid(ms))return Promise.resolve(unknown('unavailable'));
  return new Promise(resolve=>{
    let terminal=false,absentAbort=false,request:IDBOpenDBRequest;
    const finish=(value:OpenResult)=>{
      if(terminal)return;terminal=true;clearTimeout(timer);resolve(value);
    };
    const timer=setTimeout(()=>finish(unknown('timeout')),ms);
    try{
      request=createArchive?factory.open(name,1):factory.open(name);
      request.onblocked=()=>finish(unknown('blocked'));
      request.onupgradeneeded=e=>{
        const tx=request.transaction;
        // Never upgrade historical DB or a lookup, even after timeout.
        // Only the archive writer may create its own v1 from version zero.
        if(!terminal&&createArchive&&e.oldVersion===0&&tx){
          try{request.result.createObjectStore(ARCHIVE_STORE,{keyPath:'id'});return}
          catch{try{tx.abort()}catch{};finish(unknown('error'));return;}
        }
        try{
          if(!tx)throw Error('missing upgrade transaction');
          absentAbort=!terminal&&!createArchive&&e.oldVersion===0;
          tx.abort();
        }catch{absentAbort=false;finish(unknown('error'));}
      };
      request.onerror=e=>{
        // Absence is known only when our deliberate version-zero abort
        // actually terminates in AbortError, not a blocked/error event.
        if(absentAbort&&request.error?.name==='AbortError'){
          e.preventDefault?.();finish({kind:'absent'});
        }else finish(unknown('error'));
      };
      request.onsuccess=()=>{
        const db=request.result;
        if(terminal){close(db);return;}
        // Every open owns one short-lived handle; no persistent cache.
        db.onversionchange=()=>close(db);
        finish({kind:'open',db});
      };
    }catch{finish(unknown('error'));}
  });
}
type TxResult<T>=StorageUnknown|{kind:'committed';value:T};
type TxBody<T>=(store:IDBObjectStore,record:(value:T)=>void,fail:()=>void)=>void;
/** Request success is not completion. Callback body runs only inside the
 * transaction; no asynchronous hashing or external work keeps it alive. */
function transaction<T>(db:IDBDatabase,name:string,mode:IDBTransactionMode,ms:number,body:TxBody<T>):Promise<TxResult<T>>{
  return new Promise(resolve=>{
    let terminal=false,tx:IDBTransaction|undefined,value:T|undefined,recorded=false;
    const finish=(result:TxResult<T>)=>{if(terminal)return;terminal=true;clearTimeout(timer);close(db);resolve(result)};
    const fail=()=>{try{tx?.abort()}catch{};finish(unknown('error'))};
    const timer=setTimeout(()=>{try{tx?.abort()}catch{};finish(unknown('timeout'))},ms);
    try{
      if(!db.objectStoreNames.contains(name)){finish(unknown('shape'));return;}
      tx=db.transaction(name,mode);
      tx.onabort=()=>finish(unknown('error'));
      tx.onerror=()=>fail();
      tx.oncomplete=()=>finish(recorded?{kind:'committed',value:value as T}:unknown('error'));
      body(tx.objectStore(name),v=>{if(!terminal){recorded=true;value=v}},fail);
    }catch{fail();}
  });
}
export type HistoricalObservation={kind:'shape'|'opaque';record:unknown};
export type LegacyCatalogue=StorageUnknown|Absent|{kind:'present';rows:HistoricalObservation[]};
/** No methods can create, update or remove a legacy row. */
export async function readLegacyCatalogue(factory:IDBFactory|undefined,kind:AlpineKind,ms=DEFAULT_TIMEOUT):Promise<LegacyCatalogue>{
  const name=catalogueDatabase('legacy',kind,'production');
  if(!name)return unknown('shape');
  const opened=await openDatabase(factory,name,false,ms);
  if(opened.kind!=='open')return opened;
  const read=await transaction<unknown[]>(opened.db,HISTORIC_STORE,'readonly',ms,(store,record,fail)=>{
    const request=store.getAll();
    request.onerror=fail;
    request.onsuccess=()=>{if(!Array.isArray(request.result)){fail();return;}record(request.result)};
  });
  if(read.kind!=='committed')return read;
  return {kind:'present',rows:read.value.map(record=>({kind:historicalShape(record,kind)?'shape':'opaque',record}))};
}

export const ARCHIVE_ORDINARY_MAX_BYTES=170_000,ARCHIVE_ORDINARY_IDENTIFIED_MAX_BYTES=OUTER_ORDINARY_MAX,ARCHIVE_SEALED_MAX_BYTES=3_000_000;
const encoder=new TextEncoder();
const maxArchive=(format:ArchiveFormat)=>format==='ordinary'?ARCHIVE_ORDINARY_MAX_BYTES:format==='ordinary-identified'?ARCHIVE_ORDINARY_IDENTIFIED_MAX_BYTES:ARCHIVE_SEALED_MAX_BYTES;
function bytesAllowed(format:unknown,bytes:unknown):bytes is Uint8Array{
  return isFormat(format)&&bytes instanceof Uint8Array&&bytes.byteLength>0&&bytes.byteLength<=maxArchive(format);
}
/** Archive bytes, not parsed JSON: preserves BOM, CRLF, lexical framing and
 * even opaque material as supplied. Declared format is a namespace, NOT
 * proof that the bytes deserve this format or are playable. */
export async function archiveDigest(format:ArchiveFormat,bytes:Uint8Array):Promise<string>{
  if(!bytesAllowed(format,bytes))throw Error('Legacy archive size/format refused');
  const header=encoder.encode('duskvarn-legacy-archive.v1\0'+format+'\0');
  const input=new Uint8Array(header.length+bytes.byteLength);input.set(header);input.set(bytes,header.length);
  const digest=await crypto.subtle.digest('SHA-256',input);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
type ArchiveRecord={id:string;format:ArchiveFormat;byteLength:number;bytes:Uint8Array};
const sameBytes=(a:Uint8Array,b:Uint8Array)=>a.byteLength===b.byteLength&&a.every((v,i)=>v===b[i]);
function archiveRecord(x:unknown,format:ArchiveFormat,id:string):x is ArchiveRecord{
  return object(x)&&ownKeys(x,['id','format','byteLength','bytes'])&&x.id===id&&x.format===format&&
    bytesAllowed(format,x.bytes)&&x.byteLength===x.bytes.byteLength;
}
export type ArchiveLookup=StorageUnknown|Absent|{kind:'preserved';id:string;format:ArchiveFormat;bytes:Uint8Array};
export type ArchiveOutcome=Exclude<ArchiveLookup,Absent>|{kind:'refused'};
/** A fresh committed readonly lookup plus independent hash check. Even if the
 * caller received an ACK elsewhere, this observation does not issue gameplay
 * authority or promise that another transaction will still see it. */
export async function lookupLegacyArchive(factory:IDBFactory|undefined,profile:StorageProfile,format:ArchiveFormat,id:string,ms=DEFAULT_TIMEOUT):Promise<ArchiveLookup>{
  const name=archiveDatabase(profile);
  if(!name||!isFormat(format)||!validDigest(id))return unknown('shape');
  const opened=await openDatabase(factory,name,false,ms);
  if(opened.kind!=='open')return opened;
  const result=await transaction<unknown>(opened.db,ARCHIVE_STORE,'readonly',ms,(store,record,fail)=>{
    const q=store.get(id);q.onerror=fail;q.onsuccess=()=>record(q.result);
  });
  if(result.kind!=='committed')return result;
  if(result.value===undefined)return {kind:'absent'};
  try{
    if(!archiveRecord(result.value,format,id))return unknown('shape');
    const bytes=Uint8Array.from(result.value.bytes);
    if(await archiveDigest(format,bytes)!==id)return unknown('collision');
    return {kind:'preserved',id,format,bytes};
  }catch{return unknown('error');}
}
/** One immutable add or existing exact bytes. Always re-read after transaction
 * completion or uncertain ACK. No retrying an add after uncertain commit and
 * no coupling to a slot/expedition transaction. */
export async function archiveLegacyFile(factory:IDBFactory|undefined,profile:StorageProfile,format:ArchiveFormat,raw:Uint8Array,explicit:boolean,ms=DEFAULT_TIMEOUT):Promise<ArchiveOutcome>{
  const name=archiveDatabase(profile);
  if(explicit!==true||!name||!bytesAllowed(format,raw)||!timeoutValid(ms))return {kind:'refused'};
  let bytes:Uint8Array,id:string;
  try{bytes=Uint8Array.from(raw);id=await archiveDigest(format,bytes)}catch{return unknown('error');}
  const opened=await openDatabase(factory,name,true,ms);
  if(opened.kind!=='open')return opened.kind==='unknown'?opened:unknown('error');
  const result=await transaction<'exact'|'conflict'>(opened.db,ARCHIVE_STORE,'readwrite',ms,(store,record,fail)=>{
    const q=store.get(id);q.onerror=fail;q.onsuccess=()=>{
      try{
        const observed=q.result;
        if(observed!==undefined){
          record(archiveRecord(observed,format,id)&&sameBytes(observed.bytes,bytes)?'exact':'conflict');
          return;
        }
        const entry:ArchiveRecord={id,format,byteLength:bytes.byteLength,bytes};
        const add=store.add(entry);add.onerror=fail;add.onsuccess=()=>record('exact');
      }catch{fail();}
    };
  });
  if(result.kind==='committed'&&result.value==='conflict')return unknown('collision');
  const verified=await lookupLegacyArchive(factory,profile,format,id,ms);
  if(verified.kind==='preserved')return sameBytes(verified.bytes,bytes)?verified:unknown('collision');
  return verified.kind==='unknown'?verified:unknown(result.kind==='unknown'?result.reason:'error');
}

export type AlpineArchiveCatalogue=StorageUnknown|Absent|{kind:'present';entries:ReadonlyArray<{id:string;format:AlpineKind;byteLength:number}>;unreadable:number};
/** Read-only list for existing immutable Alpine archives. Never create an
 * archive DB by opening the title, never promote an entry to gameplay. */
export async function listLegacyAlpineArchives(factory:IDBFactory|undefined,profile:StorageProfile,ms=DEFAULT_TIMEOUT):Promise<AlpineArchiveCatalogue>{
 const name=archiveDatabase(profile);if(!name)return unknown('shape');const opened=await openDatabase(factory,name,false,ms);if(opened.kind!=='open')return opened;
 const result=await transaction<unknown[]>(opened.db,ARCHIVE_STORE,'readonly',ms,(store,record,fail)=>{const q=store.getAll();q.onerror=fail;q.onsuccess=()=>{if(!Array.isArray(q.result)){fail();return;}record(q.result);};});
 if(result.kind!=='committed')return result;const entries:Array<{id:string;format:AlpineKind;byteLength:number}>=[];let unreadable=0;
 for(const row of result.value){try{if(object(row)&&(row.format==='ordinary'||row.format==='ordinary-identified'))continue;if(!object(row)||!isAlpine(row.format)||!validDigest(row.id)||!archiveRecord(row,row.format,row.id)||await archiveDigest(row.format,row.bytes)!==row.id){unreadable++;continue;}entries.push(Object.freeze({id:row.id,format:row.format,byteLength:row.byteLength}));}catch{unreadable++;}}
 return {kind:'present',entries:Object.freeze(entries),unreadable};
}
