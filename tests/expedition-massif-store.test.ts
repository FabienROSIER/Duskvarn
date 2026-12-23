import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {readExpeditionSave,readNativeDentSave,readNativeMassifSave,saveExpedition,deriveDentCopy,deriveMoulinCopy,deriveMassifCopy} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent,stepNativeDent} from '../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../src/expedition-massif.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {chargeMoulin,setMoulinEnabled,moulinView,takeMoulinPlanks,validMoulinMachine,moulinWind} from '../src/moulin.ts';
import {dist,stock} from '../src/world.ts';
type Point={x:number;z:number};
const fixtures=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'));
const millFixture=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
const idle={steer:0,throttle:0};
function runner(initial:ExpeditionSession,paid:boolean){
 let s=initial,ticks=0,total=0;
 const tick=(dt:number,helm=idle,dir:Point={x:0,z:0})=>{
  const w=s.cloches.world,before=w.t,v=moulinView(s),reserved=s.moulin?.job!==undefined;stepExpeditionSession(s,dt,helm,dir);
  assert.equal(s.cloches.world,w);const elapsed=w.t-before;assert.ok(Math.abs(elapsed-Math.min(dt,.25))<1e-8,'one clock');
  if(paid){const now=moulinView(s)!;assert.equal(now.source+(s.moulin?.job?3:0)+now.rack+now.issued,12);assert.ok(validMoulinMachine(w,s.moulin));const saw=w.buildings.find(b=>b.id===s.moulin!.sawId)!;
   const available=(reserved?v!.duration-v!.dose:0)+Math.min(Math.floor(v!.source/3),Math.floor((12-v!.rack)/3)-(reserved?1:0))*v!.duration;
   const expected=Math.min(available,elapsed*moulinWind(w,saw,before+elapsed/2).power);
   assert.ok(Math.abs(now.energy-v!.energy-expected)<1e-6,'exact single native service energy');}
  assert.equal(w.died,0);ticks++;total+=elapsed;
 };
 const row=(q:Point,pose:()=>{x:number;z:number;heading:number;speed:number})=>{
  for(let i=0;i<22000;i++){const p=pose(),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;
   const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
  }assert.fail('Q not reached '+JSON.stringify(q));
 };
 const walk=(q:Point,pose:()=>Point,gap=.11)=>{
  for(let i=0;i<10000;i++){const p=pose(),L=dist(p,q);if(L<gap)return;tick(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}assert.fail('foot not reached '+JSON.stringify(q));
 };
 const warm=()=>{for(let i=0;s.cloches.world.player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(s.cloches.world.player.temp>=96,'actual shelter warms');};
 return {get:()=>s,replace:(next:ExpeditionSession)=>s=next,tick,row,walk,warm,metrics:()=>({ticks,total})};
}
function start(seed:number,paid:boolean){
 if(paid){
  const old=millFixture.raw,derived=deriveMoulinCopy(old,millFixture.saw,millFixture.box,true);assert.ok(derived.ok);
  for(let i=0;i<4;i++)assert.ok(chargeMoulin(derived.session,3).ok);
  assert.ok(setMoulinEnabled(derived.session,true).ok);return derived.session;
 }
 const old=fixtures.find((f:any)=>f.seed===seed).backup,r=readExpeditionSave(old);assert.ok(r.kind==='legacy');assert.equal(saveExpedition(r.session),old);return r.session;
}
function reachMassifGate(seed:number,paid:boolean){
 const r=runner(start(seed,paid),paid),s=r.get,w=()=>s().cloches.world,d=dentIsland(seed),dock=w().chart.docks.shoal;
 r.walk(dock.land,()=>w().player,1.3);assert.ok(interactClochesSession(s().cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])r.row(q,()=>poseClochesSession(s().cloches));
 assert.ok(nativeDentPassage(s()));const old=saveExpedition(s()),dent=deriveDentCopy(old,true);assert.ok(dent.ok);r.replace(dent.session);
 r.row(d.dock.berth,()=>poseNativeDent(s()));assert.ok(interactNativeDent(s()).ok);
 const wrongGate=saveExpedition(s());assert.equal(deriveMassifCopy(wrongGate,true).ok,false);assert.equal(saveExpedition(s()),wrongGate);
 for(const q of d.west.slice(1))r.walk(q,()=>presentationNativeDent(s())!.player);
 r.warm();for(const q of d.east)r.walk(q,()=>presentationNativeDent(s())!.player);
 assert.ok(interactNativeDent(s()).ok);
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])r.row(q,()=>poseNativeDent(s()));
 assert.equal(s().dent?.seen,true);assert.ok(nativeMassifPassage(s()));return r;
}

