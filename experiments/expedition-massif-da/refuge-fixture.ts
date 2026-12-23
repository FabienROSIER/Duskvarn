/** Test-only preparation. No app state injection, no fabricated pose/weather; use native save/store and native steps. */
import {stage} from '../expedition-massif-e1/fixture.ts';
import {createDentLabIndexedDriver,makeDentLabRepository,readDentLabCopies} from '../../src/expedition-dent-store.ts';
import {createMassifCampLabIndexedDriver,makeMassifCampLabRepository,readMassifCampLabCopies} from '../../src/expedition-massif-store.ts';
import {saveExpedition,readNativeDentSave,readNativeMassifCampSave} from '../../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../../src/expedition-session.ts';
import {interactNativeDent,poseNativeDent} from '../../src/expedition-dent.ts';
import {nativeMassifPassage,interactNativeMassif,poseNativeMassif,presentationNativeMassif} from '../../src/expedition-massif.ts';
import {dentIsland} from '../../src/dent-terrain.ts';import {massifIsland,initialMassifProfile} from '../../src/massif-terrain.ts';
import {dist,isNight,isWet} from '../../src/world.ts';
import {combeGeometry,enableNativeCombe} from '../../src/expedition-massif-camp.ts';
const idle={steer:0,throttle:0};type Point={x:number;z:number};
function must(x:unknown,message:string):asserts x{if(!x)throw Error(message);}
export async function native42Refuge(zone:'refuge'|'terrain'='refuge'){
 const staged=await stage(42),dent=makeDentLabRepository(createDentLabIndexedDriver()),massif=makeMassifCampLabRepository(createMassifCampLabIndexedDriver());
 const d0=readNativeDentSave(staged.mounted.primary);must(d0.kind==='composite','Dent fixture stable');let s:ExpeditionSession=d0.session;
 const tick=(dt:number,helm=idle,dir:Point={x:0,z:0})=>{stepExpeditionSession(s,dt,helm,dir);must(s.cloches.world.died===0,'no native death');};
 const row=(q:Point,pose:()=>{x:number;z:number;heading:number;speed:number})=>{
  for(let i=0;i<22000;i++){const p=pose(),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35)return;const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));tick(1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}throw Error('native berth not reached');
 };
 must(interactNativeDent(s).ok,'actual depart Dent');const d=dentIsland(42);for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])row(q,()=>poseNativeDent(s));must(nativeMassifPassage(s),'true pass');
 const source=await dent.save(staged.mounted,saveExpedition(s));must((await readDentLabCopies(source)).kind==='stable','source sealed');const target=await massif.deriveDent('massif-dent-a',source,dent.get,true,()=>true),mounted=readNativeMassifCampSave(target.primary);must(mounted.kind==='composite','derived target');s=mounted.session;
 const m=massifIsland(42,initialMassifProfile(42));row(m.dock.berth,()=>poseNativeMassif(s));must(interactNativeMassif(s).ok,'actual berth');if(zone==='terrain')must(enableNativeCombe(s,true).ok,'actual optional Combe');
 function foot(q:Point){for(let i=0;i<10000;i++){const p=presentationNativeMassif(s)!.player,L=dist(p,q);if(L<.11)return;tick(1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});}throw Error('native refuge not reached');}
 foot(m.shelters[2]!.approach);foot(m.shelters[2]!.center);must(presentationNativeMassif(s)!.exposure.covered,'actual refuge');
 for(let i=0;(isNight(s.cloches.world.t)||isWet(s.cloches.world.t)||s.cloches.world.player.temp<96)&&i<3600;i++)tick(.25);
 must(!isNight(s.cloches.world.t)&&!isWet(s.cloches.world.t),'native wait for day');must(s.cloches.world.player.temp>=96,'native warmth');if(zone==='terrain'){const g=combeGeometry(m);foot(m.shelters[2]!.approach);for(const q of [m.at(0,122),...m.west.slice(4).reverse(),g.approaches[0],g.center])foot(q);must(!isNight(s.cloches.world.t)&&!isWet(s.cloches.world.t),'Combe daylight maintained');must(!presentationNativeMassif(s)!.exposure.covered,'outdoors');}const prepared=await massif.save(target,saveExpedition(s));must((await readMassifCampLabCopies(prepared)).kind==='stable','prepared pair sealed');return prepared;
}
