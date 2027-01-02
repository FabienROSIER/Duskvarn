import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import * as T from 'three';
import {readNativeMassifCampSave,saveExpedition,readNativeMassifChantierSave,readNativeDentSave,readExpeditionSave,readNativeMassifSave} from '../src/expedition-save.ts';
import {presentationNativeMassif,poseNativeMassif,interactNativeMassif,nativeMassifDockTarget,nativeMassifPassage} from '../src/expedition-massif.ts';import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';import {nativeChantierGeometry,enableNativeCombe,combeGeometry,gatherNativeCombe,previewNativeMassifCamp} from '../src/expedition-massif-camp.ts';import {massifIsland} from '../src/massif-terrain.ts';import {dentIsland} from '../src/dent-terrain.ts';import {chantierMissingOverlaps,chantierMayUseBench,chantierFloorAt} from '../src/ancien-chantier-geometry.ts';import {interactNativeDent,poseNativeDent,presentationNativeDent} from '../src/expedition-dent.ts';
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
async function setup(paid:boolean|'ready'|'camp'|'arrival'|'resource'|'camp-blocking'=false,hold?:{reached:()=>void;wait:Promise<void>;armed:boolean},ackFault?:{armed:boolean;lost:number}){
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
  if(paid==='arrival'){assert.equal(nativeMassifDockTarget(s),'massif');row=await repo.save(row,saveExpedition(s));return {source,sourceRepo,row,repo,close(){sourceDb.close();targetDb.close();}};}
  assert.ok(interactNativeMassif(s).ok);assert.deepEqual(s.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.equal(enableNativeCombe(s,true).ok,false);warm(site.shelters[2]);const c=combeGeometry(site);for(const q of [site.at(0,122),...site.west.slice(4).reverse(),c.approaches[0],c.center])walk(q);if(paid==='resource'){
   const n=s.massifCamp!.nodes![0];walk({x:n.x+1.6,z:n.z},.04);assert.equal(n.left,6);row=await repo.save(row,saveExpedition(s));return {source,sourceRepo,row,repo,close(){sourceDb.close();targetDb.close();}};
  }if(paid==='camp'||paid==='camp-blocking'){
   const bag={...w.bag};for(let i=0;i<4;i++){const n=s.massifCamp!.nodes![i];walk(c.center);const q=i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6};walk(q,.04);
    for(let k=0;n.left>0&&k<150;k++)if(!gatherNativeCombe(s,n.id).ok)tick(.25);assert.equal(n.left,0);}
   assert.equal(w.bag.bois,bag.bois+11);assert.equal(w.bag.pierre,bag.pierre+5);assert.equal(w.bag.fibre,bag.fibre+3);
   walk(c.center);const pin=s.massifCamp!.nodes![0],target=paid==='camp-blocking'?{x:pin.x+3,z:pin.z+1}:site.west[4];if(paid==='camp')walk(c.approaches[0]);walk(target);walk({x:target.x+2.7,z:target.z});const plan=previewNativeMassifCamp(s,'toit',target);assert.ok(plan.ok,JSON.stringify(plan));if(paid==='camp-blocking')assert.match(plan.why,/Empêche la repousse : bois/);row=await repo.save(row,saveExpedition(s));return {source,sourceRepo,row,repo,close(){sourceDb.close();targetDb.close();}};
  }
  const n=s.massifCamp!.nodes![0];walk({x:n.x+1.6,z:n.z},.04);for(let i=0;w.bag.bois<3&&i<1000;i++){if(!gatherNativeCombe(s,n.id).ok)tick(.25);}assert.equal(w.bag.bois,3);
  walk(c.center);walk(c.approaches[0]);walk(site.west[4]);for(const q of [site.west[5],site.west[6],site.at(0,122)])walk(q);warm(site.shelters[2]);for(const q of [site.at(0,122),...site.west.slice(4).reverse()])walk(q);
  for(const q of [{x:r.approach.x+3,z:r.approach.z+5},{x:r.approach.x+3,z:r.approach.z},r.approach,{x:r.inner.x,z:r.inner.z-.45}])walk(q,.035);
  if(paid!=='ready'){const api=await import('../src/expedition-massif-camp.ts');assert.ok(api.repairNativeChantier(s,true).ok);assert.equal(w.bag.bois,0);assert.equal(s.massifChantier?.phase,'restaure');}else{assert.equal(w.bag.bois,3);assert.equal(s.massifChantier?.phase,'ruine');}
  row=await repo.save(row,saveExpedition(s));
 }
 return {source,sourceRepo,row,repo,close(){sourceDb.close();targetDb.close();}};
}