import {DatabaseSync} from 'node:sqlite';
import {makeDentLabRepository,readDentLabCopies,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-dent-store.ts';
import {makeMassifLabRepository,readMassifLabCopies} from '../src/expedition-massif-store.ts';
import {readExpeditionCopies} from '../src/expedition-store.ts';
function db(){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve(),fail=false,hook:(()=>void)|undefined;
 return {force(r:ExpeditionRecord){sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);},fail(){fail=true;},beforeWrite(cb:()=>void){hook=cb;},run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const work=tail.then(async()=>{if(write&&hook){const h=hook;hook=undefined;h();}sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const result=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});if(write&&fail){fail=false;throw Error('SQL rollback');}sql.exec('COMMIT');return result;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=work.then(()=>{},()=>{});return work;}};
}

// Genuine M1 route produces the Dent gate bytes; a distinct SQLite table
// represents the independently consented old Dent copy.
async function source(seed:number,paid:boolean){
 const r=reachMassifGate(seed,paid),raw=saveExpedition(r.get()),id='dent-'+seed,origin='legacy-1';
 const digest=createHash('sha256').update(JSON.stringify(['duskvarn-dent-v11-pair-v1',id,origin,1,null,raw])).digest('hex');
 const seal={revision:1,parent:null,digest};
 const row:ExpeditionRecord={schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 const driver=db(),repo=makeDentLabRepository(driver);const bundle=JSON.stringify({format:'duskvarn-dent-pair.v1',record:row});
 await repo.importCopy(bundle,true);assert.equal((await readDentLabCopies(row)).kind,'stable');
 const live=readNativeDentSave(raw);assert.ok(live.kind==='composite');stepExpeditionSession(live.session,.25,idle);assert.ok(nativeMassifPassage(live.session));
 const newer=await repo.save(row,saveExpedition(live.session));assert.notEqual(newer.primary,newer.backup);
 return {row:newer,driver,repo,r};
}
for(const [seed,paid] of [[42,true],[317,false]] as const)test('Massif actual Dent source '+seed+' consent, staged rollback, exact sealed CAS and export',async()=>{
 const src=await source(seed,paid),driver=db(),target=makeMassifLabRepository(driver),id='massif-'+seed;
 const before=JSON.stringify(src.row),derive=(explicit=true,current=()=>true,get=src.repo.get)=>target.deriveDent(id,src.row,get,explicit,current);
 await assert.rejects(derive(false));await assert.rejects(derive(true,()=>false));assert.equal(await target.get(id),null);
 await assert.rejects(target.deriveDent(id,{...src.row,backup:src.row.primary},src.repo.get,true,()=>true));
 let calls=0;
 await assert.rejects(derive(true,()=>true,async key=>{const row=await src.repo.get(key);if(++calls===1){const r=readNativeDentSave(src.row.primary);assert.ok(r.kind==='composite');stepExpeditionSession(r.session,.25,idle);await src.repo.save(src.row,saveExpedition(r.session));}return row;}));
 assert.equal(calls,2);assert.equal(await target.get(id),null);
 src.driver.force(src.row);
 let valid=true;driver.beforeWrite(()=>{valid=false;});await assert.rejects(derive(true,()=>valid));assert.equal(await target.get(id),null);
 driver.fail();await assert.rejects(derive());assert.equal(await target.get(id),null);assert.equal(JSON.stringify(await src.repo.get(src.row.id)),before);
 const genesis=await derive();assert.equal((await readMassifLabCopies(genesis)).kind,'stable');assert.equal((await readDentLabCopies(genesis)).kind,'preserve');assert.equal((await readExpeditionCopies(genesis)).kind,'preserve');
 const old=JSON.parse(src.row.primary),next=JSON.parse(genesis.primary);assert.equal(next.prior,old.prior);assert.deepEqual(next.modules.dent,old.modules.dent);assert.deepEqual(next.modules.moulin,old.modules.moulin);
 assert.equal(genesis.backup,genesis.primary);assert.equal(JSON.stringify(await src.repo.get(src.row.id)),before);
 const r=readNativeMassifSave(genesis.primary);assert.ok(r.kind==='composite'&&r.session.massif);
 stepExpeditionSession(r.session,.25,idle);const raw=saveExpedition(r.session);
 driver.fail();await assert.rejects(target.save(genesis,raw));assert.deepEqual(await target.get(id),genesis);
 await assert.rejects(target.save(genesis,src.row.primary));assert.deepEqual(await target.get(id),genesis);
 const outcomes=await Promise.allSettled([target.save(genesis,raw),target.save(genesis,raw)]);assert.equal(outcomes.filter(x=>x.status==='fulfilled').length,1);
 const saved=(await target.get(id))!;assert.equal(saved.backup,genesis.primary);assert.equal(saved.revision,2);
 const rival=makeMassifLabRepository(db());await rival.importCopy(await target.exportCopy(genesis),true);
 const alt=readNativeMassifSave(genesis.primary);assert.ok(alt.kind==='composite');stepExpeditionSession(alt.session,.25,{steer:1,throttle:.8});
 const foreign=await rival.save(genesis,saveExpedition(alt.session));assert.equal(foreign.revision,saved.revision);assert.notEqual(foreign.primary,saved.primary);
 assert.equal((await readMassifLabCopies(foreign)).kind,'stable');driver.beforeWrite(()=>driver.force(foreign));
 await assert.rejects(target.save(saved,saved.primary));assert.deepEqual(await target.get(id),foreign);driver.force(saved);
 const bundle=await target.exportCopy(saved),other=makeMassifLabRepository(db());await assert.rejects(other.importCopy(bundle,false));assert.deepEqual(await other.importCopy(bundle,true),saved);assert.equal(await other.exportCopy(saved),bundle);
 assert.equal(JSON.stringify(await src.repo.get(src.row.id)),before);
 // Existing valid future row in target must not be overwritten/rotated.
 driver.force({...saved,backup:src.row.primary});const corrupt=await target.get(id);await assert.rejects(target.save(saved,raw));assert.deepEqual(await target.get(id),corrupt);await assert.rejects(target.save(corrupt!,raw));assert.deepEqual(await target.get(id),corrupt);
 await assert.rejects(target.importCopy(bundle,true));assert.deepEqual(await target.get(id),corrupt);
 // A fully recomputed seal cannot make an unknown future capability readable or rotatable.
 const f=JSON.parse(genesis.primary);f.requires.push('massif-chaleur.v1');const futureRaw=JSON.stringify(f);
 const seal={revision:1,parent:null,digest:createHash('sha256').update(JSON.stringify(['duskvarn-massif-v11-pair-v1',id,genesis.origin,1,null,futureRaw])).digest('hex')};
 const future={...genesis,primary:futureRaw,backup:futureRaw,primarySeal:seal,backupSeal:seal};
 driver.force(future);assert.equal((await readMassifLabCopies(future)).kind,'preserve');await assert.rejects(target.save(future,raw));await assert.rejects(target.exportCopy(future));
 assert.deepEqual(await target.get(id),future);assert.equal(JSON.stringify(await src.repo.get(src.row.id)),before);
 console.log('Massif transactional pair',JSON.stringify({seed,source:createHash('sha256').update(before).digest('hex'),sourcePrimary:createHash('sha256').update(src.row.primary).digest('hex'),sourceBackup:createHash('sha256').update(src.row.backup).digest('hex'),genesis:genesis.primarySeal?.digest,saved:saved.primarySeal?.digest,backup:saved.backupSeal?.digest}));
});
