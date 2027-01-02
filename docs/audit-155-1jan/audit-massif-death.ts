// A39 — genuine alpine cold defeat, recovery, and return. Native route only.
// Parcours natif sans dotation; bifurcation par reprise exacte du vrai carnet récolté.
/** Actual ordinary dawn, gather/craft carried ropes, voyage via Goulet and
 * the complete native Dent route. No inventory setters or scripted pose. */
import assert from 'node:assert/strict';
import {matinSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,bouche,avancer} from '../../tests/premiere-nuit-fixture.ts';
import {gather,reach,assemble,stock,choosePassage,act,atSea,boatPose,voyageStatus,dist,step,isWet} from '../../src/world.ts';
import {clochesSession,interactClochesSession,poseClochesSession} from '../../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession} from '../../src/expedition-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent} from '../../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../../src/expedition-massif.ts';
import {deriveDentCopy,deriveMassifChantierCopy,readNativeMassifChantierSave,saveExpedition} from '../../src/expedition-save.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
const idle={steer:0,throttle:0},verifyHealing=process.argv.includes('--heal');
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
 const warm=(pose:()=>{x:number;z:number},sh?:{approach:{x:number;z:number};center:{x:number;z:number}})=>{if(sh){walk(sh.approach,pose);walk(sh.center,pose);}for(let i=0;w().player.temp<99.99&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);if(sh)walk(sh.approach,pose);};
 const rowTo=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number})=>{for(let i=0;i<22000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('row endpoint');};
 const d=dentIsland(seed),dock=w().chart.docks.shoal;walk(dock.land,()=>w().player,1.3);assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])rowTo(q,()=>poseClochesSession(s.cloches));
 assert.ok(nativeDentPassage(s));const ordinary=saveExpedition(s),dd=deriveDentCopy(ordinary,true);assert.ok(dd.ok);s=dd.session;
 rowTo(d.dock.berth,()=>poseNativeDent(s));assert.ok(interactNativeDent(s).ok);for(const q of d.west.slice(1))walk(q,()=>presentationNativeDent(s)!.player);warm(()=>presentationNativeDent(s)!.player);
 for(const q of d.east)walk(q,()=>presentationNativeDent(s)!.player);assert.ok(interactNativeDent(s).ok);
 for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])rowTo(q,()=>poseNativeDent(s));assert.ok(nativeMassifPassage(s));
 assert.equal(stock(w()).corde,2);assert.equal(stock(w()).cape,false);assert.deepEqual(w().bag,{bois:0,pierre:0,fibre:0,baies:0});return {dentRaw:saveExpedition(s),ordinaryRaw:ordinary,steps};
}



import {massifIsland} from '../../src/massif-terrain.ts';
import {combeGeometry,gatherNativeCombe,reachNativeCombe,placeNativeMassifCamp,previewNativeMassifCamp,nativeCampFireBurns,nativeChantierGeometry,repairNativeChantier,previewNativeChantierRepair} from '../../src/expedition-massif-camp.ts';

