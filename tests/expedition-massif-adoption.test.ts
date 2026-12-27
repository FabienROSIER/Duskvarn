import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import * as T from 'three';
import {boatPose} from '../src/world.ts';
import {readNativeMassifCampSave,saveExpedition,readNativeMassifChantierSave,readNativeDentSave,readExpeditionSave,readNativeMassifSave} from '../src/expedition-save.ts';
import {presentationNativeMassif,poseNativeMassif,interactNativeMassif,nativeMassifDockTarget,nativeMassifPassage} from '../src/expedition-massif.ts';import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';import {nativeChantierGeometry,enableNativeCombe,combeGeometry,gatherNativeCombe,previewNativeMassifCamp} from '../src/expedition-massif-camp.ts';import {massifIsland} from '../src/massif-terrain.ts';import {dentIsland} from '../src/dent-terrain.ts';import {chantierMissingOverlaps,chantierMayUseBench,chantierFloorAt} from '../src/ancien-chantier-geometry.ts';import {interactNativeDent,poseNativeDent,presentationNativeDent,nativeDentDockTarget,nativeDentPassage} from '../src/expedition-dent.ts';
import {makeDentLabRepository,type ExpeditionAtomicView} from '../src/expedition-dent-store.ts';import {makeMassifChantierLabRepository,readMassifChantierLabCopies} from '../src/expedition-massif-store.ts';
import {createExpeditionStaticStage} from '../src/alpine-static-stage.ts';import {installAlpineImageShim} from './alpine-image-shim.ts';import manifest from '../src/alpine-assets.contract.json' with {type:'json'};
const fixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8')),idle={steer:0,throttle:0};
const urls=Object.fromEntries(Object.entries(manifest).map(([k,v])=>[k,'data:model/gltf-binary;base64,'+readFileSync(new URL('../'+v.path,import.meta.url)).toString('base64')]));
function gate(seed:number){const r=readNativeMassifCampSave(fixtures[seed+'-sea']);assert.equal(r.kind,'composite');assert.ok('session'in r);return saveExpedition({...r.session,massif:undefined,massifCamp:undefined,massifChantier:undefined});}
async function importSource(repo:ReturnType<typeof makeDentLabRepository>,id:string,origin:string,raw:string){
 const digest=createHash('sha256').update(JSON.stringify(['duskvarn-dent-v11-pair-v1',id,origin,1,null,raw])).digest('hex'),seal={revision:1,parent:null,digest},row={schema:1 as const,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 assert.deepEqual(await repo.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:row}),true),row);return row;
}
function db(){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve();
 const driver={run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const job=tail.then(async()=>{sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const value=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});sql.exec('COMMIT');return value;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=job.then(()=>{},()=>{});return job;}};
 return {driver,close:()=>sql.close()};
}
import {canonicalTestRig} from './canonical-alpine-test-rig.ts';
import {createCanonicalAlpineHost} from '../src/canonical-alpine-host.ts';
import {createMassifTargetAdoption} from '../src/expedition-massif-adoption.ts';
async function setup(paid:boolean|'ready'|'camp'|'legacy'=false,hold?:{reached:()=>void;wait:Promise<void>;armed:boolean},ackFault?:{armed:boolean;lost:number}){
 const sourceDb=db(),targetDb=db(),sourceRepo=makeDentLabRepository(sourceDb.driver);
 const repo=makeMassifChantierLabRepository({run:async(write,fn)=>{if(hold?.armed&&!write){hold.armed=false;hold.reached();await hold.wait;}const result=await targetDb.driver.run(write,fn);if(write&&ackFault?.armed){ackFault.armed=false;ackFault.lost++;throw Error('test: durable commit acknowledgement lost');}return result;}});
 const source=await importSource(sourceRepo,'dent-42','legacy-1',gate(42));let row=await repo.deriveDent('chantier-42',source,sourceRepo.get,true,()=>true);
 const read=await readMassifChantierLabCopies(row);assert.equal(read.kind,'stable');assert.ok('session'in read);const s=read.session,w=s.cloches.world,site=massifIsland(42,s.massif!.profile);
 if(paid){
  const g=nativeChantierGeometry(s)!,r=g.full.ramp!,pose=()=>presentationNativeMassif(s)!.player;
  const tick=(dt:number,h=idle,dir={x:0,z:0})=>{stepExpeditionSession(s,dt,h,dir);assert.equal(w.died,0);};
  const walk=(q:{x:number;z:number},gap=.045)=>{for(let i=0;i<10000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;const strength=Math.min(1,L/(4.7/60));tick(1/60,idle,{x:(q.x-p.x)/L*strength,z:(q.z-p.z)/L*strength});}assert.fail('walk blocked');};
  const warm=(sh:typeof site.shelters[number])=>{walk(sh.approach);walk(sh.center);for(let i=0;w.player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(w.player.temp>=96);walk(sh.approach);};
  const q=site.dock.berth;for(let i=0;i<22000;i++){const p=poseNativeMassif(s),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)break;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}
  assert.ok(interactNativeMassif(s).ok);assert.deepEqual(s.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.equal(enableNativeCombe(s,true).ok,false);if(paid==='legacy'){delete s.massifCamp!.nodes;row=await repo.save(row,saveExpedition(s));return {source,sourceRepo,row,repo,close(){sourceDb.close();targetDb.close();}};}warm(site.shelters[2]);const c=combeGeometry(site);for(const q of [site.at(0,122),...site.west.slice(4).reverse(),c.approaches[0],c.center])walk(q);if(paid==='camp'){
   const bag={...w.bag};for(let i=0;i<4;i++){const n=s.massifCamp!.nodes![i];walk(c.center);const q=i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6};walk(q,.04);
    for(let k=0;n.left>0&&k<150;k++)if(!gatherNativeCombe(s,n.id).ok)tick(.25);assert.equal(n.left,0);}
   assert.equal(w.bag.bois,bag.bois+11);assert.equal(w.bag.pierre,bag.pierre+5);assert.equal(w.bag.fibre,bag.fibre+3);
   walk(c.center);walk(c.approaches[0]);const target=site.west[4];walk(target);walk({x:target.x+2.7,z:target.z});assert.ok(previewNativeMassifCamp(s,'toit',target).ok);row=await repo.save(row,saveExpedition(s));return {source,sourceRepo,row,repo,close(){sourceDb.close();targetDb.close();}};
  }
  const n=s.massifCamp!.nodes![0];walk({x:n.x+1.6,z:n.z},.04);for(let i=0;w.bag.bois<3&&i<1000;i++){if(!gatherNativeCombe(s,n.id).ok)tick(.25);}assert.equal(w.bag.bois,3);
  walk(c.center);walk(c.approaches[0]);walk(site.west[4]);for(const q of [site.west[5],site.west[6],site.at(0,122)])walk(q);warm(site.shelters[2]);for(const q of [site.at(0,122),...site.west.slice(4).reverse()])walk(q);
  for(const q of [{x:r.approach.x+3,z:r.approach.z+5},{x:r.approach.x+3,z:r.approach.z},r.approach,{x:r.inner.x,z:r.inner.z-.45}])walk(q,.035);
  if(paid!=='ready'){const api=await import('../src/expedition-massif-camp.ts');assert.ok(api.repairNativeChantier(s,true).ok);assert.equal(w.bag.bois,0);assert.equal(s.massifChantier?.phase,'restaure');}else{assert.equal(w.bag.bois,3);assert.equal(s.massifChantier?.phase,'ruine');}
  row=await repo.save(row,saveExpedition(s));
 }
 return {source,sourceRepo,row,repo,close(){sourceDb.close();targetDb.close();}};
}
test('real sealed repaired Massif owner, actual static stage/model presentation, read-only exact row and retire',async()=>{
 const f=await setup(true),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls});
  assert.equal(await c.open(f.row,false),null);assert.equal(await c.open({...f.row,revision:f.row.revision+1},true),null);
  const owner=await c.open(f.row,true);assert.ok(owner);assert.equal(c.current(),owner);assert.deepEqual(owner.acknowledged(),f.row);assert.notEqual(owner.acknowledged(),f.row);
  assert.equal(saveExpedition(owner.session),f.row.primary);assert.ok(rig.scene.getObjectByName('chantier-repair-panel-0'));assert.equal(owner.runtime.actionReady(),false);
  assert.equal(rig.witnessCount(),0);assert.ok(host.draw(owner.runtime,0));assert.equal(rig.witnessCount(),1);assert.ok(owner.runtime.actionReady());assert.ok(owner.runtime.frameToken());
  assert.equal(await c.open(f.row,true),null);assert.deepEqual(await f.repo.get(f.row.id),f.row);assert.deepEqual(await f.sourceRepo.get(f.source.id),f.source);
  const oldT=owner.session.cloches.world.t;owner.session.cloches.world.t+=.25; // deliberate adversarial in-memory mutation only, never persisted
  assert.equal(owner.runtime.actionReady(),false);assert.equal(owner.runtime.frameToken(),null);
  owner.session.cloches.world.t=oldT;assert.equal(saveExpedition(owner.session),f.row.primary);
  assert.equal(owner.runtime.actionReady(),false,'observed invalid owner must not resurrect on restored bytes');
  assert.equal(owner.runtime.frameToken(),null);assert.equal(host.draw(owner.runtime,0),false);
  c.close();assert.equal(c.current(),null);assert.equal(rig.scene.getObjectByName('chantier-repair-panel-0'),undefined);assert.deepEqual(await f.repo.get(f.row.id),f.row);host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
