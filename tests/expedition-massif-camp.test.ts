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
function runner(initial:ExpeditionSession,paid:boolean,expectedDeaths=0){
 let s=initial,ticks=0,total=0;
 const tick=(dt:number,helm=idle,dir:Point={x:0,z:0})=>{
  const w=s.cloches.world,before=w.t,v=moulinView(s),reserved=s.moulin?.job!==undefined;stepExpeditionSession(s,dt,helm,dir);
  assert.equal(s.cloches.world,w);const elapsed=w.t-before;assert.ok(Math.abs(elapsed-Math.min(dt,.25))<1e-8,'one clock');
  if(paid){const now=moulinView(s)!;assert.equal(now.source+(s.moulin?.job?3:0)+now.rack+now.issued,12);assert.ok(validMoulinMachine(w,s.moulin));const saw=w.buildings.find(b=>b.id===s.moulin!.sawId)!;
   const available=(reserved?v!.duration-v!.dose:0)+Math.min(Math.floor(v!.source/3),Math.floor((12-v!.rack)/3)-(reserved?1:0))*v!.duration;
   const expected=Math.min(available,elapsed*moulinWind(w,saw,before+elapsed/2).power);
   assert.ok(Math.abs(now.energy-v!.energy-expected)<1e-6,'exact single native service energy');}
  assert.equal(w.died,expectedDeaths);ticks++;total+=elapsed;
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

import {deriveMassifCampCopy,readNativeMassifCampSave} from '../src/expedition-save.ts';
import {enableNativeCombe,combeGeometry,gatherNativeCombe,previewNativeMassifCamp,placeNativeMassifCamp,nativeCampGeometry,nativeCampFireBurns} from '../src/expedition-massif-camp.ts';
import {isWet,costs} from '../src/world.ts';
import {massifFieldControls,massifCampDraft} from '../src/massif-app-camp.ts';
import {alpineReadout} from '../src/alpine-app.ts';
const campFixtures=new Map<number,string>(),harvestFixtures=new Map<number,string>();
for(const [seed,paid] of [[42,true],[317,false]] as const)test('real Massif heat and Combe camp '+seed,async()=>{
 const r=reachMassifGate(seed,paid),s=r.get,w=()=>s().cloches.world,d=dentIsland(seed),dock=w().chart.docks.shoal;
 const source=saveExpedition(s());assert.equal(deriveMassifCampCopy(source,false).ok,false);
 const copy=deriveMassifCampCopy(source,true);assert.ok(copy.ok);
 const sourceRepo=makeDentLabRepository(sqlDriver()),sourceRow=await stageDentSource(source,seed,sourceRepo),repo=makeMassifCampLabRepository(sqlDriver());
 let committed=await repo.deriveDent('camp-'+seed,sourceRow,sourceRepo.get,true,()=>true);
 const initialRead=await readMassifCampLabCopies(committed);assert.ok(initialRead.kind==='stable');assert.equal(committed.primary,saveExpedition(copy.session));r.replace(initialRead.session);
 const initial=saveExpedition(s());for(const dt of [0,-1,NaN,Infinity])stepExpeditionSession(s(),dt,idle);assert.equal(saveExpedition(s()),initial);assert.equal(readNativeMassifSave(initial).kind,'future');assert.equal(readNativeDentSave(initial).kind,'future');assert.equal(readExpeditionSave(initial).kind,'future');
 const f=massifIsland(seed,initialMassifProfile(seed)),g=combeGeometry(f),pose=()=>presentationNativeMassif(s())!.player;
 const beforeSea=saveExpedition(s());assert.doesNotMatch(alpineReadout(s(),''),/renouvelable|repousse :|Chaleur \d+ [↑↓=]|À couvert|Au feu|Sous le vent/);assert.equal(massifFieldControls(s(),true).build,'none');assert.equal(massifFieldControls(s(),false).action,'none');assert.equal(enableNativeCombe(s(),true).ok,false);assert.equal(saveExpedition(s()),beforeSea);
 r.row(f.dock.berth,()=>poseNativeMassif(s()));assert.ok(interactNativeMassif(s()).ok);
 assert.deepEqual(s().massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.deepEqual(massifFieldControls(s(),true),{action:'embark',build:'camp'});assert.equal(enableNativeCombe(s(),false).ok,false);assert.equal(enableNativeCombe(s(),true).ok,false);
 const legacy=readNativeMassifCampSave(saveExpedition(s()));assert.equal(legacy.kind,'composite');delete legacy.session.massifCamp!.nodes;
 const legacyRaw=saveExpedition(legacy.session),legacyRead=readNativeMassifCampSave(legacyRaw);assert.equal(legacyRead.kind,'composite');assert.equal(saveExpedition(legacyRead.session),legacyRaw);
 assert.ok(enableNativeCombe(legacyRead.session,true).ok);assert.deepEqual(legacyRead.session.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);assert.deepEqual(legacyRead.session.massif?.trip,s().massif?.trip);
 const quay=saveExpedition(s());assert.doesNotMatch(alpineReadout(s(),''),/renouvelable|repousse :/);assert.equal(enableNativeCombe(s(),true).ok,false);assert.equal(gatherNativeCombe(s()).ok,false);assert.equal(previewNativeMassifCamp(s(),'feu',f.dock.land).ok,false);assert.equal(saveExpedition(s()),quay);
 const proofs:unknown[]=[];
 const reload=async()=>{const raw=saveExpedition(s()),previous=committed;committed=await repo.save(committed,raw);
  assert.equal(committed.primary,raw);assert.equal(committed.backup,previous.primary);assert.equal(committed.revision,previous.revision+1);
  const check=await readMassifCampLabCopies(committed);assert.ok(check.kind==='stable');assert.equal(saveExpedition(check.session),raw);assert.deepEqual(await sourceRepo.get(sourceRow.id),sourceRow);
  proofs.push({revision:committed.revision,primary:committed.primarySeal?.digest,backup:committed.backupSeal?.digest,t:w().t});r.replace(check.session);return raw;};await reload();
 r.walk(f.shelters[2].approach,pose);r.walk(f.shelters[2].center,pose);r.warm();r.walk(f.shelters[2].approach,pose);
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])r.walk(q,pose);
 const bag={...w().bag},beforeGather=saveExpedition(s());
 assert.equal(gatherNativeCombe(s(),'not-real').ok,false);assert.equal(saveExpedition(s()),beforeGather);
 for(let i=0;i<4;i++){
  const n=s().massifCamp!.nodes![i];r.walk(g.center,pose);
  const q=i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6};
  r.walk(q,pose,.04);let acts=0;
  if(i===0){const raw=saveExpedition(s());assert.ok(presentationNativeMassif(s())!.thermalRate!<0);assert.match(alpineReadout(s(),''),/Chaleur \d+ ↓/);assert.match(alpineReadout(s(),''),/Bois : 6 · renouvelable/);
   if(seed===42){const location={x:q.x,z:q.z-1.6},living=previewNativeMassifCamp(s(),'feu',location);assert.ok(living.ok,JSON.stringify(living));assert.match(living.why,/Empêche la repousse : bois/);assert.equal(n.left,6);const branch=readNativeMassifCampSave(raw);assert.ok(branch.kind==='composite');assert.ok(placeNativeMassifCamp(branch.session,'feu',location).ok);assert.match(alpineReadout(branch.session,''),/Bois : 6 · repousse bloquée/);}
   assert.equal(saveExpedition(s()),raw,'HUD read-only before gathering');}
  while(s().massifCamp!.nodes![i].left>0){const current=s().massifCamp!.nodes![i],prev=w().bag[current.kind],left=current.left;const local=massifFieldControls(s(),true);assert.equal(local.action,'gather');assert.equal(local.resource?.id,current.id);
   if(!gatherNativeCombe(s(),current.id).ok){r.tick(.25);assert.ok(++acts<150);continue;}
   assert.equal(w().bag[current.kind]-prev,left-current.left);acts++;assert.ok(acts<150);
  }
  if(i===0){const raw=saveExpedition(s());assert.match(alpineReadout(s(),''),/Bois · repousse : 5 min jeu/);assert.equal(saveExpedition(s()),raw,'HUD read-only after exhausting');}
 }
 assert.equal(w().bag.bois,bag.bois+11);assert.equal(w().bag.pierre,bag.pierre+5);assert.equal(w().bag.fibre,bag.fibre+3);
 const harvested=await reload();harvestFixtures.set(seed,harvested);assert.deepEqual(s().massifCamp!.nodes!.map(n=>n.left),[0,0,0,0]);
 // use a real clear replat away from all nodes and native fixed access; plan only via native preview
 r.walk(g.center,pose);r.walk(g.approaches[0],pose);r.walk(f.west[4],pose);
 const target=f.west[4],stand={x:target.x+2.7,z:target.z};r.walk(stand,pose);
 const priorCamp=saveExpedition(s()),materials={...w().bag};
 const poor=readNativeMassifCampSave(priorCamp);assert.ok(poor.kind==='composite');poor.session.cloches.world.bag.bois=0;const poorBefore=saveExpedition(poor.session);assert.equal(placeNativeMassifCamp(poor.session,'toit',target).ok,false);assert.equal(saveExpedition(poor.session),poorBefore); // focused insufficient-stock clone, not route

 // A genuine 45° roof admits a real entry around its eastern post (the direct line is intentionally blocked).
 const rotated=readNativeMassifCampSave(priorCamp);assert.ok(rotated.kind==='composite');
 const rv=previewNativeMassifCamp(rotated.session,'toit',target,Math.PI/4);if(seed===42)assert.ok(rv.ok);
 if(rv.ok){const rr=runner(rotated.session,paid),rs=rr.get,pp=()=>presentationNativeMassif(rs())!.player;assert.ok(placeNativeMassifCamp(rs(),'toit',target,Math.PI/4).ok);assert.ok(placeNativeMassifCamp(rs(),'feu',target).ok);
  const end={x:target.x+1.15,z:target.z},safe=[{x:stand.x,z:stand.z+1.1},{x:end.x,z:stand.z+1.1},end];
  assert.ok(nativeCampGeometry(rs())!.roof!.feet.some(f=>Math.abs(f.z-target.z)<.4&&f.x>end.x&&f.x<stand.x));
  for(const q of safe)rr.walk(q,pp,.08);assert.ok(presentationNativeMassif(rs())!.exposure.covered);assert.equal(presentationNativeMassif(rs())!.thermalRate,14);
  for(const q of [safe[1],safe[0],stand])rr.walk(q,pp,.08);assert.equal(rs().cloches.world.died,0);}
 const draft=massifCampDraft(s(),true,'toit',target,Math.PI*2);assert.ok(draft.ok);assert.equal(draft.geometry.a,Math.atan2(Math.sin(Math.PI*2),Math.cos(Math.PI*2)));assert.equal(massifCampDraft(s(),false,'toit',target,0).ok,false);const roof=previewNativeMassifCamp(s(),'toit',target);assert.ok(roof.ok,JSON.stringify(roof));assert.doesNotMatch(roof.why,/repousse/);assert.equal(saveExpedition(s()),priorCamp);
 assert.ok(placeNativeMassifCamp(s(),'toit',target).ok);assert.ok(placeNativeMassifCamp(s(),'feu',target).ok);
 assert.equal(w().bag.bois,materials.bois-7);assert.equal(w().bag.pierre,materials.pierre-3);assert.equal(w().bag.fibre,materials.fibre-3);
 const geo=nativeCampGeometry(s())!;assert.equal(geo.roof!.feet.length,4);assert.ok(geo.roof!.feet.every(q=>q.y===f.height(q)));assert.ok(nativeCampFireBurns(s()));
 const built=await reload();campFixtures.set(seed,built);assert.equal(placeNativeMassifCamp(s(),'toit',target).ok,false);assert.equal(placeNativeMassifCamp(s(),'feu',f.dock.land).ok,false);assert.equal(saveExpedition(s()),built);
 r.walk({x:target.x+1.15,z:target.z},pose);assert.equal(presentationNativeMassif(s())!.exposure.covered,true);assert.equal(presentationNativeMassif(s())!.thermalRate,14);assert.equal(presentationNativeMassif(s())!.site.standable(target),false);
 {const raw=saveExpedition(s());if(seed===42){assert.ok(w().player.temp<100);assert.match(alpineReadout(s(),''),/Chaleur \d+ ↑/);}else{assert.equal(w().player.temp,100);assert.match(alpineReadout(s(),''),/Chaleur 100 =/);}assert.match(alpineReadout(s(),''),/À pied · Au feu/);assert.equal(saveExpedition(s()),raw);}
 for(let i=0;!isWet(w().t)&&i<10000;i++)r.tick(.25);assert.ok(isWet(w().t));assert.ok(nativeCampFireBurns(s()));
 const exposed=readNativeMassifCampSave(saveExpedition(s()));assert.ok(exposed.kind==='composite');delete exposed.session.massifCamp!.roof;assert.equal(nativeCampFireBurns(exposed.session),false);assert.equal(presentationNativeMassif(exposed.session)!.exposure.covered,false); // thermal contrast on unit clone only, no remove action.
 r.warm();assert.equal(w().died,0);
 r.tick(.25);assert.equal(w().player.temp,100);assert.match(alpineReadout(s(),''),/Chaleur 100 =/);
 r.walk(stand,pose);r.walk({x:target.x+3.5,z:target.z+5},pose);r.walk(f.west[5],pose);r.walk(f.west[6],pose);r.walk(f.dock.land,pose);assert.ok(interactNativeMassif(s()).ok);
 for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])r.row(q,()=>poseNativeMassif(s()));assert.ok(interactNativeMassif(s()).ok);assert.equal(s().massif?.trip,undefined);await reload();
 // Independent real redock on a clone from the freshly sealed Dent return.
 const againRead=readNativeMassifCampSave(saveExpedition(s()));assert.equal(againRead.kind,'composite');const again=runner(againRead.session,paid),rs=again.get;
 assert.ok(interactNativeDent(rs()).ok);for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])again.row(q,()=>poseNativeDent(rs()));
 assert.ok(interactNativeMassif(rs()).ok);again.row(f.dock.berth,()=>poseNativeMassif(rs()));const stockBeforeDock=structuredClone(rs().massifCamp),bagBeforeDock={...rs().cloches.world.bag};
 assert.ok(interactNativeMassif(rs()).ok);assert.deepEqual(rs().massifCamp,stockBeforeDock);assert.deepEqual(rs().cloches.world.bag,bagBeforeDock);assert.equal(enableNativeCombe(rs(),true).ok,false);assert.equal(rs().cloches.world.died,0);
 assert.ok(interactNativeDent(s()).ok);for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])r.row(q,()=>poseNativeDent(s()));assert.ok(interactNativeDent(s()).ok);assert.equal(w().nav.mode,'moored');assert.equal(s().dent?.trip,undefined);assert.equal(w().died,0);
 if(paid){const saw=w().buildings.find(b=>b.id===s().moulin!.sawId)!;r.walk(saw,()=>w().player,2);for(let i=0;moulinView(s())!.rack<12&&i<2400;i++)r.tick(.25);assert.equal(moulinView(s())!.rack,12);assert.ok(takeMoulinPlanks(s(),12).ok);assert.equal(moulinView(s())!.issued,12);}
 const final=await reload();const dropped=readNativeMassifCampSave(final);assert.ok(dropped.kind==='composite');delete dropped.session.massifCamp!.roof;
 await assert.rejects(repo.save(committed,saveExpedition(dropped.session)));assert.deepEqual(await repo.get(committed.id),committed);
 const bundle=await repo.exportCopy(committed),restoreRepo=makeMassifCampLabRepository(sqlDriver());assert.deepEqual(await restoreRepo.importCopy(bundle,true),committed);assert.equal(await restoreRepo.exportCopy(committed),bundle);
 assert.equal(readNativeMassifSave(final).kind,'future');assert.equal(readNativeMassifCampSave(harvested).kind,'composite');assert.equal(w().bag.bois,bag.bois+4);assert.equal(w().bag.pierre,bag.pierre+2);assert.equal(w().bag.fibre,bag.fibre);assert.equal(w().player.hp,100);
 console.log('Massif Combe paid route',JSON.stringify({seed,...r.metrics(),hp:w().player.hp,died:w().died,bag:w().bag,moulin:moulinView(s()),sha:createHash('sha256').update(final).digest('hex'),proofs}));
});
import {DatabaseSync} from 'node:sqlite';
import {makeDentLabRepository,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-dent-store.ts';
import {makeMassifLabRepository,makeMassifCampLabRepository,readMassifLabCopies,readMassifCampLabCopies} from '../src/expedition-massif-store.ts';
function sqlDriver(){
 const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve(),abort=false;
 return {abort(){abort=true;},run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const job=tail.then(async()=>{sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{
  const value=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});
  if(write&&abort){abort=false;throw Error('real SQL rollback');}sql.exec('COMMIT');return value;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=job.then(()=>{},()=>{});return job;}};
}
async function stageDentSource(raw:string,seed:number,dent:ReturnType<typeof makeDentLabRepository>){
 const id='dent-'+seed,origin='legacy-1',digest=createHash('sha256').update(JSON.stringify(['duskvarn-dent-v11-pair-v1',id,origin,1,null,raw])).digest('hex'),seal={revision:1,parent:null,digest};
 const source:ExpeditionRecord={schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 await dent.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:source}),true);
 return source;
}
test('explicit camp capability uses same CAS, old route reader refuses even dormant, no source mutation',async()=>{
 const r=reachMassifGate(317,false),raw=saveExpedition(r.get()),id='dent-317',origin='legacy-1',digest=createHash('sha256').update(JSON.stringify(['duskvarn-dent-v11-pair-v1',id,origin,1,null,raw])).digest('hex'),seal={revision:1,parent:null,digest};
 const source:ExpeditionRecord={schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal},dent=makeDentLabRepository(sqlDriver());
 await dent.importCopy(JSON.stringify({format:'duskvarn-dent-pair.v1',record:source}),true);
 const old=makeMassifLabRepository(sqlDriver()),route=await old.deriveDent('route',source,dent.get,true,()=>true);
 const driver=sqlDriver(),repo=makeMassifCampLabRepository(driver);
 await assert.rejects(repo.deriveDent('camp',source,dent.get,false,()=>true));
 await assert.rejects(repo.deriveDent('camp',route,old.get,true,()=>true)); // no route upgrade
 let reads=0;
 await assert.rejects(repo.deriveDent('camp',source,async key=>{reads++;const observed=await dent.get(key);return reads===2&&observed?{...observed,backup:observed.backup+' '}:observed;},true,()=>true));
 assert.equal(reads,2);assert.equal(await repo.get('camp'),null);
 let ticket=true;reads=0;
 await assert.rejects(repo.deriveDent('camp',source,async key=>{const row=await dent.get(key);if(++reads===2)ticket=false;return row;},true,()=>ticket));
 assert.equal(reads,2);assert.equal(await repo.get('camp'),null);

 driver.abort();await assert.rejects(repo.deriveDent('camp',source,dent.get,true,()=>true));assert.equal(await repo.get('camp'),null);
 const row=await repo.deriveDent('camp',source,dent.get,true,()=>true),verified=await readMassifCampLabCopies(row);
 assert.equal(verified.kind,'stable');assert.equal((await readMassifLabCopies(row)).kind,'preserve');assert.equal((await readMassifCampLabCopies(route)).kind,'preserve');
 assert.deepEqual(await dent.get(id),source);assert.deepEqual(await old.get('route'),route);
 assert.ok(verified.kind==='stable');stepExpeditionSession(verified.session,.25,idle);const bytes=saveExpedition(verified.session);
 driver.abort();await assert.rejects(repo.save(row,bytes));assert.deepEqual(await repo.get(row.id),row);
 const attempts=await Promise.allSettled([repo.save(row,bytes),repo.save(row,bytes)]);assert.equal(attempts.filter(x=>x.status==='fulfilled').length,1);
 const saved=(await repo.get(row.id))!;assert.equal(saved.backup,row.primary);assert.equal(saved.revision,2);
 const bundle=await repo.exportCopy(saved),fresh=makeMassifCampLabRepository(sqlDriver());assert.deepEqual(await fresh.importCopy(bundle,true),saved);assert.equal(await fresh.exportCopy(saved),bundle);
 assert.deepEqual(await dent.get(id),source);assert.deepEqual(await old.get('route'),route);
});
import {roofGeometry,fireGeometry,reachNativeCombe,advanceNativeCombe} from '../src/expedition-massif-camp.ts';
test('camp strict codec/geometry and timed regrowth from actually paid seed42, distinct death consequence',()=>{
 const raw=campFixtures.get(42)!;assert.ok(raw);const opened=readNativeMassifCampSave(raw);assert.ok(opened.kind==='composite');const s=opened.session,w=s.cloches.world,f=massifIsland(42,initialMassifProfile(42));
 const m=s.massifCamp!;assert.ok(m.nodes&&m.roof&&m.fire);
 for(const edit of [
  (j:any)=>{j.modules.massifCamp.data.nodes.pop();},
  (j:any)=>{j.modules.massifCamp.data.nodes[0].left=99;},
  (j:any)=>{j.modules.massifCamp.data.nodes[0].regrowAt=0;},
  (j:any)=>{j.modules.massifCamp.data.nodes[0].x+=1;},
  (j:any)=>{j.modules.massifCamp.data.nodes[0].world={t:1};},
  (j:any)=>{j.modules.massifCamp.data.roof.a=9;},
  (j:any)=>{j.modules.massifCamp.data.roof.x=f.dock.land.x;j.modules.massifCamp.data.roof.z=f.dock.land.z;},
  (j:any)=>{j.modules.massifCamp.data.fire={...f.dock.berth};},
  (j:any)=>{j.modules.massifCamp.data.nodes=null;},
  (j:any)=>{j.modules.massifCamp.data.fire={...j.modules.massifCamp.data.roof};},
  (j:any)=>{j.requires=j.requires.filter((x:string)=>x!=='massif-camp-combe.v1');},
 ]){const j=JSON.parse(raw);edit(j);assert.notEqual(readNativeMassifCampSave(JSON.stringify(j)).kind,'composite');}
 assert.equal(roofGeometry(f,{...f.dock.berth,a:0}).ok,false);assert.equal(roofGeometry(f,{...f.shelters[2].approach,a:0}).ok,false);
 assert.equal(fireGeometry(f,f.at(0,-25)).ok,false);
 const steep=roofGeometry(f,{...f.at(-42,-120),a:.3});assert.ok(!steep.ok&&steep.code==='slope');
 assert.equal(saveExpedition(s),raw);
 // Actual time progresses at most .25 per frame, no timestamp setter. The paid camp keeps us warm in rain.
 const r=runner(s,true),p=()=>presentationNativeMassif(s)!.player,rest={x:m.fire!.x+1.15,z:m.fire!.z};
 r.walk(rest,p);const before={...w.bag},due=Math.max(...m.nodes.map(n=>n.regrowAt??0));
 for(let i=0;w.t<due+1&&i<14000;i++)r.tick(.25);
 assert.ok(w.t>=due);assert.deepEqual(m.nodes.map(n=>n.left),[6,5,5,3]);assert.deepEqual(w.bag,before);assert.equal(w.died,0);
 assert.equal(readNativeMassifCampSave(saveExpedition(s)).kind,'composite');
 // Separate actual exposed clone of pre-regrowth camp: distant fire/cold-outside, no invulnerability.
 const peer=readNativeMassifCampSave(raw);assert.ok(peer.kind==='composite');const x=peer.session,wx=x.cloches.world,rr=runner(x,true),pose=()=>presentationNativeMassif(x)!.player;
 rr.walk({x:m.fire!.x+3.5,z:m.fire!.z+5},pose);
 assert.equal(presentationNativeMassif(x)!.exposure.fire,false);assert.equal(presentationNativeMassif(x)!.exposure.covered,false);
 const bag={...wx.bag};
 for(let i=0;wx.died===0&&i<12000;i++)stepExpeditionSession(x,.25,idle);
 assert.equal(wx.died,1);assert.equal(wx.player.hp,85);assert.equal(wx.player.temp,62);assert.deepEqual(presentationNativeMassif(x)!.player,{...f.dock.land,a:x.massif?.trip?.facing??0});
 for(const k of ['bois','pierre','fibre','baies'] as const)assert.equal(wx.bag[k],bag[k]-Math.floor(bag[k]*.33));
 assert.deepEqual(x.massifCamp?.roof,m.roof);assert.deepEqual(x.massifCamp?.fire,m.fire);assert.equal(readNativeMassifCampSave(saveExpedition(x)).kind,'composite');
 console.log('Combe natural regrowth and death',JSON.stringify({due,time:w.t,regen:m.nodes.map(n=>n.left),death:wx.t,bagBefore:bag,bagAfter:wx.bag}));
});

