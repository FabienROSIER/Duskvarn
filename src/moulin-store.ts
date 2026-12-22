import {inspectStableMoulin} from './moulin-migration.ts';

export const MOULIN_MIGRATION_DB='duskvarn-lab-migration-stable-v10';
const STORE='carnets',MAX_DERIVES=3;
type MoulinSeal={revision:number;parent:string|null;digest:string};
export type MoulinRecord={id:string;origin?:string;revision:number;primary:string;backup:string;schema?:1;
 primarySeal?:MoulinSeal;backupSeal?:MoulinSeal};
type SealedMoulinRecord=MoulinRecord&{schema:1;primarySeal:MoulinSeal;backupSeal:MoulinSeal};
export type MoulinAtomicView={
 get:(id:string)=>Promise<MoulinRecord|undefined>;all:()=>Promise<MoulinRecord[]>;
 insert:(row:MoulinRecord)=>Promise<void>;put:(row:MoulinRecord)=>Promise<void>;remove:(id:string)=>Promise<void>;
};
export type MoulinAtomicDriver={run<T>(write:boolean,fn:(v:MoulinAtomicView)=>Promise<T>):Promise<T>};

const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9-]{1,72}$/.test(id);
const validRevision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=1;
const validDigest=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
const sealShape=(s?:MoulinSeal):s is MoulinSeal=>!!s&&Object.keys(s).length===3&&
 validRevision(s.revision)&&validDigest(s.digest)&&(s.revision===1?s.parent===null:validDigest(s.parent));
const rowKeys=['schema','id','origin','revision','primary','backup','primarySeal','backupSeal'];
function stable(raw:string){
 const inspected=inspectStableMoulin(raw);
 if(inspected.kind!=='stable')throw Error('Carnet moulin stable requis.');
 return inspected.session;
}
function forward(old:ReturnType<typeof stable>,next:ReturnType<typeof stable>){
 const a=old.cloches,b=next.cloches;
 return a.world.seed===b.world.seed&&a.world.t<=b.world.t&&
  (!a.seen||!!b.seen)&&(!a.ferrage||!!b.ferrage)&&(!a.arpentage||!!b.arpentage);
}
const encoder=new TextEncoder();
// Unkeyed integrity / binding to this ID and parent, not a signature against hostile storage writers.
async function seal(id:string,origin:string|undefined,revision:number,parent:string|null,bytes:string):Promise<MoulinSeal>{
 const buffer=await crypto.subtle.digest('SHA-256',encoder.encode(
  JSON.stringify(['duskvarn-moulin-pair-v1',id,origin??null,revision,parent,bytes])));
 const digest=Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
 return {revision,parent,digest};
}
const sameSeal=(a?:MoulinSeal,b?:MoulinSeal)=>a?.digest===b?.digest&&a?.revision===b?.revision&&a?.parent===b?.parent;
// Compare full observed contents, not revision alone (including newly injected metadata).
function exactObserved(a:unknown,b:unknown,depth=4):boolean{
 if(Object.is(a,b))return true;
 if(!depth||!a||!b||typeof a!=='object'||typeof b!=='object'||Object.getPrototypeOf(a)!==Object.getPrototypeOf(b))return false;
 const ak=Object.keys(a),bk=Object.keys(b);
 return ak.length===bk.length&&ak.every(k=>Object.hasOwn(b,k)&&exactObserved(
  (a as Record<string,unknown>)[k],(b as Record<string,unknown>)[k],depth-1));
}
const sameRecord=(a:MoulinRecord,b:MoulinRecord)=>exactObserved(a,b);