test('forged repository or target binding cannot mint actual host claim; missing authentic asset refuses intact',async()=>{
 const f=await setup(),shim=installAlpineImageShim(),rig=await canonicalTestRig();try{
  const host=createCanonicalAlpineHost(rig,{timeout:1000});
  assert.throws(()=>createMassifTargetAdoption({...f.repo},host,{urls}));
  const read=await readMassifChantierLabCopies(f.row);assert.equal(read.kind,'stable');assert.ok('session'in read);
  assert.equal(await host.prepare({kind:'massif-target',subject:{owner:{},epoch:{},session:read.session},raw:f.row.primary}),null);
  const c=createMassifTargetAdoption(f.repo,host,{urls:{...urls,panels:null},timeout:500});assert.equal(await c.open(f.row,true),null);assert.equal(c.current(),null);assert.deepEqual(await f.repo.get(f.row.id),f.row);host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
test('one reservation per actual repository and cancellation during pending read cannot mount or write',async()=>{
 let release!:()=>void,reached!:()=>void;const wait=new Promise<void>(r=>release=r),entered=new Promise<void>(r=>reached=r);const hold={wait,reached,armed:false};
 const f=await setup(false,hold),shim=installAlpineImageShim(),rig=await canonicalTestRig(),rig2=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1000}),host2=createCanonicalAlpineHost(rig2,{timeout:1000}),c=createMassifTargetAdoption(f.repo,host,{urls}),other=createMassifTargetAdoption(f.repo,host2,{urls});
  hold.armed=true;const pending=c.open(f.row,true);await entered;assert.equal(await other.open(f.row,true),null);
  c.close();assert.equal(await other.open(f.row,true),null);release();assert.equal(await pending,null);assert.equal(c.current(),null);assert.equal(rig.witnessCount(),0);
  assert.deepEqual(await f.repo.get(f.row.id),f.row);const owner=await other.open(f.row,true);assert.ok(owner);assert.ok(host2.draw(owner.runtime,0));assert.ok(owner.runtime.actionReady());other.close();host.dispose();host2.dispose();
 }finally{release();rig.dispose();rig2.dispose();shim.restore();f.close();}
});
test('a concurrent genuine sealed revision during real model preflight prevents admission',async()=>{
 const f=await setup(),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  let changed:Promise<Awaited<ReturnType<typeof f.repo.save>>>|undefined;
  const read=await readMassifChantierLabCopies(f.row);assert.equal(read.kind,'stable');
  stepExpeditionSession(read.session,.25,idle);const newer=saveExpedition(read.session);assert.notEqual(newer,f.row.primary);
  const host=createCanonicalAlpineHost({...rig,requestModels(){if(!changed)changed=f.repo.save(f.row,newer);rig.requestModels();}},{timeout:1500});
  const c=createMassifTargetAdoption(f.repo,host,{urls});assert.equal(await c.open(f.row,true),null);assert.ok(changed);
  const revised=await changed;assert.equal(revised.revision,f.row.revision+1);assert.equal(revised.primary,newer);assert.equal(revised.backup,f.row.primary);
  assert.deepEqual(await f.repo.get(f.row.id),revised);assert.deepEqual(await f.sourceRepo.get(f.source.id),f.source);assert.equal(c.current(),null);assert.equal(rig.witnessCount(),0);
  const current=await c.open(revised,true);assert.ok(current);assert.ok(host.draw(current.runtime,0));assert.ok(current.runtime.actionReady());c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});