test('un vrai foyer de la Combe restaure la vie après une vraie défaite, comme au Rivage',()=>{
 const raw=campFixtures.get(42)!;assert.ok(raw);const r=readNativeMassifCampSave(raw);assert.equal(r.kind,'composite');if(r.kind!=='composite')throw Error('fixture');
 let s=r.session;const w=()=>s.cloches.world,f=massifIsland(42,initialMassifProfile(42)),target=f.west[4],stand={x:target.x+2.7,z:target.z},pose=()=>presentationNativeMassif(s)!.player;
 const first=runner(s,true);first.walk({x:target.x+3.5,z:target.z+5},pose);
 assert.equal(presentationNativeMassif(s)!.exposure.fire,false);
 for(let i=0;!w().died&&i<12000;i++)stepExpeditionSession(s,.25,idle);
 assert.equal(w().died,1);assert.equal(w().player.hp,85);assert.equal(w().player.temp,62);
 const rawDeath=saveExpedition(s),restored=readNativeMassifCampSave(rawDeath);assert.equal(restored.kind,'composite');if(restored.kind!=='composite')throw Error('death');
 s=restored.session;assert.equal(saveExpedition(s),rawDeath);
 const after=runner(s,true,1);after.walk(f.shelters[2].approach,pose);after.walk(f.shelters[2].center,pose);after.warm();
 assert.equal(w().player.hp,85,'abri naturel seul : chauffe sans soin');after.walk(f.shelters[2].approach,pose);
 for(const q of [f.at(0,122),...f.west.slice(5).reverse(),{x:target.x+3.5,z:target.z+5},stand,{x:target.x+1.15,z:target.z}])after.walk(q,pose);
 assert.equal(presentationNativeMassif(s)!.thermalRate,14);assert.ok(nativeCampFireBurns(s));assert.ok(w().player.temp>14&&w().player.hp<100);
 const before=w().player.hp,bag={...w().bag},atelier={...stock(w())},clock=w().t;
 for(let i=0;i<4;i++)after.tick(.25);
 assert.ok(Math.abs(w().player.hp-before-.6)<1e-8,'le feu doit restituer exactement 0,6 PV/s');
 assert.ok(Math.abs(w().t-clock-1)<1e-8);
 for(let i=0;i<120;i++)after.tick(.25);
 assert.equal(w().player.hp,100);assert.equal(w().died,1);assert.deepEqual(w().bag,bag);assert.deepEqual(stock(w()),atelier);
 const end=saveExpedition(s),endRead=readNativeMassifCampSave(end);assert.equal(endRead.kind,'composite');if(endRead.kind==='composite')assert.equal(saveExpedition(endRead.session),end);
});

