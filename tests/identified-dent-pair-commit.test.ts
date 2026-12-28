import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/adventure-pair-store.ts';

// A factory is mechanical only; attempts must be rejected before touching it
// without the actual issued preparation and its associated owner.
test('a Dent mutation entry exists but arbitrary values cannot open or create a catalogue',async()=>{
 let opens=0;const factory={open(){opens++;throw Error('must not open');}} as unknown as IDBFactory;
 const repo=P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(factory,'production','dent'));
 assert.equal(typeof repo.deriveOrdinary,'function');
 const result=await repo.deriveOrdinary({},{});
 assert.equal(result.kind,'refused');assert.equal(opens,0);
 const forged={raw:'native-looking',profile:'production',current:()=>true};
 assert.equal((await repo.deriveOrdinary(forged,forged)).kind,'refused');assert.equal(opens,0);
});

test('Dent and Massif repository relation checks their real issued identity, profile and shared factory, not fields alone',()=>{
 const factory={} as IDBFactory,other={} as IDBFactory;
 const dent=P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(factory,'production','dent'));
 const massif=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(factory,'production','massif'));
 assert.equal(typeof P.isIdentifiedMassifRepository,'function');assert.equal(P.isIdentifiedMassifRepository(massif),true);assert.equal(P.isIdentifiedMassifRepository({...massif}),false);
 assert.equal(P.identifiedReposShareCatalogue(dent,massif),true);assert.equal(P.identifiedReposShareCatalogue({...dent},massif),false);
 assert.equal(P.identifiedReposShareCatalogue(dent,P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(other,'production','massif'))),false);
 assert.equal(P.identifiedReposShareCatalogue(dent,P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(factory,'j6-lab','massif'))),false);
 assert.equal(P.identifiedReposShareCatalogue(P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(undefined,'production','dent')),P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(undefined,'production','massif'))),false);
});

// A named mechanical IDB boundary. A request success never commits until its
// transaction completion. An aborted upgrade does not create a database.
// This is *not* a browser qualification: real Chromium diagnostics follow.
import {catalogueDatabase} from '../src/adventure-storage.ts';
const dentName=catalogueDatabase('identified','dent','production')!,massifName=catalogueDatabase('identified','massif','production')!,historical=catalogueDatabase('legacy','dent','production')!;
const U=['11111111-2222-4333-8444-555555555555','aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeee','aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeeef','aaaaaaaa-bbbb-4ccc-addd-eeeeeeeeeee0'];
type DbState={rows:any[];version:number;keyPath:string;indexPath:string;unique:boolean};
class PairBoundary {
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
    get:(id:string)=>request(()=>work.find(x=>x.id===id)),getAll:()=>request(()=>work),add:(record:any)=>{assert.equal(write,true);this.beforeAdd?.(name);return request(()=>{if(work.some(x=>x.id===record.id||x.origin===record.origin))throw Error('duplicate');work.push(structuredClone(record));inserted=true;return record.id;},true);}});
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
const repos=(db:PairBoundary,ms=5000,provider:import('../src/expedition-j6-codec.ts').ExpeditionCodecProvider=()=>({}))=>({dentRepo:P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(db.factory,'production','dent',ms),provider),massifRepo:P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(db.factory,'production','massif',ms))});
async function prepared(db:PairBoundary,uuid=U[0],ms=5000){
 // This factory performs the actual native source traversal, owner claim,
 // frozen writer checkpoint, and model/stage preparation; no synthetic ticket.
 const {identifiedDentFixture}=await import('./identified-dent-preparation-fixture.ts');const pair=repos(db,ms),f=await identifiedDentFixture({...pair,uuid});
 const result=await f.prepare();assert.equal(result.kind,'prepared');return {...f,...pair,ticket:result.ticket,prepared:result.prepared};
}

