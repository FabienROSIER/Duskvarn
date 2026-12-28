import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readNativeMassifCampSave,deriveMassifChantierCopy,saveExpedition} from '../../src/expedition-save.ts';
import {stepExpeditionSession} from '../../src/expedition-session.ts';
import * as M from '../../src/expedition-massif.ts';
import * as D from '../../src/expedition-dent.ts';
import {massifIsland} from '../../src/massif-terrain.ts';
import {dentIsland} from '../../src/dent-terrain.ts';
import {combeGeometry,reachNativeCombe,gatherNativeCombe} from '../../src/expedition-massif-camp.ts';
import {presentationNativeAlpineOrdinary} from '../../src/alpine-ordinary-projection.ts';
import {reach,islandToWorld,footInteraction,act} from '../../src/world.ts';
import {siteCite} from '../../src/cite.ts';
import {aiguillesService} from '../../src/aiguilles.ts';
import {VEILLEMER_CORDAGE} from '../../src/aulnaie.ts';
import {interactClochesSession,poseClochesSession} from '../../src/cloches-session.ts';
import {selectedNativeMassifTravel} from '../../src/adventure-massif-travel-native.ts';
import {encodeIdentityEnvelope,proofOfOrdinary,proofOfSealed,stageIdFor,type Identity} from '../../src/adventure-identity.ts';
import {computeIdentifiedPairSeal,prepareIdentifiedDentGenesis,prepareIdentifiedMassifRevision,prepareIdentifiedMassifTravelRevision,readIdentifiedMassifPair,type SealedPair} from '../../src/adventure-pair-store.ts';
import {applySelectedNativeMassifTravel,type NativeMassifTravel} from '../../src/adventure-massif-travel-native.ts';

