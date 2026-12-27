import {test,expect,type Page,type BrowserContext} from '@playwright/test';
import type {OwnerLease,StageClaim} from '../../src/adventure-ownership.ts';

const doc='/diagnostics/a0b-foundation/index.html';
const ownershipPath='/src/adventure-ownership.ts';
const storagePath='/src/adventure-storage.ts';
const A='12345678-9abc-4def-8123-456789abcdef';
const B='12345678-9abc-4def-9123-456789abcdef';
type Harness={owner:ReturnType<typeof import('../../src/adventure-ownership.ts').createAdventureOwnership>;leases:Record<string,OwnerLease>;stages:Record<string,StageClaim>};
type DiagnosticWindow=Window & {__a0bTest?:Harness;__a0bOldDB?:IDBDatabase;__a0bUpgrade?:{blocked:boolean;aborted:boolean}};

// The only page is test-only HTML; dynamic imports use Vite-served real source
// modules in a secure loopback origin. No product main or injected fake API.
async function blank(context:BrowserContext){
  const page=await context.newPage();
  await page.goto(doc);
  await expect(page).toHaveTitle('A0b foundation diagnostics (not the game)');
  expect(await page.evaluate(()=>({
    secure:isSecureContext,locks:typeof navigator.locks?.request==='function',
    idb:typeof indexedDB?.open==='function',sha:typeof crypto.subtle?.digest==='function',
    browser:navigator.userAgent.includes('Chrome')||navigator.userAgent.includes('Chromium')
  }))).toEqual({secure:true,locks:true,idb:true,sha:true,browser:true});
  return page;
}
async function init(page:Page){
  await page.evaluate(async path=>{
    const mod=await import(path) as typeof import('../../src/adventure-ownership.ts');
    (window as DiagnosticWindow).__a0bTest={owner:mod.createAdventureOwnership(),leases:{},stages:{}};
  },ownershipPath);
}
async function acquire(page:Page,id:string,slot:string|null,label:string){
  return page.evaluate(async({id,slot,label})=>{
    const h=(window as DiagnosticWindow).__a0bTest!;
    const l=await h.owner.acquire(id,slot===null?undefined:slot);
    if(!l)return false;
    h.leases[label]=l;
    return l.current();
  },{id,slot,label});
}
async function claim(page:Page,label:string,id:string,stageLabel:string){
  return page.evaluate(({label,id,stageLabel})=>{
    const h=(window as DiagnosticWindow).__a0bTest!,session={},writer={};
    const s=h.leases[label].claim(id,session,writer);
    if(!s)return false;
    h.stages[stageLabel]=s;
    return s.current()&&s.matches(id,session,writer);
  },{label,id,stageLabel});
}
async function retire(page:Page,label:string){
  return page.evaluate(async label=>{
    const h=(window as DiagnosticWindow).__a0bTest!,l=h.leases[label];
    l.retire();const released=await l.releaseAfterRetire();
    return {released,current:l.current()};
  },label);
}
async function held(page:Page){
  return page.evaluate(async()=>((await navigator.locks.query()).held??[]).map(x=>x.name).sort());
}
async function twoPages(context:BrowserContext){const left=await blank(context),right=await blank(context);await init(left);await init(right);return {left,right};}

test('real Web Locks: same adventure or slot excluded before stage claim, unrelated branch allowed, slot detach keeps adventure lock',async({context})=>{
  const {left,right}=await twoPages(context);
  const slot1='duskvarn-identity:slot:1',slot2='duskvarn-identity:slot:2';
  const lockA='duskvarn-identity:adventure:'+A,lockB='duskvarn-identity:adventure:'+B;
  expect(left.context()).toBe(right.context());
  expect(await acquire(left,A,'1','a')).toBe(true);
  expect(await claim(left,'a','o-'+A,'ordinary')).toBe(true);
  expect(await held(right)).toEqual([lockA,slot1].sort());
  expect(await acquire(right,B,'1','blocked-slot')).toBe(false);
  expect(await acquire(right,A,'2','blocked-adventure')).toBe(false);
  expect(await held(right)).toEqual([lockA,slot1].sort()); // partial slot 2 returned
  expect(await acquire(right,B,'2','b')).toBe(true);
  expect(await claim(right,'b','o-'+B,'other-ordinary')).toBe(true);
  expect(await held(left)).toEqual([lockA,lockB,slot1,slot2].sort());
  expect(await retire(right,'b')).toEqual({released:true,current:false});
  expect(await left.evaluate(async()=>{
    const h=(window as DiagnosticWindow).__a0bTest!,s=h.stages.ordinary,l=h.leases.a;
    s.retire();const drained=await s.drain(),detached=await l.releaseSlotAfterRetire();
    return {drained,detached,oldCurrent:s.current(),leaseCurrent:l.current(),slot:l.slot()};
  })).toEqual({drained:true,detached:true,oldCurrent:false,leaseCurrent:true,slot:null});
  expect(await held(right)).toEqual([lockA]);
  expect(await claim(left,'a','dent-'+A,'dent')).toBe(true);
  expect(await acquire(right,A,null,'blocked-dent')).toBe(false);
  expect(await acquire(right,B,'1','b2')).toBe(true);
  expect(await retire(right,'b2')).toEqual({released:true,current:false});
  expect(await retire(left,'a')).toEqual({released:true,current:false});
  expect(await acquire(right,A,null,'a-reacquired')).toBe(true);
  expect(await claim(right,'a-reacquired','massif-'+A,'massif')).toBe(true);
  expect(await retire(right,'a-reacquired')).toEqual({released:true,current:false});
  expect(await held(right)).toEqual([]);
});

