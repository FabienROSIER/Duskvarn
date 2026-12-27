/** Mechanical IDB test boundary, copied from genesis fixture; no authority or synthetic native state. */
import assert from 'node:assert/strict';
import * as P from '../src/adventure-pair-store.ts';
import {catalogueDatabase} from '../src/adventure-storage.ts';
export const dentName=catalogueDatabase('identified','dent','production')!,massifName=catalogueDatabase('identified','massif','production')!,historical=catalogueDatabase('legacy','dent','production')!;
export const U=['11111111-2222-4333-8444-555555555555','aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeee','aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeef','aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeee0'];
type DbState={rows:any[];version:number;keyPath:string;indexPath:string;unique:boolean};
export class PairBoundary {
 readonly names=new Map<string,DbState>();readonly calls:string[]=[];readonly writes:string[]=[];handles=0;
 writeFault:''|'abort'|'lost'|'request-error'='';
 beforeWriteTransaction?:(name:string)=>void;beforeAdd?:(name:string)=>void;beforeAddResult?:(name:string)=>void;afterAdd?:(name:string)=>void;afterRead?:(name:string)=>void;blockedOpen?:(name:string)=>boolean;delayOpen?:(name:string)=>number;
 readonly factory=this as unknown as IDBFactory;
 putFixture(name:string,rows:any[]=[]){const state={rows:structuredClone(rows),version:1,keyPath:'id',indexPath:'origin',unique:true};this.names.set(name,state);return state;}
 private list(names:string[]){return Object.assign(names,{contains:(n:string)=>names.includes(n),item:(i:number)=>names[i]??null});}
 open(name:string,...extra:any[]){assert.equal(extra.length,0);this.calls.push('open:'+name);const q:any={};setTimeout(()=>{
  if(this.blockedOpen?.(name)){q.onblocked?.({});return;}
  const existing=this.names.get(name),state=existing??{rows:[],version:1,keyPath:'id',indexPath:'origin',unique:true};let open=true;
  this.handles++;const close=()=>{if(open){open=false;this.handles--}};
  const db:any={name,version:state.version,objectStoreNames:this.list(existing?['carnets']:[]),close};
  db.transaction=(nameOfStore:string,mode:string)=>{
   assert.equal(nameOfStore,'carnets');assert.ok(mode==='readonly'||mode==='readwrite');if(!open)throw Error('closed');this.calls.push(mode+':'+name);
   if(mode==='readwrite')this.beforeWriteTransaction?.(name);
   const tx:any={},work=structuredClone(state.rows),write=mode==='readwrite';let pending=0,ended=false,inserted=false,timer:ReturnType<typeof setTimeout>|undefined;
   const abort=()=>{if(ended)return;ended=true;clearTimeout(timer);tx.onabort?.({});};
   const finish=()=>{if(pending||ended)return;clearTimeout(timer);timer=setTimeout(()=>{if(ended||pending)return;if(write&&this.writeFault==='abort'){abort();return;}
    ended=true;if(write&&inserted){state.rows=work;this.writes.push(name);}
    if(!(write&&this.writeFault==='lost'))tx.oncomplete?.({});
    if(!write)this.afterRead?.(name);
   },0);};
   const request=(body:()=>any,isAdd=false)=>{clearTimeout(timer);pending++;const r:any={};setTimeout(()=>{if(ended)return;try{
     r.result=structuredClone(body());if(isAdd&&this.writeFault==='request-error'){r.onerror?.({});abort();}else {if(isAdd)this.beforeAddResult?.(name);r.onsuccess?.({});if(isAdd)this.afterAdd?.(name);}
    }catch{r.onerror?.({});abort();}finally{pending--;finish();}},0);return r;};
   tx.abort=abort;tx.objectStore=()=>({keyPath:state.keyPath,autoIncrement:false,indexNames:this.list(['origine']),index:()=>({keyPath:state.indexPath,unique:state.unique,multiEntry:false,get:(origin:string)=>request(()=>work.find(x=>x.origin===origin))}),
    get:(id:string)=>request(()=>work.find(x=>x.id===id)),getAll:()=>request(()=>work),add:(record:any)=>{assert.equal(write,true);this.beforeAdd?.(name);return request(()=>{if(work.some(x=>x.id===record.id||x.origin===record.origin))throw Error('duplicate');work.push(structuredClone(record));inserted=true;return record.id;},true);},put:(record:any)=>{assert.equal(write,true);this.beforeAdd?.(name);return request(()=>{const i=work.findIndex(x=>x.id===record.id);if(i<0||work.some((x,j)=>j!==i&&x.origin===record.origin))throw Error('unexpected put');work[i]=structuredClone(record);inserted=true;return record.id;},true);}});
   return tx;
  };
  q.result=db;
  if(!existing){let aborted=false,created=false,indexed=false;q.transaction={abort:()=>{aborted=true;}};db.createObjectStore=(store:string,options:any)=>{assert.equal(store,'carnets');assert.deepEqual(options,{keyPath:'id'});created=true;db.objectStoreNames=this.list(['carnets']);return {createIndex:(index:string,path:string,opts:any)=>{assert.equal(index,'origine');assert.equal(path,'origin');assert.deepEqual(opts,{unique:true});indexed=true;}};};q.onupgradeneeded?.({oldVersion:0});
   if(aborted){close();q.error={name:'AbortError'};q.onerror?.({preventDefault(){}});return;}
   assert.ok(created&&indexed);this.names.set(name,state);
  }
  q.onsuccess?.({});
 },this.delayOpen?.(name)??0);return q;}
}
export const repos=(db:PairBoundary,ms=5000,provider:import('../src/expedition-j6-codec.ts').ExpeditionCodecProvider=()=>({}))=>({dentRepo:P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(db.factory,'production','dent',ms),provider),massifRepo:P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(db.factory,'production','massif',ms))});
export async function prepared(db:PairBoundary,uuid=U[0],ms=5000){
 // This factory performs the actual native source traversal, owner claim,
 // frozen writer checkpoint, and model/stage preparation; no synthetic ticket.
 const {identifiedDentFixture}=await import('./identified-dent-preparation-fixture.ts');const pair=repos(db,ms),f=await identifiedDentFixture({...pair,uuid});
 const result=await f.prepare();assert.equal(result.kind,'prepared');return {...f,...pair,ticket:result.ticket,prepared:result.prepared};
}