export async function makeTrialArrivalRow(){const q=await setup('arrival');try{return structuredClone(q.row);}finally{q.close();}}
export async function makeTrialResourceRow(){const q=await setup('resource');try{return structuredClone(q.row);}finally{q.close();}}
export async function makeTrialBlockingCampRow(){const q=await setup('camp-blocking');try{return structuredClone(q.row);}finally{q.close();}}
export async function makeTrialCampRow(){const q=await setup('camp');try{return structuredClone(q.row);}finally{q.close();}}
export async function makeTrialMassifRow(){const q=await setup('ready');try{return structuredClone(q.row);}finally{q.close();}}

import dentFixtures from '../experiments/dent-render-lab/fixtures.json' with {type:'json'};
import {readClochesSession,saveClochesSession,interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {expeditionSession} from '../src/expedition-session.ts';
import {nativeDentPassage} from '../src/expedition-dent.ts';
import {dist} from '../src/world.ts';
const gates=new Map<number,string>();
function actualGate(seed:number){if(gates.has(seed))return gates.get(seed)!;const f=dentFixtures.find(x=>x.seed===seed)!,c=readClochesSession(f.backup)!;assert.ok(c);const s=expeditionSession(c),w=c.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}assert.ok(interactClochesSession(c).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(c),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);}
 assert.ok(nativeDentPassage(s));const raw=saveClochesSession(c);gates.set(seed,raw);return raw;
}

export const makeTrialOrdinaryGate=()=>actualGate(42);

/** One real synthetic starting voyage, including paid native camp, not an
 * injected arrival position. The Chromium user still performs the final dock. */
export async function makeTrialGouletArrivalRow(){
 const q=await setup('camp');try{
 const r=await readMassifChantierLabCopies(q.row);assert.ok(r.kind==='stable');const s=r.session,w=s.cloches.world,site=massifIsland(w.seed,s.massif!.profile),d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 const {placeNativeMassifCamp}=await import('../src/expedition-massif-camp.ts');
 assert.ok(placeNativeMassifCamp(s,'toit',site.west[4],0).ok);assert.ok(placeNativeMassifCamp(s,'feu',site.west[4],0).ok);
 const tick=(dt:number,h=idle,dir={x:0,z:0})=>{stepExpeditionSession(s,dt,h,dir);assert.equal(w.died,0);};
 const walk=(q:{x:number;z:number})=>{for(let i=0;i<10000;i++){const p=presentationNativeMassif(s)!.player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.065)return;const strength=Math.min(1,L/(4.7/60));tick(1/60,idle,{x:(q.x-p.x)/L*strength,z:(q.z-p.z)/L*strength});}assert.fail('native camp exit '+JSON.stringify(q));};
 for(const target of [site.west[5],site.west[6],site.at(0,122),site.shelters[2].approach,site.shelters[2].center])walk(target);for(let i=0;w.player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(w.player.temp>=96);walk(site.shelters[2].approach);walk(site.dock.land);assert.ok(interactNativeMassif(s).ok);
 function sail(target:{x:number;z:number},mode:'dent'|'massif'){for(let i=0;i<22000;i++){const p=mode==='dent'?poseNativeDent(s):poseNativeMassif(s),L=Math.hypot(target.x-p.x,target.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(target.x-p.x,target.z-p.z)-p.heading),Math.cos(Math.atan2(target.x-p.x,target.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('native arrival '+JSON.stringify(target));}
 for(const target of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])sail(target,'massif');assert.ok(interactNativeMassif(s).ok);assert.ok(interactNativeDent(s).ok);
 for(const target of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])sail(target,'dent');
 const {nativeDentDockTarget}=await import('../src/expedition-dent.ts');assert.equal(nativeDentDockTarget(s),'goulet');
 return structuredClone(await q.repo.save(q.row,saveExpedition(s)));
 }finally{q.close();}
}

/** A genuine Dent-only voyage fixture. The browser performs the actual final
 * native docking, not a test setter, and no Massif row exists. */
export async function makeTrialDentReturnRow(){
 const dB=db(),repo=makeDentLabRepository(dB.driver);try{
  const raw=makeTrialOrdinaryGate(),key='duskvarn-v1-1';let row=await repo.deriveLegacy('dent-return-42','1',{getItem:k=>k===key||k===key+'-backup'?raw:null},{raw,backup:raw},'primary',true,()=>true);
  const read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
  const sail=(q:{x:number;z:number})=>{for(let i=0;i<22000;i++){const p=poseNativeDent(s),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('native Dent voyage '+JSON.stringify(q));};
  sail(d.dock.berth);assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.seen,true);assert.ok(interactNativeDent(s).ok);
  for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])sail(q);
  const {nativeDentDockTarget}=await import('../src/expedition-dent.ts');assert.equal(nativeDentDockTarget(s),'goulet');assert.equal(s.massif,undefined);return structuredClone(await repo.save(row,saveExpedition(s)));
 }finally{dB.close();}
}

