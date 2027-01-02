/** Actual ordinary dawn, gather/craft carried ropes, voyage via Goulet and
 * the complete native Dent route. No inventory setters or scripted pose. */
import assert from 'node:assert/strict';
import {matinSansHache} from './cap-camp-fixture.ts';
import {marcher,bouche,avancer} from './premiere-nuit-fixture.ts';
import {gather,reach,assemble,stock,choosePassage,act,atSea,boatPose,voyageStatus,dist,step} from '../src/world.ts';
import {clochesSession,interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession} from '../src/expedition-session.ts';
import {nativeDentPassage,interactNativeDent,poseNativeDent,presentationNativeDent} from '../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../src/expedition-massif.ts';
import {deriveDentCopy,deriveMassifChantierCopy,saveExpedition} from '../src/expedition-save.ts';
import {dentIsland} from '../src/dent-terrain.ts';
const idle={steer:0,throttle:0};
function take(w:ReturnType<typeof matinSansHache>,id:string,count:number){
 const n=w.nodes.find(n=>n.id===id)!;marcher(w,n,.65);
 for(let i=0;i<count;i++){assert.equal(reach(w)?.id,id);assert.ok(gather(w).ok);avancer(w,.1);}
}
export function actualCapeDentGate() {
 const seed=42,w0=matinSansHache(seed);marcher(w0,bouche(w0),.52);take(w0,'start-6',3);take(w0,'start-5',1);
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

/** Actual helm movement from the qualified native gate, no pose or speed setter.
 * For a return, first land and depart again, and skirt the island by its normal route. */
export function fastAlpineDock(stage:'dent'|'massif',returning=false){
 const gate=actualCapeDentGate(),copy=stage==='dent'?deriveDentCopy(gate.ordinaryRaw,true):deriveMassifChantierCopy(gate.dentRaw,true);
 assert.ok(copy.ok);const s=copy.session,w=s.cloches.world;
 const pose=()=>stage==='dent'?poseNativeDent(s):poseNativeMassif(s);
 const view=()=>stage==='dent'?presentationNativeDent(s)!:presentationNativeMassif(s)!;
 const interact=()=>stage==='dent'?interactNativeDent(s):interactNativeMassif(s);
 const target=view().site.dock.berth;
 const row=(q:{x:number;z:number},fast=false)=>{
  for(let i=0;i<22000;i++){
   const p=pose(),L=dist(p,q);
   if(fast?L<=2.55&&Math.abs(p.speed)>2:L<.87&&Math.abs(p.speed)<.35)return;
   const d=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));
   stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,d*3)),throttle:Math.abs(d)<.3?(fast?1:L>.74?Math.min(.75,L*.48):0):0});
   assert.equal(w.died,0);
  }
  assert.fail('alpine helm endpoint '+JSON.stringify(q));
 };
 if(!returning){row(target,true);return {session:s,target,gate};}
 row(target);assert.ok(interact().ok);assert.ok(interact().ok);
 const d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 if(stage==='massif'){
  [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z}].forEach(q=>row(q));
  row(d.dock.berth,true);return {session:s,target:d.dock.berth,gate};
 }
 [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z}].forEach(q=>row(q));
 row(dock.berth,true);return {session:s,target:dock.berth,gate};
}
