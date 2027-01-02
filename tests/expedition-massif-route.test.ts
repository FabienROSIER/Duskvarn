import {fastAlpineDock} from './identified-massif-cape-gate.ts';
import {alpineReadout} from '../src/alpine-app.ts';
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {readExpeditionSave,readNativeDentSave,readNativeMassifSave,readNativeMassifChantierSave,saveExpedition,deriveDentCopy,deriveMoulinCopy,deriveMassifCopy} from '../src/expedition-save.ts';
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
test('Massif route-only actual seed42, paid Moulin conserved, true return and four exact native reloads',()=>route(42,true));
test('Massif route-only actual seed317, bifurque, true return and four exact native reloads',()=>route(317,false));
function route(seed:number,paid:boolean){
 const r=reachMassifGate(seed,paid),s=r.get,w=()=>s().cloches.world,d=dentIsland(seed),dock=w().chart.docks.shoal;
 const source=saveExpedition(s()),prior=JSON.parse(source),oldBag={...w().bag},oldStock=stock(w()),energy=moulinView(s())?.energy??0;
 assert.equal(interactNativeMassif(s()).ok,false);assert.equal(saveExpedition(s()),source);
 assert.equal(deriveMassifCopy(source,false).ok,false);
 const copy=deriveMassifCopy(source,true);assert.ok(copy.ok);r.replace(copy.session);
 const initial=saveExpedition(s()),j=JSON.parse(initial);assert.equal(j.prior,prior.prior);assert.deepEqual(j.modules.dent,prior.modules.dent);assert.deepEqual(j.modules.moulin,prior.modules.moulin);
 assert.deepEqual(j.requires,paid?['dent-nav.v1','massif-nav.v1','moulin-relais.v1']:['dent-nav.v1','massif-nav.v1']);assert.equal(s().massif?.profile,initialMassifProfile(seed));
 assert.deepEqual(w().bag,oldBag);assert.deepEqual(stock(w()),oldStock);
 assert.equal(readExpeditionSave(initial).kind,'future');assert.equal(readNativeDentSave(initial).kind,'future');assert.equal(readNativeDentSave(source).kind,'composite');
 let previous=source,reads=0;const proofs:unknown[]=[];const sha=(raw:string)=>createHash('sha256').update(raw).digest('hex');
 function reload(){
  const raw=saveExpedition(s()),h=readNativeMassifSave(raw);assert.ok(h.kind==='composite'&&h.session.massif);assert.equal(saveExpedition(h.session),raw);
  if(previous!==source){const p=readNativeMassifSave(previous);assert.ok(p.kind==='composite');assert.equal(saveExpedition(p.session),previous);}
  proofs.push({primary:sha(raw),backup:sha(previous),t:w().t,energy:moulinView(s())?.energy,trip:s().massif?.trip?.nav,dent:s().dent?.trip?.nav,hp:w().player.hp});previous=raw;r.replace(h.session);reads++;
 }
 // Invalid dt must not touch a byte; native dt clamp identical on a valid actual Massif snapshot.
 for(const dt of [NaN,Infinity,-1,0])stepExpeditionSession(s(),dt,idle);
 assert.equal(saveExpedition(s()),initial);
 const clampA=readNativeMassifSave(initial),clampB=readNativeMassifSave(initial);assert.ok(clampA.kind==='composite'&&clampB.kind==='composite');stepExpeditionSession(clampA.session,2,idle);stepExpeditionSession(clampB.session,.25,idle);assert.equal(saveExpedition(clampA.session),saveExpedition(clampB.session));
 const beforeReject=saveExpedition(s());assert.equal(presentationNativeDent(s()),null);stepNativeDent(s(),.25,idle);assert.equal(interactNativeDent(s()).ok,false);assert.equal(interactNativeMassif(s()).ok,false);assert.equal(saveExpedition(s()),beforeReject);
 if(paid){assert.equal(takeMoulinPlanks(s(),1).ok,false);assert.equal(saveExpedition(s()),beforeReject);}
 reload();const f=massifIsland(seed,initialMassifProfile(seed));
 r.row(f.dock.berth,()=>poseNativeMassif(s()));assert.ok(interactNativeMassif(s()).ok);assert.equal(s().massif?.seen,true);assert.equal(s().massif?.trip?.nav.mode,'moored');reload();
 const shelter=f.shelters[2];r.walk(shelter.approach,()=>presentationNativeMassif(s())!.player);r.walk(shelter.center,()=>presentationNativeMassif(s())!.player);assert.ok(presentationNativeMassif(s())!.exposure.covered);r.warm();
 r.walk(shelter.approach,()=>presentationNativeMassif(s())!.player);r.walk(f.dock.land,()=>presentationNativeMassif(s())!.player);assert.ok(interactNativeMassif(s()).ok);
 r.row({x:d.center.x+26,z:-126},()=>poseNativeMassif(s()));const rejectedReturn=saveExpedition(s());assert.equal(interactNativeMassif(s()).ok,false);assert.equal(saveExpedition(s()),rejectedReturn);
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])r.row(q,()=>poseNativeMassif(s()));
 assert.ok(interactNativeMassif(s()).ok);assert.equal(s().massif?.trip,undefined);assert.equal(s().dent?.trip?.nav.mode,'moored');assert.deepEqual(s().dent?.trip?.foot,d.dock.land);if(paid)assert.ok(moulinView(s())!.energy>energy,'Moulin productive during actual Massif route');reload();
 // True return Goulet via the existing native Dent owner, Massif module dormant.
 assert.ok(interactNativeDent(s()).ok);for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])r.row(q,()=>poseNativeDent(s()));assert.ok(interactNativeDent(s()).ok);
 assert.equal(w().region,'shoal');assert.equal(w().nav.mode,'moored');assert.equal(s().dent?.trip,undefined);assert.equal(s().massif?.trip,undefined);assert.equal(s().massif?.seen,true);assert.equal(w().died,0);reload();assert.equal(reads,4);const dormant=saveExpedition(s());assert.equal(readNativeDentSave(dormant).kind,'future');assert.equal(readExpeditionSave(dormant).kind,'future');const sourceRead=readNativeDentSave(source);assert.ok(sourceRead.kind==='composite');assert.equal(saveExpedition(sourceRead.session),source);
 if(paid){
  assert.ok(moulinView(s())!.energy>energy);const saw=w().buildings.find(b=>b.id===s().moulin!.sawId)!;
  r.walk(saw,()=>w().player,2);for(let i=0;moulinView(s())!.rack<12&&i<2400;i++)r.tick(.25);
  assert.equal(moulinView(s())!.rack,12);const before=stock(w()).planche;assert.ok(takeMoulinPlanks(s(),12).ok);assert.equal(stock(w()).planche,before+12);assert.equal(moulinView(s())!.issued,12);
 }
 assert.deepEqual(w().bag,oldBag);console.log('Massif true route',JSON.stringify({seed,...r.metrics(),hp:w().player.hp,died:w().died,paid,sourceSha:sha(source),genesisSha:sha(initial),moulin:moulinView(s()),proofs}));
}
test('Massif strict capability, no old wrappers, forged active anchor, profile or extra world accepted',async()=>{
 const old105=readFileSync(new URL('../experiments/massif-route-v11-m1/rejected-lab105-317.json',import.meta.url),'utf8');
 assert.equal(createHash('sha256').update(old105).digest('hex'),'b7addc1a53815475c00f640f87eced340097a1cb7b974aa55f44715debc51685');
 const old10=JSON.parse(old105).native;assert.equal(JSON.parse(old10).version,10);
 for(const old of [old105,old10]){assert.equal(readNativeMassifSave(old).kind,'future');assert.equal(readNativeDentSave(old).kind,'future');assert.equal(readExpeditionSave(old).kind,'future');assert.equal(deriveMassifCopy(old,true).ok,false);}
 const r=reachMassifGate(317,false),source=saveExpedition(r.get());const x=deriveMassifCopy(source,true);assert.ok(x.ok);const raw=saveExpedition(x.session);
 for(const version of [10,100,101,105,106]){const altered=JSON.stringify({version,native:source});assert.equal(readNativeMassifSave(altered).kind,'future');assert.equal(deriveMassifCopy(altered,true).ok,false);}
 for(const mod of [
  (j:any)=>{j.modules.massif.schema=2;},
  (j:any)=>{j.modules.massif.data.profile='legacy';},
  (j:any)=>{j.modules.massif.data.world={t:99};},
  (j:any)=>{j.modules.dent.data.seen=false;},
  (j:any)=>{j.modules.dent.data.trip=null;},
  (j:any)=>{j.modules.dent.data.trip.pose.z=-50;},
  (j:any)=>{j.modules.massif.data.trip.pose.x=1e8;},
  (j:any)=>{j.requires=['massif-nav.v1'];delete j.modules.dent;},
 ]){const j=JSON.parse(raw);mod(j);assert.notEqual(readNativeMassifSave(JSON.stringify(j)).kind,'composite');}
 const unknown=JSON.parse(raw);unknown.requires.push('dent-volet.v1');assert.equal(readNativeMassifSave(JSON.stringify(unknown)).kind,'future');assert.equal(deriveMassifCopy(JSON.stringify(unknown),true).ok,false);
 assert.equal(saveExpedition(x.session),raw);
 // Even an otherwise well-shaped sealed row in an OLD store's digest domain cannot open this token.
 const {readExpeditionCopies}=await import('../src/expedition-store.ts'),{readDentLabCopies}=await import('../src/expedition-dent-store.ts');
 for(const [domain,origin,read] of [['duskvarn-expedition-v11-pair-v1','1',readExpeditionCopies],['duskvarn-dent-v11-pair-v1','legacy-1',readDentLabCopies]] as const){
  const id='massif-foreign',seal={revision:1,parent:null,digest:createHash('sha256').update(JSON.stringify([domain,id,origin,1,null,raw])).digest('hex')};
  const row={schema:1 as const,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal},before=JSON.stringify(row);
  assert.equal((await read(row)).kind,'preserve');assert.equal(JSON.stringify(row),before);
 }
 const {readCarnet,saveKey}=await import('../src/carnets-accueil.ts'),k=saveKey('1'),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),legacy=fixtures.find((f:any)=>f.seed===317).backup;
 try{for(const pair of [[raw,legacy],[legacy,raw],[raw,raw]]){const mem=new Map([[k,pair[0]],[k+'-backup',pair[1]]]);Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(key:string)=>mem.get(key)??null}});const result=readCarnet('1',true);assert.ok(result.future);assert.equal(result.state,null);assert.equal(result.canRotate(legacy),false);assert.deepEqual([...mem.values()],pair);}}
 finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else Reflect.deleteProperty(globalThis,'localStorage');}
});

