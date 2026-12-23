/** Diagnostic fixture generator: real native trajectories only; no state/clock/position assignment. */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {premierAccostage} from '../../tests/defile-fixture.ts';
import {clochesSession,saveClochesSession,interactClochesSession,poseClochesSession} from '../../src/cloches-session.ts';
import {readExpeditionSave,deriveDentCopy,saveExpedition,readNativeDentSave} from '../../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../../src/expedition-session.ts';
import {poseNativeDent,presentationNativeDent,interactNativeDent,nativeDentPassage} from '../../src/expedition-dent.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
import {isNight} from '../../src/world.ts';
const idle={steer:0,throttle:0};
function row(s:ExpeditionSession,q:{x:number;z:number}){
 for(let i=0;i<18000;i++){
  const p=s.dent?.trip?poseNativeDent(s):poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);
  if(L<.87&&Math.abs(p.speed)<.35)return;
  const d=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(d),Math.cos(d));
  stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});
 }
 throw Error('native row did not reach '+JSON.stringify(q));
}
function walk(s:ExpeditionSession,q:{x:number;z:number},observe?:(dir:{x:number;z:number})=>void){
 for(let i=0;i<8000;i++){const p=presentationNativeDent(s)!.player,dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.11)return;
 const dir={x:dx/L,z:dz/L};observe?.(dir);stepExpeditionSession(s,1/60,idle,dir);}
 throw Error('native foot did not reach '+JSON.stringify(q));
}
function checked(s:ExpeditionSession){const raw=saveExpedition(s),r=readNativeDentSave(raw);assert.equal(r.kind,'composite');assert.equal(saveExpedition(r.session!),raw);return raw;}
const fixtures=[42,317].map(seed=>{
 const start=saveClochesSession(clochesSession(premierAccostage(seed))),r=readExpeditionSave(start);assert.ok(r.kind==='legacy');let s=r.session;
 const d=dentIsland(seed),dock=s.cloches.world.chart.docks.shoal;
 assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])row(s,q);
 assert.ok(nativeDentPassage(s));const source=saveExpedition(s),copy=deriveDentCopy(source,true);assert.ok(copy.ok);s=copy.session;
 row(s,d.dock.berth);assert.ok(interactNativeDent(s).ok);const quay=checked(s);
 let approachGate='',gateDir={x:0,z:0};
 const observe=(dir:{x:number;z:number})=>{const p=presentationNativeDent(s)!.player,D=Math.hypot(p.x-d.shelter.center.x,p.z-d.shelter.center.z);if(!approachGate&&D>7&&D<7.12){approachGate=checked(s);gateDir=dir;}};
 for(const q of d.west.slice(1,-1))walk(s,q,observe);assert.ok(approachGate);const approachDay=checked(s);assert.ok(!presentationNativeDent(s)!.exposure.covered&&!isNight(s.cloches.world.t));walk(s,d.shelter.center);
 assert.ok(presentationNativeDent(s)!.exposure.covered);
 const w=s.cloches.world;assert.equal(w.died,0);
 const refuge=checked(s);let night=isNight(w.t)?refuge:'',day=isNight(w.t)?'':refuge;
 for(let i=0;i<3900&&(!night||!day);i++){stepExpeditionSession(s,.25,idle);assert.equal(w.died,0);if(isNight(w.t)&&!night)night=checked(s);else if(!isNight(w.t)&&!day)day=checked(s);}
 assert.ok(night&&day);const restored=readNativeDentSave(night);assert.ok(restored.kind==='composite');walk(restored.session,d.shelter.approach);assert.ok(isNight(restored.session.cloches.world.t)&&!presentationNativeDent(restored.session)!.exposure.covered);const approachNight=checked(restored.session);return {seed,source,backup:start,quay,refuge,refugeNight:night,refugeDay:day,approachDay,approachNight,approachGate,gateDir};
});
writeFileSync(process.argv[2]??new URL('./fixtures.json',import.meta.url),JSON.stringify(fixtures));
console.log('Real fixture seeds and hours',fixtures.map(f=>({seed:f.seed,quay:readNativeDentSave(f.quay).session?.cloches.world.t,day:readNativeDentSave(f.refugeDay).session?.cloches.world.t,night:readNativeDentSave(f.refugeNight).session?.cloches.world.t})));