test('select accessor cannot start a second repository admission before primary reservation',async()=>{
 let release!:()=>void,reached!:()=>void;const wait=new Promise<void>(r=>release=r),entered=new Promise<void>(r=>reached=r);const hold={wait,reached,armed:false};
 const f=await setup(false,hold),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls});let nested:ReturnType<typeof c.open>|undefined,settled=false;
  const selected={...f.row,get id(){if(!nested){nested=c.open(f.row,true);void nested.then(()=>{settled=true;});}return f.row.id;}};
  hold.armed=true;const primary=c.open(selected,true);await entered;
  await new Promise<void>(r=>setImmediate(r));assert.ok(settled,'nested admission must be refused synchronously before first real read');
  release();assert.equal(await nested,null);const owner=await primary;assert.ok(owner);assert.ok(host.draw(owner.runtime,0));c.close();host.dispose();
 }finally{release();rig.dispose();shim.restore();f.close();}
});

test('actual native repair commits one sealed paid row only after presented owner and adopts a fresh owner',async()=>{
 const f=await setup('ready'),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls}),old=await c.open(f.row,true);assert.ok(old);
  const before=f.row.primary;assert.equal((await c.repair(old,true)).status,'refused-no-write');assert.ok(host.draw(old.runtime,0));
  assert.equal((await c.repair(old,false)).status,'refused-no-write');assert.deepEqual(await f.repo.get(f.row.id),f.row);
  const pending=c.repair(old,true);assert.equal((await c.repair(old,true)).status,'refused-no-write');
  const result=await pending;assert.equal(result.status,'committed-owner-awaiting-frame');assert.ok(result.owner);const current=result.owner;
  assert.notEqual(current,old);assert.equal(saveExpedition(old.session),before);assert.equal(old.runtime.actionReady(),false);
  assert.equal(current.session.cloches.world.bag.bois,0);assert.equal(current.session.massifChantier?.phase,'restaure');
  const row=await f.repo.get(f.row.id);assert.ok(row);assert.equal(row.revision,f.row.revision+1);assert.equal(row.backup,before);assert.equal(row.primary,saveExpedition(current.session));assert.deepEqual(current.acknowledged(),row);
  assert.equal(current.runtime.actionReady(),false);assert.ok(rig.scene.getObjectByName('chantier-repair-panel-0'));assert.ok(host.draw(current.runtime,0));assert.ok(current.runtime.actionReady());
  assert.equal((await c.repair(current,true)).status,'refused-no-write');assert.deepEqual(await f.repo.get(f.row.id),row);assert.deepEqual(await f.sourceRepo.get(f.source.id),f.source);c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
