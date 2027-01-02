// A41 — genuine Dent cold defeat, recovery and continuation. Native route only.
// Parcours natif sans dotation; bifurcation par reprise exacte du vrai carnet récolté.
/** Actual ordinary dawn, gather/craft carried ropes, voyage via Goulet and
 * the complete native Dent route. No inventory setters or scripted pose. */
import assert from 'node:assert/strict';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,bouche,avancer,sousRoche} from '../../tests/premiere-nuit-fixture.ts';
import {gather,reach,assemble,stock,choosePassage,act,atSea,boatPose,voyageStatus,dist,step,warmth} from '../../src/world.ts';
import {clochesSession,interactClochesSession,poseClochesSession} from '../../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession} from '../../src/expedition-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent} from '../../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../../src/expedition-massif.ts';
import {deriveDentCopy,deriveMassifChantierCopy,readNativeDentSave,readNativeMassifChantierSave,saveExpedition} from '../../src/expedition-save.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
const idle={steer:0,throttle:0};
function take(w:ReturnType<typeof matinSansHache>,id:string,count:number){
 const n=w.nodes.find(n=>n.id===id)!;marcher(w,n,.65);
 for(let i=0;i<count;i++){assert.equal(reach(w)?.id,id);assert.ok(gather(w).ok);avancer(w,.1);}
}
function actualCapeDentGate(seed:number) {
 const w0=matinSansHache(seed);marcher(w0,bouche(w0),.52);take(w0,'start-6',3);take(w0,'start-5',1);
 assert.ok(assemble(w0,'corde').ok&&assemble(w0,'corde').ok);assert.equal(stock(w0).corde,2);assert.equal(w0.bag.fibre,0);
 marcher(w0,{x:w0.shelter.x+10,z:w0.shelter.z+12},1);marcher(w0,{x:22,z:-9},1);marcher(w0,w0.chart.docks.home.land,1.3);
 assert.ok(choosePassage(w0,'chenal').ok);assert.notEqual(act(w0),'voile');let landed=false;
 for(let i=0;i<4600;i++){const v=voyageStatus(w0),b=boatPose(w0);if(v.action==='dock'){const r=act(w0);assert.ok(r!=='voile'&&typeof r!=='string'&&r.ok);landed=true;break;}
 const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);step(w0,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});}
 assert.ok(landed&&!atSea(w0));assert.equal(w0.region,'shoal');assert.equal(w0.died,0);
 let s=expeditionSession(clochesSession(w0)),steps=0;const w=()=>s.cloches.world;
 const tick=(dt:number,h=idle,dir={x:0,z:0})=>{const t=w().t;stepExpeditionSession(s,dt,h,dir);assert.ok(Math.abs(w().t-t-dt)<1e-8);assert.equal(w().died,0);steps++;};
 const walk=(q:{x:number;z:number},pose:()=>{x:number;z:number},gap=.045)=>{let stagnant=0;for(let i=0;i<10000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<gap)return;const a=Math.min(1,L/(4.7/60));tick(1/60,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const pp=pose();if(Math.hypot(pp.x-p.x,pp.z-p.z)<.000001)assert.ok(++stagnant<=60,'blocked '+JSON.stringify(q));else stagnant=0;}assert.fail('walk endpoint');};
 const rowTo=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number})=>{for(let i=0;i<22000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('row endpoint');};
 const d=dentIsland(seed),dock=w().chart.docks.shoal;walk(dock.land,()=>w().player,1.3);assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])rowTo(q,()=>poseClochesSession(s.cloches));
 assert.ok(nativeDentPassage(s));const ordinary=saveExpedition(s),dd=deriveDentCopy(ordinary,true);assert.ok(dd.ok);s=dd.session;
 rowTo(d.dock.berth,()=>poseNativeDent(s));assert.ok(interactNativeDent(s).ok);return {s,steps};
}

