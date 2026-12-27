import {readExpeditionSave,saveExpedition,deriveMoulinCopy} from './expedition-save.ts';
import {type SlotBytes} from './carnet-ecriture.ts';
import {saveKey} from './carnets-accueil.ts';
import {type ExpeditionCodecProvider,legacyExpeditionCodec,expeditionCodecCurrent,expeditionJ6Forward} from './expedition-j6-codec.ts';

export const EXPEDITION_LAB_DB='duskvarn-lab-expedition-v11-e1';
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

const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9-]{1,72}$/.test(id);
const validRevision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=1;
const validDigest=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
const sealShape=(s?:ExpeditionSeal):s is ExpeditionSeal=>!!s&&Object.keys(s).length===3&&
 validRevision(s.revision)&&validDigest(s.digest)&&(s.revision===1?s.parent===null:validDigest(s.parent));
const rowKeys=['schema','id','origin','revision','primary','backup','primarySeal','backupSeal'];
function stable(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec){
 const inspected=readExpeditionSave(raw,provider);
 if(inspected.kind!=='composite')throw Error('Carnet composite v11 requis.');
 return inspected.session;
}
function forward(old:ReturnType<typeof stable>,next:ReturnType<typeof stable>){
 const a=old.cloches,b=next.cloches;
 return a.world.seed===b.world.seed&&a.world.t<=b.world.t&&
  (!a.seen||!!b.seen)&&(!a.ferrage||!!b.ferrage)&&(!a.arpentage||!!b.arpentage&&(!!a.arpentage.basic||!b.arpentage.basic));
}
const encoder=new TextEncoder();
// Unkeyed integrity / binding to this ID and parent, not a signature against hostile storage writers.
async function seal(id:string,origin:string,revision:number,parent:string|null,bytes:string):Promise<ExpeditionSeal>{
 const buffer=await crypto.subtle.digest('SHA-256',encoder.encode(
  JSON.stringify(['duskvarn-expedition-v11-pair-v1',id,origin,revision,parent,bytes])));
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
const sameRecord=(a:ExpeditionRecord,b:ExpeditionRecord)=>exactObserved(a,b);

export async function readExpeditionCopies(observed:ExpeditionRecord,provider:ExpeditionCodecProvider=legacyExpeditionCodec){
 try{
  // Async SHA must verify and return the same immutable observation.
  const row=structuredClone(observed);
  if(!row||row.schema!==1||!Object.keys(row).every(k=>rowKeys.includes(k))||!validId(row.id)||
    !['1','2','3'].includes(row.origin)||!validRevision(row.revision)||
    !sealShape(row.primarySeal)||!sealShape(row.backupSeal))return {kind:'preserve' as const};
  const {primarySeal:p,backupSeal:b,revision:r}=row;
  const genesis=r===1;
  if(p.revision!==r||b.revision!==(genesis?1:r-1)||
    (genesis?row.primary!==row.backup||!sameSeal(p,b):p.parent!==b.digest))return {kind:'preserve' as const};
  if(!expeditionCodecCurrent(provider,row.primary,row.backup))return {kind:'preserve' as const};
  const primary=stable(row.primary,provider),backup=stable(row.backup,provider);
  if(!forward(backup,primary)||!expeditionJ6Forward(backup,primary))return {kind:'preserve' as const};
  const [expectedP,expectedB]=await Promise.all([
   seal(row.id,row.origin,p.revision,p.parent,row.primary),
   seal(row.id,row.origin,b.revision,b.parent,row.backup)
  ]);
  if(!sameSeal(p,expectedP)||!sameSeal(b,expectedB)||!expeditionCodecCurrent(provider,row.primary,row.backup))return {kind:'preserve' as const};
  return {kind:'stable' as const,session:primary,sealed:row as SealedExpeditionRecord};
 }catch{return {kind:'preserve' as const};}
}
export function makeExpeditionRepository(driver:ExpeditionAtomicDriver,provider:ExpeditionCodecProvider=legacyExpeditionCodec){
 const requireAdmission=(...raws:(string|null)[])=>{if(!expeditionCodecCurrent(provider,...raws))throw Error('Modèles Mezzanine non admis : paire préservée.');};
 return {
  list:()=>driver.run(false,v=>v.all()),
  get:(id:string)=>driver.run(false,async v=>await v.get(id)??null),
  /** Copy the specifically consented historical snapshot; never write to legacy storage.
   * The last old-store guard is before insert, not a fictional cross-store transaction.
   * A legacy write after this guard does not change the authorized snapshot or overwrite either original. */
  async derive(id:string,origin:string,source:Pick<Storage,'getItem'>,observed:SlotBytes,
    selected:'primary'|'backup',saw:string,box:string,explicit:boolean){
   if(explicit!==true||!validId(id)||!['1','2','3'].includes(origin)||!['primary','backup'].includes(selected))
    throw Error('Copie explicite d’un carnet historique requise.');
   const expected={...observed},key=saveKey(origin);
   const unchanged=()=>{const now:SlotBytes={raw:source.getItem(key),backup:source.getItem(key+'-backup')};return expeditionCodecCurrent(provider,expected.raw,expected.backup)&&now.raw===expected.raw&&now.backup===expected.backup;};
   if(!unchanged())throw Error('Le carnet original a changé.');
   for(const raw of [expected.raw,expected.backup])
    if(raw!==null&&readExpeditionSave(raw,provider).kind!=='legacy')throw Error('Version originale à préserver.');
   const chosen=selected==='primary'?expected.raw:expected.backup;
   if(chosen===null)throw Error('Aucune copie source.');
   const candidate=deriveMoulinCopy(chosen,saw,box,true,provider);
   if(!candidate.ok)throw Error('Installation refusée.');
   const raw=saveExpedition(candidate.session,provider);stable(raw,provider);
   const sealed=await seal(id,origin,1,null,raw);
   return driver.run(true,async v=>{
    const rows=await v.all();
    if(rows.length>=MAX_DERIVES)throw Error('Aucun emplacement de copie libre.');
    if(rows.some(row=>row.id===id||row.origin===origin))
     throw Error('Une copie de ce carnet existe déjà.');
    if(!unchanged())throw Error('Le carnet original a changé.');requireAdmission(raw);
    const row:SealedExpeditionRecord={id,origin,schema:1,primary:raw,
     backup:raw,revision:1,primarySeal:sealed,backupSeal:sealed};
    await v.insert(row);return row;
   });
  },
  /** Export the exact sealed snapshot explicitly selected by the caller, not an implicit re-read. */
  async exportCopy(mounted:ExpeditionRecord){
   const checked=await readExpeditionCopies(mounted,provider);
   if(checked.kind!=='stable')throw Error('Copie non validée à préserver.');
   return JSON.stringify({format:'duskvarn-expedition-pair.v1',record:checked.sealed});
  },
  /** Import the same record and both byte strings; no rewriting, re-signing or replacing occupied IDs. */
  async importCopy(bundle:string,explicit:boolean){
   if(explicit!==true||typeof bundle!=='string'||bundle.length>3_000_000||encoder.encode(bundle).length>3_000_000)
    throw Error('Import explicite d’une paire requis.');
   let parsed:unknown;try{parsed=JSON.parse(bundle);}catch{throw Error('Paire illisible.');}
   if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||Object.keys(parsed).length!==2||
      !('format' in parsed)||parsed.format!=='duskvarn-expedition-pair.v1'||!('record' in parsed))
    throw Error('Format de paire non pris en charge.');
   const checked=await readExpeditionCopies(parsed.record as ExpeditionRecord,provider);
   if(checked.kind!=='stable'||JSON.stringify({format:'duskvarn-expedition-pair.v1',record:checked.sealed})!==bundle)
    throw Error('Paire incohérente à préserver.');
   const row=checked.sealed;
   return driver.run(true,async v=>{
    const rows=await v.all();
    if(rows.length>=MAX_DERIVES||rows.some(r=>r.id===row.id||r.origin===row.origin))
     throw Error('Emplacement ou origine déjà occupé.');
    requireAdmission(row.primary,row.backup);await v.insert(row);return row;
   });
  },
  async save(mounted:ExpeditionRecord,raw:string){
   const expected=structuredClone(mounted),{id,revision}=expected;requireAdmission(expected.primary,expected.backup,raw);
   if(!validId(id)||!validRevision(revision)||revision>=Number.MAX_SAFE_INTEGER)
    throw Error('Révision de copie invalide.');
   const next=stable(raw,provider);
   const observed=await driver.run(false,v=>v.get(id));
   // Bind the new bytes to the exact snapshot the caller mounted, not to whichever
   // valid branch was present when the first async read eventually ran.
   if(!observed||!sameRecord(expected,observed))throw Error('Carnet changé dans un autre onglet.');
   const old=await readExpeditionCopies(observed,provider);
   if(old.kind!=='stable'||!forward(old.session,next)||!expeditionJ6Forward(old.session,next))throw Error('Copies incompatibles : préserve-les avant de reprendre.');
   const unchanged=observed.primary===raw;
   const candidate:SealedExpeditionRecord=unchanged?old.sealed:{
    ...old.sealed,primary:raw,backup:observed.primary,revision:revision+1,
    primarySeal:await seal(id,observed.origin,revision+1,old.sealed.primarySeal.digest,raw),
    backupSeal:old.sealed.primarySeal
   };
   return driver.run(true,async v=>{
    const current=await v.get(id);
    if(!current||!sameRecord(expected,current))throw Error('Carnet changé dans un autre onglet.');
    requireAdmission(current.primary,current.backup,raw);if(!unchanged)await v.put(candidate);
    return candidate;
   });
  }
 };
}
const result=<T>(q:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{
 q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error??Error('Opération de stockage refusée.'));
});
export function createExpeditionIndexedDriver(factory?:IDBFactory):ExpeditionAtomicDriver{
 let connection:Promise<IDBDatabase>|undefined;
 function open(){
  if(connection)return connection;
  connection=new Promise<IDBDatabase>((resolve,reject)=>{
   const api=factory??globalThis.indexedDB;
   if(!api){reject(Error('Stockage local des copies inaccessible.'));return;}
   const q=api.open(EXPEDITION_LAB_DB,1);let abandoned=false;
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
