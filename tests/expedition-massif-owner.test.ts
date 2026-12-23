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
 let s=initial,ticks=0,total=0,frame:((dt:number,helm:{steer:number;throttle:number},dir:Point)=>void)|undefined;
 const tick=(dt:number,helm=idle,dir:Point={x:0,z:0})=>{
  const w=s.cloches.world,before=w.t,v=moulinView(s),reserved=s.moulin?.job!==undefined;if(frame)frame(dt,helm,dir);else stepExpeditionSession(s,dt,helm,dir);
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
 return {get:()=>s,replace:(next:ExpeditionSession,nextFrame?:typeof frame)=>{s=next;frame=nextFrame;},tick,row,walk,warm,metrics:()=>({ticks,total})};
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
import {makeDentLabRepository,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-dent-store.ts';
import {makeMassifLabRepository,makeMassifCampLabRepository,readMassifLabCopies,readMassifCampLabCopies} from '../src/expedition-massif-store.ts';
function sqlDriver(){
 const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve(),abort=false,afterInsert:(()=>void)|undefined,afterRead:(()=>Promise<void>)|undefined;
 return {abort(){abort=true;},afterInsert(h:()=>void){afterInsert=h;},afterRead(h:()=>Promise<void>){afterRead=h;},run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const job=tail.then(async()=>{sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{
  const value=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));if(afterInsert){const h=afterInsert;afterInsert=undefined;h();}},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});
  if(write&&abort){abort=false;throw Error('real SQL rollback');}sql.exec('COMMIT');if(!write&&afterRead)await afterRead();return value;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=job.then(()=>{},()=>{});return job;}};
}
async function stageDentSource(raw:string,seed:number,dent:ReturnType<typeof makeDentLabRepository>){
 const id='dent-'+seed,origin='legacy-1',digest=createHash('sha256').update(JSON.stringify(['duskvarn-dent-v11-pair-v1',id,origin,1,null,raw])).digest('hex'),seal={revision:1,parent:null,digest};
 const source:ExpeditionRecord={schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 await dent.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:source}),true);
 return source;
}