import * as W from '../../src/world.ts';
function detourToQuay(s,target){
 const origin={x:s.player.x,z:s.player.z},cell=.8;
 const solids=s.nodes.filter(n=>n.left>0&&n.max>=5&&(n.kind==='pierre'||n.kind==='bois')).map(n=>({...n,r:n.kind==='pierre'?1.15:.64}));
 const point=(x,z)=>({x:origin.x+x*cell,z:origin.z+z*cell});
 const height=p=>W.walkingHeight(s,p.x,p.z);
 const canEdge=(a,b)=>{
  const length=W.dist(a,b),steps=Math.ceil(length/.10);let previous=height(a);
  for(let i=1;i<=steps;i++){
   const p={x:a.x+(b.x-a.x)*i/steps,z:a.z+(b.z-a.z)*i/steps},y=height(p);
   if(y<.34||Math.abs(y-previous)>1.85*length/steps)return false;
   if(solids.some(n=>W.dist(n,p)<n.r+.11&&W.dist(n,p)<=W.dist(n,a)))return false;
   previous=y;
  }return true;
 };
 const key=(x,z)=>x+','+z,open=[{x:0,z:0,g:0,f:W.dist(origin,target),prev:null}],best=new Map([['0,0',0]]);
 let end;
 while(open.length){
  open.sort((a,b)=>b.f-a.f);const n=open.pop(),p=point(n.x,n.z);
  if(n.g!==best.get(key(n.x,n.z)))continue;
  if(W.dist(p,target)<2.35){end=n;break;}
  if(n.g>100)continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=n.x+dx,z=n.z+dz,q=point(x,z),g=n.g+Math.hypot(dx,dz)*cell,k=key(x,z);
   if(q.x<4||q.x>72||Math.abs(q.z)>34||g>=(best.get(k)??Infinity)||!canEdge(p,q))continue;
   best.set(k,g);open.push({x,z,g,f:g+W.dist(q,target),prev:n});
  }
 }
 if(!end)throw Error('Aucun détour terrain conservateur vers le quai');
 const path=[];for(let n=end;n.prev;n=n.prev)path.push(point(n.x,n.z));
 for(const q of path.reverse())marcher(s,q,.10);
 assert.ok(W.dist(s.player,target)<=2.8);
 return {waypoints:path.length,metres:end.g};
}

