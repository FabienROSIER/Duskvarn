import {test} from 'node:test';import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
import {makeExpeditionRepository,readExpeditionCopies,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-store.ts';
import {makeDentLabRepository,readDentLabCopies} from '../src/expedition-dent-store.ts';
import {readExpeditionSave,readNativeDentSave,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {nativeDentPassage} from '../src/expedition-dent.ts';
import {dist} from '../src/world.ts';
const f=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
function db(){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve(),fail=false,hook:(()=>void)|undefined;
 return {force(r:ExpeditionRecord){sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);},fail(){fail=true;},beforeWrite(cb:()=>void){hook=cb;},run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const work=tail.then(async()=>{if(write&&hook){const h=hook;hook=undefined;h();}sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const result=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});if(write&&fail){fail=false;throw Error('SQL rollback');}sql.exec('COMMIT');return result;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=work.then(()=>{},()=>{});return work;}};
}
function gate(s:ExpeditionSession){const w=s.cloches.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);
 }
 assert.ok(nativeDentPassage(s));return saveExpedition(s);
}
const key='duskvarn-v1-1';
function oldAtGate(){const r=readExpeditionSave(f.backup);assert.ok(r.kind==='legacy');const raw=gate(r.session),observed={raw,backup:f.backup},m=new Map([[key,raw],[key+'-backup',f.backup]]);return {observed,m,source:{getItem:(k:string)=>m.get(k)??null}};}
test('Dent legacy consent exact pair and guard, real SQL rollback, old reader fail closed',async()=>{
 const f=oldAtGate(),driver=db(),repo=makeDentLabRepository(driver),derive=(explicit=true,current=()=>true)=>repo.deriveLegacy('dent-a','1',f.source,f.observed,'primary',explicit,current);
 await assert.rejects(derive(false));await assert.rejects(derive(true,()=>false));assert.equal(await repo.get('dent-a'),null);
 driver.beforeWrite(()=>f.m.set(key+'-backup',f.observed.raw));await assert.rejects(derive());f.m.set(key+'-backup',f.observed.backup);
 let ticket=true;driver.beforeWrite(()=>ticket=false);await assert.rejects(derive(true,()=>ticket));assert.equal(await repo.get('dent-a'),null);
 driver.fail();await assert.rejects(derive());assert.equal(await repo.get('dent-a'),null);
 const row=await derive();assert.equal((await readDentLabCopies(row)).kind,'stable');assert.equal((await readExpeditionCopies(row)).kind,'preserve');assert.equal(readExpeditionSave(row.primary).kind,'future');assert.deepEqual([...f.m.values()],[f.observed.raw,f.observed.backup]);
 const r=readNativeDentSave(row.primary);assert.ok(r.kind==='composite');stepExpeditionSession(r.session,.25,{steer:0,throttle:0});const next=saveExpedition(r.session);
 driver.fail();await assert.rejects(repo.save(row,next));assert.deepEqual(await repo.get(row.id),row);
 const writes=await Promise.allSettled([repo.save(row,next),repo.save(row,next)]);assert.equal(writes.filter(r=>r.status==='fulfilled').length,1);
 const current=(await repo.get(row.id))!;assert.equal(current.backup,row.primary);assert.equal(current.revision,2);
 const bundle=await repo.exportCopy(current),other=makeDentLabRepository(db());await assert.rejects(other.importCopy(bundle,false));assert.deepEqual(await other.importCopy(bundle,true),current);assert.equal(await other.exportCopy(current),bundle);
});
test('paid Moulin source pair exact, new Dent coexists, original E1 remains independently valid',async()=>{
 const driver=db(),old=makeExpeditionRepository(driver),source={getItem:(k:string)=>k===key?f.raw:k===key+'-backup'?f.backup:null};
 const a=await old.derive('moulin-a','1',source,{raw:f.raw,backup:f.backup},'primary',f.saw,f.box,true),r=readExpeditionSave(a.primary);assert.ok(r.kind==='composite');const atGate=await old.save(a,gate(r.session));
 const target=makeDentLabRepository(db());let current=true;
 await assert.rejects(target.deriveMoulin('dent-a',atGate,old.get,false,()=>true));
 const before=await old.get(atGate.id),derived=await target.deriveMoulin('dent-a',atGate,old.get,true,()=>current);
 assert.deepEqual(await old.get(atGate.id),before);assert.equal((await readExpeditionCopies(atGate)).kind,'stable');
 assert.deepEqual(JSON.parse(derived.primary).requires,['dent-nav.v1','moulin-relais.v1']);assert.equal(readExpeditionSave(derived.primary).kind,'future');
 const q=readNativeDentSave(derived.primary);assert.ok(q.kind==='composite');assert.deepEqual(q.session.moulin,r.session.moulin);
 current=false;await assert.rejects(target.deriveMoulin('other',atGate,old.get,true,()=>current));assert.equal(await target.get('other'),null);
 const staleTarget=makeDentLabRepository(db());let reads=0;
 await assert.rejects(staleTarget.deriveMoulin('stale',atGate,async id=>{
  const row=await old.get(id);if(++reads===1){const r=readExpeditionSave(atGate.primary);assert.ok(r.kind==='composite');stepExpeditionSession(r.session,.25,{steer:0,throttle:0});await old.save(atGate,saveExpedition(r.session));}return row;
 },true,()=>true));assert.equal(await staleTarget.get('stale'),null);assert.equal((await old.get(atGate.id))!.backup,atGate.primary);
});

test('Dent pair same-revision valid substitution refused during first read and transaction CAS',async()=>{
 const f=oldAtGate(),a=db(),b=db(),ra=makeDentLabRepository(a),rb=makeDentLabRepository(b);
 const derive=(repo:ReturnType<typeof makeDentLabRepository>)=>repo.deriveLegacy('same','1',f.source,f.observed,'primary',true,()=>true);
 const x=await derive(ra),y=await derive(rb);assert.deepEqual(x,y);
 function next(raw:string,steer:number){const r=readNativeDentSave(raw);assert.ok(r.kind==='composite');stepExpeditionSession(r.session,.25,{steer,throttle:.7});return saveExpedition(r.session);}
 const aa=await ra.save(x,next(x.primary,1)),bb=await rb.save(y,next(y.primary,-1));assert.equal(aa.revision,bb.revision);assert.notEqual(aa.primary,bb.primary);assert.equal((await readDentLabCopies(bb)).kind,'stable');
 const candidate=next(aa.primary,0);a.force(bb);await assert.rejects(ra.save(aa,candidate));assert.deepEqual(await ra.get(x.id),bb);
 a.force(aa);a.beforeWrite(()=>a.force(bb));await assert.rejects(ra.save(aa,candidate));assert.deepEqual(await ra.get(x.id),bb);
 assert.equal((await readDentLabCopies({...bb,backup:bb.primary})).kind,'preserve');
});