/** Real Dent-only return followed by genuine ordinary sailing and walking.
 * It leaves the player at the actual native fiber node, unpaid. */
async function reachOrdinaryField(s:ExpeditionSession){
 const w=s.cloches.world;
 const {act,choosePassage,boatPose,nodesOn,footInteraction,reach}=await import('../src/world.ts');
 assert.ok(interactNativeDent(s).ok);assert.ok(choosePassage(w,'chenal').ok);const embarked=act(w);assert.ok(typeof embarked!=='string'&&embarked.ok);
 for(const q of [...w.chart.routes.chenal].reverse().concat(w.chart.docks.home.berth)){
  let reached=false;for(let i=0;i<22000;i++){const p=boatPose(w),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached,'ordinary return '+JSON.stringify(q));
 }
 const docked=act(w);assert.ok(typeof docked!=='string'&&docked.ok);assert.equal(w.region,'home');assert.equal(w.died,0);
 const n=nodesOn(w,'home').find(n=>n.id==='wild-34')!;assert.equal(n.kind,'fibre');const q={x:n.x+1.7,z:n.z};
 let reached=false;for(let i=0;i<10000;i++){const p=w.player,L=dist(q,p);if(L<.1){reached=true;break;}stepExpeditionSession(s,1/60,{steer:0,throttle:0},{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}assert.ok(reached);assert.equal(w.died,0);assert.equal(footInteraction(w).kind,'gather');assert.equal(reach(w)?.id,n.id);
}
export async function makeTrialOrdinaryFieldRepo(){
 const dB=db(),repo=makeDentLabRepository(dB.driver);try{
  const start=await makeTrialDentReturnRow();let row=await repo.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:start}),true);
  const read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');assert.equal(read.session.cloches.world.bag.fibre,0);await reachOrdinaryField(read.session);
  row=await repo.save(row,saveExpedition(read.session));return {repo,row,close:()=>dB.close()};
 }catch(e){dB.close();throw e;}
}
export async function makeTrialOrdinaryFieldRow(){const q=await makeTrialOrdinaryFieldRepo();try{return structuredClone(q.row);}finally{q.close();}}
export async function makeTrialMassifOrdinaryFieldRepo(){
 const dB=db(),repo=makeMassifChantierLabRepository(dB.driver);try{
  const start=await makeTrialGouletArrivalRow();let row=await repo.importCopy(await (async()=>JSON.stringify({format:'duskvarn-massif-chantier-pair.v1',record:start}))(),true);
  const read=await readMassifChantierLabCopies(row);assert.ok(read.kind==='stable');const before=structuredClone(read.session.massifCamp);assert.ok(before?.roof&&before.fire);await reachOrdinaryField(read.session);
  assert.deepEqual(read.session.massifCamp?.roof,before.roof);assert.deepEqual(read.session.massifCamp?.fire,before.fire);row=await repo.save(row,saveExpedition(read.session));return {repo,row,close:()=>dB.close()};
 }catch(e){dB.close();throw e;}
}