export async function readStableCopies(row:MoulinRecord){
 try{
  if(!row||row.schema!==1||!Object.keys(row).every(k=>rowKeys.includes(k))||!validId(row.id)||
    row.origin!==undefined&&!validId(row.origin)||!validRevision(row.revision)||
    !sealShape(row.primarySeal)||!sealShape(row.backupSeal))return {kind:'preserve' as const};
  const {primarySeal:p,backupSeal:b,revision:r}=row;
  const genesis=r===1;
  if(p.revision!==r||b.revision!==(genesis?1:r-1)||
    (genesis?row.primary!==row.backup||!sameSeal(p,b):p.parent!==b.digest))return {kind:'preserve' as const};
  const primary=stable(row.primary),backup=stable(row.backup);
  if(!forward(backup,primary))return {kind:'preserve' as const};
  const [expectedP,expectedB]=await Promise.all([
   seal(row.id,row.origin,p.revision,p.parent,row.primary),
   seal(row.id,row.origin,b.revision,b.parent,row.backup)
  ]);
  if(!sameSeal(p,expectedP)||!sameSeal(b,expectedB))return {kind:'preserve' as const};
  return {kind:'stable' as const,session:primary,sealed:row as SealedMoulinRecord};
 }catch{return {kind:'preserve' as const};}
}
export function makeStableMoulinRepository(driver:MoulinAtomicDriver){
 return {
  list:()=>driver.run(false,v=>v.all()),
  get:(id:string)=>driver.run(false,async v=>await v.get(id)??null),
  async create(id:string,raw:string,origin?:string){
   if(!validId(id)||origin!==undefined&&!validId(origin))throw Error('Identifiant de carnet invalide.');
   stable(raw);
   const sealed=await seal(id,origin,1,null,raw); // Never await crypto in a live IndexedDB transaction.
   return driver.run(true,async v=>{
    const rows=await v.all();
    if(rows.length>=MAX_DERIVES)throw Error('Aucun emplacement de copie libre.');
    if(rows.some(row=>row.id===id||origin!==undefined&&row.origin===origin))
     throw Error('Une copie de ce carnet existe déjà.');
    const row:SealedMoulinRecord={id,...origin!==undefined?{origin}:{},schema:1,primary:raw,
     backup:raw,revision:1,primarySeal:sealed,backupSeal:sealed};
    await v.insert(row);return row;
   });
  },
  async save(mounted:MoulinRecord,raw:string){
   const expected=structuredClone(mounted),{id,revision}=expected;
   if(!validId(id)||!validRevision(revision)||revision>=Number.MAX_SAFE_INTEGER)
    throw Error('Révision de copie invalide.');
   const next=stable(raw);
   const observed=await driver.run(false,v=>v.get(id));
   // Bind the new bytes to the exact snapshot the caller mounted, not to whichever
   // valid branch was present when the first async read eventually ran.
   if(!observed||!sameRecord(expected,observed))throw Error('Carnet changé dans un autre onglet.');
   const old=await readStableCopies(observed);
   if(old.kind!=='stable'||!forward(old.session,next))throw Error('Copies incompatibles : préserve-les avant de reprendre.');
   const unchanged=observed.primary===raw;
   const candidate:SealedMoulinRecord=unchanged?old.sealed:{
    ...old.sealed,primary:raw,backup:observed.primary,revision:revision+1,
    primarySeal:await seal(id,observed.origin,revision+1,old.sealed.primarySeal.digest,raw),
    backupSeal:old.sealed.primarySeal
   };
   return driver.run(true,async v=>{
    const current=await v.get(id);
    if(!current||!sameRecord(expected,current))throw Error('Carnet changé dans un autre onglet.');
    if(!unchanged)await v.put(candidate);
    return candidate;
   });
  },
  async remove(observed:MoulinRecord){
   if(!validId(observed.id))throw Error('Identifiant de carnet invalide.');
   return driver.run(true,async v=>{
    const row=await v.get(observed.id);
    if(!row||!sameRecord(observed,row))throw Error('Carnet changé avant la suppression.');
    await v.remove(observed.id);
   });
  }
 };
}
const result=<T>(q:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{
 q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error??Error('Opération de stockage refusée.'));
});
export function createMoulinIndexedDriver(factory?:IDBFactory):MoulinAtomicDriver{
 let connection:Promise<IDBDatabase>|undefined;
 function open(){
  if(connection)return connection;
  connection=new Promise<IDBDatabase>((resolve,reject)=>{
   const api=factory??globalThis.indexedDB;
   if(!api){reject(Error('Stockage local des copies inaccessible.'));return;}
   const q=api.open(MOULIN_MIGRATION_DB,1);let abandoned=false;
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
 return {async run<T>(write:boolean,fn:(x:MoulinAtomicView)=>Promise<T>){
  const db=await open(),tx=db.transaction(STORE,write?'readwrite':'readonly'),store=tx.objectStore(STORE);
  // A request success is not a commit: the transaction can still roll back both copies.
  const complete=new Promise<void>((resolve,reject)=>{
   tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error??Error('Écriture de la copie annulée.'));
  });
  const impl:MoulinAtomicView={
   get:id=>result<MoulinRecord|undefined>(store.get(id)),
   all:()=>result<MoulinRecord[]>(store.getAll()),
   insert:async row=>{await result(store.add(row));},
   put:async row=>{await result(store.put(row));},
   remove:async id=>{await result(store.delete(id));}
  };
  const operation=(async()=>fn(impl))().catch(error=>{
   try{tx.abort();}catch{} // Already closed; the caller must still see the original rejection.
   throw error;
  });
  const [value]=await Promise.all([operation,complete]);
  return value;
 }};
}
/** Queue only snapshots from one mounted ID/revision. Another tab still loses the CAS. */
export function makeMoulinSaveQueue(initial:MoulinRecord,write:(mounted:MoulinRecord,raw:string)=>Promise<MoulinRecord>){
 let row=structuredClone(initial),tail=Promise.resolve();
 return {
  row:()=>structuredClone(row),
  save(raw:string){
   const work=tail.then(async()=>{row=structuredClone(await write(structuredClone(row),raw));return structuredClone(row);});
   tail=work.then(()=>{},()=>{});
   return work;
  }
 };
}
