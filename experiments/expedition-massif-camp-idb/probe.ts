import {stage,dent,moulin,massif,advanceDent,aborted,equal,rejects,originals,readDentLabCopies,readExpeditionCopies,readMassifLabCopies,readNativeDentSave,readExpeditionSave} from '../expedition-massif-idb/probe.ts';
import {makeMassifCampLabRepository,createMassifCampLabIndexedDriver,readMassifCampLabCopies} from '../../src/expedition-massif-store.ts';
import {readNativeMassifCampSave,readNativeMassifSave,saveExpedition} from '../../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../../src/expedition-session.ts';
import {poseNativeMassif,presentationNativeMassif,interactNativeMassif} from '../../src/expedition-massif.ts';
import {poseNativeDent,interactNativeDent} from '../../src/expedition-dent.ts';
import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
import {combeGeometry,enableNativeCombe,gatherNativeCombe,previewNativeMassifCamp,placeNativeMassifCamp,nativeCampGeometry,nativeCampFireBurns} from '../../src/expedition-massif-camp.ts';
import {moulinWind,moulinView,takeMoulinPlanks,validMoulinMachine} from '../../src/moulin.ts';
import {isWet,dist,stock} from '../../src/world.ts';
import type {ExpeditionRecord} from '../../src/expedition-dent-store.ts';
type Point={x:number;z:number};
const idle={steer:0,throttle:0};
function must(x:unknown,message:string):asserts x{if(!x)throw Error(message);}
export const camp=()=>makeMassifCampLabRepository(createMassifCampLabIndexedDriver());
export function advanceCamp(raw:string,steer:number){const h=readNativeMassifCampSave(raw);must(h.kind==='composite'&&h.session.massifCamp,'camp reader');stepExpeditionSession(h.session,steer<0?.125:.25,{steer,throttle:.7});return saveExpedition(h.session);}
export async function journey(seed:number,genesis:ExpeditionRecord){
 const driver=createMassifCampLabIndexedDriver(),repo=makeMassifCampLabRepository(driver),abort=makeMassifCampLabRepository(aborted(driver));
 const start=await readMassifCampLabCopies(genesis);must(start.kind==='stable','sealed genesis');
 let s=start.session,row=genesis,ticks=0,elapsedTotal=0;
 const w=()=>s.cloches.world,paid=seed===42,d=dentIsland(seed),f=massifIsland(seed,initialMassifProfile(seed)),g=combeGeometry(f),dock=w().chart.docks.shoal;
 const pose=()=>presentationNativeMassif(s)!.player;
 const tick=(dt:number,helm=idle,dir:Point={x:0,z:0})=>{
  const state=w(),before=state.t,v=moulinView(s),reserved=!!s.moulin?.job;stepExpeditionSession(s,dt,helm,dir);
  const elapsed=state.t-before;must(w()===state&&Math.abs(elapsed-Math.min(dt,.25))<1e-8,'unique world clock');
  if(paid){
   const now=moulinView(s)!;must(now.source+(s.moulin?.job?3:0)+now.rack+now.issued===12&&validMoulinMachine(state,s.moulin),'paid ledger');
   const saw=state.buildings.find(b=>b.id===s.moulin!.sawId)!;
   const available=(reserved?v!.duration-v!.dose:0)+Math.min(Math.floor(v!.source/3),Math.floor((12-v!.rack)/3)-(reserved?1:0))*v!.duration;
   must(Math.abs(now.energy-v!.energy-Math.min(available,elapsed*moulinWind(state,saw,before+elapsed/2).power))<1e-6,'single Moulin service');
  }
  must(state.died===0,'no route death');ticks++;elapsedTotal+=elapsed;
 };
 const sail=(q:Point,position:()=>{x:number;z:number;heading:number;speed:number})=>{
  for(let i=0;i<22000;i++){const p=position(),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;
   const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}
  throw Error('native sea waypoint not reached');
 };
 const walk=(q:Point,position:()=>Point=pose,gap=.11)=>{
  for(let i=0;i<10000;i++){const p=position(),L=dist(p,q);if(L<gap)return;tick(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}throw Error('native foot waypoint not reached');
 };
 const warm=()=>{for(let i=0;w().player.temp<99.99&&i<1600;i++)tick(.25);must(w().player.temp>=96,'true warmth');};
 const checkpoints:{label:string;revision:number;primary:string|undefined;backup:string|undefined;t:number}[]=[];
 const checkpoint=async(label:string,rollback=false)=>{
  const bytes=saveExpedition(s),previous=row;
  if(rollback){must(await rejects(()=>abort.save(previous,bytes)),'actual put aborted');must(equal(await repo.get(previous.id),previous),'rollback exact built payload');}
  row=await repo.save(previous,bytes);must(row.revision===previous.revision+1&&row.primary===bytes&&row.backup===previous.primary,'exact CAS pair');
  const stored=await repo.get(row.id);must(equal(stored,row),'read committed pair');const check=await readMassifCampLabCopies(row);must(check.kind==='stable'&&saveExpedition(check.session)===bytes,'exact canonical reload');
  s=check.session;checkpoints.push({label,revision:row.revision,primary:row.primarySeal?.digest,backup:row.backupSeal?.digest,t:w().t});
 };
 const initial=saveExpedition(s);must(!enableNativeCombe(s,true).ok&&saveExpedition(s)===initial,'no activation at sea');
 sail(f.dock.berth,()=>poseNativeMassif(s));must(interactNativeMassif(s).ok,'actual harbour');must(enableNativeCombe(s,true).ok,'explicit local Combe');await checkpoint('quay');
 walk(f.shelters[2].approach);walk(f.shelters[2].center);warm();walk(f.shelters[2].approach);
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0],g.center])walk(q);
 const before={...w().bag};
 for(let i=0;i<4;i++){const n=s.massifCamp!.nodes![i];walk(g.center);
  walk(i<2?{x:n.x+(i===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6},pose,.04);
  for(let attempts=0;n.left>0;attempts++){
   must(attempts<150,'bounded harvest');const count=w().bag[n.kind],left=n.left;
   if(!gatherNativeCombe(s,n.id).ok){tick(.25);continue;}must(w().bag[n.kind]-count===left-n.left,'actual stock debit');
  }
 }
 must(w().bag.bois===before.bois+11&&w().bag.pierre===before.pierre+5&&w().bag.fibre===before.fibre+3,'all four actual harvest');await checkpoint('harvest');
 walk(g.center);walk(g.approaches[0]);walk(f.west[4]);
 const target=f.west[4],stand={x:target.x+2.7,z:target.z};walk(stand);
 const pre=saveExpedition(s);must(previewNativeMassifCamp(s,'toit',target).ok&&saveExpedition(s)===pre,'native pure preview');
 must(placeNativeMassifCamp(s,'toit',target).ok&&placeNativeMassifCamp(s,'feu',target).ok,'paid roof and fire');
 must(w().bag.bois===before.bois+4&&w().bag.pierre===before.pierre+2&&w().bag.fibre===before.fibre,'paid camp ledger');
 const geo=nativeCampGeometry(s)!;must(geo.roof?.feet.length===4&&geo.roof.feet.every(q=>q.y===f.height(q)),'actual four supports');
 await checkpoint('built',true);
 const built=row;
 walk({x:target.x+1.15,z:target.z});must(presentationNativeMassif(s)!.exposure.covered&&presentationNativeMassif(s)!.thermalRate===14,'actual covered fire');
 for(let i=0;!isWet(w().t)&&i<10000;i++)tick(.25);
 must(isWet(w().t)&&nativeCampFireBurns(s),'rain covered warmth');warm();
 walk(stand);walk({x:target.x+3.5,z:target.z+5});walk(f.west[5]);walk(f.west[6]);walk(f.dock.land);must(interactNativeMassif(s).ok,'actual reembark');
 for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])sail(q,()=>poseNativeMassif(s));must(interactNativeMassif(s).ok&&!s.massif?.trip,'actual return Dent');await checkpoint('dent');
 must(interactNativeDent(s).ok,'Dent embark');
 for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z},dock.berth])sail(q,()=>poseNativeDent(s));must(interactNativeDent(s).ok&&!s.dent?.trip&&!s.massif?.trip&&w().nav.mode==='moored','actual return Goulet');
 if(paid){const saw=w().buildings.find(b=>b.id===s.moulin!.sawId)!;walk(saw,()=>w().player,2);for(let i=0;moulinView(s)!.rack<12&&i<2400;i++)tick(.25);const stockBefore=stock(w()).planche;must(moulinView(s)!.rack===12&&takeMoulinPlanks(s,12).ok&&stock(w()).planche===stockBefore+12&&moulinView(s)!.issued===12,'local 12 planks');}
 must(w().player.hp===100&&w().died===0,'return safe');await checkpoint('goulet');
 const final=row;must(equal(JSON.parse(final.primary).modules.massifCamp,JSON.parse(built.primary).modules.massifCamp),'dormant camp retained');
 return {row:final,built,checkpoints,ticks,elapsedTotal,bag:w().bag,moulin:moulinView(s),hp:w().player.hp,died:w().died};
}
export {stage,dent,moulin,massif,advanceDent,aborted,equal,rejects,originals,readDentLabCopies,readExpeditionCopies,readMassifLabCopies,readNativeDentSave,readExpeditionSave,readNativeMassifSave,readNativeMassifCampSave,readMassifCampLabCopies,createMassifCampLabIndexedDriver,makeMassifCampLabRepository};
