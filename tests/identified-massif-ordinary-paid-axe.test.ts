import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readNativeMassifCampSave,deriveMassifChantierCopy,saveExpedition,readNativeMassifChantierSave} from '../src/expedition-save.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import * as M from '../src/expedition-massif.ts';
import * as D from '../src/expedition-dent.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {combeGeometry,reachNativeCombe,gatherNativeCombe} from '../src/expedition-massif-camp.ts';
import {presentationNativeAlpineOrdinary} from '../src/alpine-ordinary-projection.ts';
import {assemble,gather,reach} from '../src/world.ts';
import {nativeMassifChantierForward} from '../src/expedition-massif-store.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {selectedNativeMassifTravel,applySelectedNativeMassifTravel} from '../src/adventure-massif-travel-native.ts';

test('native paid axe after real Massif harvest and ordinary Goulet return preserves exact costs and history without state setters',()=>{
 const fixture=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['42-sea'],original=readNativeMassifCampSave(fixture);assert.equal(original.kind,'composite');if(original.kind!=='composite')return;
 const result=deriveMassifChantierCopy(saveExpedition({...original.session,massif:undefined,massifCamp:undefined,massifChantier:undefined}),true);assert.ok(result.ok);if(!result.ok)return;const s=result.session,w=s.cloches.world,idle={steer:0,throttle:0};
 const prior=readNativeMassifChantierSave(saveExpedition(s));assert.equal(prior.kind,'composite');if(prior.kind!=='composite')return;
 const tick=(dt:number,helm=idle,dir={x:0,z:0})=>{const before=w.t;stepExpeditionSession(s,dt,helm,dir);assert.ok(Math.abs(w.t-before-dt)<1e-8);assert.equal(w.died,0);};
 const tow=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number},arrived?:()=>boolean)=>{for(let i=0;i<1800;i++){if(arrived?.())return;const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(!arrived&&L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(.25,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('native berth');};
 const walkMassif=(q:{x:number;z:number})=>{let stagnant=0;for(let i=0;i<1200;i++){const p=M.presentationNativeMassif(s)!.player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.045)return;const a=Math.min(1,L/(4.7*.25));tick(.25,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const after=M.presentationNativeMassif(s)!.player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001)assert.ok(++stagnant<12);else stagnant=0;}assert.fail('native camp walk');};
 const site=massifIsland(w.seed,s.massif!.profile);tow(site.dock.berth,()=>M.poseNativeMassif(s),()=>M.nativeMassifDockTarget(s)==='massif');assert.ok(M.interactNativeMassif(s).ok);
 const c=combeGeometry(site),sh=site.shelters[2];walkMassif(sh.approach);walkMassif(sh.center);for(let i=0;w.player.temp<96&&i<400;i++)tick(.25);assert.ok(w.player.temp>=96);walkMassif(sh.approach);for(const q of[site.at(0,122),...site.west.slice(4).reverse(),c.approaches[0],c.center])walkMassif(q);
 const wood=s.massifCamp!.nodes![0],fibre=s.massifCamp!.nodes![3];walkMassif({x:wood.x+1.6,z:wood.z});assert.equal(reachNativeCombe(s)?.id,wood.id);assert.ok(gatherNativeCombe(s,wood.id).ok&&gatherNativeCombe(s,wood.id).ok);walkMassif(c.center);walkMassif({x:fibre.x-1.6,z:fibre.z});assert.equal(reachNativeCombe(s)?.id,fibre.id);assert.ok(gatherNativeCombe(s,fibre.id).ok);assert.deepEqual(w.bag,{bois:2,pierre:0,fibre:1,baies:0});for(const q of[c.center,c.approaches[0],site.west[4],site.west[5],site.west[6],site.dock.land])walkMassif(q);assert.ok(M.interactNativeMassif(s).ok);
 const d=dentIsland(w.seed);for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z}])tow(q,()=>M.poseNativeMassif(s));tow(d.dock.berth,()=>M.poseNativeMassif(s),()=>M.nativeMassifDockTarget(s)==='dent');assert.ok(M.interactNativeMassif(s).ok&&D.interactNativeDent(s).ok);
 const dock=w.chart.docks.shoal;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z}])tow(q,()=>D.poseNativeDent(s));tow(dock.berth,()=>D.poseNativeDent(s),()=>D.nativeDentDockTarget(s)==='goulet');assert.ok(D.interactNativeDent(s).ok);assert.ok(presentationNativeAlpineOrdinary(s));assert.equal(w.player.hp,100);
 const q=w.shoal.reserve;for(let i=0;i<1000&&Math.hypot(q.x-w.player.x,q.z-w.player.z)>2;i++){const a=Math.atan2(q.x-w.player.x,q.z-w.player.z);tick(.1,idle,{x:Math.sin(a),z:Math.cos(a)});}assert.equal(reach(w)?.id,q.id);assert.ok(gather(w).ok&&gather(w).ok);assert.deepEqual(w.bag,{bois:2,pierre:2,fibre:1,baies:0});const clock=w.t;assert.ok(assemble(w,'axe').ok);assert.deepEqual(w.bag,{bois:0,pierre:0,fibre:0,baies:0});assert.equal(w.axe,true);assert.equal(q.left,2);assert.equal(w.t,clock);assert.equal(w.died,0);assert.equal(wood.left,4);assert.equal(fibre.left,2);assert.ok(nativeMassifChantierForward(prior.session,s));const final=readNativeMassifChantierSave(saveExpedition(s));assert.equal(final.kind,'composite');if(final.kind==='composite'){assert.equal(final.session.cloches.world.axe,true);assert.equal(final.session.cloches.world.shoal.reserve.left,2);assert.equal(final.session.cloches.world.t,clock);assert.ok(presentationNativeAlpineOrdinary(final.session));}
 // The returned ordinary field can actually sail to the native north pass
 // with those dirty paid changes, then the typed replay keeps exact state.
 for(let i=0;i<1300;i++){const gap=Math.hypot(dock.land.x-w.player.x,dock.land.z-w.player.z);if(gap<=1.2)break;const a=Math.atan2(dock.land.x-w.player.x,dock.land.z-w.player.z);tick(.1,idle,{x:Math.sin(a),z:Math.cos(a)});}assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of[{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])tow(q,()=>poseClochesSession(s.cloches));assert.equal(selectedNativeMassifTravel(s),'enter-dent');
 const gateClock=w.t,gateRaw=saveExpedition(s),gateBag=JSON.stringify(w.bag),gateCamp=JSON.stringify(s.massifCamp);assert.ok(applySelectedNativeMassifTravel(s,'enter-dent').ok);assert.ok(D.presentationNativeDent(s)?.atSea);assert.equal(w.t,gateClock);assert.equal(JSON.stringify(w.bag),gateBag);assert.equal(JSON.stringify(s.massifCamp),gateCamp);assert.equal(w.axe,true);assert.equal(w.shoal.reserve.left,2);assert.notEqual(saveExpedition(s),gateRaw);const dent=readNativeMassifChantierSave(saveExpedition(s));assert.equal(dent.kind,'composite');if(dent.kind==='composite'){assert.equal(dent.session.cloches.world.axe,true);assert.equal(dent.session.cloches.world.t,gateClock);assert.ok(D.presentationNativeDent(dent.session)?.atSea);}
});