test('guarded repair refuses a canceled command before the real CAS, no debit or new row',async()=>{
 let release!:()=>void,reached!:()=>void;const wait=new Promise<void>(r=>release=r),entered=new Promise<void>(r=>reached=r);const hold={wait,reached,armed:false};
 const f=await setup('ready',hold),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls}),old=await c.open(f.row,true);assert.ok(old);assert.ok(host.draw(old.runtime,0));
  hold.armed=true;const pending=c.repair(old,true);await entered;c.close();release();const result=await pending;assert.equal(result.status,'refused-no-write');
  assert.equal(c.current(),null);assert.equal(old.runtime.actionReady(),false);assert.deepEqual(await f.repo.get(f.row.id),f.row);assert.deepEqual(await f.sourceRepo.get(f.source.id),f.source);host.dispose();
 }finally{release();rig.dispose();shim.restore();f.close();}
});

test('lost acknowledgement after real durable SQL commit: read-only recovery, explicit reopen, no second repair',async()=>{
 const fault={armed:false,lost:0},f=await setup('ready',undefined,fault),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls}),old=await c.open(f.row,true);assert.ok(old);assert.ok(host.draw(old.runtime,0));
  fault.armed=true;const result=await c.repair(old,true);assert.equal(fault.lost,1);assert.equal(result.status,'committed-unmounted');assert.equal(c.current(),null);assert.ok(result.row);
  const row=await f.repo.get(f.row.id);assert.ok(row);assert.deepEqual(row,result.row);assert.equal(row.revision,f.row.revision+1);assert.equal(row.backup,f.row.primary);
  assert.equal(saveExpedition(old.session),f.row.primary);assert.equal(old.runtime.actionReady(),false);assert.equal((await c.repair(old,true)).status,'refused-no-write');
  const current=await c.open(row,true);assert.ok(current);assert.equal(current.session.massifChantier?.phase,'restaure');assert.equal(current.session.cloches.world.bag.bois,0);
  assert.ok(host.draw(current.runtime,0));assert.equal((await c.repair(current,true)).status,'refused-no-write');assert.deepEqual(await f.repo.get(row.id),row);c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
