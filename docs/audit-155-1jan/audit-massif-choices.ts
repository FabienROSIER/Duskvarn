// Audit reproductible: node --experimental-strip-types docs/audit-155-1jan/audit-massif-choices.ts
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
import {craftNativeChantierCape,previewNativeChantierCape} from '../../src/expedition-massif-craft.ts';
import {chantierMayUseBench} from '../../src/ancien-chantier-geometry.ts';
function audit(seed:number){
 const gate=actualCapeDentGate(seed),copy=deriveMassifChantierCopy(gate.dentRaw,true);assert.ok(copy.ok);let s=copy.session;
 const w=()=>s.cloches.world,v=()=>presentationNativeMassif(s)!,pose=()=>v().player,f=massifIsland(seed,s.massif!.profile),g=combeGeometry(f);
 let stage='sail',reads=0,steps=0,minHp=100;const check=()=>{minHp=Math.min(minHp,w().player.hp);assert.equal(w().died,0);};
 const tick=(dt:number,h=idle,dir={x:0,z:0})=>{stepExpeditionSession(s,dt,h,dir);check();steps++;};
 const row=(q:{x:number;z:number},boat=()=>poseNativeMassif(s))=>{for(let i=0;i<22000;i++){const p=boat(),L=dist(p,q);if(L<.87&&Math.abs(p.speed)<.35)return;const d=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(1/60,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('sail '+JSON.stringify(q));};
 const walk=(q:{x:number;z:number},gap=.045,dt=.25)=>{let stuck=0;for(let i=0;i<3000;i++){const p=pose(),L=dist(p,q);if(L<gap)return;const a=Math.min(1,L/(4.7*dt));tick(dt,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});if(dist(pose(),p)<1e-6)assert.ok(++stuck<20,'walk blocked '+JSON.stringify({p,q,stage}));else stuck=0;}assert.fail('walk '+JSON.stringify(q));};
 const warm=()=>{for(let i=0;w().player.temp<96&&i<1600;i++)tick(.25);assert.ok(w().player.temp>=96);};
 const reload=()=>{const raw=saveExpedition(s),r=readNativeMassifChantierSave(raw);assert.equal(r.kind,'composite');if(r.kind!=='composite')throw Error('read');assert.equal(saveExpedition(r.session),raw);s=r.session;reads++;};
 try{
 row(f.dock.berth);assert.ok(interactNativeMassif(s).ok);assert.deepEqual(s.massifCamp!.nodes!.map(n=>n.left),[6,5,5,3]);reload();
 stage='warm';walk(f.shelters[2].approach);walk(f.shelters[2].center);warm();walk(f.shelters[2].approach);
 stage='combe';for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])walk(q);
 for(let i=0;i<4;i++){walk(g.center);const n=s.massifCamp!.nodes![i];walk(i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6});let guard=0;while(n.left>0){assert.equal(reachNativeCombe(s)?.id,n.id);if(!gatherNativeCombe(s,n.id).ok)tick(.25);assert.ok(++guard<150);}}
 assert.deepEqual(w().bag,{bois:11,pierre:5,fibre:3,baies:0});reload();
 // Independent real camp alternative starting from that actual harvested save.
 // Roof+fire consume all three fibres; cape-first preserves one.
 const fork=saveExpedition(s);
 stage='camp branch';for(const q of [g.center,g.approaches[0],f.west[4]])walk(q);
 const target=f.west[4],stand={x:target.x+2.7,z:target.z};walk(stand);
 const beforeCamp=saveExpedition(s);const roof=previewNativeMassifCamp(s,'toit',target);assert.ok(roof.ok,JSON.stringify(roof));assert.equal(saveExpedition(s),beforeCamp);
 assert.ok(placeNativeMassifCamp(s,'toit',target).ok);assert.ok(placeNativeMassifCamp(s,'feu',target).ok);
 assert.deepEqual(w().bag,{bois:4,pierre:2,fibre:0,baies:0});reload();
 walk({x:target.x+1.15,z:target.z});assert.equal(v().exposure.covered,true);assert.equal(v().thermalRate,14);assert.ok(nativeCampFireBurns(s));warm();
 for(let i=0;!isWet(w().t)&&i<10000;i++)tick(.25);assert.ok(isWet(w().t));assert.ok(nativeCampFireBurns(s));assert.equal(v().thermalRate,14);reload();
 const camp={t:w().t,bag:{...w().bag},hp:w().player.hp};
 // Stay by the real paid fire until the fibre deadline. No set-time or
 // force-regrow; all native timers advance once with expedition time.
 stage='camp regrowth';const fibre=()=>s.massifCamp!.nodes![3],due=fibre().regrowAt!;assert.equal(fibre().left,0);
 assert.ok(due>w().t);const beforeWait=w().t;
 while(w().t+.25<due)tick(.25);
 assert.equal(fibre().left,0);reload();
 while(w().t<due)tick(.25);
 assert.equal(fibre().left,3);assert.equal(fibre().regrowAt,undefined);assert.equal(w().bag.fibre,0);
 assert.deepEqual(s.massifCamp!.nodes!.slice(0,2).map(n=>n.left),[6,5]);
 assert.equal(s.massifCamp!.nodes![2].left,0);reload();
 const regrowth={due,wait:w().t-beforeWait,stock:s.massifCamp!.nodes!.map(n=>n.left)};
 // Exit by the open side of the roof, not through its posts.
 walk(stand);
 const doCape=(expectedWood:number,expectedStone:number,expectedFibre:number)=>{
  stage='return to shelter';for(const q of [g.center,g.approaches[0],...(s.massifCamp?.roof?[{x:target.x+3.5,z:target.z+5}]:[f.west[4]]),f.west[5],f.west[6],f.at(0,122),f.shelters[2].approach,f.shelters[2].center])walk(q);warm();walk(f.shelters[2].approach);
  stage='repair approach';const ch=nativeChantierGeometry(s)!,r=ch.full.ramp!;
  const approach=[f.at(0,122),...(f.profile==='legacy'?(s.massifCamp?.roof?[...f.west.slice(5).reverse(),{x:target.x+3.5,z:target.z+5},{x:target.x+3.5,z:target.z-4}]:f.west.slice(4).reverse()):f.east.slice(3).reverse()),{x:r.approach.x+3,z:r.approach.z+5},{x:r.approach.x+3,z:r.approach.z},r.approach,{x:r.inner.x,z:r.inner.z-.45}];
  for(const q of approach)walk(q,.035,.05);
  stage='repair';assert.ok(previewNativeChantierRepair(s).ok,JSON.stringify(previewNativeChantierRepair(s)));assert.ok(repairNativeChantier(s,true).ok);assert.equal(w().bag.bois,expectedWood);reload();
  stage='cape';walk({x:ch.full.assise.x,z:ch.full.assise.z-.5},.025,.05);assert.ok(chantierMayUseBench(v().site,ch,pose()));assert.ok(previewNativeChantierCape(s).ok,JSON.stringify(previewNativeChantierCape(s)));assert.ok(craftNativeChantierCape(s,true).ok);assert.deepEqual(w().bag,{bois:expectedWood,pierre:expectedStone,fibre:expectedFibre,baies:0});assert.equal(stock(w()).corde,0);assert.equal(stock(w()).cape,true);reload();
  const capeAt=w().t;
  stage='return cape';for(const q of approach.slice().reverse())walk(q,.035,.05);
  walk(f.dock.land);assert.ok(interactNativeMassif(s).ok);const d=dentIsland(seed),dock=w().chart.docks.shoal;
  for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])row(q);
  assert.ok(interactNativeMassif(s).ok);assert.equal(s.massif?.trip,undefined);reload();
  assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])row(q,()=>poseNativeDent(s));
  assert.ok(interactNativeDent(s).ok);assert.equal(s.dent?.trip,undefined);assert.equal(w().region,'shoal');assert.equal(w().nav.mode,'moored');reload();
  assert.deepEqual(w().bag,{bois:expectedWood,pierre:expectedStone,fibre:expectedFibre,baies:0});assert.equal(stock(w()).cape,true);
  return {capeAt,homewardAt:w().t,bag:{...w().bag},hp:w().player.hp};
 };
 // Actual fibre harvest after cooldown; avoid the newly grown pine bodies.
 stage='camp fibre';for(const q of [{x:target.x+3.5,z:target.z+5},g.approaches[0],g.center])walk(q);
 const nf=fibre();walk({x:nf.x,z:nf.z-1.6});for(let i=0;i<2;i++){assert.equal(reachNativeCombe(s)?.id,nf.id);assert.ok(gatherNativeCombe(s,nf.id).ok);tick(.25);}
 assert.equal(w().bag.fibre,2);assert.equal(fibre().left,1);reload();
 const campThenCape=doCape(1,2,0);
 const returned=readNativeMassifChantierSave(fork);assert.equal(returned.kind,'composite');if(returned.kind!=='composite')throw Error('fork');s=returned.session;
 // Cape-first alternative from the original actual harvested save.
 const capeFirst=doCape(8,5,1);
 return {seed,profile:f.profile,steps:steps+gate.steps,reads,minHp,camp,regrowth,campThenCape,capeFirst};
 }catch(e){return {seed,profile:f.profile,stage,blocked:String(e),steps,reads,minHp,t:w().t,bag:w().bag};}
}
const results=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610].map(seed=>{const r=audit(seed);console.log(JSON.stringify(r));return r;});assert.equal(results.filter(r=>'blocked' in r).length,0,'some calculated routes did not complete');
