import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {slotAddress,readSlotAddress,catalogueDatabase,archiveDatabase,readLegacyCatalogue,archiveLegacyFile,lookupLegacyArchive,archiveDigest,listLegacyAlpineArchives} from '../src/adventure-storage.ts';

// Minimal asynchronous IDB event/transaction model. NOT browser conformance.
// Request success precedes commit. Abort discards provisional data.
// Open/transaction faults let us test conservative handling and late cleanup.
class FakeIDB {
  dbs=new Map<string,Map<string,Map<string,unknown>>>();
  events:string[]=[];
  openFault:'blocked'|'error'|'late'|null=null;
  txFault:'abort'|'lost-ack'|'error'|'read-error'|null=null;
  handles=0;
  seed(name:string,store:string,rows:unknown[]){this.dbs.set(name,new Map([[store,new Map(rows.map((r:any,i)=>[r.id??String(i),structuredClone(r)]))]]));}
  open(name:string,version?:number){
    this.events.push('open:'+name+':'+(version===undefined?'none':version));
    const r:any={result:undefined,error:null,transaction:null,onupgradeneeded:null,onsuccess:null,onerror:null,onblocked:null};
    const fault=this.openFault;this.openFault=null;
    const execute=()=>{
      if(fault==='blocked'){r.onblocked?.({});return;}
      if(fault==='error'){r.error=new DOMException('denied','SecurityError');r.onerror?.({});return;}
      const initial=this.dbs.get(name),stores=initial??new Map<string,Map<string,unknown>>();
      let closed=false;
      this.handles++;
      const close=()=>{if(!closed){closed=true;this.handles--;this.events.push('close:'+name)}};
      const db:any={name,version:1,onversionchange:null,close,objectStoreNames:{contains:(s:string)=>stores.has(s)},
        createObjectStore:(s:string,options:unknown)=>{this.events.push('create:'+s);stores.set(s,new Map());return {}},
        transaction:(store:string,mode:string)=>this.transaction(stores,store,mode)};
      r.result=db;
      if(!initial){
        let aborted=false;
        r.transaction={abort:()=>{aborted=true;this.events.push('abort-upgrade:'+name)}};
        r.onupgradeneeded?.({oldVersion:0,newVersion:1});
        if(aborted){
          close();r.error=new DOMException('abort','AbortError');r.onerror?.({});return;
        }
        this.dbs.set(name,stores);
      }
      r.onsuccess?.({});
    };
    setTimeout(execute,fault==='late'?25:0);
    return r;
  }
  transaction(stores:Map<string,Map<string,unknown>>,store:string,mode:string){
    this.events.push('tx:'+store+':'+mode);
    const data=stores.get(store);if(!data)throw new Error('missing store');
    const draft=new Map(data);let done=false,pending=0,timer:any;
    const fault=this.txFault==='read-error'&&mode!=='readonly'?null:this.txFault;
    if(fault)this.txFault=null;
    const t:any={oncomplete:null,onabort:null,onerror:null,error:null};
    const abort=()=>{if(done)return;done=true;clearTimeout(timer);this.events.push('abort:'+mode);setTimeout(()=>t.onabort?.({}),0)};
    const schedule=()=>{
      if(done||pending)return;clearTimeout(timer);
      timer=setTimeout(()=>{
        if(done||pending)return;
        if(fault==='abort'){abort();return;}
        done=true;
        if(mode==='readwrite'){data.clear();for(const [key,val] of draft)data.set(key,val);}
        this.events.push('commit:'+mode);
        if(fault!=='lost-ack')t.oncomplete?.({});
      },0);
    };
    const request=(action:()=>unknown)=>{
      const q:any={result:undefined,error:null,onsuccess:null,onerror:null};pending++;
      setTimeout(()=>{
        if(done)return;
        try{
          if(fault==='error'||fault==='read-error')throw new Error('request fail');
          q.result=structuredClone(action());this.events.push('request-success:'+mode);q.onsuccess?.({});
        }catch(e){q.error=e;q.onerror?.({});abort();}
        finally{pending--;schedule();}
      },0);
      return q;
    };
    t.abort=abort;
    t.objectStore=(s:string)=>{
      if(s!==store)throw new Error('store mismatch');
      return {getAll:()=>request(()=>[...draft.values()]),get:(key:string)=>request(()=>draft.get(key)),
        add:(value:any)=>request(()=>{assert.equal(mode,'readwrite');this.events.push('add');if(draft.has(value.id))throw new DOMException('duplicate','ConstraintError');draft.set(value.id,structuredClone(value));return value.id;})};
    };
    schedule();
    return t;
  }
  factory(){return this as unknown as IDBFactory;}
}
const p='production' as const, lab='j6-lab' as const;
const seal={revision:1,parent:null,digest:'a'.repeat(64)};
const row={id:'dent-1',origin:'legacy-1',schema:1,revision:1,primary:'opaque raw',backup:'opaque raw',primarySeal:seal,backupSeal:seal};
const dent=catalogueDatabase('legacy','dent',p)!;
const raw=Uint8Array.of(0xef,0xbb,0xbf,0x7b,0x0d,0x0a,0x7d); // BOM/CRLF unchanged