test('real Web Locks: browser document close and reload release a real held lock; new coordinator must reacquire',async({context})=>{
  const {left,right}=await twoPages(context);
  expect(await acquire(left,A,'1','a')).toBe(true);
  expect(await acquire(right,A,'1','blocked')).toBe(false);
  await left.close(); // deliberately no call to retire()
  await expect.poll(()=>acquire(right,A,'1','after-close')).toBe(true);
  expect(await retire(right,'after-close')).toEqual({released:true,current:false});

  const reopened=await blank(context);await init(reopened);
  expect(await acquire(reopened,A,'1','before-reload')).toBe(true);
  expect(await acquire(right,A,null,'blocked-reload')).toBe(false);
  await reopened.reload(); // destroys old realm; no synthetic events
  expect(await reopened.evaluate(()=>!!(window as DiagnosticWindow).__a0bTest)).toBe(false);
  await expect.poll(()=>acquire(right,A,'1','after-reload')).toBe(true);
  await init(reopened);
  expect(await acquire(reopened,A,'2','blocked-again')).toBe(false);
  expect(await retire(right,'after-reload')).toEqual({released:true,current:false});
  expect(await acquire(reopened,A,'1','explicit-reacquire')).toBe(true);
  expect(await retire(reopened,'explicit-reacquire')).toEqual({released:true,current:false});
  expect(await held(right)).toEqual([]);
});

const legacyName='duskvarn-lab-native-dent-v11';
const seal={revision:1,parent:null,digest:'a'.repeat(64)};
const historical={id:'dent-1',origin:'legacy-1',schema:1,revision:1,primary:'historical primary',backup:'historical primary',primarySeal:seal,backupSeal:seal};

// Diagnostic fixture writes synthetic records only into a fresh BrowserContext.
// Deliberately do not claim native qualification; .144 shape is only observed.
async function seedOld(page:Page,keepOpen=false){
  await page.evaluate(async({legacyName,historical,keepOpen})=>{
    const db=await new Promise<IDBDatabase>((resolve,reject)=>{
      const q=indexedDB.open(legacyName,1);q.onupgradeneeded=()=>{
        const s=q.result.createObjectStore('carnets',{keyPath:'id'});
        s.createIndex('origine','origin',{unique:true});
      };q.onerror=()=>reject(q.error);q.onsuccess=()=>resolve(q.result);
    });
    await new Promise<void>((resolve,reject)=>{
      const tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').add(historical);
      tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);
    });
    if(keepOpen)(window as DiagnosticWindow).__a0bOldDB=db;else db.close();
  },{legacyName,historical,keepOpen});
}
async function catalogue(page:Page,ms=5000){
  return page.evaluate(async({path,ms})=>{
    const m=await import(path) as typeof import('../../src/adventure-storage.ts');
    return m.readLegacyCatalogue(indexedDB,'dent',ms);
  },{path:storagePath,ms});
}
async function names(page:Page){
  return page.evaluate(async()=> (await indexedDB.databases()).map(d=>d.name).sort());
}

