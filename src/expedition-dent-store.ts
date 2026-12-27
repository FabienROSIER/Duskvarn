import {type ExpeditionSession} from './expedition-session.ts';
import {readExpeditionSave,readNativeDentSave,saveExpedition,deriveDentCopy} from './expedition-save.ts';
import {readExpeditionCopies} from './expedition-store.ts';
import {type SlotBytes} from './carnet-ecriture.ts';
import {saveKey} from './carnets-accueil.ts';
import {type ExpeditionCodecProvider,legacyExpeditionCodec,expeditionCodecCurrent,expeditionJ6Forward} from './expedition-j6-codec.ts';

export const DENT_LAB_DB='duskvarn-lab-native-dent-v11';
const STORE='carnets',MAX_DERIVES=3;
type ExpeditionSeal={revision:number;parent:string|null;digest:string};
export type ExpeditionRecord={id:string;origin:string;revision:number;primary:string;backup:string;schema?:1;
 primarySeal?:ExpeditionSeal;backupSeal?:ExpeditionSeal};
type SealedExpeditionRecord=ExpeditionRecord&{schema:1;primarySeal:ExpeditionSeal;backupSeal:ExpeditionSeal};
export type ExpeditionAtomicView={
 get:(id:string)=>Promise<ExpeditionRecord|undefined>;all:()=>Promise<ExpeditionRecord[]>;
 insert:(row:ExpeditionRecord)=>Promise<void>;put:(row:ExpeditionRecord)=>Promise<void>;
};
export type ExpeditionAtomicDriver={run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>):Promise<T>};

export const validPairId=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9-]{1,72}$/.test(id);
const validRevision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=1;
const validDigest=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
const sealShape=(s?:ExpeditionSeal):s is ExpeditionSeal=>!!s&&Object.keys(s).length===3&&
 validRevision(s.revision)&&validDigest(s.digest)&&(s.revision===1?s.parent===null:validDigest(s.parent));
const rowKeys=['schema','id','origin','revision','primary','backup','primarySeal','backupSeal'];
function stable(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec){
 const inspected=readNativeDentSave(raw,provider);
 if(inspected.kind!=='composite'||!inspected.session.dent)throw Error('Carnet Dent v11 requis.');
 return inspected.session;
}
function forward(old:ReturnType<typeof stable>,next:ReturnType<typeof stable>){
 const a=old.cloches,b=next.cloches;
 return !!old.dent&&!!next.dent&&(!old.dent.seen||next.dent.seen)&&(!old.activated||next.activated===true)&&a.world.seed===b.world.seed&&a.world.t<=b.world.t&&
  (!a.seen||!!b.seen)&&(!a.ferrage||!!b.ferrage)&&(!a.arpentage||!!b.arpentage&&(!!a.arpentage.basic||!b.arpentage.basic));
}
const encoder=new TextEncoder();
// Unkeyed integrity / binding to this ID and parent, not a signature against hostile storage writers.
async function seal(domain:string,id:string,origin:string,revision:number,parent:string|null,bytes:string):Promise<ExpeditionSeal>{
 const buffer=await crypto.subtle.digest('SHA-256',encoder.encode(
  JSON.stringify([domain,id,origin,revision,parent,bytes])));
 const digest=Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
 return {revision,parent,digest};
}
const sameSeal=(a?:ExpeditionSeal,b?:ExpeditionSeal)=>a?.digest===b?.digest&&a?.revision===b?.revision&&a?.parent===b?.parent;
// Compare full observed contents, not revision alone (including newly injected metadata).
function exactObserved(a:unknown,b:unknown,depth=4):boolean{
 if(Object.is(a,b))return true;
 if(!depth||!a||!b||typeof a!=='object'||typeof b!=='object'||Object.getPrototypeOf(a)!==Object.getPrototypeOf(b))return false;
 const ak=Object.keys(a),bk=Object.keys(b);
 return ak.length===bk.length&&ak.every(k=>Object.hasOwn(b,k)&&exactObserved(
  (a as Record<string,unknown>)[k],(b as Record<string,unknown>)[k],depth-1));
}
export const samePairRecord=(a:ExpeditionRecord,b:ExpeditionRecord)=>exactObserved(a,b);