export async function returnedPair(A:string,where:'reserve'|'approaching-goulet'|'dent-passage'|'cite-ponton'|'claie-ponton'='reserve'){
 const rec=JSON.parse(readFileSync(new URL('../../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'))['42-sea'];
 const old=JSON.parse(readFileSync(new URL('../../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8'))[0];
 const original=readNativeMassifCampSave(rec);assert.equal(original.kind,'composite');if(original.kind!=='composite')throw Error('real source');
 const raw=saveExpedition({...original.session,massif:undefined,massifCamp:undefined,massifChantier:undefined});
 const di:Identity={adventureId:A,stage:'dent',stageId:stageIdFor(A,'dent'),parent:{relation:'dent',adventureId:A,stageId:stageIdFor(A,'ordinary'),evidence:await proofOfOrdinary({raw:old.source,backup:old.backup},'primary')}};
 const dent=await prepareIdentifiedDentGenesis(encodeIdentityEnvelope(di,raw),'production');assert.ok(dent);
 const result=deriveMassifChantierCopy(raw,true);assert.ok(result.ok);if(!result.ok)throw Error('actual gate');
 const s=result.session,w=s.cloches.world,idle={steer:0,throttle:0};
 const mi:Identity={adventureId:A,stage:'massif',stageId:stageIdFor(A,'massif'),parent:{relation:'massif',adventureId:A,stageId:di.stageId,evidence:await proofOfSealed(dent,'primary')}};
 const encode=()=>encodeIdentityEnvelope(mi,saveExpedition(s)),initial=encode(),origin='avent-'+A,seal=await computeIdentifiedPairSeal('production','massif',mi.stageId,origin,1,null,initial);
 let massif:SealedPair=Object.freeze({schema:1,id:mi.stageId,origin,revision:1,primary:initial,backup:initial,primarySeal:seal,backupSeal:seal});
 let steps=0;
 const tick=(dt:number,helm=idle,dir={x:0,z:0})=>{const before=w.t;stepExpeditionSession(s,dt,helm,dir);assert.ok(Math.abs(w.t-before-dt)<1e-8);assert.equal(w.died,0);steps++;};
 const tow=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number},arrived?:()=>boolean)=>{for(let i=0;i<1800;i++){if(arrived?.())return;const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(!arrived&&L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));tick(.25,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.fail('native berth');};
 const walk=(q:{x:number;z:number})=>{let stagnant=0;for(let i=0;i<1200;i++){const p=M.presentationNativeMassif(s)!.player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.045)return;const a=Math.min(1,L/(4.7*.25));tick(.25,idle,{x:(q.x-p.x)/L*a,z:(q.z-p.z)/L*a});const after=M.presentationNativeMassif(s)!.player;if(Math.hypot(after.x-p.x,after.z-p.z)<.000001)assert.ok(++stagnant<12);else stagnant=0;}assert.fail('native walk');};
 const cut=async(k:NativeMassifTravel)=>{const before=encode();assert.ok(applySelectedNativeMassifTravel(s,k).ok);const row=await prepareIdentifiedMassifTravelRevision(massif,before,encode(),k,'production');assert.ok(row&&!row.unchanged);massif=row.row;};
 const site=massifIsland(w.seed,s.massif!.profile);tow(site.dock.berth,()=>M.poseNativeMassif(s),()=>M.nativeMassifDockTarget(s)==='massif');await cut('dock-massif');
 const c=combeGeometry(site),sh=site.shelters[2];walk(sh.approach);walk(sh.center);for(let i=0;w.player.temp<96&&i<400;i++)tick(.25);assert.ok(w.player.temp>=96);walk(sh.approach);
 for(const q of[site.at(0,122),...site.west.slice(4).reverse(),c.approaches[0],c.center])walk(q);
 const gatherN=(index:number,count:number)=>{const n=s.massifCamp!.nodes![index];walk(c.center);walk(index<2?{x:n.x+(index===0?1.6:-1.6),z:n.z}:{x:n.x,z:n.z-1.6});assert.equal(reachNativeCombe(s)?.id,n.id);let taken=0;for(let i=0;i<200&&taken<count;i++){if(gatherNativeCombe(s,n.id).ok)taken++;else tick(.25);}assert.equal(taken,count);};
 gatherN(0,5);gatherN(2,3);gatherN(3,1);assert.deepEqual(w.bag,{bois:5,pierre:3,fibre:1,baies:0});
 for(const q of[c.center,c.approaches[0],site.west[4],site.west[5],site.west[6],site.dock.land])walk(q);assert.ok(M.interactNativeMassif(s).ok);
 const d=dentIsland(w.seed);for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z}])tow(q,()=>M.poseNativeMassif(s));tow(d.dock.berth,()=>M.poseNativeMassif(s),()=>M.nativeMassifDockTarget(s)==='dent');await cut('dock-dent');assert.ok(D.interactNativeDent(s).ok);
 const dock=w.chart.docks.shoal;for(const q of [{x:d.center.x,z:-30},{x:dock.berth.x-12,z:-30},{x:dock.berth.x-12,z:dock.berth.z}])tow(q,()=>D.poseNativeDent(s));tow(dock.berth,()=>D.poseNativeDent(s),()=>D.nativeDentDockTarget(s)==='goulet');if(where!=='approaching-goulet'){await cut('return-goulet');assert.ok(presentationNativeAlpineOrdinary(s));}
 if(where==='dent-passage'){
  for(let i=0;i<1300;i++){const gap=Math.hypot(dock.land.x-w.player.x,dock.land.z-w.player.z);if(gap<=1.2)break;const a=Math.atan2(dock.land.x-w.player.x,dock.land.z-w.player.z);tick(.1,idle,{x:Math.sin(a),z:Math.cos(a)});}
  assert.ok(interactClochesSession(s.cloches).ok);
  for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}])tow(q,()=>poseClochesSession(s.cloches));
  assert.equal(selectedNativeMassifTravel(s),'enter-dent');
 }
 if(where==='reserve'){
 const q=w.shoal.reserve;for(let i=0;i<1000&&Math.hypot(q.x-w.player.x,q.z-w.player.z)>1.65;i++){const a=Math.atan2(q.x-w.player.x,q.z-w.player.z);tick(.1,idle,{x:Math.sin(a),z:Math.cos(a)});}assert.equal(reach(w)?.id,q.id);assert.equal(w.axe,false);assert.equal(w.died,0);}
 if(where==='cite-ponton'||where==='claie-ponton'){
  const p=(x:number,z:number)=>islandToWorld(w.seed,'shoal',{x,z});
  const walkOrd=(q:{x:number;z:number})=>{let stale=0;for(let i=0;i<1800;i++){const L=Math.hypot(q.x-w.player.x,q.z-w.player.z);if(L<.2)return;const x=w.player.x,z=w.player.z,ratio=Math.min(1,L/.47);tick(.1,idle,{x:(q.x-x)/L*ratio,z:(q.z-z)/L*ratio});if(Math.hypot(w.player.x-x,w.player.z-z)<.00001){if(++stale>20)assert.fail('native ordinary walk blocked '+JSON.stringify({x,z,q}));}else stale=0;}assert.fail('native ordinary walk timeout');};
  const via=(points:readonly (readonly [number,number])[])=>points.forEach(([x,z])=>walkOrd(p(x,z)));
  via([[-19,2],[-10,2],[0,2]]);
  if(where==='cite-ponton'){
    const c=siteCite(w.seed),service=aiguillesService(w.seed);via([[10,0],[17,0],[19,0],[21,0]]);walkOrd(p(service.lever.x,service.lever.z));assert.equal(footInteraction(w).kind,'service-aiguilles');const bridge=act(w);assert.ok(typeof bridge==='object'&&bridge.ok);
    via([[36.8,3*c.sign],[36.8,8.5*c.sign]]);walkOrd(p(c.appuis.ponton.x,c.appuis.ponton.z));assert.equal(footInteraction(w).kind,'cite-caisson');assert.equal(w.cite,undefined);
  }else{
    via([[0,6],[0,11],[-1,17],[-1,24],[1,30],[1,33],[1,34]]);walkOrd(p(VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z));assert.equal(footInteraction(w).kind,'veillemer-ponton');assert.equal(w.veillemerPonton,undefined);
  }
  assert.equal(w.died,0);assert.ok(presentationNativeAlpineOrdinary(s));
 }
 if(where==='approaching-goulet')assert.equal(selectedNativeMassifTravel(s),'return-goulet');
 const next=await prepareIdentifiedMassifRevision(massif,encode(),'production');assert.ok(next&&!next.unchanged);massif=next.row;assert.equal((await readIdentifiedMassifPair(massif,'production')).kind,'stable');
 return {dent,massif,steps};
}