import {resumeDentOwner} from '../src/expedition-dent-owner.ts';
import {handoffMassifOwner,resumeMassifOwner,type MassifAssetStatus} from '../src/expedition-massif-owner.ts';
import {readNativeMassifCampSave} from '../src/expedition-save.ts';
import {combeGeometry,nativeCampGeometry} from '../src/expedition-massif-camp.ts';
import {isWet} from '../src/world.ts';
const option=(id:string)=>({id,explicit:true,current:()=>true,locked:()=>true});
function gates(seed:number){
 // This is an injected protocol double, NOT a renderer and NOT proof of actual model readiness.
 const profile=initialMassifProfile(seed);let status:MassifAssetStatus={seed,profile,hero:'blender',canot:'blender',refuges:'blender',balise:'blender',combe:'blender',toit:'blender',feu:'blender'};
 const dent={status:()=>({seed,model:'blender' as const}),request:async()=>undefined as never};
 return {dent,replace:(s:MassifAssetStatus)=>status=s,status:()=>status,request:async()=>undefined,ordinaryReady:()=>true,pontonReady:()=>true};
}
async function openSource(seed:number,paid:boolean){
 const r=reachMassifGate(seed,paid),raw=saveExpedition(r.get()),srcDriver=sqlDriver(),src=makeDentLabRepository(srcDriver);
 const row=await stageDentSource(raw,seed,src),scene=gates(seed);
 const owner=await resumeDentOwner(row,src,true,()=>true,()=>true,scene.dent);assert.ok(owner);
 return {r,raw,src,srcDriver,row,owner,scene};
}
for(const [seed,paid] of [[42,true],[317,false]] as const)test('one real Massif owner from exact Dent gate to paid camp, Dent and Goulet '+seed,async()=>{
 const x=await openSource(seed,paid),d= dentIsland(seed),repo=makeMassifCampLabRepository(sqlDriver()),f=massifIsland(seed,initialMassifProfile(seed));
 assert.ok(nativeMassifPassage(x.owner.session));
 const p=poseNativeDent(x.owner.session),beforeT=x.owner.session.cloches.world.t;
 const out=await handoffMassifOwner(x.owner,repo,option('camp-'+seed),x.scene);assert.equal(out.kind,'ready');if(out.kind!=='ready')throw Error('not mounted');
 let o=out.owner;const start=poseNativeMassif(o.session);assert.deepEqual({x:start.x,z:start.z,heading:start.heading,speed:start.speed},{x:p.x,z:p.z,heading:p.heading,speed:p.speed});assert.equal(o.session.cloches.world.t,beforeT);
 x.owner.frame(.25,idle);assert.equal(await x.owner.save(),false);assert.equal(x.owner.action().ok,false);assert.equal(saveExpedition(x.owner.session),x.raw);assert.deepEqual(await x.src.get(x.row.id),x.row);
 const r=x.r,s=r.get,w=()=>s().cloches.world,pose=()=>presentationNativeMassif(s())!.player;let checkpoints=0;
 function install(){r.replace(o.session,o.frame);};install();
 const checkpoint=async()=>{const raw=saveExpedition(s()),prior=o.acknowledged();assert.ok(await o.leave());assert.equal(o.frame(.25,idle),undefined);assert.equal(saveExpedition(o.session),raw);assert.equal(await o.save(),false);const row=o.acknowledged();assert.equal(row.primary,raw);assert.equal(row.backup,prior.primary);const next=await resumeMassifOwner(row,repo,true,()=>true,()=>true,x.scene);assert.ok(next);o=next;install();assert.deepEqual(await x.src.get(x.row.id),x.row);checkpoints++;};
 const saved=saveExpedition(s()),status=x.scene.status();x.scene.replace({...status,combe:'indisponible'});o.frame(.25,idle);assert.equal(o.action().ok,false);assert.equal(saveExpedition(s()),saved);x.scene.replace(status);
 r.row(f.dock.berth,()=>poseNativeMassif(s()));assert.ok(o.action().ok);assert.equal(o.enableCombe(false).ok,false);assert.ok(o.enableCombe(true).ok);await checkpoint();
 r.walk(f.shelters[2].approach,pose);r.walk(f.shelters[2].center,pose);r.warm();r.walk(f.shelters[2].approach,pose);
 const g=combeGeometry(f);for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])r.walk(q,pose);
 const bag={...w().bag};for(let i=0;i<4;i++){const n=s().massifCamp!.nodes![i];r.walk(g.center,pose);r.walk(i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6},pose,.04);let attempts=0;while(n.left>0){assert.ok(++attempts<150);if(!o.gather(n.id).ok){r.tick(.25);continue;}}}
 assert.equal(w().bag.bois,bag.bois+11);assert.equal(w().bag.pierre,bag.pierre+5);assert.equal(w().bag.fibre,bag.fibre+3);await checkpoint();
 r.walk(g.center,pose);r.walk(g.approaches[0],pose);r.walk(f.west[4],pose);const target=f.west[4],stand={x:target.x+2.7,z:target.z};r.walk(stand,pose);
 const pre=saveExpedition(s());x.scene.replace({...status,toit:'chargement'});assert.equal(o.place('toit',target).ok,false);assert.equal(saveExpedition(s()),pre);x.scene.replace(status);
 assert.ok(o.place('toit',target).ok);assert.ok(o.place('feu',target).ok);assert.equal(w().bag.bois,bag.bois+4);assert.equal(w().bag.pierre,bag.pierre+2);assert.equal(w().bag.fibre,bag.fibre);assert.equal(nativeCampGeometry(s())!.roof!.feet.length,4);await checkpoint();
 r.walk({x:target.x+1.15,z:target.z},pose);for(let i=0;!isWet(w().t)&&i<10000;i++)r.tick(.25);assert.ok(isWet(w().t));assert.equal(presentationNativeMassif(s())!.thermalRate,14);r.warm();
 r.walk(stand,pose);r.walk({x:target.x+3.5,z:target.z+5},pose);r.walk(f.west[5],pose);r.walk(f.west[6],pose);r.walk(f.dock.land,pose);assert.ok(o.action().ok);
 for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])r.row(q,()=>poseNativeMassif(s()));const sameOwner=o;assert.ok(o.action().ok);assert.equal(s().massif?.trip,undefined);assert.equal(o,sameOwner);assert.ok(o.action().ok);
 const dock=w().chart.docks.shoal;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])r.row(q,()=>poseNativeDent(s()));assert.ok(o.action().ok);assert.equal(o,sameOwner);assert.equal(w().nav.mode,'moored');assert.equal(s().dent?.trip,undefined);
 if(paid){const saw=w().buildings.find(b=>b.id===s().moulin!.sawId)!;r.walk(saw,()=>w().player,2);for(let i=0;moulinView(s())!.rack<12&&i<2400;i++)r.tick(.25);assert.equal(moulinView(s())!.rack,12);assert.ok(o.takePlanks(12).ok);assert.equal(moulinView(s())!.issued,12);}
 await checkpoint();const final=o.acknowledged();assert.equal(readNativeMassifSave(final.primary).kind,'future');assert.equal(readNativeDentSave(final.primary).kind,'future');assert.equal(readExpeditionSave(final.primary).kind,'future');assert.ok(s().massifCamp?.roof);assert.equal(w().player.hp,100);assert.equal(w().died,0);assert.equal(checkpoints,4);assert.deepEqual(await x.src.get(x.row.id),x.row);
 console.log('Massif owner native return',JSON.stringify({seed,...r.metrics(),checkpoints,revision:final.revision,moulin:moulinView(s()),sha:createHash('sha256').update(final.primary).digest('hex')}));
 if(!paid){
  // An actual second departure proves the dormant capability is reused; no old owner or second copy introduced.
  const retained=structuredClone(s().massifCamp),same=o;r.walk(dock.land,()=>w().player,1.3);assert.ok(o.action().ok);
  for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])r.row(q,()=>poseClochesSession(s().cloches));
  const before=saveExpedition(s());assert.equal(o.enterDent(false).ok,false);assert.equal(saveExpedition(s()),before);assert.ok(o.enterDent(true).ok);
  r.row(d.dock.berth,()=>poseNativeDent(s()));assert.ok(o.action().ok);assert.ok(o.action().ok);
  for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])r.row(q,()=>poseNativeDent(s()));
  assert.ok(nativeMassifPassage(s()));const t=w().t,poseAtPass=poseNativeDent(s()),raw=saveExpedition(s());assert.equal(o.enterMassif(false).ok,false);assert.equal(saveExpedition(s()),raw);assert.ok(o.enterMassif(true).ok);const accepted=poseNativeMassif(s());assert.equal(w().t,t);assert.equal(accepted.x,poseAtPass.x);assert.equal(accepted.z,poseAtPass.z);assert.equal(o,same);assert.deepEqual(s().massifCamp?.roof,retained?.roof);assert.deepEqual(s().massifCamp?.fire,retained?.fire);assert.ok(await o.save());assert.equal((await repo.list()).length,1);assert.deepEqual(await x.src.get(x.row.id),x.row);
  console.log('Massif owner explicit second departure',JSON.stringify({seed,t,revision:o.acknowledged().revision,roof:s().massifCamp?.roof,fire:s().massifCamp?.fire}));
 }
});
test('Massif transfer refused on no consent, missing/wrong model, stale ticket and real transaction rollback; no source write',async()=>{
 const x=await openSource(317,false),driver=sqlDriver(),repo=makeMassifCampLabRepository(driver),opts=option('camp-317'),status=x.scene.status();
 assert.equal((await handoffMassifOwner(x.owner,repo,{...opts,explicit:false},x.scene)).kind,'refused');assert.equal(await repo.get(opts.id),null);
 x.scene.replace({...status,toit:'indisponible'});assert.equal((await handoffMassifOwner(x.owner,repo,opts,x.scene)).kind,'refused');assert.equal(await repo.get(opts.id),null);
 x.scene.replace({...status,seed:42});assert.equal((await handoffMassifOwner(x.owner,repo,opts,x.scene)).kind,'refused');assert.equal(await repo.get(opts.id),null);x.scene.replace(status);
 let ticket=true;let freezeSeen=false;const gated={...x.scene,request:async()=>{const raw=saveExpedition(x.owner.session);x.owner.frame(.25,idle);assert.equal(x.owner.action().ok,false);assert.equal(saveExpedition(x.owner.session),raw);freezeSeen=true;ticket=false;}};
 assert.equal((await handoffMassifOwner(x.owner,repo,{...opts,current:()=>ticket},gated)).kind,'refused');assert.equal(freezeSeen,true);assert.equal(await repo.get(opts.id),null);
 driver.abort();assert.equal((await handoffMassifOwner(x.owner,repo,opts,x.scene)).kind,'refused');assert.equal(await repo.get(opts.id),null);
 ticket=true;driver.afterInsert(()=>{ticket=false;});assert.equal((await handoffMassifOwner(x.owner,repo,{...opts,current:()=>ticket},x.scene)).kind,'created');const retained=await repo.get(opts.id);assert.ok(retained);assert.deepEqual(await x.src.get(x.row.id),x.row);assert.equal(saveExpedition(x.owner.session),x.raw);
 assert.equal(await resumeMassifOwner(retained,repo,false,()=>true,()=>true,x.scene),null);x.scene.replace({...status,canot:'attente'});assert.equal(await resumeMassifOwner(retained,repo,true,()=>true,()=>true,x.scene),null);assert.deepEqual(await repo.get(opts.id),retained);
});