for(const stage of ['dent','massif'] as const)for(const returning of [false,true])test('guide alpin : vraie approche rapide '+stage+' retour='+returning,()=>{
 let {session:s,target}=fastAlpineDock(stage,returning);
 const pose=()=>stage==='dent'?poseNativeDent(s):poseNativeMassif(s);
 const view=()=>stage==='dent'?presentationNativeDent(s)!:presentationNativeMassif(s)!;
 const interact=()=>stage==='dent'?interactNativeDent(s):interactNativeMassif(s);
 const raw=saveExpedition(s),bag={...s.cloches.world.bag};
 assert.ok(dist(pose(),target)<2.55&&Math.abs(pose().speed)>2);
 assert.equal(view().action,false);assert.equal(interact().ok,false);assert.equal(saveExpedition(s),raw);
 const copy=stage==='dent'?readNativeDentSave(raw):readNativeMassifChantierSave(raw);assert.equal(copy.kind,'composite');assert.ok('session'in copy);s=copy.session;
 assert.equal(saveExpedition(s),raw);
 assert.match(alpineReadout(s,''),/Ralentis pour accoster/);
 assert.equal(saveExpedition(s),raw,'lecture seule');
 for(let i=0;i<180&&!view().action;i++)stepExpeditionSession(s,1/60,idle);
 assert.ok(view().action&&dist(pose(),target)<2.55);assert.doesNotMatch(alpineReadout(s,''),/Ralentis pour accoster/);
 assert.ok(interact().ok);assert.deepEqual(s.cloches.world.bag,bag);assert.equal(s.cloches.world.died,0);
 if(!returning){
  assert.ok(interact().ok);for(let i=0;i<22;i++)stepExpeditionSession(s,1/60,{steer:0,throttle:1});
  assert.equal(view().action,false);assert.ok(Math.abs(pose().speed)>.62&&dist(pose(),target)<2.55);
  assert.doesNotMatch(alpineReadout(s,''),/Ralentis pour accoster/);
 }
});
