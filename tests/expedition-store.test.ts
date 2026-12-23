import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readExpeditionSave,saveExpedition} from '../src/expedition-save.ts';
import {makeExpeditionRepository,readExpeditionCopies,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-store.ts';
import {stock,dist,place,canPlace,type P} from '../src/world.ts';
import {clochesSession,saveClochesSession,readClochesSession} from '../src/cloches-session.ts';
import {premierAccostage} from './defile-fixture.ts';
import {moulinLinkClear,chargeMoulin,uninstallMoulin} from '../src/moulin.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {saveKey,readCarnet} from '../src/carnets-accueil.ts';
import {slotBytes} from '../src/carnet-ecriture.ts';

function paidFixture(){
 const w=premierAccostage(42);w.t=1120;w.bag={bois:40,pierre:35,fibre:26,baies:0};w.axe=true;w.atelier={...stock(w),planche:12,corde:9,cape:true};
 const o={...w.player},grid:P[]=[];for(let dx=-3.3;dx<=3.3;dx+=.3)for(let dz=-3.3;dz<=3.3;dz+=.3)if(Math.hypot(dx,dz)<=3.3)grid.push({x:o.x+dx,z:o.z+dz});
 const build=(kind:Parameters<typeof place>[1],point:P)=>{assert.ok(place(w,kind,point,0).ok);return w.buildings.at(-1)!;};
 const saw=build('scierie',{x:o.x-.1,z:o.z-.9}),box=build('casier',grid.find(p=>dist(p,saw)<=3.5&&moulinLinkClear(w,saw,p)&&canPlace(w,'casier',p,0).ok)!);build('etabli',{x:o.x,z:o.z-3.3});
 const raw=saveClochesSession(clochesSession(w)),key=saveKey('1'),backup=' '+raw+'\n',legacy=new Map([[key,raw],[key+'-backup',backup]]);
 const source={getItem:(k:string)=>legacy.get(k)??null};
 return {raw,saw:saw.id,box:box.id,key,backup,legacy,source,observed:slotBytes(source,key)};
}
// Real SQLite transactional test driver: single-row pair, SQL BEGIN/COMMIT and rollback;
// serialize concurrent calls to one actual connection (no claim of browser IDB execution).
function sqliteDriver(path=':memory:'){
 const sql=new DatabaseSync(path);sql.exec('CREATE TABLE IF NOT EXISTS pair(id TEXT PRIMARY KEY, origin TEXT NOT NULL UNIQUE, json TEXT NOT NULL)');
 let tail=Promise.resolve(),fail=false,hook:(()=>void)|undefined;
 const row=(id:string)=>{const a=sql.prepare('SELECT json FROM pair WHERE id=?').get(id);return a?JSON.parse(a.json as string) as ExpeditionRecord:undefined;};
 const put=(r:ExpeditionRecord)=>sql.prepare('UPDATE pair SET json=? WHERE id=?').run(JSON.stringify(r),r.id);
 return {
  close(){sql.close();},failCommit(){fail=true;},beforeWrite(f:()=>void){hook=f;},force(r:ExpeditionRecord){put(r);},
  run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>):Promise<T>{
   const task=tail.then(async()=>{if(write&&hook){const f=hook;hook=undefined;f();}
    sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{
     const result=await fn({get:async id=>row(id),all:async()=>sql.prepare('SELECT json FROM pair').all().map(a=>JSON.parse(a.json as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{put(r);}});
     if(write&&fail){fail=false;throw Error('SQL injected before COMMIT');}
     sql.exec('COMMIT');return result;
    }catch(e){sql.exec('ROLLBACK');throw e;}
   });tail=task.then(()=>{},()=>{});return task;
  }
 };
}
const fcopy=(repo:ReturnType<typeof makeExpeditionRepository>,f:ReturnType<typeof paidFixture>,explicit=true,id='copy-a')=>repo.derive(id,'1',f.source,f.observed,'primary',f.saw,f.box,explicit);
function next(raw:string,kind:'charge'|'dismantle'|'tick'='charge'){
 const r=readExpeditionSave(raw);assert.ok(r.kind==='composite');
 if(kind==='charge')assert.ok(chargeMoulin(r.session,3).ok);
 else if(kind==='dismantle')assert.ok(uninstallMoulin(r.session).ok);
 else stepExpeditionSession(r.session,.25,{steer:0,throttle:0});
 return saveExpedition(r.session);
}
test('consented paid snapshot only, stale either original byte refuses, failure rollback',async()=>{
 const f=paidFixture(),db=sqliteDriver(),repo=makeExpeditionRepository(db);
 await assert.rejects(fcopy(repo,f,false));assert.equal(await repo.get('copy-a'),null);
 f.legacy.set(f.key,f.backup);await assert.rejects(fcopy(repo,f));f.legacy.set(f.key,f.raw);
 f.legacy.set(f.key+'-backup',f.raw);await assert.rejects(fcopy(repo,f));f.legacy.set(f.key+'-backup',f.backup);
 db.beforeWrite(()=>f.legacy.set(f.key+'-backup',f.raw));await assert.rejects(fcopy(repo,f));f.legacy.set(f.key+'-backup',f.backup);
 db.failCommit();await assert.rejects(fcopy(repo,f));assert.equal(await repo.get('copy-a'),null);assert.deepEqual(slotBytes(f.source,f.key),f.observed);
 const mounted=await fcopy(repo,f);assert.equal(mounted.revision,1);assert.equal(mounted.primary,mounted.backup);assert.equal((await readExpeditionCopies(mounted)).kind,'stable');assert.deepEqual(slotBytes(f.source,f.key),f.observed);
 const old=readClochesSession(f.raw)!,r=readExpeditionSave(mounted.primary);assert.ok(r.kind==='composite');assert.equal(old.world.bag.bois-r.session.cloches.world.bag.bois,2);assert.equal(old.world.bag.pierre-r.session.cloches.world.bag.pierre,2);assert.equal(stock(old.world).planche-stock(r.session.cloches.world).planche,2);assert.equal(stock(old.world).corde-stock(r.session.cloches.world).corde,1);
 await assert.rejects(fcopy(repo,f,true,'copy-b'));assert.equal(await repo.get('copy-b'),null);
});
test('CAS competing writers and real SQL rollback preserve exact pair; invalid data never writes',async()=>{
 const f=paidFixture(),db=sqliteDriver(),repo=makeExpeditionRepository(db),row=await fcopy(repo,f);
 const a=next(row.primary),b=next(row.primary,'dismantle');
 db.failCommit();await assert.rejects(repo.save(row,a));assert.deepEqual(await repo.get(row.id),row);
 const writes=await Promise.allSettled([repo.save(row,a),repo.save(row,b)]);assert.equal(writes.filter(w=>w.status==='fulfilled').length,1);assert.equal(writes.filter(w=>w.status==='rejected').length,1);
 const current=(await repo.get(row.id))!;assert.equal(current.revision,2);assert.equal(current.backup,row.primary);assert.equal((await readExpeditionCopies(current)).kind,'stable');
 const same=await repo.save(current,current.primary);assert.deepEqual(same,current);
 for(const version of [10,101,102,103,104,105,120]){await assert.rejects(repo.save(current,JSON.stringify({version,requires:['lab.v1']})));assert.deepEqual(await repo.get(row.id),current);}
 const future=JSON.parse(current.primary);future.requires.push('dent-nav.v1');await assert.rejects(repo.save(current,JSON.stringify(future)));assert.deepEqual(await repo.get(row.id),current);
});
test('two independently valid same-revision branches substituted before initial read or write are refused',async()=>{
 const f=paidFixture(),a=sqliteDriver(),b=sqliteDriver(),ra=makeExpeditionRepository(a),rb=makeExpeditionRepository(b);
 const x=await fcopy(ra,f),y=await fcopy(rb,f);assert.deepEqual(x,y);
 const branchA=await ra.save(x,next(x.primary)),branchB=await rb.save(y,next(y.primary,'dismantle'));assert.equal(branchA.revision,branchB.revision);assert.equal((await readExpeditionCopies(branchB)).kind,'stable');assert.notEqual(branchA.primary,branchB.primary);
 const candidate=next(branchA.primary,'tick');a.force(branchB);await assert.rejects(ra.save(branchA,candidate));assert.deepEqual(await ra.get(x.id),branchB);
 a.force(branchA);a.beforeWrite(()=>a.force(branchB));await assert.rejects(ra.save(branchA,candidate));assert.deepEqual(await ra.get(x.id),branchB);
});
test('old reader keeps both exported copies, seals catch divergent and damaged records; future legacy pair preserved',async()=>{
 const f=paidFixture(),repo=makeExpeditionRepository(sqliteDriver()),row=await fcopy(repo,f),r=await repo.save(row,next(row.primary));
 for(const broken of [{...r,backup:r.primary},{...r,primarySeal:{...r.primarySeal,digest:'0'.repeat(64)}},{...r,primary:r.backup},{...r,origin:'2'}])assert.equal((await readExpeditionCopies(broken)).kind,'preserve');
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');try{
  for(const [primary,backup] of [[r.primary,r.backup],[f.raw,r.primary],[r.backup,f.backup]]){
   const mem=new Map([[f.key,primary],[f.key+'-backup',backup]]);Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>mem.get(k)??null}});
   const inspected=readCarnet('1',true);assert.ok(inspected.future);assert.equal(inspected.state,null);assert.equal(inspected.canRotate(f.raw),false);assert.deepEqual([...mem.values()],[primary,backup]);
  }
 }finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else Reflect.deleteProperty(globalThis,'localStorage');}
 f.legacy.set(f.key+'-backup',JSON.stringify({version:10,requires:['lab.v1']}));const pair=slotBytes(f.source,f.key);
 await assert.rejects(makeExpeditionRepository(sqliteDriver()).derive('other','1',f.source,pair,'primary',f.saw,f.box,true));assert.deepEqual(slotBytes(f.source,f.key),pair);
});