/** A genuine ordinary paid-material preparation, no artificial bag or pose. */
export async function makeTrialOrdinaryHearthRepo(){
 const q=await makeTrialOrdinaryFieldRepo();try{
  const read=readNativeDentSave(q.row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,{nodesOn,reach,act,canPlace}=await import('../src/world.ts');
  for(const id of ['wild-37','wild-42']){const n=nodesOn(w,'home').find(n=>n.id===id)!;const target={x:n.x+1.9,z:n.z};let reached=false;for(let i=0;i<10000;i++){const p=w.player,L=dist(target,p);if(L<.1){reached=true;break;}stepExpeditionSession(s,1/60,{steer:0,throttle:0},{x:(target.x-p.x)/L,z:(target.z-p.z)/L});}assert.ok(reached);assert.equal(reach(w)?.id,id);for(let i=0;i<3;i++){const result=act(w);assert.ok(typeof result!=='string'&&result.ok);}}
  assert.equal(w.died,0);assert.equal(w.bag.bois,3);assert.equal(w.bag.pierre,3);const target={x:w.player.x,z:w.player.z+3};assert.ok(canPlace(w,'feu',target).ok);const row=await q.repo.save(q.row,saveExpedition(s));return {repo:q.repo,row,target,close:q.close};
 }catch(e){q.close();throw e;}
}

/** Cape-ready row prepared with the actual public tested two-rope journey:
 * gather/fabricate at Rivage, all physical legs, Combe gathering, paid repair,
 * and actual restored bench contact. The browser purchases the Cape itself. */
export async function makeTrialCapeRow(){
 const {matinSansHache}=await import('./cap-camp-fixture.ts'),{marcher,bouche,avancer}=await import('./premiere-nuit-fixture.ts');
 const {gather,reach,assemble,stock,choosePassage,act,atSea,boatPose,voyageStatus,step}=await import('../src/world.ts');
 const {clochesSession}=await import('../src/cloches-session.ts'),{deriveDentCopy}=await import('../src/expedition-save.ts'),{repairNativeChantier}=await import('../src/expedition-massif-camp.ts'),m=await import('../src/expedition-massif-craft.ts');
 function take(s:ReturnType<typeof matinSansHache>,id:string,count:number){const n=s.nodes.find(n=>n.id===id)!;marcher(s,n,.65);for(let i=0;i<count;i++){assert.equal(reach(s)?.id,id);assert.ok(gather(s).ok);avancer(s,.1);}}
 function prepare(seed:number){const w=matinSansHache(seed);marcher(w,bouche(w),.52);take(w,'start-6',3);take(w,'start-5',1);assert.ok(assemble(w,'corde').ok&&assemble(w,'corde').ok);assert.equal(stock(w).corde,2);assert.equal(w.bag.fibre,0);marcher(w,{x:w.shelter.x+10,z:w.shelter.z+12},1);marcher(w,{x:22,z:-9},1);marcher(w,w.chart.docks.home.land,1.3);assert.ok(choosePassage(w,'chenal').ok);assert.notEqual(act(w),'voile');let landed=false;for(let i=0;i<4600;i++){const v=voyageStatus(w),b=boatPose(w);if(v.action==='dock'){const r=act(w);assert.ok(r!=='voile'&&typeof r!=='string'&&r.ok);landed=true;break;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);step(w,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});}assert.ok(landed&&!atSea(w));assert.equal(w.region,'shoal');assert.equal(w.died,0);return expeditionSession(clochesSession(w));}
 const seed=42;let s=prepare(seed),steps=0,min=100;const w=()=>s.cloches.world;
  const tick=(dt:number,h=idle,dir={x:0,z:0})=>{const t=w().t;stepExpeditionSession(s,dt,h,dir);assert.ok(Math.abs(w().t-t-dt)<1e-8);assert.equal(w().died,0);steps++;min=Math.min(min,w().player.temp);};
 const walk=(q:{x:number;z:number},pose:()=>{x:number;z:number},gap=.045)=>{let stagnant=0;for(let i=0;i<10000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;const a=Math.min(1,L/(4.7/60));tick(1/60,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const pp=pose();if(Math.hypot(pp.x-p.x,pp.z-p.z)<.000001)assert.ok(++stagnant<=60,'blocked');else stagnant=0;}assert.fail('walk endpoint');};
 const warm=(pose:()=>{x:number;z:number},sh?:{approach:{x:number;z:number};center:{x:number;z:number}})=>{if(sh){walk(sh.approach,pose);walk(sh.center,pose);}for(let i=0;w().player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);if(sh)walk(sh.approach,pose);};
 const rowTo=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number})=>{for(let i=0;i<22000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('row endpoint');};
 const dent=dentIsland(seed),dock=w().chart.docks.shoal;walk(dock.land,()=>w().player,1.3);assert.ok(interactClochesSession(s.cloches).ok);for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:dent.center.x,z:-30}])rowTo(q,()=>poseClochesSession(s.cloches));assert.ok(nativeDentPassage(s));const dd=deriveDentCopy(saveExpedition(s),true);assert.ok(dd.ok);s=dd.session;rowTo(dent.dock.berth,()=>poseNativeDent(s));assert.ok(interactNativeDent(s).ok);for(const q of dent.west.slice(1))walk(q,()=>presentationNativeDent(s)!.player);warm(()=>presentationNativeDent(s)!.player);for(const q of dent.east)walk(q,()=>presentationNativeDent(s)!.player);assert.ok(interactNativeDent(s).ok);for(const q of [{x:dent.center.x+26,z:dent.dock.berth.z},{x:dent.center.x+26,z:-126}])rowTo(q,()=>poseNativeDent(s));assert.ok(nativeMassifPassage(s));assert.equal(stock(w()).corde,2);assert.equal(stock(w()).cape,false);
 const sourceDb=db(),targetDb=db(),sourceRepo=makeDentLabRepository(sourceDb.driver),repo=makeMassifChantierLabRepository(targetDb.driver);
 try{const source=await importSource(sourceRepo,'dent-'+seed,'legacy-1',saveExpedition(s));let row=await repo.deriveDent('cape-'+seed,source,sourceRepo.get,true,()=>true);const first=await readMassifChantierLabCopies(row);assert.ok(first.kind==='stable');s=first.session;
 const site=massifIsland(seed,s.massif!.profile),g=nativeChantierGeometry(s)!,r=g.full.ramp!,pose=()=>presentationNativeMassif(s)!.player;rowTo(site.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);assert.deepEqual(s.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.equal(enableNativeCombe(s,true).ok,false);warm(pose,site.shelters[2]);const c=combeGeometry(site);for(const q of [site.at(0,122),...site.west.slice(4).reverse(),c.approaches[0],c.center])walk(q,pose);
  let n=s.massifCamp!.nodes![0];walk({x:n.x+1.6,z:n.z},pose,.04);for(let i=0;w().bag.bois<3&&i<1000;i++)if(!gatherNativeCombe(s,n.id).ok)tick(.25);walk(c.center,pose);n=s.massifCamp!.nodes![3];walk({x:n.x,z:n.z-1.6},pose,.04);for(let i=0;w().bag.fibre<2&&i<1000;i++)if(!gatherNativeCombe(s,n.id).ok)tick(.25);
 assert.deepEqual(w().bag,{bois:3,pierre:0,fibre:2,baies:0});assert.deepEqual(s.massifCamp!.nodes!.map(n=>n.left),[3,5,5,1]);walk(c.center,pose);walk(c.approaches[0],pose);walk(site.west[4],pose);for(const q of [site.west[5],site.west[6],site.at(0,122)])walk(q,pose);warm(pose,site.shelters[2]);const branch=seed===42?site.west:site.east;for(const q of [site.at(0,122),...branch.slice(4).reverse()])walk(q,pose);
 const detour=[{x:r.approach.x+3,z:r.approach.z+5},{x:r.approach.x+3,z:r.approach.z},r.approach,{x:r.inner.x,z:r.inner.z-.45}];for(const q of detour)walk(q,pose,.035);
 assert.ok(repairNativeChantier(s,true).ok);walk(detour[2],pose,.035);walk(detour[1],pose,.035);walk(detour[2],pose,.035);walk(detour[3],pose,.035);const work={x:g.full.assise.x,z:g.full.assise.z-.5};walk(work,pose,.025);assert.ok(chantierMayUseBench(presentationNativeMassif(s)!.site,g,pose()));
 assert.ok(m.previewNativeChantierCape(s).ok);assert.equal(stock(w()).corde,2);assert.equal(w().bag.fibre,2);assert.equal(stock(w()).cape,false);row=await repo.save(row,saveExpedition(s));assert.deepEqual(await sourceRepo.get(source.id),source);return structuredClone(row);
 }finally{sourceDb.close();targetDb.close();}
}

