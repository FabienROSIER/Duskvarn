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


import {deriveMassifChantierCopy} from '../src/expedition-save.ts';
import {ancienChantierGeometry} from '../src/ancien-chantier-geometry.ts';
import {enableNativeCombe,previewNativeMassifCamp,placeNativeMassifCamp} from '../src/expedition-massif-camp.ts';
test('native stance at ramp boundary rejects fire whose edge invalidates clearance before debit',async()=>{
 const src=await source(42,true),d=deriveMassifChantierCopy(src.row.primary,true);assert.ok(d.ok);const s=d.session;src.r.replace(s);const w=s.cloches.world,f=massifIsland(42,initialMassifProfile(42)),g=ancienChantierGeometry(f)!,pose=()=>presentationNativeMassif(s)!.player;
 src.r.row(f.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);assert.ok(enableNativeCombe(s,true).ok);const abri=f.shelters[2];src.r.walk(abri.approach,pose);src.r.walk(abri.center,pose);src.r.warm();src.r.walk(abri.approach,pose);src.r.walk(f.at(0,122),pose);for(let i=f.west.length-1;i>=3;i--)src.r.walk(f.west[i],pose);src.r.walk(g.full.ramp!.approach,pose,.05);const p=pose(),q={x:p.x,z:p.z-.85};const before=saveExpedition(s),bag={...w.bag};
 assert.ok(presentationNativeMassif(s)!.site.standable(p));const result=previewNativeMassifCamp(s,'feu',q);assert.equal(result.ok,false,'candidate would invalidate the existing standing footprint');assert.equal(placeNativeMassifCamp(s,'feu',q).ok,false);assert.equal(saveExpedition(s),before);assert.deepEqual(w.bag,bag);const roof={x:p.x+1.7,z:p.z-1.74};const draft=previewNativeMassifCamp(s,'toit',roof);assert.equal(draft.ok,false,JSON.stringify(draft));assert.equal(draft.code,'occupied',JSON.stringify(draft));assert.equal(placeNativeMassifCamp(s,'toit',roof).ok,false);assert.equal(saveExpedition(s),before);assert.deepEqual(w.bag,bag);
});