test('genuine prepared Dent genesis creates only isolated new database; exact ACK after durable re-read; no second attempt',async()=>{
 const db=new PairBoundary();db.putFixture(historical,[{id:'dent-1',origin:'legacy-1',primary:'old',backup:'old-backup'}]);const old=structuredClone(db.names.get(historical));
 const f=await prepared(db);try{
  assert.equal(db.names.has(dentName),false);assert.equal(db.names.has(massifName),false);const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);
  assert.equal(result.kind,'committed');assert.equal(result.row.revision,1);assert.equal(result.row.primary,result.row.backup);assert.equal(result.row.id,'dent-'+U[0]);assert.deepEqual(db.names.get(dentName)?.rows,[result.row]);assert.deepEqual(db.writes,[dentName]);
  const reread=await f.dentRepo.lookup(U[0]);assert.equal(reread.kind,'stable');assert.equal(P.sameIdentifiedPair(reread.row,result.row),true);
  assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.deepEqual(db.writes,[dentName]);assert.deepEqual(db.names.get(historical),old);assert.equal(db.names.has(massifName),false);assert.equal(db.handles,0);
 }finally{await f.close();}
});
test('foreign same-profile repository cannot use a genuine preparation; no target mutation',async()=>{
 const db=new PairBoundary(),foreign=new PairBoundary(),f=await prepared(db);try{const p=repos(foreign);assert.equal((await p.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.deepEqual(foreign.calls,[]);assert.deepEqual(db.writes,[]);
 const wrongProfile=P.makeIdentifiedDentRepository(P.createIdentifiedPairDriver(db.factory,'j6-lab','dent'));const count=db.calls.length;assert.equal((await wrongProfile.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.equal(db.calls.length,count);
 assert.equal((await f.dentRepo.deriveOrdinary({...f.ticket},f.prepared)).kind,'refused');assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,{...f.prepared})).kind,'refused');assert.deepEqual(db.writes,[]);
 }finally{await f.close();}
});
test('durable commit with lost oncomplete returns recovery; exact row survives and replay cannot write',async()=>{
 const db=new PairBoundary(),f=await prepared(db,U[0],1500);try{db.writeFault='lost';const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'recovery');assert.equal(P.inspectCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);assert.equal(P.consumeCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);assert.equal(db.names.get(dentName)?.rows.length,1);assert.deepEqual(db.writes,[dentName]);db.writeFault='';assert.equal((await f.dentRepo.lookup(U[0])).kind,'stable');assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.deepEqual(db.writes,[dentName]);assert.equal(db.handles,0);}finally{await f.close();}
});
test('request success followed by revoked real source claim cannot acknowledge or retain aborted write',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{db.beforeAddResult=()=>f.owner.claim.retire();const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'recovery');assert.deepEqual(db.writes,[]);assert.deepEqual(db.names.get(dentName)?.rows,[]);assert.equal((await f.dentRepo.lookup(U[0])).kind,'absent');assert.equal(db.handles,0);}finally{await f.close();}
});
test('collision on either key inserted after preparation preserves old row and refuses new add',async()=>{
 for(const field of ['id','origin']){const db=new PairBoundary();const f=await prepared(db);try{const collision={id:field==='id'?'dent-'+U[0]:'alien',origin:field==='origin'?'avent-'+U[0]:'alien',opaque:{prior:'do not modify'}};db.putFixture(dentName,[collision]);assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.deepEqual(db.names.get(dentName)?.rows,[collision]);assert.deepEqual(db.writes,[]);}finally{await f.close();}}
});


test('transaction double-key compare catches collision that appears only after both absence probes; no upsert',async()=>{
 for(const field of ['id','origin']){const db=new PairBoundary(),f=await prepared(db);try{
  const collision={id:field==='id'?'dent-'+U[0]:'alien',origin:field==='origin'?'avent-'+U[0]:'alien',opaque:{prior:'do not modify'}};
  db.beforeWriteTransaction=name=>{assert.equal(name,dentName);db.names.get(name)!.rows.push(collision);};
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'recovery');assert.equal(result.reason,'collision');assert.deepEqual(db.names.get(dentName)?.rows,[collision]);assert.deepEqual(db.writes,[]);assert.equal(db.handles,0);
 }finally{await f.close();}}
});
test('actual source claim revoked at transaction creation cannot insert',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{let adds=0;db.beforeWriteTransaction=()=>f.owner.claim.retire();db.beforeAdd=()=>{adds++;};assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'recovery');assert.equal(adds,0);assert.deepEqual(db.writes,[]);assert.deepEqual(db.names.get(dentName)?.rows,[]);}finally{await f.close();}
});
test('unknown Massif route after preparation refuses before opening a target write transaction',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{db.blockedOpen=name=>name===massifName;const before=db.calls.length;const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'refused');assert.equal(result.reason,'blocked');assert.deepEqual(db.calls.slice(before).filter(x=>x.startsWith('readwrite:')),[]);assert.equal(db.names.has(dentName),false);assert.deepEqual(db.writes,[]);}finally{await f.close();}
});
test('mechanical request error or transaction abort after actual add never accumulates a row or lets retry',async()=>{
 for(const fault of ['request-error','abort'] as const){const db=new PairBoundary(),f=await prepared(db);try{db.writeFault=fault;assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'recovery');assert.deepEqual(db.names.get(dentName)?.rows,[]);assert.deepEqual(db.writes,[]);db.writeFault='';assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.deepEqual(db.writes,[]);assert.equal(db.handles,0);}finally{await f.close();}}
});
test('four genuine source journeys with same native seed and distinct IDs make four durable rows without legacy cap',async()=>{
 const db=new PairBoundary(),old=db.putFixture(historical,[{id:'dent-1',origin:'legacy-1',primary:'old',backup:'old-backup'}]);const preserved=structuredClone(old);
 for(const uuid of U){const f=await prepared(db,uuid);try{const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');assert.equal(result.row.id,'dent-'+uuid);assert.equal(result.row.origin,'avent-'+uuid);assert.equal(result.row.revision,1);const read=await f.dentRepo.lookup(uuid);assert.equal(read.kind,'stable');assert.equal(read.session.cloches.world.seed,42);}finally{await f.close();}}
 assert.equal(db.names.get(dentName)?.rows.length,4);assert.deepEqual(db.names.get(historical),preserved);assert.deepEqual(db.writes,[dentName,dentName,dentName,dentName]);assert.equal(db.names.has(massifName),false);assert.equal(db.handles,0);
});


test('actual claim revoked after add callback but before commit ACK preserves durable row as recovery, never retries',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{db.afterAdd=()=>f.owner.claim.retire();const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'recovery');assert.equal(db.names.get(dentName)?.rows.length,1);assert.deepEqual(db.writes,[dentName]);assert.equal((await f.dentRepo.lookup(U[0])).kind,'stable');assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.deepEqual(db.writes,[dentName]);}finally{await f.close();}
});

