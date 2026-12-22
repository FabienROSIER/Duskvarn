import {inspectStableMoulin} from './moulin-migration.ts';

export const MOULIN_MIGRATION_DB='duskvarn-lab-migration-stable-v10';
const STORE='carnets',MAX_DERIVES=3;
export type MoulinRecord={id:string;origin?:string;revision:number;primary:string;backup:string};
export type MoulinAtomicView={
 get:(id:string)=>Promise<MoulinRecord|undefined>;all:()=>Promise<MoulinRecord[]>;
 insert:(row:MoulinRecord)=>Promise<void>;put:(row:MoulinRecord)=>Promise<void>;remove:(id:string)=>Promise<void>;
};
export type MoulinAtomicDriver={run<T>(write:boolean,fn:(v:MoulinAtomicView)=>Promise<T>):Promise<T>};

const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9-]{1,72}$/.test(id);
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
export function readStableCopies(row:MoulinRecord){
 try{
  const primary=stable(row.primary),backup=stable(row.backup);
  return forward(backup,primary)?{kind:'stable' as const,session:primary}:{kind:'preserve' as const};
 }catch{return {kind:'preserve' as const};}
}
export function makeStableMoulinRepository(driver:MoulinAtomicDriver){
 return {
  list:()=>driver.run(false,v=>v.all()),
  get:(id:string)=>driver.run(false,async v=>await v.get(id)??null),
  async create(id:string,raw:string,origin?:string){
   if(!validId(id)||origin!==undefined&&!validId(origin))throw Error('Identifiant de carnet invalide.');
   stable(raw);
   return driver.run(true,async v=>{
    const rows=await v.all();
    if(rows.length>=MAX_DERIVES)throw Error('Aucun emplacement de copie libre.');
    if(rows.some(row=>row.id===id||origin!==undefined&&row.origin===origin))
     throw Error('Une copie de ce carnet existe déjà.');
    const row:MoulinRecord={id,...origin!==undefined?{origin}:{},primary:raw,backup:raw,revision:1};
    await v.insert(row);return row;
   });
  },
  async save(id:string,expected:number,raw:string){
   const next=stable(raw);
   return driver.run(true,async v=>{
    const row=await v.get(id);
    if(!row||row.revision!==expected||!Number.isSafeInteger(row.revision)||row.revision>=Number.MAX_SAFE_INTEGER)
     throw Error('Carnet changé dans un autre onglet.');
    const old=readStableCopies(row);
    if(old.kind!=='stable'||!forward(old.session,next))throw Error('Copies incompatibles : préserve-les avant de reprendre.');
    if(row.primary===raw)return row;
    const updated={...row,primary:raw,backup:row.primary,revision:row.revision+1};
    await v.put(updated);return updated;
   });
  },
  async remove(id:string,expected:number){
   return driver.run(true,async v=>{
    const row=await v.get(id);
    if(!row||row.revision!==expected)throw Error('Carnet changé avant la suppression.');
    await v.remove(id);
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
export function makeMoulinSaveQueue(initial:MoulinRecord,write:(id:string,n:number,raw:string)=>Promise<MoulinRecord>){
 let row=initial,tail=Promise.resolve();
 return {
  row:()=>row,
  save(raw:string){
   const work=tail.then(async()=>{row=await write(row.id,row.revision,raw);return row;});
   tail=work.then(()=>{},()=>{});
   return work;
  }
 };
}