test('real IndexedDB: read-only nonexistent legacy abort does not create DB, present .144 row and keys preserved under isolated identified addresses',async({context})=>{
  const left=await blank(context),right=await blank(context);
  expect(await names(left)).not.toContain(legacyName);
  expect(await catalogue(right)).toEqual({kind:'absent'});
  expect(await names(left)).not.toContain(legacyName);
  await seedOld(left);
  expect(await catalogue(right)).toEqual({kind:'present',rows:[{kind:'shape',record:historical}]});

  const addresses=await left.evaluate(async path=>{
    const m=await import(path) as typeof import('../../src/adventure-storage.ts');
    const legacy=m.slotAddress('legacy','production','1')!,identified=m.slotAddress('identified','production','1')!;
    localStorage.setItem(legacy.primary,'old primary');localStorage.setItem(legacy.backup,'old backup');
    return {legacy,identified,legacyDB:m.catalogueDatabase('legacy','dent','production'),identifiedDB:m.catalogueDatabase('identified','dent','production'),archiveDB:m.archiveDatabase('production')};
  },storagePath);
  expect(addresses.legacyDB).toBe(legacyName);
  expect(new Set([addresses.legacyDB,addresses.identifiedDB,addresses.archiveDB]).size).toBe(3);
  await right.evaluate(({identified})=>{
    // Only test data, using module-generated physical addresses. No game writer.
    localStorage.setItem(identified.primary,'new primary');localStorage.setItem(identified.backup,'new backup');
  },addresses);
  await left.evaluate(({legacy})=>{
    // Simulate historical non-cooperating layout write, not actual product gameplay.
    localStorage.setItem(legacy.primary,'old changed');
  },addresses);
  const observations=await right.evaluate(async({path,addresses})=>{
    const m=await import(path) as typeof import('../../src/adventure-storage.ts');
    return {old:m.readSlotAddress(localStorage,addresses.legacy),new:m.readSlotAddress(localStorage,addresses.identified)};
  },{path:storagePath,addresses});
  expect(observations).toEqual({
    old:{kind:'observed',primary:'old changed',backup:'old backup'},
    new:{kind:'observed',primary:'new primary',backup:'new backup'}
  });
  expect(await catalogue(left)).toEqual({kind:'present',rows:[{kind:'shape',record:historical}]});
  expect(await names(right)).not.toContain(addresses.identifiedDB);
});

test('real IndexedDB: an open queued behind a genuine blocked upgrade is unknown, not an empty catalogue; abort upgrade and re-read original',async({context})=>{
  const left=await blank(context),right=await blank(context);
  await seedOld(left,true);
  // Keep a real .144 v1 connection alive. The diagnostic upgrade request
  // becomes blocked; abort it once the connection closes, never update rows.
  await right.evaluate(name=>{
    const state={blocked:false,aborted:false};
    (window as DiagnosticWindow).__a0bUpgrade=state;
    const q=indexedDB.open(name,2);
    q.onblocked=()=>{state.blocked=true};
    q.onupgradeneeded=()=>q.transaction!.abort();
    q.onerror=e=>{e.preventDefault();state.aborted=q.error?.name==='AbortError'};
    q.onsuccess=()=>{q.result.close()}; // unexpected success fails the test via aborted false
  },legacyName);
  await expect.poll(()=>right.evaluate(()=> (window as DiagnosticWindow).__a0bUpgrade!.blocked)).toBe(true);
  expect(await catalogue(right,200)).toEqual({kind:'unknown',reason:'timeout'});
  await left.evaluate(()=>{(window as DiagnosticWindow).__a0bOldDB!.close();delete (window as DiagnosticWindow).__a0bOldDB});
  await expect.poll(()=>right.evaluate(()=> (window as DiagnosticWindow).__a0bUpgrade!.aborted)).toBe(true);
  expect(await catalogue(left)).toEqual({kind:'present',rows:[{kind:'shape',record:historical}]});
  const version=await right.evaluate(async name=>{
    const q=indexedDB.open(name);
    return new Promise<number>((resolve,reject)=>{
      q.onupgradeneeded=()=>q.transaction!.abort();
      q.onerror=()=>reject(q.error);
      q.onsuccess=()=>{const version=q.result.version;q.result.close();resolve(version)};
    });
  },legacyName);
  expect(version).toBe(1);
});

