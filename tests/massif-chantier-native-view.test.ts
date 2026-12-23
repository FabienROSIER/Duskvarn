import {test} from 'node:test';import assert from 'node:assert/strict';
import {makeMassifNativeScene} from '../src/massif-native-scene.ts';
import {readFileSync} from 'node:fs';
import {massifIsland,initialMassifProfile} from '../src/massif-terrain.ts';
import {Mesh} from 'three';
const entries={refuges:'../src/assets/refuge-alpin.glb',balise:'../src/assets/balise-cotiere.glb',combe:'../art/massif-combe/CombeAlpine.glb',toit:'../art/abri-alpin-m3-prospectif/AbriAlpinM3.glb',feu:'../src/assets/foyer.glb',hero:'../src/assets/naufrage.glb',canot:'../src/assets/canot.glb'} as const;
const urls=Object.fromEntries(Object.entries(entries).map(([k,p])=>[k,'data:model/gltf-binary;base64,'+readFileSync(new URL(p,import.meta.url)).toString('base64')])) as Record<keyof typeof entries,string>;
const g=globalThis as any;g.self=g;g.createImageBitmap=async()=>({width:512,height:512});g.ProgressEvent??=class extends Event{constructor(t:string,i?:object){super(t);Object.assign(this,i);}};
import {readExpeditionSave,readNativeDentSave,readNativeMassifSave,saveExpedition,deriveDentCopy,deriveMoulinCopy,deriveMassifCopy} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent,stepNativeDent} from '../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../src/expedition-massif.ts';
import {dentIsland} from '../src/dent-terrain.ts';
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


import {deriveMassifChantierCopy,deriveMassifCampCopy} from '../src/expedition-save.ts';
import {ancienChantierGeometry} from '../src/ancien-chantier-geometry.ts';
import {repairNativeChantier} from '../src/expedition-massif-chantier.ts';
const chantierUrls=Object.fromEntries(Object.entries({panels:'ancien-chantier.glb',kit:'assises-massif.glb',bench:'etabli.glb'}).map(([k,p])=>[k,'data:model/gltf-binary;base64,'+readFileSync(new URL('../src/assets/'+p,import.meta.url)).toString('base64')]));
test('chantier true authored asset view, 2/5 panels, supports and current bench, no proxy',async()=>{
 const lib=await import('../src/massif-chantier-native-view.ts').catch(()=>null);assert.ok(lib,'authored chantier view required');const r=reachMassifGate(42,true),d=deriveMassifChantierCopy(saveExpedition(r.get()),true);assert.ok(d.ok);const s=d.session;r.replace(s);const view=lib.makeChantierNativeView({urls:chantierUrls,timeout:5000});assert.equal(view.group.visible,false);await view.request();assert.equal(view.ready(),true);
 const f=massifIsland(42,initialMassifProfile(42)),g=ancienChantierGeometry(f)!,pose=()=>presentationNativeMassif(s)!.player;r.row(f.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);const before=saveExpedition(s);assert.ok(view.sync(s));assert.equal(saveExpedition(s),before);assert.equal(view.group.getObjectByName('chantier-retained').children.length,2);assert.equal(view.group.getObjectByName('chantier-added').children.length,0);assert.equal(view.group.getObjectByName('chantier-posts').children.length,8);assert.ok(view.group.getObjectByName('chantier-bench-mesh') instanceof Mesh);
 const abri=f.shelters[2];r.walk(abri.approach,pose);r.walk(abri.center,pose);r.warm();r.walk(abri.approach,pose);r.walk(f.at(0,122),pose);for(let i=f.west.length-1;i>=3;i--)r.walk(f.west[i],pose);r.walk(g.full.ramp!.approach,pose,.05);assert.ok(repairNativeChantier(s).ok);assert.ok(view.sync(s));assert.equal(view.group.getObjectByName('chantier-added').children.length,3);assert.equal(view.group.getObjectByName('chantier-retained').children.length,2);view.dispose();assert.equal(view.group.children.length,0);
});
test('optional chantier asset barrier independent of ordinary Massif; no invisible collision',async()=>{
 const r=reachMassifGate(317,false),raw=saveExpedition(r.get()),old=deriveMassifCampCopy(raw,true),d=deriveMassifChantierCopy(raw,true);assert.ok(old.ok&&d.ok);
 const stage=makeMassifNativeScene(317,{urls,timeout:5000,chantierUrls:{...chantierUrls,kit:null}});assert.ok(await stage.prepareSession(old.session));assert.equal(stage.ready(),true);assert.ok(stage.sync(old.session));assert.equal(stage.sync(d.session),false);assert.equal(await stage.prepareSession(d.session,true),false);assert.equal(stage.ready(),false);assert.equal(stage.group.visible,false);stage.dispose();
 const real=makeMassifNativeScene(317,{urls,timeout:5000,chantierUrls});assert.ok(await real.prepareSession(d.session));assert.ok(real.sync(d.session));assert.equal(real.status().chantier,'blender');assert.equal(real.visibleLandmarks().length,4);real.dispose();
});
import {createServer} from 'node:http';
test('chantier deadline late asset discarded, explicit retry URL independently versioned',async()=>{
 const {makeChantierNativeView}=await import('../src/massif-chantier-native-view.ts');const bytes=readFileSync(new URL('../src/assets/assises-massif.glb',import.meta.url));let late:any,requests:string[]=[];const server=createServer((req,res)=>{requests.push(req.url??'');if(req.url?.includes('chantierAttempt=2')){res.end(bytes);}else late=res;});await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const port=(server.address() as any).port;
 const view=makeChantierNativeView({urls:{...chantierUrls,kit:`http://127.0.0.1:${port}/kit.glb`},timeout:500});try{await view.request();assert.equal(view.ready(),false);assert.equal(view.status().kit,'indisponible');assert.equal(view.group.visible,false);await view.request(true);assert.equal(view.ready(),true);assert.ok(requests.some(p=>p.includes('chantierAttempt=2')));const before=view.status();late?.end(bytes);await new Promise(r=>setTimeout(r,150));assert.deepEqual(view.status(),before);assert.equal(view.group.children.length,0);}finally{view.dispose();late?.destroy();server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));}assert.equal(view.ready(),false);
});