/** Actual Dent-only voyage returned to the native Goulet and walked across
 * the existing service bridge to the Cité hall. No mission caisson action yet. */
export async function makeTrialOrdinaryCiteRepo(){
 const dB=db(),repo=makeDentLabRepository(dB.driver);try{
  const start=await makeTrialDentReturnRow();let row=await repo.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:start}),true);const read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,{islandToWorld,footInteraction,act}=await import('../src/world.ts'),{siteCite}=await import('../src/cite.ts'),{aiguillesService}=await import('../src/aiguilles.ts');
  assert.ok(interactNativeDent(s).ok);const site=siteCite(w.seed),service=aiguillesService(w.seed);const walk=(q:{x:number;z:number},gap=.28)=>{const target=islandToWorld(w.seed,'shoal',q);for(let i=0;i<10000;i++){const p=w.player,L=dist(target,p);if(L<gap)return;stepExpeditionSession(s,1/60,idle,{x:(target.x-p.x)/L,z:(target.z-p.z)/L});}assert.fail('native Cité walk '+JSON.stringify(q));};
  for(const [x,z] of [[-19,2],[-10,2],[0,2],[10,0],[17,0],[19,0],[21,0]])walk({x,z},.38);walk(service.lever);assert.equal(footInteraction(w).kind,'service-aiguilles');const r=act(w);assert.ok(typeof r!=='string'&&r.ok);
  for(const [x,z] of [[36.8,3*site.sign],[36.8,8.5*site.sign]])walk({x,z},.38);walk(site.halle);assert.equal(footInteraction(w).kind,'cite-caisson');assert.equal(w.died,0);assert.equal(w.cite,undefined);assert.equal(w.chantierCite,undefined);row=await repo.save(row,saveExpedition(s));return {repo,row,site,close:()=>dB.close()};
 }catch(e){dB.close();throw e;}
}