test('chosen backup snapshot, concurrent opt-in and actual file reopen preserve the paid copy',async(t)=>{
 const f=paidFixture(),dir=mkdtempSync(join(tmpdir(),'dusk-e1-sql-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const file=join(dir,'pairs.sqlite'),db=sqliteDriver(file),repo=makeExpeditionRepository(db);
 const source=readExpeditionSave(f.raw);assert.ok(source.kind==='legacy');
 stepExpeditionSession(source.session,.25,{steer:0,throttle:0});
 const changedPrimary=saveExpedition(source.session);assert.notEqual(changedPrimary,f.raw);
 f.legacy.set(f.key,changedPrimary);const pair=slotBytes(f.source,f.key);
 const derive=(id:string)=>repo.derive(id,'1',f.source,pair,'backup',f.saw,f.box,true);
 const results=await Promise.allSettled([derive('one'),derive('two')]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(results.filter(x=>x.status==='rejected').length,1);
 const first=results.find(x=>x.status==='fulfilled')!;assert.equal(first.status,'fulfilled');const row=first.value;
 const chosen=readExpeditionSave(row.primary);assert.ok(chosen.kind==='composite');assert.equal(chosen.session.cloches.world.t,readClochesSession(f.backup)!.world.t);
 assert.equal(slotBytes(f.source,f.key).raw,changedPrimary);assert.equal(slotBytes(f.source,f.key).backup,f.backup);
 const advanced=await repo.save(row,next(row.primary));db.close();
 const reopened=sqliteDriver(file),back=makeExpeditionRepository(reopened);try{
  assert.deepEqual(await back.get(advanced.id),advanced);assert.equal((await readExpeditionCopies(advanced)).kind,'stable');
  reopened.failCommit();await assert.rejects(back.save(advanced,next(advanced.primary,'tick')));
 }finally{reopened.close();}
 const last=sqliteDriver(file);try{assert.deepEqual(await makeExpeditionRepository(last).get(advanced.id),advanced);}finally{last.close();}
});
test('validation binds its own immutable row snapshot across async hashing',async()=>{
 const f=paidFixture(),repo=makeExpeditionRepository(sqliteDriver()),row=await fcopy(repo,f);
 const before=structuredClone(row),pending=readExpeditionCopies(row);
 row.primary='tampered while hashing';
 const checked=await pending;assert.ok(checked.kind==='stable');assert.deepEqual(checked.sealed,before);
 assert.equal(saveExpedition(checked.session),before.primary);
});
test('explicit pair export/import round trips both exact sealed bytes without replacing existing origins',async()=>{
 const f=paidFixture(),source=makeExpeditionRepository(sqliteDriver()),genesis=await fcopy(source,f);
 const row=await source.save(genesis,next(genesis.primary)),bundle=await source.exportCopy(row);
 const parsed=JSON.parse(bundle);assert.equal(parsed.format,'duskvarn-expedition-pair.v1');assert.deepEqual(parsed.record,row);
 const target=makeExpeditionRepository(sqliteDriver());await assert.rejects(target.importCopy(bundle,false));assert.equal(await target.get(row.id),null);
 for(const edit of [(a:any)=>a.record.backup=a.record.primary,(a:any)=>a.record.origin='2',(a:any)=>a.record.primary=JSON.stringify({version:10}),(a:any)=>a.format='other']){
  const broken=JSON.parse(bundle);edit(broken);await assert.rejects(target.importCopy(JSON.stringify(broken),true));assert.equal(await target.get(row.id),null);
 }
 const restored=await target.importCopy(bundle,true);assert.deepEqual(restored,row);assert.equal(await target.exportCopy(restored),bundle);
 await assert.rejects(target.importCopy(bundle,true));assert.deepEqual(await target.get(row.id),row);
 const branch=await target.save(restored,next(restored.primary,'tick'));assert.equal(branch.backup,row.primary);assert.deepEqual(await source.get(row.id),row);
});