/** Shared LAB sealed-pair mechanics; capability policy stays with each explicit reader. */
export type PairPolicy={
 domain:string;format:string;origin:(origin:string)=>boolean;
 codec?:ExpeditionCodecProvider;
 stable:(raw:string)=>ExpeditionSession;
 forward:(old:ExpeditionSession,next:ExpeditionSession)=>boolean;
};
const dentPolicy=(provider:ExpeditionCodecProvider):PairPolicy=>({domain:'duskvarn-dent-v11-pair-v1',format:'duskvarn-dent-pair.v1',codec:provider,
 origin:origin=>/^(?:legacy-[123]|moulin-[a-z0-9-]{1,72})$/.test(origin),stable:raw=>stable(raw,provider),forward});
export const readDentLabCopies=(row:ExpeditionRecord,provider:ExpeditionCodecProvider=legacyExpeditionCodec)=>readLabPair(row,dentPolicy(provider));
export async function readLabPair(observed:ExpeditionRecord,policy:PairPolicy){
 try{
  // Async SHA must verify and return the same immutable observation.
  const row=structuredClone(observed);
  if(!row||row.schema!==1||!Object.keys(row).every(k=>rowKeys.includes(k))||!validPairId(row.id)||
    typeof row.origin!=='string'||!policy.origin(row.origin)||!validRevision(row.revision)||
    !sealShape(row.primarySeal)||!sealShape(row.backupSeal))return {kind:'preserve' as const};
  const {primarySeal:p,backupSeal:b,revision:r}=row;
  const genesis=r===1;
  if(p.revision!==r||b.revision!==(genesis?1:r-1)||
    (genesis?row.primary!==row.backup||!sameSeal(p,b):p.parent!==b.digest))return {kind:'preserve' as const};
  if(!expeditionCodecCurrent(policy.codec??legacyExpeditionCodec,row.primary,row.backup))return {kind:'preserve' as const};
  const primary=policy.stable(row.primary),backup=policy.stable(row.backup);
  if(!policy.forward(backup,primary)||!expeditionJ6Forward(backup,primary))return {kind:'preserve' as const};
  const [expectedP,expectedB]=await Promise.all([
   seal(policy.domain,row.id,row.origin,p.revision,p.parent,row.primary),
   seal(policy.domain,row.id,row.origin,b.revision,b.parent,row.backup)
  ]);
  if(!sameSeal(p,expectedP)||!sameSeal(b,expectedB)||!expeditionCodecCurrent(policy.codec??legacyExpeditionCodec,row.primary,row.backup))return {kind:'preserve' as const};
  return {kind:'stable' as const,session:primary,sealed:row as SealedExpeditionRecord};
 }catch{return {kind:'preserve' as const};}
}
export function makeLabPairRepository(driver:ExpeditionAtomicDriver,policy:PairPolicy){
 const admitted=(...raws:(string|null)[])=>expeditionCodecCurrent(policy.codec??legacyExpeditionCodec,...raws);
 const requireAdmission=(...raws:(string|null)[])=>{if(!admitted(...raws))throw Error('Modèles Mezzanine non admis : paire préservée.');};
 async function create(id:string,origin:string,raw:string,guard:()=>boolean,verifySource?:()=>Promise<boolean>){
  if(!validPairId(id)||!policy.origin(origin))throw Error("Identité de paire invalide.");
  requireAdmission(raw);policy.stable(raw);const proof=await seal(policy.domain,id,origin,1,null,raw);
  if(!guard()||verifySource&&!await verifySource())throw Error('Source modifiée.');requireAdmission(raw);
  return driver.run(true,async v=>{
   const rows=await v.all();
   if(rows.length>=MAX_DERIVES||rows.some(row=>row.id===id||row.origin===origin))throw Error('Emplacement ou origine déjà occupé.');
   if(!guard())throw Error('Source modifiée.');requireAdmission(raw);
   const row:SealedExpeditionRecord={id,origin,schema:1,primary:raw,backup:raw,revision:1,primarySeal:proof,backupSeal:proof};
   await v.insert(row);return row;
  });
 }
 return {
  create,
  list:()=>driver.run(false,v=>v.all()),
  get:(id:string)=>driver.run(false,async v=>await v.get(id)??null),
  /** Export the exact sealed snapshot explicitly selected by the caller, not an implicit re-read. */
  async exportCopy(mounted:ExpeditionRecord){
   const checked=await readLabPair(mounted,policy);
   if(checked.kind!=='stable')throw Error('Copie non validée à préserver.');
   return JSON.stringify({format:policy.format,record:checked.sealed});
  },
  /** Import the same record and both byte strings; no rewriting, re-signing or replacing occupied IDs. */
  async importCopy(bundle:string,explicit:boolean){
   if(explicit!==true||typeof bundle!=='string'||bundle.length>3_000_000||encoder.encode(bundle).length>3_000_000)
    throw Error('Import explicite d’une paire requis.');
   let parsed:unknown;try{parsed=JSON.parse(bundle);}catch{throw Error('Paire illisible.');}
   if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||Object.keys(parsed).length!==2||
      !('format' in parsed)||parsed.format!==policy.format||!('record' in parsed))
    throw Error('Format de paire non pris en charge.');
   const checked=await readLabPair(parsed.record as ExpeditionRecord,policy);
   if(checked.kind!=='stable'||JSON.stringify({format:policy.format,record:checked.sealed})!==bundle)
    throw Error('Paire incohérente à préserver.');
   const row=checked.sealed;
   return driver.run(true,async v=>{
    const rows=await v.all();
    if(rows.length>=MAX_DERIVES||rows.some(r=>r.id===row.id||r.origin===row.origin))
     throw Error('Emplacement ou origine déjà occupé.');
    requireAdmission(row.primary,row.backup);await v.insert(row);return row;
   });
  },
  async save(mounted:ExpeditionRecord,raw:string,guard?:()=>boolean){
   // Optional extra rejection guard; legacy callers retain the same CAS.
   const requireCurrent=()=>{if(guard&&guard()!==true)throw Error('Propriétaire de copie modifié.');};
   requireCurrent();
   const expected=structuredClone(mounted),{id,revision}=expected;requireAdmission(expected.primary,expected.backup,raw);
   if(!validPairId(id)||!validRevision(revision)||revision>=Number.MAX_SAFE_INTEGER)
    throw Error('Révision de copie invalide.');
   const next=policy.stable(raw);
   const observed=await driver.run(false,v=>v.get(id));requireCurrent();
   // Bind the new bytes to the exact snapshot the caller mounted, not to whichever
   // valid branch was present when the first async read eventually ran.
   if(!observed||!samePairRecord(expected,observed))throw Error('Carnet changé dans un autre onglet.');
   const old=await readLabPair(observed,policy);requireCurrent();requireAdmission(observed.primary,observed.backup,raw);
   if(old.kind!=='stable'||!policy.forward(old.session,next)||!expeditionJ6Forward(old.session,next))throw Error('Copies incompatibles : préserve-les avant de reprendre.');
   const unchanged=observed.primary===raw;
   const candidate:SealedExpeditionRecord=unchanged?old.sealed:{
    ...old.sealed,primary:raw,backup:observed.primary,revision:revision+1,
    primarySeal:await seal(policy.domain,id,observed.origin,revision+1,old.sealed.primarySeal.digest,raw),
    backupSeal:old.sealed.primarySeal
   };
   requireCurrent();
   return driver.run(true,async v=>{
    const current=await v.get(id);
    if(!current||!samePairRecord(expected,current))throw Error('Carnet changé dans un autre onglet.');
    requireCurrent();requireAdmission(current.primary,current.backup,raw);
    if(!unchanged)await v.put(candidate);
    return candidate;
   });
  }
 };
}
const issuedDentRepos=new WeakSet<object>();
export type DentLabRepository=ReturnType<typeof makeDentLabRepository>;
export const isDentLabRepository=(v:unknown):v is DentLabRepository=>!!v&&typeof v==='object'&&issuedDentRepos.has(v);
export function makeDentLabRepository(driver:ExpeditionAtomicDriver,provider:ExpeditionCodecProvider=legacyExpeditionCodec){
 const pairs=makeLabPairRepository(driver,dentPolicy(provider));
 const {create:_,...repository}=pairs;
 const repo=Object.freeze({...repository,
  async deriveLegacy(id:string,origin:string,source:Pick<Storage,'getItem'>,observed:SlotBytes,selected:'primary'|'backup',explicit:boolean,current:()=>boolean){
   if(explicit!==true||!current()||!validPairId(id)||!['1','2','3'].includes(origin)||!['primary','backup'].includes(selected))throw Error('Copie Dent explicite requise.');
   const expected={...observed},key=saveKey(origin),unchanged=()=>current()&&expeditionCodecCurrent(provider,expected.raw,expected.backup)&&source.getItem(key)===expected.raw&&source.getItem(key+'-backup')===expected.backup;
   if(!unchanged())throw Error('Source modifiée.');
   for(const raw of [expected.raw,expected.backup])if(raw!==null&&readExpeditionSave(raw,provider).kind!=='legacy')throw Error('Source historique à préserver.');
   const chosen=selected==='primary'?expected.raw:expected.backup;
   if(chosen===null)throw Error('Source absente.');
   const candidate=deriveDentCopy(chosen,true,provider);if(!candidate.ok)throw Error('Passe Dent indisponible.');
   return pairs.create(id,'legacy-'+origin,saveExpedition(candidate.session,provider),unchanged);
  },
  async deriveMoulin(id:string,mounted:ExpeditionRecord,sourceGet:(id:string)=>Promise<ExpeditionRecord|null>,explicit:boolean,current:()=>boolean){
   if(explicit!==true||!current()||!validPairId(id)||!validPairId(mounted.id))throw Error('Copie Dent explicite requise.');
   const expected=structuredClone(mounted),observed=await sourceGet(expected.id);
   if(!observed||!samePairRecord(expected,observed)||!current())throw Error('Source Moulin modifiée.');
   const existing=await readExpeditionCopies(expected,provider);if(existing.kind!=='stable'||!current())throw Error('Paire Moulin à préserver.');
   const candidate=deriveDentCopy(expected.primary,true,provider);if(!candidate.ok)throw Error('Passe Dent indisponible.');
   // No fictional transaction across E1 and Dent DB. Bind to the consented exact pair; recheck it
   // immediately before new DB transaction and never mutate it, even if it evolves afterwards.
   return pairs.create(id,'moulin-'+expected.id,saveExpedition(candidate.session,provider),()=>current()&&expeditionCodecCurrent(provider,expected.primary,expected.backup),async()=>{
    const now=await sourceGet(expected.id);return !!now&&samePairRecord(now,expected)&&current();
   });
  },
 });issuedDentRepos.add(repo);return repo;
}
const result=<T>(q:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{
 q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error??Error('Opération de stockage refusée.'));
});
export const createDentLabIndexedDriver=(factory?:IDBFactory)=>createLabIndexedDriver(DENT_LAB_DB,factory);
export function createLabIndexedDriver(database:typeof DENT_LAB_DB|'duskvarn-lab-native-massif-v11'|'duskvarn-lab-native-massif-camp-v11'|'duskvarn-lab-native-massif-chantier-v11',factory?:IDBFactory):ExpeditionAtomicDriver{
 if(database!==DENT_LAB_DB&&database!=='duskvarn-lab-native-massif-v11'&&database!=='duskvarn-lab-native-massif-camp-v11'&&database!=='duskvarn-lab-native-massif-chantier-v11')throw Error('Base LAB inconnue.');
 let connection:Promise<IDBDatabase>|undefined;
 function open(){
  if(connection)return connection;
  connection=new Promise<IDBDatabase>((resolve,reject)=>{
   const api=factory??globalThis.indexedDB;
   if(!api){reject(Error('Stockage local des copies inaccessible.'));return;}
   const q=api.open(database,1);let abandoned=false;
   q.onupgradeneeded=()=>{
    if(abandoned){q.transaction?.abort();return;}
    const store=q.result.createObjectStore(STORE,{keyPath:'id'});
    store.createIndex('origine','origin',{unique:true});
   };
   q.onblocked=()=>{abandoned=true;reject(Error('Stockage occupé dans un autre onglet.'));};
   q.onerror=()=>reject(q.error??Error('Stockage indisponible.'));
   q.onsuccess=()=>{
    const db=q.result;
    if(abandoned){db.close();return;}
    db.onversionchange=()=>{db.close();connection=undefined;};
    resolve(db);
   };
  }).catch(error=>{connection=undefined;throw error;});
  return connection;
 }
 return {async run<T>(write:boolean,fn:(x:ExpeditionAtomicView)=>Promise<T>){
  const db=await open(),tx=db.transaction(STORE,write?'readwrite':'readonly'),store=tx.objectStore(STORE);
  // A request success is not a commit: the transaction can still roll back both copies.
  const complete=new Promise<void>((resolve,reject)=>{
   tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error??Error('Écriture de la copie annulée.'));
  });
  const impl:ExpeditionAtomicView={
   get:id=>result<ExpeditionRecord|undefined>(store.get(id)),
   all:()=>result<ExpeditionRecord[]>(store.getAll()),
   insert:async row=>{await result(store.add(row));},
   put:async row=>{await result(store.put(row));}
  };
  const operation=(async()=>fn(impl))().catch(error=>{
   try{tx.abort();}catch{} // Already closed; the caller must still see the original rejection.
   throw error;
  });
  const [value]=await Promise.all([operation,complete]);
  return value;
 }};
}