test('real IndexedDB: concurrent identical archive requests preserve one exact raw record, reload and returned-byte mutation do not alter it',async({context})=>{
  const left=await blank(context),right=await blank(context);
  await seedOld(left);
  const bytes=[0xef,0xbb,0xbf,0x7b,0x0d,0x0a,0x7d]; // original raw, including BOM and CRLF
  const archive=async(page:Page)=>page.evaluate(async({path,bytes})=>{
    const m=await import(path) as typeof import('../../src/adventure-storage.ts');
    const result=await m.archiveLegacyFile(indexedDB,'production','ordinary',new Uint8Array(bytes),true);
    return result.kind==='preserved'?{kind:result.kind,id:result.id,format:result.format,bytes:[...result.bytes]}:result;
  },{path:storagePath,bytes});
  const [one,two]=await Promise.all([archive(left),archive(right)]);
  expect(one.kind).toBe('preserved');expect(two.kind).toBe('preserved');
  expect(two).toEqual(one);
  if(one.kind!=='preserved'||two.kind!=='preserved')throw Error('archive preservation unconfirmed');
  expect(one.bytes).toEqual(bytes);
  const id=one.id;
  const independentDigest=await left.evaluate(async bytes=>{
    const h=new TextEncoder().encode('duskvarn-legacy-archive.v1\0ordinary\0');
    const input=new Uint8Array(h.length+bytes.length);input.set(h);input.set(bytes,h.length);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',input))].map(v=>v.toString(16).padStart(2,'0')).join('');
  },bytes);
  expect(id).toBe(independentDigest);
  await right.reload();
  const read=await right.evaluate(async({path,id})=>{
    const m=await import(path) as typeof import('../../src/adventure-storage.ts');
    const first=await m.lookupLegacyArchive(indexedDB,'production','ordinary',id);
    if(first.kind!=='preserved')return first;
    const original=[...first.bytes];first.bytes.fill(0);
    const second=await m.lookupLegacyArchive(indexedDB,'production','ordinary',id);
    if(second.kind!=='preserved')return second;
    const dbName=m.archiveDatabase('production')!;
    const rows=await new Promise<unknown[]>((resolve,reject)=>{
      const q=indexedDB.open(dbName);
      q.onupgradeneeded=()=>q.transaction!.abort();
      q.onerror=()=>reject(q.error);
      q.onsuccess=()=>{
        const db=q.result,tx=db.transaction('archives','readonly'),all=tx.objectStore('archives').getAll();
        tx.oncomplete=()=>{db.close();resolve(all.result)};
        tx.onabort=()=>{db.close();reject(tx.error)};
      };
    });
    return {kind:second.kind,original,second:[...second.bytes],count:rows.length};
  },{path:storagePath,id});
  expect(read).toEqual({kind:'preserved',original:bytes,second:bytes,count:1});
  expect(await catalogue(left)).toEqual({kind:'present',rows:[{kind:'shape',record:historical}]});
});

test('unchanged .144 ordinary reader in real Chromium preserves valid v12 future primary or backup without fallback',async({context})=>{
  const page=await blank(context);
  const result=await page.evaluate(async({id})=>{
    // Import exact, unchanged .144 reader and ordinary serializer, not main.
    // V12 is encoded by the new isolated foundation. No game runtime loaded.
    const paths=['/src/adventure-identity.ts','/src/world.ts','/src/carnets-accueil.ts','/src/adventure-storage.ts'];
    const [identity,world,reader,storage]=await Promise.all(paths.map(p=>import(p)));
    const legacy=world.serialize(world.newWorld(42));
    const identified=identity.encodeIdentityEnvelope({adventureId:id,stage:'ordinary',stageId:identity.stageIdFor(id,'ordinary'),parent:null},legacy);
    const legacyBaseline=reader.readCarnetBytes({raw:legacy,backup:legacy},true);
    const observed=[];
    for(const [slot,primary,backup] of [['1',identified,legacy],['2',legacy,identified]]){
      const address=storage.slotAddress('legacy','production',slot);
      localStorage.setItem(address.primary,primary);localStorage.setItem(address.backup,backup);
      const pair=storage.readSlotAddress(localStorage,address);
      if(pair.kind!=='observed')throw Error('fixture storage unavailable');
      const r=reader.readCarnetBytes({raw:pair.primary,backup:pair.backup},true);
      observed.push({future:r.future,stateNull:r.state===null,selectedNull:r.selectedRaw===null,
        rotationRefused:!r.canRotate(legacy)&&!r.canRotate(identified),
        unchanged:localStorage.getItem(address.primary)===primary&&localStorage.getItem(address.backup)===backup});
    }
    return {baselineSeed:legacyBaseline.state?.seed,kind:identity.parseIdentityEnvelope(identified).kind,observed};
  },{id:A});
  expect(result).toEqual({baselineSeed:42,kind:'identified',observed:[
    {future:true,stateNull:true,selectedNull:true,rotationRefused:true,unchanged:true},
    {future:true,stateNull:true,selectedNull:true,rotationRefused:true,unchanged:true}
  ]});
});