test('competing genuine sealed revision wins CAS; repair never overwrites it',async()=>{
 let release!:()=>void,reached!:()=>void;const wait=new Promise<void>(r=>release=r),entered=new Promise<void>(r=>reached=r);const hold={wait,reached,armed:false};
 const f=await setup('ready',hold),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls}),old=await c.open(f.row,true);assert.ok(old);assert.ok(host.draw(old.runtime,0));
  const read=await readMassifChantierLabCopies(f.row);assert.equal(read.kind,'stable');stepExpeditionSession(read.session,.25,idle);const raw=saveExpedition(read.session);
  hold.armed=true;const pending=c.repair(old,true);await entered;const winner=await f.repo.save(f.row,raw);release();
  const result=await pending;assert.equal(result.status,'uncertain-recovery');assert.equal(c.current(),null);assert.equal(old.runtime.actionReady(),false);assert.deepEqual(await f.repo.get(f.row.id),winner);
  const current=await c.open(winner,true);assert.ok(current);assert.equal(current.session.massifChantier?.phase,'ruine');assert.equal(current.session.cloches.world.bag.bois,3);assert.equal(saveExpedition(old.session),f.row.primary);c.close();host.dispose();
 }finally{release();rig.dispose();shim.restore();f.close();}
});
test('repair command reserves before any actual host getter can reenter',async()=>{
 const f=await setup('ready'),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  let armed=false,settled=false,nested:ReturnType<ReturnType<typeof createMassifTargetAdoption>['repair']>|undefined;
  const host=createCanonicalAlpineHost({...rig,hero(){if(armed){armed=false;nested=c.repair(old!,true);void nested.then(()=>{settled=true;});}return rig.hero();}},{timeout:1500});
  const c=createMassifTargetAdoption(f.repo,host,{urls}),old=await c.open(f.row,true);assert.ok(old);assert.ok(host.draw(old.runtime,0));
  armed=true;const primary=c.repair(old,true);await new Promise<void>(r=>setImmediate(r));assert.ok(settled,'nested repair must refuse before any async transaction starts');
  assert.equal((await nested)?.status,'refused-no-write');const result=await primary;assert.equal(result.status,'committed-owner-awaiting-frame');assert.equal((await f.repo.get(f.row.id))?.revision,f.row.revision+1);c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
test('tampering raw old stage vertices during pending CAS prevents repair debit',async()=>{
 let release!:()=>void,reached!:()=>void;const wait=new Promise<void>(r=>release=r),entered=new Promise<void>(r=>reached=r);const hold={wait,reached,armed:false};
 const f=await setup('ready',hold),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls}),old=await c.open(f.row,true);assert.ok(old);assert.ok(host.draw(old.runtime,0));
  hold.armed=true;const pending=c.repair(old,true);await entered;
  const panel=rig.scene.getObjectByName('chantier-old-panel-0');assert.ok(panel instanceof T.Mesh);
  const position=panel.geometry.getAttribute('position');position.array[0]+=.01; // deliberately no needsUpdate/version bump
  release();assert.equal((await pending).status,'refused-no-write');assert.deepEqual(await f.repo.get(f.row.id),f.row);assert.equal(old.runtime.actionReady(),false);c.close();host.dispose();
 }finally{release();rig.dispose();shim.restore();f.close();}
});
test('explicit dynamic Massif movement and dirty save are actual native steps, not frame-only or fake acknowledgement',async()=>{
 const f=await setup('ready'),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls}),owner=await c.open(f.row,true);assert.ok(owner);
  assert.equal(c.activate(owner,true),false);assert.ok(host.draw(owner.runtime,0));assert.equal(c.activate(owner,false),false);assert.ok(c.activate(owner,true));assert.equal(c.activate(owner,true),false);
  const t=owner.session.cloches.world.t,raw=f.row.primary;
  for(let i=0;i<8;i++){assert.ok(c.step(owner,1/60,idle));assert.ok(host.draw(owner.runtime,0));}
  assert.ok(Math.abs(owner.session.cloches.world.t-t-8/60)<1e-8);const live=saveExpedition(owner.session);assert.notEqual(live,raw);assert.deepEqual(await f.repo.get(f.row.id),f.row);
  assert.ok(await c.save(owner));const ack=await f.repo.get(f.row.id);assert.ok(ack);assert.equal(ack.revision,f.row.revision+1);assert.equal(ack.primary,live);assert.equal(ack.backup,raw);assert.deepEqual(owner.acknowledged(),ack);
  assert.equal(owner.runtime.actionReady(),false);assert.ok(host.draw(owner.runtime,0));assert.ok(owner.runtime.actionReady());
  // Native repair is based on the live dirty state, not the previous durable ACK.
  assert.ok(c.step(owner,1/60,idle));assert.ok(host.draw(owner.runtime,0));const dirty=saveExpedition(owner.session),expected=readNativeMassifChantierSave(dirty);assert.equal(expected.kind,'composite');assert.ok((await import('../src/expedition-massif-camp.ts')).repairNativeChantier(expected.session,true).ok);
  const repair=await c.repair(owner,true);assert.equal(repair.status,'committed-owner-awaiting-frame');assert.ok(repair.owner);
  assert.equal(saveExpedition(repair.owner.session),saveExpedition(expected.session));assert.equal(repair.row?.backup,live);assert.equal(repair.owner.runtime.actionReady(),false);assert.ok(host.draw(repair.owner.runtime,0));c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
test('dynamic old state raw mutation observed before a private native step is retired even after restoration',async()=>{
 const f=await setup(),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1000}),c=createMassifTargetAdoption(f.repo,host,{urls}),owner=await c.open(f.row,true);assert.ok(owner);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));
  const t=owner.session.cloches.world.t;owner.session.cloches.world.t+=.25;assert.equal(c.step(owner,1/60,idle),false);owner.session.cloches.world.t=t;
  assert.equal(c.step(owner,1/60,idle),false);assert.equal(owner.runtime.actionReady(),false);assert.equal(host.draw(owner.runtime,0),false);assert.deepEqual(await f.repo.get(f.row.id),f.row);c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});