test('depleted forest cannot regrow through paid camp, even at the real elapsed deadline',()=>{
 const raw=harvestFixtures.get(317)!;const h=readNativeMassifCampSave(raw);assert.ok(h.kind==='composite');const s=h.session,w=s.cloches.world,r=runner(s,false),pose=()=>presentationNativeMassif(s)!.player;
 const f=massifIsland(317,initialMassifProfile(317)),g=combeGeometry(f),pin=s.massifCamp!.nodes![0],due=pin.regrowAt!;
 assert.equal(pin.left,0);r.walk(g.center,pose);const target={x:pin.x+3,z:pin.z+1},stand={x:pin.x+5.7,z:pin.z+1};r.walk(stand,pose);
 const beforeQuote=saveExpedition(s),quote=previewNativeMassifCamp(s,'toit',target);assert.ok(quote.ok);assert.match(quote.why,/Empêche la repousse : bois, pierre, fibre/);assert.equal(saveExpedition(s),beforeQuote,'information avant paiement');
 const placedRoof=placeNativeMassifCamp(s,'toit',target);assert.ok(placedRoof.ok,JSON.stringify(placedRoof));assert.equal(placedRoof.why,quote.why);const fireQuote=previewNativeMassifCamp(s,'feu',target);assert.ok(fireQuote.ok);assert.doesNotMatch(fireQuote.why,/repousse/,'pas de deuxième blocage fictif');assert.ok(placeNativeMassifCamp(s,'feu',target).ok);
 r.walk({x:target.x+1.15,z:target.z},pose);assert.ok(presentationNativeMassif(s)!.exposure.covered);
 // A paid permanent blockage is relevant immediately, not just after the timer.
 r.walk(stand,pose);r.walk({x:stand.x,z:pin.z+3},pose);r.walk({x:pin.x,z:pin.z+3},pose);r.walk({x:pin.x,z:pin.z+.8},pose,.045);assert.ok(w.t<due);assert.match(alpineReadout(s,''),/Bois · ouvrage bloque la repousse/);
 r.walk({x:pin.x,z:pin.z+3},pose);r.walk({x:stand.x,z:pin.z+3},pose);r.walk(stand,pose);r.walk({x:target.x+1.15,z:target.z},pose);
 for(let i=0;w.t<=due+1&&i<8500;i++)r.tick(.25);assert.ok(w.t>due);assert.equal(pin.left,0);assert.equal(pin.regrowAt,due);assert.equal(w.died,0);
 const raw2=saveExpedition(s),read=readNativeMassifCampSave(raw2);assert.ok(read.kind==='composite');assert.equal(saveExpedition(read.session),raw2);
 // Stand outside player clearance but within 2m of the former pin: structure still blocks the overdue regrowth.
 r.walk(stand,pose);assert.ok(dist(pose(),pin)>2);
 r.tick(.25);assert.equal(pin.left,0);assert.equal(pin.regrowAt,due);
 // Contourner les vrais poteaux et le foyer plutôt que traverser leur emprise.
 r.walk({x:stand.x,z:pin.z+3},pose);r.walk({x:pin.x,z:pin.z+3},pose);r.walk({x:pin.x,z:pin.z+.8},pose,.045);
 const inspection=saveExpedition(s);assert.match(alpineReadout(s,''),/Bois · ouvrage bloque la repousse/);assert.equal(saveExpedition(s),inspection);
 console.log('Combe blocked native regrowth',JSON.stringify({seed:317,time:w.t,due,left:pin.left}));
});
test('journal alpin : repères natifs, carte au bon endroit, préparation libre et lecture pure',async()=>{
 const {alpineJournal,alpinePreparation}=await import('../src/alpine-journal.ts');
 for(const seed of [42,317]){
  const r=reachMassifGate(seed,false),s=r.get(),source=saveExpedition(s);
  const dent=alpineJournal(s)!;assert.match(dent.copy,/refuge/i);assert.ok(dent.marks.some(m=>m.id==='passe-alpine'));assert.equal(saveExpedition(s),source);
  const copy=deriveMassifCampCopy(source,true);assert.ok(copy.ok);r.replace(copy.session);const pre=saveExpedition(r.get()),unseen=alpineJournal(r.get())!;
  assert.equal(unseen.coasts.length,0);assert.deepEqual(unseen.marks.map(m=>m.id),['joueur']);assert.equal(saveExpedition(r.get()),pre);
  const f=massifIsland(seed,initialMassifProfile(seed));r.row(f.dock.berth,()=>poseNativeMassif(r.get()));assert.ok(interactNativeMassif(r.get()).ok);
  const landed=saveExpedition(r.get()),journal=alpineJournal(r.get())!;assert.ok(journal.marks.some(m=>m.id==='combe'));assert.ok(journal.marks.some(m=>m.id==='quai'));
  const [x,y,w,h]=journal.viewBox.split(' ').map(Number);for(const m of journal.marks)assert.ok(m.x>=x&&m.x<=x+w&&m.y>=y&&m.y<=y+h);
  assert.equal(saveExpedition(r.get()),landed);if(stock(r.get().cloches.world).corde<2&&!stock(r.get().cloches.world).cape)assert.match(alpinePreparation(r.get()),/Si possible.*2 cordes/);
 }
});