/** A genuine ordinary return, resource route and tool-ready unpaid backpack.
 * Browser will use the normal UI, not native test mutations for tool or wall. */
export async function makeTrialBorrowFullUiRepo(){
 const q=await makeTrialOrdinaryFieldRepo();try{
  const read=readNativeDentSave(q.row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,{nodesOn,reach,act,canPlace,assemble,gather}=await import('../src/world.ts');
  for(let i=0;i<3;i++){const result=act(w);assert.ok(typeof result!=='string'&&result.ok);}assert.equal(w.bag.fibre,3);
  for(const id of ['wild-37','wild-42']){const n=nodesOn(w,'home').find(n=>n.id===id)!;const target={x:n.x+1.9,z:n.z};let reached=false;for(let i=0;i<10000;i++){const p=w.player,L=dist(target,p);if(L<.1){reached=true;break;}stepExpeditionSession(s,1/60,idle,{x:(target.x-p.x)/L,z:(target.z-p.z)/L});}assert.ok(reached);assert.equal(reach(w)?.id,id);for(let i=0;i<3;i++){const result=act(w);assert.ok(typeof result!=='string'&&result.ok);}}
  assert.equal(w.died,0);assert.equal(w.axe,false);assert.equal(w.bag.bois,3);assert.equal(w.bag.pierre,3);assert.equal(w.bag.fibre,3);
  const expected=readNativeDentSave(saveExpedition(s));assert.ok(expected.kind==='composite');const testWorld=expected.session.cloches.world;assert.ok(assemble(testWorld,'axe').ok);assert.ok(gather(testWorld).ok);const candidates=Array.from({length:8},(_,i)=>({x:Math.round(w.player.x+Math.cos(i*Math.PI/4)*3),z:Math.round(w.player.z+Math.sin(i*Math.PI/4)*3)}));const target=candidates.find(p=>canPlace(testWorld,'mur',p,0).ok);assert.ok(target);
  const row=await q.repo.save(q.row,saveExpedition(s));return {repo:q.repo,row,target,close:q.close};
 }catch(e){q.close();throw e;}
}

/** A previously visited Dent, actually docked back to Goulet and resailed to
 * the native north gate. The browser alone commits the second expedition. */
export async function makeTrialBorrowReentryRow(){
 const dB=db(),repo=makeDentLabRepository(dB.driver);try{
  const start=await makeTrialDentReturnRow();let row=await repo.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:start}),true);const read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
  assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.trip,undefined);assert.equal(s.dent?.seen,true);assert.ok(interactClochesSession(s.cloches).ok);
  for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){let reached=false;for(let i=0;i<22000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);}
  assert.ok(nativeDentPassage(s));assert.equal(w.died,0);assert.equal(s.dent?.trip,undefined);row=await repo.save(row,saveExpedition(s));return structuredClone(row);
 }finally{dB.close();}
}