test('actual Massif boat returns to Dent via a new sealed zone owner and can enter again',async()=>{
 const f=await setup(),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls});assert.equal(typeof c.travel,'function');
  let owner=await c.open(f.row,true);assert.ok(owner);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));
  const dent=dentIsland(42),rowTo=(q:{x:number;z:number},mode:'dent'|'massif')=>{
   for(let i=0;i<22000;i++){
    const s=owner!.session,p=mode==='dent'?poseNativeDent(s):poseNativeMassif(s),L=Math.hypot(q.x-p.x,q.z-p.z);
    if(L<.87&&Math.abs(p.speed)<.35){assert.ok(host.draw(owner!.runtime,0));return;}
    const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));
    assert.ok(c.step(owner!,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0}));
    if(i%80===0)assert.ok(host.draw(owner!.runtime,0));assert.equal(s.cloches.world.died,0);
   }assert.fail('native berth not reached');
  };
  for(const q of [{x:dent.center.x+26,z:-126},{x:dent.center.x+26,z:dent.dock.berth.z},dent.dock.berth])rowTo(q,'massif');
  assert.equal(nativeMassifDockTarget(owner.session),'dent');const before=saveExpedition(owner.session),old=owner;assert.equal((await c.travel(owner,false)).status,'refused-no-write');
  const landed=await c.travel(owner,true);assert.equal(landed.status,'committed-owner-awaiting-frame');assert.ok(landed.owner);owner=landed.owner;
  assert.equal(saveExpedition(old.session),before);assert.equal(old.runtime.actionReady(),false);assert.ok(presentationNativeDent(owner.session));assert.equal(owner.session.massif?.trip,undefined);
  assert.equal(owner.runtime.actionReady(),false);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));assert.ok(c.interact(owner));assert.ok(host.draw(owner.runtime,0));
  for(const q of [{x:dent.center.x+26,z:dent.dock.berth.z},{x:dent.center.x+26,z:-126}])rowTo(q,'dent');
  assert.ok(nativeMassifPassage(owner.session));const next=await c.travel(owner,true);assert.equal(next.status,'committed-owner-awaiting-frame');assert.ok(next.owner);assert.ok(presentationNativeMassif(next.owner.session));assert.ok(host.draw(next.owner.runtime,0));assert.ok(c.activate(next.owner,true));
  const ack=await f.repo.get(f.row.id);assert.ok(ack);assert.equal(ack.revision,f.row.revision+2);assert.equal(ack.primary,saveExpedition(next.owner.session));assert.deepEqual(await f.sourceRepo.get(f.source.id),f.source);c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
test('host getter mutation cannot be blessed by dynamic activation or private step',async()=>{
 for(const phase of ['activate','step'] as const){
  const f=await setup(),shim=installAlpineImageShim(),rig=await canonicalTestRig();
  try{
   let armed=false;
   const host=createCanonicalAlpineHost({...rig,hero(){if(armed){armed=false;owner!.session.cloches.world.bag.bois+=1;}return rig.hero();}},{timeout:1000});
   const c=createMassifTargetAdoption(f.repo,host,{urls}),owner=await c.open(f.row,true);assert.ok(owner);assert.ok(host.draw(owner.runtime,0));
   if(phase==='step')assert.ok(c.activate(owner,true));const before=owner.session.cloches.world.t;armed=true;
   assert.equal(phase==='step'?c.step(owner,1/60,idle):c.activate(owner,true),false);
   assert.equal(owner.session.cloches.world.t,before);owner.session.cloches.world.bag.bois-=1;assert.equal(owner.runtime.actionReady(),false);assert.equal(host.draw(owner.runtime,0),false);
   assert.deepEqual(await f.repo.get(f.row.id),f.row);c.close();host.dispose();
  }finally{rig.dispose();shim.restore();f.close();}
 }
});

