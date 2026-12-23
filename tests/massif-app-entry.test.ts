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



import {openMassifSelection} from '../src/massif-app-selection.ts';
import config from '../vite.config.ts';
const fixture='<html><script type="module" src="/src/main.ts"></script></html>';
const asConfig=async(mode:string)=>typeof config==='function'?await config({command:'build',mode}):await config;
test('Massif LAB mode only, no default entry activation',async()=>{const c=await asConfig('production');assert.ok(!c.plugins?.some((p:any)=>p?.name==='duskvarn-expedition-lab-entry'));const lab=await asConfig('expedition-massif-lab'),plugin=lab.plugins?.find((p:any)=>p?.name==='duskvarn-expedition-lab-entry') as any;assert.ok(plugin);assert.equal(plugin.transformIndexHtml.handler(fixture,{path:'/index.html'}),fixture.replace('/src/main.ts','/src/main-expedition-lab.ts'));assert.equal(plugin.transformIndexHtml.handler(fixture,{path:'/experiments/foo.html'}),fixture);});
test('Massif consent ties actual passage and exact source, cannot reuse or lie',()=>{const r=reachMassifGate(317,false),source={session:r.get()};let selected:typeof source|null=source,visible=true;const original=saveExpedition(source.session);const q=openMassifSelection(source,()=>selected,()=>visible);assert.ok(q);assert.ok(q.current());assert.equal(q.confirm(false),false);assert.equal(q.locked(),false);assert.equal(q.confirm(true),true);assert.ok(q.locked());assert.equal(q.confirm(true),false);visible=false;assert.equal(q.current(),false);assert.equal(saveExpedition(source.session),original);q.invalidate();visible=true;assert.equal(q.current(),false);const next=openMassifSelection(source,()=>selected,()=>true);assert.ok(next);stepExpeditionSession(source.session,.125,idle);assert.equal(next.current(),false);assert.equal(next.confirm(true),false);selected=null;assert.equal(openMassifSelection(source,()=>selected,()=>true),null);});