function audit(seed:number){
 const gate=actualCapeDentGate(seed),copy=deriveMassifChantierCopy(gate.dentRaw,true);assert.ok(copy.ok);let s=copy.session;
 const w=()=>s.cloches.world,v=()=>presentationNativeMassif(s)!,pose=()=>v().player,f=massifIsland(seed,s.massif!.profile),g=combeGeometry(f);
 let stage='sail',reads=0,steps=0,allowedDeaths=0;
 const tick=(dt:number,h=idle,dir={x:0,z:0},dying=false)=>{stepExpeditionSession(s,dt,h,dir);if(!dying)assert.equal(w().died,allowedDeaths);steps++;};
 const row=(q:{x:number;z:number},boat=()=>poseNativeMassif(s))=>{for(let i=0;i<22000;i++){const p=boat(),L=dist(p,q);if(L<.87&&Math.abs(p.speed)<.35)return;const d=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('sail '+JSON.stringify(q));};
 const walk=(q:{x:number;z:number},gap=.045,dt=.25)=>{let stuck=0;for(let i=0;i<3000;i++){const p=pose(),L=dist(p,q);if(L<gap)return;const a=Math.min(1,L/(4.7*dt));tick(dt,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});if(dist(pose(),p)<1e-6)assert.ok(++stuck<20,'walk blocked '+JSON.stringify({p,q,stage}));else stuck=0;}assert.fail('walk '+JSON.stringify(q));};
 const warm=()=>{for(let i=0;w().player.temp<96&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);};
 const reload=()=>{const raw=saveExpedition(s),r=readNativeMassifChantierSave(raw);assert.equal(r.kind,'composite');if(r.kind!=='composite')throw Error('read');assert.equal(saveExpedition(r.session),raw);s=r.session;reads++;};
 try{
  row(f.dock.berth);assert.ok(interactNativeMassif(s).ok);reload();stage='warm';
  walk(f.shelters[2].approach);walk(f.shelters[2].center);warm();walk(f.shelters[2].approach);
  stage='combe';for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])walk(q);
  for(let i=0;i<4;i++){walk(g.center);const n=s.massifCamp!.nodes![i];walk(i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6});let guard=0;while(n.left>0){assert.equal(reachNativeCombe(s)?.id,n.id);if(!gatherNativeCombe(s,n.id).ok)tick(.25);assert.ok(++guard<150);}}
  assert.deepEqual(w().bag,{bois:11,pierre:5,fibre:3,baies:0});reload();const fork=saveExpedition(s),branches:any={};
  for(const name of ['sans-camp','camp-payé']){
   stage=name;const restored=readNativeMassifChantierSave(fork);assert.equal(restored.kind,'composite');if(restored.kind!=='composite')throw Error('fork');s=restored.session;allowedDeaths=0;
   const target=f.west[4],stand={x:target.x+2.7,z:target.z};
   if(name==='camp-payé'){
    for(const q of [g.center,g.approaches[0],target,stand])walk(q);
    assert.ok(placeNativeMassifCamp(s,'toit',target).ok);assert.ok(placeNativeMassifCamp(s,'feu',target).ok);
    assert.deepEqual(w().bag,{bois:4,pierre:2,fibre:0,baies:0});
    walk({x:target.x+1.15,z:target.z});assert.equal(v().thermalRate,14);warm();walk(stand);
    // Exit around the actual fire and the roof's posts.
    for(const q of [{x:target.x+3.5,z:target.z+5},g.approaches[0],g.center])walk(q);
   }else walk(g.center);
   assert.equal(v().exposure.covered,false);assert.equal(v().exposure.fire,false);const bag={...w().bag},atelier={...stock(w())},nav=JSON.stringify(s.massif!.trip!.nav),ordinaryNav=JSON.stringify(w().nav),ordinaryRegion=w().region,camp={roof:JSON.stringify(s.massifCamp!.roof),fire:JSON.stringify(s.massifCamp!.fire)};
   const deathStart=w().t;reload();stage=name+' froid';
   let frames=0;while(!w().died&&frames++<12000)tick(.25,idle,{x:0,z:0},true);
   assert.equal(w().died,1);allowedDeaths=1;assert.equal(w().player.hp,85);assert.equal(w().player.temp,62);assert.equal(w().player.stamina,90);
   assert.ok(dist(pose(),f.dock.land)<1e-8);assert.equal(JSON.stringify(s.massif!.trip!.nav),nav);assert.equal(w().region,ordinaryRegion);assert.equal(JSON.stringify(w().nav),ordinaryNav);
   for(const k of Object.keys(bag) as Array<keyof typeof bag>)assert.equal(w().bag[k],bag[k]-Math.floor(bag[k]*.33));assert.deepEqual(stock(w()),atelier);
   assert.equal(JSON.stringify(s.massifCamp!.roof),camp.roof);assert.equal(JSON.stringify(s.massifCamp!.fire),camp.fire);
   const deathT=w().t,afterDeath={...w().bag};let healBefore:number|undefined,healAfter:number|undefined;reload();assert.equal(w().died,1);
   stage=name+' abri après reprise';walk(f.shelters[2].approach);walk(f.shelters[2].center);warm();reload();walk(f.shelters[2].approach);
   // The paid camp remains usable, not just serialized. Return physically and warm there.
   if(name==='camp-payé'){
    for(const q of [f.at(0,122),...f.west.slice(5).reverse(),{x:target.x+3.5,z:target.z+5},stand,{x:target.x+1.15,z:target.z}])walk(q);
    assert.equal(v().thermalRate,14);assert.ok(nativeCampFireBurns(s));warm();if(verifyHealing){healBefore=w().player.hp;for(let i=0;i<120;i++)tick(.25);healAfter=w().player.hp;assert.equal(healAfter,100);assert.ok(healBefore<100);}reload();walk(stand);
    for(const q of [{x:target.x+3.5,z:target.z+5},f.west[5],f.west[6],f.at(0,122)])walk(q);
   }
   stage=name+' retour';walk(f.dock.land);assert.ok(interactNativeMassif(s).ok);
   const d=dentIsland(seed),dock=w().chart.docks.shoal;
   for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])row(q);
   assert.ok(interactNativeMassif(s).ok);assert.equal(s.massif?.trip,undefined);reload();
   assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q,()=>poseNativeDent(s));
   assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.trip,undefined);assert.equal(w().region,'shoal');assert.equal(w().nav.mode,'moored');reload();
   assert.deepEqual(w().bag,afterDeath);assert.deepEqual(stock(w()),atelier);assert.equal(w().died,1);
   branches[name]={deathStart,deathT,frames,afterDeath,returnT:w().t,hp:w().player.hp,temp:w().player.temp,stock:stock(w()),camp:!!s.massifCamp!.roof,...(verifyHealing&&name==='camp-payé'?{healBefore,healAfter}:{})};
  }
  return {seed,profile:f.profile,steps:steps+gate.steps,reads,branches};
 }catch(e){return {seed,profile:f.profile,stage,blocked:String(e),steps,reads,t:w().t,bag:w().bag,position:v()?.player,hp:w().player.hp,died:w().died,exposure:v()?.exposure};}
}
const results=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610].map(seed=>{const r=audit(seed);console.log(JSON.stringify(r));return r;});assert.equal(results.filter(r=>'blocked' in r).length,0,'some calculated routes did not complete');