test('Dent unsaved progress is not consented; competitor source CAS while held cannot create a Massif target',async()=>{
 const x=await openSource(317,false),repo=makeMassifCampLabRepository(sqlDriver()),opts=option('camp-race');
 x.owner.frame(1/60,idle);assert.ok(nativeMassifPassage(x.owner.session));const unsaved=saveExpedition(x.owner.session);assert.notEqual(unsaved,x.row.primary);
 assert.equal((await handoffMassifOwner(x.owner,repo,opts,x.scene)).kind,'refused');assert.equal(await repo.get(opts.id),null);assert.deepEqual(await x.src.get(x.row.id),x.row);assert.equal(saveExpedition(x.owner.session),unsaved);
 assert.ok(await x.owner.save());const acknowledged=x.owner.acknowledged();assert.equal(acknowledged.primary,unsaved);
 let winner:ExpeditionRecord|undefined;
 const gate={...x.scene,request:async()=>{
  const competing=readNativeDentSave(acknowledged.primary);assert.ok(competing.kind==='composite');stepExpeditionSession(competing.session,1/60,{steer:.1,throttle:.6});
  winner=await x.src.save(acknowledged,saveExpedition(competing.session));assert.equal(winner.revision,acknowledged.revision+1);
  assert.equal(await x.owner.leave(),false);x.owner.frame(.25,idle);assert.equal(saveExpedition(x.owner.session),unsaved);
 }};
 assert.equal((await handoffMassifOwner(x.owner,repo,opts,gate)).kind,'refused');assert.equal(await repo.get(opts.id),null);assert.deepEqual(await x.src.get(x.row.id),winner);assert.ok(x.owner.conflict());x.owner.frame(.25,idle);assert.equal(saveExpedition(x.owner.session),unsaved);
});
test('Massif owner stale concurrent writer freezes native frame and forbids stale resume',async()=>{
 const x=await openSource(317,false),repo=makeMassifCampLabRepository(sqlDriver()),opts=option('camp-cas');const a=await handoffMassifOwner(x.owner,repo,opts,x.scene);assert.ok(a.kind==='ready');const o=a.owner,row=o.acknowledged(),peer=readNativeMassifCampSave(row.primary);assert.ok(peer.kind==='composite');
 stepExpeditionSession(peer.session,.125,{steer:-.5,throttle:.7});const winner=await repo.save(row,saveExpedition(peer.session));
 o.frame(.25,{steer:.5,throttle:.5});const raw=saveExpedition(o.session);assert.equal(await o.save(),false);assert.ok(o.conflict());o.frame(.25,idle);assert.equal(o.action().ok,false);assert.equal(saveExpedition(o.session),raw);assert.equal(await o.leave(),false);assert.deepEqual(await repo.get(row.id),winner);
 assert.equal(await resumeMassifOwner(row,repo,true,()=>true,()=>true,x.scene),null);assert.deepEqual(await x.src.get(x.row.id),x.row);
});

test('last observed target row must be fresh after the final independent source read',async()=>{
 const x=await openSource(317,false),repo=makeMassifCampLabRepository(sqlDriver()),opts=option('camp-final-race');let winner:ExpeditionRecord|undefined;
 x.srcDriver.afterRead(async()=>{if(winner)return;const row=await repo.get(opts.id);if(!row)return;const r=readNativeMassifCampSave(row.primary);assert.ok(r.kind==='composite');stepExpeditionSession(r.session,.125,{steer:.6,throttle:.4});winner=await repo.save(row,saveExpedition(r.session));});
 const result=await handoffMassifOwner(x.owner,repo,opts,x.scene);assert.ok(winner);assert.equal(result.kind,'created');assert.deepEqual(await repo.get(opts.id),winner);assert.deepEqual(await x.src.get(x.row.id),x.row);assert.equal(saveExpedition(x.owner.session),x.raw);assert.equal(x.owner.active(),true);
});