test('native post-commit qualification cannot acknowledge row replaced after first readback; preserve replacement',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{const foreign={id:'dent-'+U[0],origin:'avent-'+U[0],changed:'external'};db.afterRead=name=>{if(db.writes.length&&name===dentName){db.afterRead=undefined;db.names.get(name)!.rows=[foreign];}};
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'recovery');assert.deepEqual(db.names.get(dentName)?.rows,[foreign]);assert.deepEqual(db.writes,[dentName]);assert.equal((await f.dentRepo.lookup(U[0])).kind,'preserve');assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.deepEqual(db.writes,[dentName]);
 }finally{await f.close();}
});
test('opaque Massif successor blocks a new Dent genesis after genuine preparation',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{const prior={id:'massif-'+U[0],origin:'avent-'+U[0],opaque:'unknown format'};db.putFixture(massifName,[prior]);const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'refused');assert.equal(result.reason,'occupied');assert.equal(db.names.has(dentName),false);assert.deepEqual(db.names.get(massifName)?.rows,[prior]);assert.deepEqual(db.writes,[]);}finally{await f.close();}
});


test('blocked initialization after both genuine route probes is terminal recovery; no retry or row',async()=>{
 const db=new PairBoundary();db.putFixture(massifName);const f=await prepared(db);try{
  db.afterRead=name=>{if(name===massifName)db.blockedOpen=n=>n===dentName;};const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'recovery');assert.equal(result.reason,'blocked');assert.equal(db.names.has(dentName),false);assert.deepEqual(db.writes,[]);db.blockedOpen=undefined;assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');assert.equal(db.names.has(dentName),false);
 }finally{await f.close();}
});
test('late initialization after target timeout aborts upgrade, never manufactures a successful row',async()=>{
 const db=new PairBoundary();db.putFixture(massifName);const f=await prepared(db,U[0],250);try{
  db.afterRead=name=>{if(name===massifName)db.delayOpen=n=>n===dentName?400:0;};const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'recovery');assert.equal(result.reason,'timeout');db.delayOpen=undefined;await new Promise(r=>setTimeout(r,450));assert.equal(db.names.has(dentName),false);assert.deepEqual(db.writes,[]);assert.equal(db.handles,0);
 }finally{await f.close();}
});