test('Massif actual Combe route + authentic terrain ray quote + separate paid roof/fire sealed and staged exactly once',async()=>{
 const f=await setup('camp'),shim=installAlpineImageShim(),rig=await canonicalTestRig(),pick=await import('../src/massif-camera-overview.ts');
 const camera=new T.OrthographicCamera(-12,12,8,-8,.1,176),rect={left:0,top:0,width:844,height:390};
 const ports={...rig,draw(...args:Parameters<typeof rig.draw>){const [,v]=args;const y=v.height(v.player.x,v.player.z);camera.position.set(v.player.x,y+44,v.player.z+44);camera.lookAt(v.player.x,y+.39,v.player.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return rig.draw(...args);},
  campCamera:()=>({cameraId:camera.uuid,projection:camera.projectionMatrix.toArray(),inverse:camera.matrixWorldInverse.toArray(),width:rect.width,height:rect.height}),
  campHit:(x:number,y:number)=>{const terrain=rig.scene.getObjectByName('massif-terrain-layer');return terrain?pick.pickMountainTerrain(terrain,camera,rect,x,y):null;}};
 try{const host=createCanonicalAlpineHost(ports,{timeout:1500}),mutableUrls:{[key:string]:string|null}={...urls},c=createMassifTargetAdoption(f.repo,host,{urls:mutableUrls});let owner=await c.open(f.row,true);assert.ok(owner&&host.draw(owner.runtime,0)&&c.activate(owner,true));const target=massifIsland(42,owner.session.massif!.profile).west[4],bag={...owner.session.cloches.world.bag};
  const aim=()=>{const v=presentationNativeMassif(owner!.session)!,q=new T.Vector3(target.x,v.height(target.x,target.z),target.z).project(camera);return {x:(q.x+1)/2*rect.width,y:(1-q.y)/2*rect.height};};
  let xy=aim(),quote=c.quoteCamp(owner,'toit',xy.x,xy.y,0);assert.ok(quote.ok);assert.deepEqual(await f.repo.get(f.row.id),f.row);assert.equal((await c.placeCamp(owner,{...quote.quote},true)).status,'refused-no-write');assert.ok(host.draw(owner.runtime,0));assert.equal((await c.placeCamp(owner,quote.quote,true)).status,'refused-no-write');
  xy=aim();quote=c.quoteCamp(owner,'toit',xy.x,xy.y,0);assert.ok(quote.ok);
  const oldUrl=mutableUrls.toit;mutableUrls.toit=null;assert.equal((await c.placeCamp(owner,quote.quote,true)).status,'refused-no-write');assert.deepEqual(await f.repo.get(f.row.id),f.row);assert.deepEqual(owner.session.cloches.world.bag,bag);assert.equal(rig.scene.getObjectByName('massif-camp-cloth'),undefined);mutableUrls.toit=oldUrl!;
  xy=aim();quote=c.quoteCamp(owner,'toit',xy.x,xy.y,0);assert.ok(quote.ok);const old=owner,r=await c.placeCamp(owner,quote.quote,true);assert.equal(r.status,'committed-owner-awaiting-frame');assert.ok(r.owner&&r.row);assert.equal(r.row.backup,f.row.primary);assert.equal(r.row.revision,f.row.revision+1);assert.equal(r.owner.session.cloches.world.bag.bois,bag.bois-4);assert.equal(r.owner.session.cloches.world.bag.fibre,bag.fibre-3);assert.ok(rig.scene.getObjectByName('massif-camp-cloth'));assert.equal((await c.placeCamp(old,quote.quote,true)).status,'refused-no-write');owner=r.owner;assert.ok(host.draw(owner.runtime,0)&&c.activate(owner,true));
  xy=aim();quote=c.quoteCamp(owner,'feu',xy.x,xy.y,0);assert.ok(quote.ok);const fire=await c.placeCamp(owner,quote.quote,true);assert.equal(fire.status,'committed-owner-awaiting-frame');assert.ok(fire.owner&&fire.row);assert.equal(fire.row.revision,r.row.revision+1);assert.equal(fire.row.backup,r.row.primary);assert.deepEqual(fire.owner.session.cloches.world.bag,{...bag,bois:bag.bois-7,fibre:bag.fibre-3,pierre:bag.pierre-3});assert.ok(rig.scene.getObjectByName('massif-hearth'));assert.deepEqual(await f.sourceRepo.get(f.source.id),f.source);c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});

test('sealed Massif owner docks Goulet through real Dent, resumes dormant carnet and re-enters north passage',async()=>{
 const f=await setup(),shim=installAlpineImageShim(),rig=await canonicalTestRig();
 try{
  const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls});let owner=await c.open(f.row,true);assert.ok(owner);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));
  const d=dentIsland(42),dock=owner.session.cloches.world.chart.docks.shoal;
  function rowTo(q:{x:number;z:number},mode:'dent'|'massif'|'ordinary'){
   for(let i=0;i<22000;i++){
    const s=owner!.session,p=mode==='dent'?poseNativeDent(s):mode==='massif'?poseNativeMassif(s):boatPose(s.cloches.world),L=Math.hypot(q.x-p.x,q.z-p.z);
    if(L<.87&&Math.abs(p.speed)<.35){assert.ok(host.draw(owner!.runtime,0));return;}
    const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));
    assert.ok(c.step(owner!,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0}));if(i%80===0)assert.ok(host.draw(owner!.runtime,0));assert.equal(s.cloches.world.died,0);
   }assert.fail('native berth not reached');
  }
  async function travel(){const old=owner!,before=saveExpedition(old.session),expected=old.acknowledged(),r=await c.travel(old,true);assert.equal(r.status,'committed-owner-awaiting-frame');assert.ok(r.owner);owner=r.owner;assert.equal(r.row?.revision,expected.revision+1);assert.equal(r.row?.backup,expected.primary);assert.equal(saveExpedition(old.session),before);assert.equal(old.runtime.actionReady(),false);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));}
  for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])rowTo(q,'massif');await travel();assert.ok(presentationNativeDent(owner.session));
  assert.ok(c.interact(owner));assert.ok(host.draw(owner.runtime,0));
  for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])rowTo(q,'dent');
  assert.equal(nativeDentDockTarget(owner.session),'goulet');await travel();
  assert.equal(owner.session.cloches.world.region,'shoal');assert.equal(owner.session.cloches.world.nav.mode,'moored');assert.equal(owner.session.dent?.trip,undefined);assert.equal(owner.session.massif?.trip,undefined);
  const old=owner,ack=owner.acknowledged(),preserved=JSON.stringify([owner.session.massif,owner.session.massifCamp,owner.session.massifChantier]);c.close();owner=await c.open(ack,true);assert.ok(owner);assert.notEqual(owner,old);assert.equal(old.runtime.actionReady(),false);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));
  assert.ok(c.step(owner,1/60,idle));assert.ok(host.draw(owner.runtime,0));assert.ok(await c.save(owner));assert.ok(host.draw(owner.runtime,0));assert.equal(JSON.stringify([owner.session.massif,owner.session.massifCamp,owner.session.massifChantier]),preserved);
  const w=owner.session.cloches.world,pass=w.passage==='large'?'chenal':'large';const prior=owner.acknowledged();
  const choice=await c.ordinaryPassage(owner,true,pass);assert.equal(choice.status,'committed-owner-awaiting-frame');assert.ok(choice.owner);assert.equal(choice.row?.backup,prior.primary);owner=choice.owner;assert.equal(owner.session.cloches.world.passage,pass);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));
  const boarded=await c.ordinaryAct(owner,true);assert.equal(boarded.status,'committed-owner-awaiting-frame');assert.ok(boarded.owner);owner=boarded.owner;assert.equal(owner.session.cloches.world.nav.mode,'sailing');assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));
  for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])rowTo(q,'ordinary');
  assert.ok(nativeDentPassage(owner.session));await travel();assert.ok(presentationNativeDent(owner.session));
  assert.equal(JSON.stringify([owner.session.massif,owner.session.massifCamp,owner.session.massifChantier]),preserved);
  assert.deepEqual(await f.sourceRepo.get(f.source.id),f.source);c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
