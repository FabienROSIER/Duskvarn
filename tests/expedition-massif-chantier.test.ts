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

import * as saveAPI from '../src/expedition-save.ts';
import * as storeAPI from '../src/expedition-massif-store.ts';
const derive=(raw:string,explicit:boolean)=>(saveAPI as any).deriveMassifChantierCopy?.(raw,explicit)??{ok:false};
const read=(raw:string)=>(saveAPI as any).readNativeMassifChantierSave?.(raw)??{kind:'future'};
test('chantier explicit native v11 capability, 5-token Moulin and old readers preserve',async()=>{
 const src=await source(42,true),before=JSON.stringify(src.row);const raw=src.row.primary;assert.equal(derive(raw,false).ok,false);const d=derive(raw,true);assert.ok(d.ok,'explicit new chantier copy required');
 const saved=saveExpedition(d.session),j=JSON.parse(saved);assert.equal(j.requires.length,5);assert.ok(j.requires.includes('massif-chantier.v1'));assert.deepEqual(j.modules.massifChantier,{schema:1,data:{phase:'ruine'}});
 assert.equal(read(saved).kind,'composite');assert.equal(saveExpedition(read(saved).session),saved);assert.equal(saveAPI.readNativeMassifCampSave(saved).kind,'future');assert.equal(saveAPI.readExpeditionSave(saved).kind,'future');
 j.modules.massifChantier.data.phase='invented';assert.equal(read(JSON.stringify(j)).kind,'invalid');assert.equal(JSON.stringify(await src.repo.get(src.row.id)),before);
});
test('chantier dedicated sealed CAS, source original/no old format, no downgrade',async()=>{
 const src=await source(317,false),driver=db(),factory=(storeAPI as any).makeMassifChantierLabRepository;assert.equal(typeof factory,'function','dedicated chantier repository required');const repo=factory(driver);const snapshot=JSON.stringify(src.row);
 await assert.rejects(repo.deriveDent('chantier',src.row,src.repo.get,false,()=>true));assert.equal(await repo.get('chantier'),null);
 const g=await repo.deriveDent('chantier',src.row,src.repo.get,true,()=>true);assert.equal((await storeAPI.readMassifCampLabCopies(g)).kind,'preserve');assert.equal((await (storeAPI as any).readMassifChantierLabCopies(g)).kind,'stable');
 const r=read(g.primary);assert.equal(r.kind,'composite');stepExpeditionSession(r.session,.25,idle);const updated=saveExpedition(r.session);const outcomes=await Promise.allSettled([repo.save(g,updated),repo.save(g,updated)]);assert.equal(outcomes.filter(x=>x.status==='fulfilled').length,1);const next=await repo.get('chantier');assert.equal(next.backup,g.primary);
 const downgraded=read(next.primary).session;delete downgraded.massifChantier;await assert.rejects(repo.save(next,saveExpedition(downgraded)));assert.deepEqual(await repo.get('chantier'),next);
 await assert.rejects(storeAPI.makeMassifCampLabRepository(db()).importCopy(await repo.exportCopy(next),true));assert.equal(JSON.stringify(await src.repo.get(src.row.id)),snapshot);
});
test('chantier IDB opens only the separately named database and does not fall back',async()=>{
 let name='';const fake={open(n:string){name=n;throw Error('storage probe');}} as unknown as IDBFactory;
 const driver=storeAPI.createMassifChantierLabIndexedDriver(fake);
 await assert.rejects(driver.run(false,async()=>null),/storage probe/);
 assert.equal(name,'duskvarn-lab-native-massif-chantier-v11');
});
import {ancienChantierGeometry} from '../src/ancien-chantier-geometry.ts';
import {enableNativeCombe,previewNativeMassifCamp} from '../src/expedition-massif-camp.ts';
test('native route sees inherited effective floor without Combe activation and preserves base terrain',async()=>{
 const src=await source(42,true),d=derive(src.row.primary,true);assert.ok(d.ok);const s=d.session;src.r.replace(s);const f=massifIsland(42,initialMassifProfile(42)),g=ancienChantierGeometry(f)!;
 src.r.row(f.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);const v=presentationNativeMassif(s)!;const q=g.retainedPlanks[0];assert.equal(v.site.height(q),g.full.assise.top);assert.equal(v.height(q.x,q.z),g.full.assise.top);assert.ok(f.height(q)<g.full.assise.top);assert.equal(s.massifCamp.nodes,undefined);
 assert.ok(enableNativeCombe(s,true).ok);const v2=presentationNativeMassif(s)!;assert.equal(v2.site.height(q),g.full.assise.top);assert.equal(saveExpedition(read(saveExpedition(s)).session),saveExpedition(s));
});
test('native paid chantier repair, real ramp walk, saved appui, refund once and no roof overlap',async()=>{
 const action=await import('../src/expedition-massif-chantier.ts').catch(()=>null);assert.ok(action,'native chantier transactions required');
 const src=await source(42,true),d=derive(src.row.primary,true);assert.ok(d.ok);const s=d.session;src.r.replace(s);const w=s.cloches.world,f=massifIsland(42,initialMassifProfile(42)),g=ancienChantierGeometry(f)!,pose=()=>presentationNativeMassif(s)!.player;
 const pre=saveExpedition(s);assert.equal(action.repairNativeChantier(s).ok,false);assert.equal(saveExpedition(s),pre);src.r.row(f.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);assert.ok(enableNativeCombe(s,true).ok);
 const abri=f.shelters[2];src.r.walk(abri.approach,pose);src.r.walk(abri.center,pose);src.r.warm();src.r.walk(abri.approach,pose);src.r.walk(f.at(0,122),pose);for(let i=f.west.length-1;i>=3;i--)src.r.walk(f.west[i],pose);src.r.walk(g.full.ramp!.approach,pose,.05);
 const repo=storeAPI.makeMassifChantierLabRepository(db());let row=await repo.deriveDent('native-workyard',src.row,src.repo.get,true,()=>true);
 const initial={...w.bag},raw=saveExpedition(s);assert.ok(initial.bois>=3);assert.equal(action.nativeChantierBenchAccessible(s),false);assert.equal(previewNativeMassifCamp(s,'toit',g.full.assise).ok,false);assert.equal(saveExpedition(s),raw);
 row=await repo.save(row,raw);const staleRuine=row;
 assert.ok(action.previewNativeChantier(s,'restaure').ok);assert.equal(saveExpedition(s),raw);assert.ok(action.repairNativeChantier(s).ok);assert.equal(w.bag.bois,initial.bois-3);assert.equal(action.repairNativeChantier(s).ok,false);
 const q={x:g.full.assise.x,z:g.full.assise.z-.43};src.r.walk(q,pose,.04);assert.ok(action.nativeChantierBenchAccessible(s));assert.equal(typeof action.assembleNativeChantier,'function','native workshop recipe adapter required');const beforeCraft={...stock(w)},beforeBag={...w.bag};assert.ok(action.assembleNativeChantier(s,'pic').ok);assert.equal(stock(w).pic,true);assert.equal(stock(w).planche,beforeCraft.planche-1);assert.equal(stock(w).corde,beforeCraft.corde-1);assert.equal(w.bag.pierre,beforeBag.pierre-3);assert.equal(action.assembleNativeChantier(s,'pic').ok,false);assert.equal(action.removeNativeChantier(s,false).ok,false);assert.equal(action.removeNativeChantier(s,true).ok,false);
 const repaired=saveExpedition(s);row=await repo.save(row,repaired);const staleRestored=row;assert.equal(saveExpedition(read(repaired).session),repaired);assert.equal(w.died,0);
 const laterFrom=(stale:any)=>{const copy=read(stale.primary).session;for(let i=0;copy.cloches.world.t<w.t+.1&&i<1000;i++)stepExpeditionSession(copy,.25,idle);assert.ok(copy.cloches.world.t>=w.t);return saveExpedition(copy);};
 await assert.rejects(repo.save(staleRuine,laterFrom(staleRuine)),/Carnet changé/);assert.deepEqual(await repo.get(row.id),row);
 src.r.walk(g.full.ramp!.approach,pose,.05);assert.equal(action.removeNativeChantier(s,false).ok,false);assert.ok(action.removeNativeChantier(s,true).ok);assert.equal(w.bag.bois,initial.bois);assert.equal(action.removeNativeChantier(s,true).ok,false);assert.deepEqual(w.bag,{...initial,pierre:initial.pierre-3});assert.equal(action.assembleNativeChantier(s,'lame').ok,false);row=await repo.save(row,saveExpedition(s));assert.equal(read(row.primary).session.massifChantier.phase,'ruine');await assert.rejects(repo.save(staleRestored,laterFrom(staleRestored)),/Carnet changé/);assert.deepEqual(await repo.get(row.id),row);assert.ok(action.repairNativeChantier(s).ok);
 for(let i=3;i<f.west.length;i++)src.r.walk(f.west[i],pose);src.r.walk(f.at(0,122),pose);src.r.walk(abri.approach,pose);src.r.walk(abri.center,pose);src.r.warm();src.r.walk(abri.approach,pose);src.r.walk(f.dock.land,pose);assert.ok(interactNativeMassif(s).ok);
 const dent=dentIsland(42);for(const q of [{x:dent.center.x+26,z:-126},{x:dent.center.x+26,z:dent.dock.berth.z},dent.dock.berth])src.r.row(q,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);assert.equal(s.massif.trip,undefined);row=await repo.save(row,saveExpedition(s));assert.equal(read(row.primary).session.massifChantier.phase,'restaure');assert.equal(saveExpedition(read(row.primary).session),row.primary);assert.deepEqual(await src.repo.get(src.row.id),src.row);assert.equal(w.died,0);
});
import {resumeMassifOwner} from '../src/expedition-massif-owner.ts';
test('chantier owner explicitly mounts its own pair and asset status gates every mutation',async()=>{
 const src=await source(317,false),repo=storeAPI.makeMassifChantierLabRepository(db()),row=await repo.deriveDent('chantier-resume',src.row,src.repo.get,true,()=>true);let chantier='indisponible';const gate={status:()=>({seed:317,profile:initialMassifProfile(317),hero:'blender',canot:'blender',refuges:'blender',balise:'blender',combe:'blender',toit:'blender',feu:'blender',chantier}),request:async()=>{},dent:{status:()=>({seed:317,model:'blender'})},ordinaryReady:()=>true,pontonReady:()=>true} as any;
 const resume=(enabled:boolean)=>(resumeMassifOwner as any)(row,repo,true,()=>true,()=>true,gate,enabled);assert.equal(await resume(false),null);assert.equal(await resume(true),null);chantier='blender';const owner=await resume(true);assert.ok(owner,'new isolated chantier owner required');assert.equal(owner.session.massifChantier.phase,'ruine');assert.equal(typeof owner.repairChantier,'function');assert.equal(typeof owner.removeChantier,'function');assert.equal(typeof owner.assembleChantier,'function');chantier='indisponible';const before=saveExpedition(owner.session);owner.frame(.25,idle);assert.equal(owner.repairChantier().ok,false);assert.equal(owner.removeChantier(true).ok,false);assert.equal(owner.assembleChantier('pic').ok,false);assert.equal(saveExpedition(owner.session),before);assert.deepEqual(await repo.get(row.id),row);
});
test('chantier view is local only, prices exact and ordinary runtime remains control condition',async()=>{
 const lib=await import('../src/massif-chantier-app.ts').catch(()=>null);assert.ok(lib,'local chantier UX reader required');const {makeMassifRuntime}=await import('../src/massif-app-runtime.ts');const src=await source(42,true);const raw=src.row.primary;const old=makeMassifRuntime().previewCopy(raw,true),candidate=(makeMassifRuntime as any)(true).previewCopy(raw,true);assert.ok(old.ok&&candidate.ok);assert.equal(old.session.massifChantier,undefined);assert.equal(candidate.session.massifChantier.phase,'ruine');const s=candidate.session;src.r.replace(s);const f=massifIsland(42,initialMassifProfile(42)),g=ancienChantierGeometry(f)!,pose=()=>presentationNativeMassif(s)!.player;
 src.r.row(f.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);const start=saveExpedition(s);assert.equal(lib.chantierView(s,true),null);assert.equal(saveExpedition(s),start);const abri=f.shelters[2];src.r.walk(abri.approach,pose);src.r.walk(abri.center,pose);src.r.warm();src.r.walk(abri.approach,pose);src.r.walk(f.at(0,122),pose);for(let i=f.west.length-1;i>=3;i--)src.r.walk(f.west[i],pose);src.r.walk(g.full.ramp!.approach,pose,.05);const near=saveExpedition(s);assert.equal(lib.chantierView(s,false),null);const v=lib.chantierView(s,true);assert.ok(v?.action);assert.equal(v.phase,'ruine');assert.equal(v.wood,3);assert.equal(v.workbench,false);assert.equal(v.recipes.length,0);assert.equal(saveExpedition(s),near);
});