import {massifIsland} from '../../src/massif-terrain.ts';
function audit(seed:number){
 const initial=actualCapeDentGate(seed);let s=initial.s,reads=0,steps=0,allowedDeaths=0,stage='arrival';
 const w=()=>s.cloches.world,v=()=>presentationNativeDent(s)!,pose=()=>v().player,d=dentIsland(seed),dock=w().chart.docks.shoal;
 const tick=(dt:number,h=idle,dir={x:0,z:0},dying=false)=>{stepExpeditionSession(s,dt,h,dir);if(!dying)assert.equal(w().died,allowedDeaths);steps++;};
 const row=(q:{x:number;z:number},boat=()=>poseNativeDent(s))=>{for(let i=0;i<22000;i++){const p=boat(),L=dist(p,q);if(L<.87&&Math.abs(p.speed)<.35)return;const a=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,a*3)),throttle:Math.abs(a)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('sail '+JSON.stringify(q));};
 const walk=(q:{x:number;z:number})=>{let stuck=0;for(let i=0;i<3000;i++){const p=pose(),L=dist(p,q);if(L<.045)return;const a=Math.min(1,L/(4.7*.25));tick(.25,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});if(dist(pose(),p)<1e-6)assert.ok(++stuck<20,'walk blocked '+JSON.stringify({p,q,stage}));else stuck=0;}assert.fail('walk '+JSON.stringify(q));};
 const reload=()=>{const raw=saveExpedition(s),r=readNativeDentSave(raw);assert.equal(r.kind,'composite');if(r.kind!=='composite')throw Error('read');assert.equal(saveExpedition(r.session),raw);s=r.session;reads++;};
 try{
  reload();stage='cold';
  for(const q of d.west.slice(1,4))walk(q);
  assert.equal(v().exposure.covered,false);assert.equal(v().exposure.snow,true);
  const nav=JSON.stringify(s.dent!.trip!.nav),ordinaryNav=JSON.stringify(w().nav),bag={...w().bag},atelier={...stock(w())},deathStart=w().t;
  reload();let frames=0;while(!w().died&&frames++<12000)tick(.25,idle,{x:0,z:0},true);
  assert.equal(w().died,1);allowedDeaths=1;assert.equal(w().player.hp,85);assert.equal(w().player.temp,62);assert.equal(w().player.stamina,90);
  assert.ok(dist(pose(),d.dock.land)<1e-8);assert.equal(JSON.stringify(s.dent!.trip!.nav),nav);assert.equal(JSON.stringify(w().nav),ordinaryNav);assert.equal(s.dent!.seen,true);
  for(const k of Object.keys(bag) as Array<keyof typeof bag>)assert.equal(w().bag[k],bag[k]-Math.floor(bag[k]*.33));assert.deepEqual(stock(w()),atelier);assert.equal(atelier.corde,2);assert.equal(atelier.cape,false);
  const deathT=w().t;reload();const fork=saveExpedition(s);
  stage='return';for(const q of d.west.slice(1))walk(q);assert.equal(v().exposure.covered,true);for(let i=0;w().player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);reload();for(const q of d.east)walk(q);assert.ok(interactNativeDent(s).ok);
  for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q);
  assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.trip,undefined);assert.equal(w().region,'shoal');assert.equal(w().nav.mode,'moored');reload();assert.equal(w().died,1);assert.deepEqual(stock(w()),atelier);
  const returnT=w().t,returnHP=w().player.hp;
  stage='rivage';assert.ok(choosePassage(w(),'chenal').ok);const start=act(w());assert.ok(start!=='voile'&&typeof start!=='string'&&start.ok);
  let home=false;
  for(let i=0;i<4600;i++){const v=voyageStatus(w()),b=boatPose(w());if(v.action==='dock'){const r=act(w());assert.ok(r!=='voile'&&typeof r!=='string'&&r.ok);home=true;break;}
   const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=dist(b,v.target);step(w(),1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});}
  assert.ok(home&&!atSea(w()));reload();
  const detour=seed===42?detourToQuay(w(),{x:22,z:-9}):null;if(!detour)marcher(w(),{x:22,z:-9},1);marcher(w(),{x:w().shelter.x+10,z:w().shelter.z+12},1);sousRoche(w());
  assert.deepEqual(warmth(w()),{covered:true,fire:true});for(let i=0;w().player.hp<100&&i<200;i++)avancer(w(),1);assert.equal(w().player.hp,100);assert.equal(w().died,1);assert.deepEqual(stock(w()),atelier);reload();const homeT=w().t;
  stage='continue';const branch=readNativeDentSave(fork);assert.equal(branch.kind,'composite');if(branch.kind!=='composite')throw Error('fork');s=branch.session;
  for(const q of d.west.slice(1))walk(q);
  assert.equal(v().exposure.covered,true);for(let i=0;w().player.temp<96&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);reload();
  for(const q of d.east)walk(q);assert.ok(interactNativeDent(s).ok);
  for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])row(q);
  assert.ok(nativeMassifPassage(s));reload();
  const next=deriveMassifChantierCopy(saveExpedition(s),true);assert.ok(next.ok);s=next.session;
  const f=massifIsland(seed,s.massif!.profile);row(f.dock.berth,()=>poseNativeMassif(s));assert.ok(interactNativeMassif(s).ok);
  const raw=saveExpedition(s),r=readNativeMassifChantierSave(raw);assert.equal(r.kind,'composite');if(r.kind!=='composite')throw Error('massif read');assert.equal(saveExpedition(r.session),raw);reads++;assert.equal(w().died,1);assert.deepEqual(stock(w()),atelier);
  return {seed,deathStart,deathT,frames,returnT,returnHP,homeT,homeHP:100,detour,massifT:w().t,massifHP:w().player.hp,profile:f.profile,stock:stock(w()),reads,steps:steps+initial.steps};
 }catch(e){return {seed,stage,blocked:String(e),steps,reads,t:w().t,position:v()?.player,hp:w().player.hp,died:w().died,exposure:v()?.exposure};}
}
const results=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610].map(seed=>{const r=audit(seed);console.log(JSON.stringify(r));return r;});assert.equal(results.filter(r=>'blocked' in r).length,0,'some calculated routes did not complete');