for(const lost of [false,true])test('actual Massif arrival seals Combe exactly once and old owner cannot act · lost ACK '+lost,async()=>{
 const fault={armed:false,lost:0},f=await setup(false,undefined,fault),shim=installAlpineImageShim(),rig=await canonicalTestRig();try{
 const host=createCanonicalAlpineHost(rig,{timeout:1500}),overrides={...urls} as Record<string,string|null>,c=createMassifTargetAdoption(f.repo,host,{urls:overrides});
 const owner=await c.open(f.row,true);assert.ok(owner);assert.ok(host.draw(owner.runtime,0));assert.ok(c.activate(owner,true));
 const site=massifIsland(42,owner.session.massif!.profile),q=site.dock.berth;
 for(let i=0;i<22000;i++){const p=poseNativeMassif(owner.session),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)break;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));assert.ok(c.step(owner,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0}));if(i%80===0)assert.ok(host.draw(owner.runtime,0));}
 assert.equal(nativeMassifDockTarget(owner.session),'massif');assert.ok(host.draw(owner.runtime,0));
 const before=saveExpedition(owner.session),bag={...owner.session.cloches.world.bag};
 assert.equal(c.interact(owner),false);assert.equal(saveExpedition(owner.session),before);
 assert.equal((await c.travel(owner,false)).status,'refused-no-write');assert.deepEqual(await f.repo.get(f.row.id),f.row);
 overrides.combe=null;assert.equal((await c.travel(owner,true)).status,'refused-no-write');assert.equal(saveExpedition(owner.session),before);assert.deepEqual(await f.repo.get(f.row.id),f.row);overrides.combe=urls.combe;
 fault.armed=lost;const landed=await c.travel(owner,true);assert.equal(landed.status,lost?'committed-unmounted':'committed-owner-awaiting-frame');assert.equal(fault.lost,lost?1:0);if(lost)assert.equal(c.current(),null);const next=lost?await c.open(landed.row!,true):landed.owner!;assert.ok(next);
 assert.deepEqual(next.session.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.deepEqual(next.session.cloches.world.bag,bag);
 assert.equal(saveExpedition(owner.session),before);assert.equal(owner.runtime.actionReady(),false);assert.equal(c.interact(owner),false);
 const ack=await f.repo.get(f.row.id);assert.equal(ack?.revision,f.row.revision+1);assert.equal(ack?.backup,f.row.primary);
 assert.ok(host.draw(next.runtime,0));assert.ok(c.activate(next,true));assert.equal((await c.enableCombe(next,true)).status,'refused-no-write');assert.deepEqual(await f.repo.get(f.row.id),ack);

 c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});

test('old uninitialized moored Massif row is migrated by one qualified transaction',async()=>{
 const f=await setup('legacy'),shim=installAlpineImageShim(),rig=await canonicalTestRig();try{
 const host=createCanonicalAlpineHost(rig,{timeout:1500}),c=createMassifTargetAdoption(f.repo,host,{urls});
 const resumed=await c.open(f.row,true);assert.ok(resumed);assert.equal(saveExpedition(resumed.session),f.row.primary);assert.ok(host.draw(resumed.runtime,0));assert.ok(c.activate(resumed,true));assert.deepEqual(await f.repo.get(f.row.id),f.row);
 const trip=structuredClone(resumed.session.massif!.trip),migrated=await c.enableCombe(resumed,true);assert.equal(migrated.status,'committed-owner-awaiting-frame');assert.ok(migrated.owner);
 assert.deepEqual(migrated.owner.session.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.deepEqual(migrated.owner.session.massif!.trip,trip);
 const durable=await f.repo.get(f.row.id);assert.equal(durable?.revision,f.row.revision+1);assert.equal(durable?.backup,f.row.primary);assert.equal(saveExpedition(resumed.session),f.row.primary);assert.ok(host.draw(migrated.owner.runtime,0));assert.ok(c.activate(migrated.owner,true));assert.equal((await c.enableCombe(migrated.owner,true)).status,'refused-no-write');c.close();host.dispose();
 }finally{rig.dispose();shim.restore();f.close();}
});