/** Real Dent return, then native southern gate and active Cloches excursion. */
export async function makeTrialBorrowClochesRepo(){
 const dB=db(),repo=makeDentLabRepository(dB.driver);try{const start=await makeTrialDentReturnRow();let row=await repo.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:start}),true);const read=readNativeDentSave(row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,dock=w.chart.docks.shoal;const {clochesPassageDisponible,presentationCloches}=await import('../src/cloches-session.ts');assert.ok(interactNativeDent(s).ok);assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:40},{x:110,z:40},{x:110,z:46}]){let reached=false;for(let i=0;i<22000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);}
 assert.ok(clochesPassageDisponible(s.cloches));assert.ok(interactClochesSession(s.cloches).ok);assert.ok(presentationCloches(s.cloches)?.atSea);assert.equal(w.died,0);row=await repo.save(row,saveExpedition(s));return {repo,row,close:()=>dB.close()};
 }catch(e){dB.close();throw e;}
}

/** Actual fast approach, sealed by the real repository before browser review. */
export async function makeTrialFastAlpineRow(stage:'dent'|'massif'){
 const {fastAlpineDock}=await import('./identified-massif-cape-gate.ts');
 const {session,gate}=fastAlpineDock(stage),d=db();
 const repo=makeDentLabRepository(d.driver);
 try{
  if(stage==='dent')return await importSource(repo,'dent-fast','legacy-1',saveExpedition(session));
  const source=await importSource(repo,'dent-fast','legacy-1',gate.dentRaw),m=db();
  try{
   const mr=makeMassifChantierLabRepository(m.driver),row=await mr.deriveDent('massif-fast',source,repo.get,true,()=>true);
   return structuredClone(await mr.save(row,saveExpedition(session)));
  }finally{m.close();}
 }finally{d.close();}
}

/** Actual paid camp, cold defeat, then real walk back from the quay.
 * No vitals/stock/pose setters. The browser continues the healing itself. */
export async function makeTrialRecoveringCampRow(){
 const q=await setup('camp');
 try{
  const {placeNativeMassifCamp,nativeCampFireBurns}=await import('../src/expedition-massif-camp.ts');
  const read=readNativeMassifChantierSave(q.row.primary);assert.ok(read.kind==='composite');const s=read.session,w=s.cloches.world,f=massifIsland(w.seed,s.massif!.profile),target=f.west[4],stand={x:target.x+2.7,z:target.z},pose=()=>presentationNativeMassif(s)!.player;
  assert.ok(placeNativeMassifCamp(s,'toit',target).ok);assert.ok(placeNativeMassifCamp(s,'feu',target).ok);
  let deaths=0;const walk=(point:{x:number;z:number})=>{for(let i=0;i<10000;i++){const p=pose(),gap=dist(p,point);if(gap<.045)return;const strength=Math.min(1,gap/(4.7*.25));stepExpeditionSession(s,.25,idle,{x:(point.x-p.x)/gap*strength,z:(point.z-p.z)/gap*strength});assert.equal(w.died,deaths);}assert.fail('native recovery walk');};
  walk({x:target.x+3.5,z:target.z+5});assert.equal(presentationNativeMassif(s)!.exposure.fire,false);
  for(let i=0;!w.died&&i<12000;i++)stepExpeditionSession(s,.25,idle);
  assert.equal(w.died,1);deaths=1;assert.equal(w.player.hp,85);assert.equal(w.player.temp,62);
  assert.deepEqual({x:pose().x,z:pose().z},f.dock.land);
  walk(f.shelters[2].approach);walk(f.shelters[2].center);
  for(let i=0;w.player.temp<96&&i<1600;i++)stepExpeditionSession(s,.25,idle);
  assert.ok(w.player.temp>=96);assert.equal(w.player.hp,85);
  walk(f.shelters[2].approach);
  for(const p of [f.at(0,122),...f.west.slice(5).reverse(),{x:target.x+3.5,z:target.z+5},stand,{x:target.x+1.15,z:target.z}])walk(p);
  assert.ok(nativeCampFireBurns(s));assert.equal(presentationNativeMassif(s)!.thermalRate,14);
  assert.ok(w.player.hp>=85&&w.player.hp<90);assert.equal(w.died,1);
  return structuredClone(await q.repo.save(q.row,saveExpedition(s)));
 }finally{q.close();}
}