test('addresses allow only physical slots and isolate old, identified and J6 namespaces',()=>{
  assert.equal(slotAddress('legacy',p,'1')?.primary,'duskvarn-v1-1');
  assert.equal(slotAddress('legacy',lab,'2')?.backup,'duskvarn-j6-lab-v2-2-backup');
  assert.equal(slotAddress('identified',p,'3')?.primary,'duskvarn-identity-v1-3');
  const entries=[slotAddress('legacy',p,'1'),slotAddress('legacy',lab,'1'),slotAddress('identified',p,'1'),slotAddress('identified',lab,'1')];
  assert.equal(new Set(entries.map(e=>e?.primary)).size,4);
  assert.equal(slotAddress('identified',p,'../1'),null);
  assert.equal(slotAddress('legacy','bad' as any,'1'),null);
  assert.equal(slotAddress('bogus' as any,p,'1'),null);
  assert.equal(catalogueDatabase('legacy','dent',p),'duskvarn-lab-native-dent-v11');
  assert.notEqual(catalogueDatabase('identified','dent',p),dent);
  assert.notEqual(catalogueDatabase('identified','dent',p),catalogueDatabase('identified','massif',p));
  assert.notEqual(archiveDatabase(p),archiveDatabase(lab));
  assert.notEqual(archiveDatabase(p),catalogueDatabase('identified','dent',p));
  assert.equal(catalogueDatabase('legacy','bad' as any,p),null);
});
test('a slot read error is unknown, not empty; addresses are revalidated before storage access',()=>{
  const address=slotAddress('identified',p,'1')!;
  const data=new Map([[address.primary,'primary'],[address.backup,'backup']]);
  assert.deepEqual(readSlotAddress({getItem:k=>data.get(k)??null},address),{kind:'observed',primary:'primary',backup:'backup'});
  assert.deepEqual(readSlotAddress({getItem:()=>null},address),{kind:'observed',primary:null,backup:null});
  assert.equal(readSlotAddress({getItem:()=>{throw Error('blocked')}},address).kind,'unknown');
  assert.equal(readSlotAddress({getItem:()=>assert.fail('forged key read')},{...address,primary:'duskvarn-v1-2'}).kind,'unknown');
});
test('legacy missing database aborts implicit creation, confirms absence and never creates/deletes',async()=>{
  const f=new FakeIDB();
  assert.deepEqual(await readLegacyCatalogue(f.factory(),'dent',1000),{kind:'absent'});
  assert.equal(f.dbs.size,0);assert.equal(f.handles,0);
  assert.ok(f.events.includes('open:'+dent+':none'));
  assert.ok(f.events.includes('abort-upgrade:'+dent));
  assert.equal(f.events.some(e=>e.startsWith('create:')),false);
});
test('legacy catalogue uses readonly transaction and preserves opaque observations without qualifying them',async()=>{
  const f=new FakeIDB(),bad={...row,id:'bad',extra:1};
  f.seed(dent,'carnets',[row,bad]);
  const got=await readLegacyCatalogue(f.factory(),'dent',1000);
  assert.equal(got.kind,'present');if(got.kind!=='present')return;
  assert.deepEqual(got.rows,[{kind:'shape',record:row},{kind:'opaque',record:bad}]);
  assert.ok(f.events.includes('tx:carnets:readonly'));
  assert.equal(f.events.includes('tx:carnets:readwrite'),false);
  assert.equal(f.handles,0);
});
test('legacy blocked, open errors, lookup failures and late opens never become absent',async()=>{
  for(const fault of ['blocked','error','late'] as const){
    const f=new FakeIDB();f.seed(dent,'carnets',[row]);f.openFault=fault;
    const got=await readLegacyCatalogue(f.factory(),'dent',fault==='late'?5:1000);
    assert.equal(got.kind,'unknown');if(got.kind==='unknown')assert.equal(got.reason,fault==='late'?'timeout':fault);
    await new Promise(r=>setTimeout(r,35));assert.equal(f.handles,0);
  }
  const f=new FakeIDB();f.seed(dent,'wrong',[row]);assert.equal((await readLegacyCatalogue(f.factory(),'dent',1000)).kind,'unknown');
  f.seed(dent,'carnets',[row]);f.txFault='error';assert.equal((await readLegacyCatalogue(f.factory(),'dent',1000)).kind,'unknown');
  assert.equal(f.handles,0);
});
test('late missing DB request aborts creation after timeout',async()=>{
  const f=new FakeIDB();f.openFault='late';
  assert.equal((await readLegacyCatalogue(f.factory(),'dent',5)).kind,'unknown');
  await new Promise(r=>setTimeout(r,40));assert.equal(f.dbs.size,0);assert.equal(f.handles,0);
});
test('archive digest binds exact file bytes and declared format',async()=>{
  const digest=await archiveDigest('ordinary',raw);
  assert.equal(digest,createHash('sha256').update('duskvarn-legacy-archive.v1\0ordinary\0').update(raw).digest('hex'));
  assert.notEqual(digest,await archiveDigest('dent',raw));
  assert.notEqual(digest,await archiveDigest('ordinary',raw.subarray(3)));
});
test('archive validates explicit consent and native historical byte caps before accessing IDB',async()=>{
  const f=new FakeIDB();
  assert.equal((await archiveLegacyFile(f.factory(),p,'ordinary',raw,false,1000)).kind,'refused');
  assert.equal((await archiveLegacyFile(f.factory(),p,'ordinary',new Uint8Array(170001),true,1000)).kind,'refused');
  assert.equal((await archiveLegacyFile(f.factory(),p,'dent',new Uint8Array(3000001),true,1000)).kind,'refused');
  assert.deepEqual(f.events,[]);
});
test('archive commits then rereads exact original file bytes; duplicate is idempotent',async()=>{
  const f=new FakeIDB();
  const first=await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,1000);
  assert.equal(first.kind,'preserved');if(first.kind!=='preserved')return;
  assert.equal(first.id,await archiveDigest('ordinary',raw));
  const write=f.events.indexOf('commit:readwrite'),verify=f.events.lastIndexOf('commit:readonly');
  assert.ok(write>=0&&verify>write);
  const got=await lookupLegacyArchive(f.factory(),p,'ordinary',first.id,1000);
  assert.equal(got.kind,'preserved');if(got.kind!=='preserved')return;
  assert.deepEqual(got.bytes,raw);
  const copy=await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,1000);
  assert.equal(copy.kind,'preserved');assert.deepEqual(f.events.filter(e=>e==='add'),['add']);
  assert.equal(f.handles,0);
});
test('request success followed by transaction abort is not durable archive success',async()=>{
  const f=new FakeIDB();f.txFault='abort';
  assert.equal((await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,1000)).kind,'unknown');
  assert.ok(f.events.includes('request-success:readwrite'));assert.ok(f.events.includes('abort:readwrite'));
  const digest=await archiveDigest('ordinary',raw);
  assert.equal((await lookupLegacyArchive(f.factory(),p,'ordinary',digest,1000)).kind,'absent');
});
test('lost commit ACK is resolved only by independent exact lookup, no second add',async()=>{
  const f=new FakeIDB();f.txFault='lost-ack';
  const result=await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,80);
  assert.equal(result.kind,'preserved');
  assert.deepEqual(f.events.filter(e=>e==='add'),['add']);
  assert.ok(f.events.includes('commit:readwrite'));assert.ok(f.events.includes('commit:readonly'));
  assert.equal(f.handles,0);
});
test('lookup read failure and tampered archived record are unknown, never promote',async()=>{
  const f=new FakeIDB(),digest=await archiveDigest('ordinary',raw);
  const result=await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,1000);
  assert.equal(result.kind,'preserved');
  f.txFault='read-error';assert.equal((await lookupLegacyArchive(f.factory(),p,'ordinary',digest,1000)).kind,'unknown');
  f.seed(archiveDatabase(p)!,'archives',[{id:digest,format:'ordinary',byteLength:1,bytes:Uint8Array.of(5)}]);
  assert.equal((await lookupLegacyArchive(f.factory(),p,'ordinary',digest,1000)).kind,'unknown');
  assert.equal((await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,1000)).kind,'unknown');
  assert.equal(f.handles,0);
});
test('archive lookup on nonexistent DB and invalid request never create a store',async()=>{
  const f=new FakeIDB(),id=await archiveDigest('ordinary',raw);
  assert.equal((await lookupLegacyArchive(f.factory(),p,'ordinary',id,1000)).kind,'absent');
  assert.equal(f.dbs.size,0);
  assert.equal(f.events.some(e=>e.startsWith('create:')),false);
  const calls=f.events.length;
  assert.equal((await lookupLegacyArchive(f.factory(),p,'ordinary','bad',1000)).kind,'unknown');
  assert.equal(f.events.length,calls);
});
test('archive copies original input before asynchronous hashing and isolates profile/format',async()=>{
  const f=new FakeIDB(),bytes=Uint8Array.from(raw);
  const pending=archiveLegacyFile(f.factory(),lab,'massif',bytes,true,1000);
  bytes.fill(0);
  const result=await pending;
  assert.equal(result.kind,'preserved');if(result.kind!=='preserved')return;
  assert.deepEqual(result.bytes,raw);
  assert.equal((await lookupLegacyArchive(f.factory(),p,'massif',result.id,1000)).kind,'absent');
  const sameRawDifferentFormat=await archiveLegacyFile(f.factory(),lab,'dent',raw,true,1000);
  assert.equal(sameRawDifferentFormat.kind,'preserved');
  if(sameRawDifferentFormat.kind==='preserved')assert.notEqual(sameRawDifferentFormat.id,result.id);
  assert.equal(f.handles,0);
});
test('success without a confirmed readonly recheck cannot authorize preservation',async()=>{
  const f=new FakeIDB();f.txFault='read-error';
  const result=await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,1000);
  assert.equal(result.kind,'unknown');
  assert.ok(f.events.includes('commit:readwrite'));
  assert.equal((await lookupLegacyArchive(f.factory(),p,'ordinary',await archiveDigest('ordinary',raw),1000)).kind,'preserved');
});
test('a known historic empty catalogue is present (distinct from absence)',async()=>{
  const f=new FakeIDB();f.seed(dent,'carnets',[]);
  assert.deepEqual(await readLegacyCatalogue(f.factory(),'dent',1000),{kind:'present',rows:[]});
  assert.equal(f.handles,0);
});

 test('Alpine archive listing read-only, exact digest, no creation or ordinary archive promotion',async()=>{const f=new FakeIDB();assert.deepEqual(await listLegacyAlpineArchives(f.factory(),p,1000),{kind:'absent'});assert.equal(f.dbs.size,0);const d=await archiveLegacyFile(f.factory(),p,'dent',raw,true,1000),m=await archiveLegacyFile(f.factory(),p,'massif',raw,true,1000),o=await archiveLegacyFile(f.factory(),p,'ordinary',raw,true,1000);assert.equal(d.kind,'preserved');assert.equal(m.kind,'preserved');assert.equal(o.kind,'preserved');if(d.kind!=='preserved'||m.kind!=='preserved'||o.kind!=='preserved')return;const bad='b'.repeat(64),store=f.dbs.get(archiveDatabase(p)!)!.get('archives')!;store.set(bad,{id:bad,format:'dent',byteLength:raw.length,bytes:raw});const before=f.events.filter(x=>x.startsWith('tx:archives:readwrite')).length;const listed=await listLegacyAlpineArchives(f.factory(),p,1000);assert.deepEqual(listed,{kind:'present',entries:[{id:d.id,format:'dent',byteLength:raw.length},{id:m.id,format:'massif',byteLength:raw.length}],unreadable:1});assert.equal(f.events.filter(x=>x.startsWith('tx:archives:readwrite')).length,before);assert.equal(store.has(bad),true);assert.equal(store.has(o.id),true);assert.equal((await lookupLegacyArchive(f.factory(),p,'dent',d.id,1000)).kind,'preserved');assert.equal(f.handles,0);});