test('genuine paid J6 ordinary route qualifies Dent commit; dynamic revoke at real target transaction prevents any add',async()=>{
 const {makeJ6OrdinaryDentGateFixture}=await import('./j6-massif-cross-fixture.ts'),paid=makeJ6OrdinaryDentGateFixture();console.log('actual paid outward Dent gate',paid.steps);
 const {encodeIdentityEnvelope}=await import('../src/adventure-identity.ts');const {identifiedDentFixture,dentFixtureIdentity}=await import('./identified-dent-preparation-fixture.ts');
 const db=new PairBoundary();
 for(const [i,uuid] of U.slice(0,2).entries()){
  let admitted=true;const provider=()=>admitted?{j6LiveLabCodec:true as const}:{};const pair=repos(db,10000,provider),identity=dentFixtureIdentity(uuid);
  const f=await identifiedDentFixture({...pair,uuid,raw:encodeIdentityEnvelope(identity,paid.ordinaryPrior),backupRaw:encodeIdentityEnvelope(identity,paid.ordinaryBackup),codec:provider,j6Enabled:true,advance:false,modelTimeout:12000});
  try{const before=performance.now(),p=await f.prepare();console.log('paid preparation',i,p.kind,p.kind==='refused'?p.reason:null,Math.round(performance.now()-before));assert.equal(p.kind,'prepared',JSON.stringify({iteration:i,outcome:p,counts:f.counts()}));const original=f.writer.acknowledged(f.storage);assert.ok(original);let adds=0;db.beforeAdd=()=>{adds++;};if(i===1)db.beforeWriteTransaction=()=>{admitted=false;};
   const start=performance.now(),result=await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared);console.log('paid target result',i,result.kind,'reason'in result?result.reason:null,Math.round(performance.now()-start));assert.equal(result.kind,i===0?'committed':'recovery',JSON.stringify({iteration:i,kind:result.kind,reason:'reason'in result?result.reason:null}));assert.equal(adds,i===0?1:0);assert.equal(db.names.get(dentName)?.rows.length,1);assert.deepEqual([f.storage.getItem(f.address.primary),f.storage.getItem(f.address.backup)],[original.raw,original.backup]);
   if(i===0){assert.equal((await pair.dentRepo.lookup(uuid)).kind,'stable');assert.equal(result.row.revision,1);}else{assert.equal((await pair.dentRepo.lookup(uuid)).kind,'absent');assert.equal((await pair.dentRepo.deriveOrdinary(p.ticket,p.prepared)).kind,'refused');}
  }finally{db.beforeWriteTransaction=undefined;await f.close();}
 }
 assert.deepEqual(db.writes,[dentName]);
});

test('actual source physical pair changes after last target-read proof but before tracked job resolves: no false committed ACK',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{let readbacks=0,changed=false;
 db.afterRead=name=>{if(db.writes.length&&name===dentName&&++readbacks===2){
  // Transaction oncomplete already resolved its read promise. The first
  // microtask follows observe(), the second follows its awaited caller's
  // final guard but precedes claim.run's asynchronous result publication.
  queueMicrotask(()=>queueMicrotask(()=>{f.data.set(f.address.primary,'opaque-after-final-proof');changed=true;}));
 }};
 const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.ok(changed&&readbacks===2);assert.equal(result.kind,'recovery');assert.equal(P.inspectCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);assert.equal(P.consumeCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);assert.equal(db.names.get(dentName)?.rows.length,1);assert.deepEqual(db.writes,[dentName]);assert.equal(f.data.get(f.address.primary),'opaque-after-final-proof');assert.equal((await f.dentRepo.deriveOrdinary(f.ticket,f.prepared)).kind,'refused');
 }finally{await f.close();}
});

test('only actual final genesis ACK issues exact one-shot handoff, never row shape or stable lookup',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');
  const stable=await f.dentRepo.lookup(U[0]);assert.equal(stable.kind,'stable');
  const another=repos(db).dentRepo;
  for(const fake of [{...result},stable,result.row,Object.freeze({kind:'committed',row:result.row})]){
   assert.equal(P.inspectCommittedDentGenesis(fake,f.ticket,f.prepared,f.dentRepo),null);
   assert.equal(P.consumeCommittedDentGenesis(fake,f.ticket,f.prepared,f.dentRepo),null);
  }
  assert.equal(P.inspectCommittedDentGenesis(result,f.ticket,f.prepared,another),null);
  assert.equal(P.consumeCommittedDentGenesis(result,{...f.ticket},f.prepared,f.dentRepo),null);
  assert.equal(P.consumeCommittedDentGenesis(result,f.ticket,{...f.prepared},f.dentRepo),null);
  const observed=P.inspectCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo);assert.ok(observed);
  assert.equal(observed.repo,f.dentRepo);assert.equal(observed.ticket,f.ticket);assert.equal(observed.prepared,f.prepared);assert.equal(observed.identity.adventureId,U[0]);assert.equal(observed.row,result.row);assert.ok(Object.isFrozen(observed.row)&&Object.isFrozen(observed.row.primarySeal)&&Object.isFrozen(observed.row.backupSeal));
  let reentrant=0;f.setSubjectRead(()=>{reentrant++;assert.equal(P.consumeCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);});
  assert.equal(P.consumeCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),observed);assert.ok(reentrant>0);f.setSubjectRead(()=>{});
  assert.equal(P.inspectCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);assert.equal(P.consumeCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);
  assert.deepEqual(db.writes,[dentName]);
 }finally{await f.close();}
});
test('real durable genesis result cannot confer handoff after source claim revocation',async()=>{
 const db=new PairBoundary(),f=await prepared(db);try{
  const result=await f.dentRepo.deriveOrdinary(f.ticket,f.prepared);assert.equal(result.kind,'committed');f.owner.claim.retire();
  assert.equal(P.inspectCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);assert.equal(P.consumeCommittedDentGenesis(result,f.ticket,f.prepared,f.dentRepo),null);assert.deepEqual(db.writes,[dentName]);
 }finally{await f.close();}
});
