import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {maraisSession,saveMaraisSession,readMaraisSession,installMaraisPump,setMaraisAuto,presentationMarais,stepMarais,maraisPassageDisponible,interactMarais,poseMarais} from '../src/marais-session.ts';
import {maraisSite,atMaraisAnchor} from '../src/marais-terrain.ts';
import {MAX_BASIN,MAX_DRIVE,basinDepth} from '../src/marais-hydraulics.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {beginMarais,legacyTravel,enterMarais,toLever,leaveMarais,collectHome,placePaidWorkbench,marcherMarais,waitMarais,repriseMarais,approachMaraisGate,rowMarais} from './marais-session-fixture.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {slotWriter} from '../src/carnet-ecriture.ts';
import {futureCarnet,serialize,dist} from '../src/world.ts';

for(const seed of [42,233])test('Marais natif : vraie traversée, coût du support, pompe, sauvegarde et retour '+seed,()=>{
 let s=beginMarais(seed);const old=saveMaraisSession(s);assert.equal(old,saveClochesSession(s.core));
 assert.equal(maraisPassageDisponible(s),false);assert.equal(installMaraisPump(s).ok,false);
 legacyTravel(s,'shoal');enterMarais(s);assert.ok(s.marais?.seen);assert.ok(s.marais?.excursion);
 const raw=saveMaraisSession(s);assert.equal(futureCarnet(raw),true);assert.equal(readClochesSession(raw),null);
 s=repriseMarais(s);const w=s.core.world,site=maraisSite(seed);
 assert.equal(installMaraisPump(s).ok,false);toLever(s);
 const bag={...w.bag};assert.deepEqual(bag,{bois:2,pierre:0,fibre:1,baies:0});
 assert.ok(installMaraisPump(s).ok);assert.deepEqual(w.bag,{bois:0,pierre:0,fibre:0,baies:0});
 assert.equal(installMaraisPump(s).ok,false);assert.ok(setMaraisAuto(s,true).ok);
 waitMarais(s,3);assert.ok(s.marais!.hydraulics.basin<MAX_BASIN);
 const volume=s.marais!.hydraulics.basin;s=repriseMarais(s);assert.equal(s.marais!.hydraulics.basin,volume);
 leaveMarais(s);assert.equal(s.marais?.excursion,undefined);assert.equal(s.core.world.region,'shoal');
 assert.ok(s.marais!.hydraulics.basin<volume);s=repriseMarais(s);assert.equal(s.marais?.excursion,undefined);
});
test('pompe autonome pendant vraie sortie libre A/B, même monde, travail et retour ; manivelle valide',()=>{
 let base=beginMarais(42);legacyTravel(base,'shoal');enterMarais(base);toLever(base);
 assert.ok(installMaraisPump(base).ok);const start=saveMaraisSession(base);
 const variants=[true,false].map(auto=>{
  let s=readMaraisSession(start)!;assert.ok(setMaraisAuto(s,auto).ok);
  const localStart=s.marais!.hydraulics.basin,time=s.core.world.t;
  leaveMarais(s);const leaveVolume=s.marais!.hydraulics.basin;
  legacyTravel(s,'home');
  const workStart=s.core.world.t,workBefore=s.marais!.hydraulics.basin;
  collectHome(s,'bois',5);collectHome(s,'pierre',2);collectHome(s,'fibre',2);
  const work=placePaidWorkbench(s);assert.equal(work.kind,'etabli');
  const workEnd=s.core.world.t,workAfter=s.marais!.hydraulics.basin;
  assert.deepEqual(s.core.world.bag,{bois:0,pierre:0,fibre:0,baies:0});
  s=repriseMarais(s);legacyTravel(s,'shoal');enterMarais(s);s=repriseMarais(s);
  return {s,localStart,leaveVolume,workBefore,workAfter,workTime:workEnd-workStart,time:s.core.world.t-time};
 });
 const [a,b]=variants;
 assert.equal(saveClochesSession(a.s.core),saveClochesSession(b.s.core),'même core, aucune manipulation du sac ou du temps par la pompe');
 assert.equal(a.time,b.time);assert.ok(a.time>80);assert.ok(a.workTime>2);
 assert.ok(a.leaveVolume<a.localStart);assert.ok(a.s.marais!.hydraulics.basin===0,'le bassin auto doit être sec au retour');
 assert.equal(b.s.marais!.hydraulics.basin,MAX_BASIN);assert.ok(b.s.marais!.hydraulics.drive===MAX_DRIVE);
 assert.ok(a.s.marais!.hydraulics.drive<MAX_DRIVE);assert.equal(a.s.marais!.hydraulics.auto,false);
 const site=maraisSite(42);
 marcherMarais(a.s,site.rampTop,.18);marcherMarais(a.s,site.rampBottom,.15);marcherMarais(a.s,site.anchors.a,.15);
 assert.ok(atMaraisAnchor(42,a.s.marais!.hydraulics,presentationMarais(a.s)!.player,'a'));
 marcherMarais(a.s,site.anchors.b,.16);assert.ok(atMaraisAnchor(42,a.s.marais!.hydraulics,presentationMarais(a.s)!.player,'b'));
 const dryRaw=saveMaraisSession(a.s),dryReload=readMaraisSession(dryRaw)!;assert.equal(saveMaraisSession(dryReload),dryRaw);assert.equal(dryReload.marais!.hydraulics.basin,0);assert.deepEqual(presentationMarais(dryReload)?.player,presentationMarais(a.s)?.player);
 // The no-op player can deliberately work manually, without automatic payment or time skips.
 marcherMarais(b.s,site.crank,.55);
 const manTime=b.s.core.world.t;let manual=0;
 while(b.s.marais!.hydraulics.basin>0&&manual<160){waitMarais(b.s,1/60,true);manual+=1/60;}
 assert.equal(b.s.marais!.hydraulics.basin,0);assert.ok(manual>125);
 assert.ok(Math.abs((b.s.core.world.t-manTime)-manual)<1e-6);
 marcherMarais(b.s,site.rampTop,.18);marcherMarais(b.s,site.rampBottom,.15);marcherMarais(b.s,site.anchors.a,.15);
 assert.ok(atMaraisAnchor(42,b.s.marais!.hydraulics,presentationMarais(b.s)!.player,'a'));
 console.log('Marais A/B',JSON.stringify({time:a.time,workTime:a.workTime,autoAfterLeave:a.leaveVolume,autoBeforeWork:a.workBefore,autoAfterWork:a.workAfter,autoOut:a.s.marais!.hydraulics.outlet,manual}));
});
test('ancienne sauvegarde reste canonique ; lecteur ancien protège principal et secours futurs et onglet obsolète',()=>{
 const files=readdirSync(new URL('./fixtures/',import.meta.url)).filter(n=>n.endsWith('.json'));let checked=0,exact=0;
 for(const f of files){const raw=readFileSync(new URL('./fixtures/'+f,import.meta.url),'utf8'),core=readClochesSession(raw);if(!core)continue;
  const canonical=saveClochesSession(core);assert.equal(saveMaraisSession(readMaraisSession(canonical)!),canonical);assert.equal(saveMaraisSession(readMaraisSession(raw)!),canonical);checked++;if(raw===canonical)exact++;
 }
 assert.ok(checked>=20,checked+' fixtures');console.log('Carnets historiques relus',checked,'dont octets canoniques originaux',exact);
 let s=beginMarais(42);const original=saveMaraisSession(s);legacyTravel(s,'shoal');enterMarais(s);const newer=saveMaraisSession(s);
 assert.equal(futureCarnet(newer),true);assert.equal(readClochesSession(newer),null);
 for(const mirror of [false,true]){
  const key='duskvarn-v1-1',bytes=new Map([[key,mirror?original:newer],[key+'-backup',mirror?newer:original]]);
  const store={getItem:(k:string)=>bytes.get(k)??null,setItem:(k:string,v:string)=>{bytes.set(k,v);}};
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
  try{const entry=readCarnet('1',true);assert.equal(entry.future,true);assert.equal(entry.state,null);assert.equal(entry.canRotate(original),false);
   const stale=slotWriter(key,{raw:original,backup:original});assert.equal(stale.write(store,original,r=>!!readClochesSession(r)),false);
   assert.equal(store.getItem(key),mirror?original:newer);assert.equal(store.getItem(key+'-backup'),mirror?newer:original);
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
 const corrupt=JSON.parse(newer);corrupt.marais.hydraulics.basin=999;assert.equal(readMaraisSession(JSON.stringify(corrupt)),null);
 const noToken=JSON.parse(newer);noToken.requires=[];assert.equal(readMaraisSession(JSON.stringify(noToken)),null);
});

test('manivelle à portée uniquement, coût refusé sans fonds, installation facultative et save immobile',()=>{
 const s=beginMarais(233,false);legacyTravel(s,'shoal');enterMarais(s);toLever(s);
 const w=s.core.world,site=maraisSite(w.seed),before=saveMaraisSession(s);
 assert.deepEqual(w.bag,{bois:0,pierre:0,fibre:0,baies:0});assert.equal(installMaraisPump(s).ok,false);
 assert.equal(setMaraisAuto(s,true).ok,false);assert.equal(saveMaraisSession(s),before);
 // The wrong control is not a crank: pressing the manual input here has no hydraulic effect.
 waitMarais(s,2,true);assert.equal(s.marais!.hydraulics.basin,MAX_BASIN);
 marcherMarais(s,site.toWorld({x:4.2,z:-6.3}),.35);marcherMarais(s,site.toWorld({x:1.6,z:-6.3}),.35);marcherMarais(s,site.crank,.55);
 const raw=saveMaraisSession(s);assert.equal(saveMaraisSession(readMaraisSession(raw)!),raw);
 waitMarais(s,1,true);assert.ok(Math.abs((MAX_BASIN-s.marais!.hydraulics.basin)-.021)<1e-8);
 assert.equal(s.marais!.hydraulics.drive,MAX_DRIVE);assert.equal(s.marais!.hydraulics.installed,false);
 assert.equal(setMaraisAuto(s,true).ok,false);
 const still=saveMaraisSession(s);assert.equal(saveMaraisSession(readMaraisSession(still)!),still);
 waitMarais(s,2,false);assert.equal(s.marais!.hydraulics.basin,readMaraisSession(still)!.marais!.hydraulics.basin);
 // The genuinely free alternative does the whole useful operation without the linkage payment.
 let manual=1;while(s.marais!.hydraulics.basin>0&&manual<160){waitMarais(s,1/60,true);manual+=1/60;}
 assert.equal(s.marais!.hydraulics.basin,0);assert.ok(manual>125);assert.equal(s.marais!.hydraulics.drive,MAX_DRIVE);
 assert.equal(s.marais!.hydraulics.installed,false);assert.deepEqual(w.bag,{bois:0,pierre:0,fibre:0,baies:0});
 marcherMarais(s,site.rampTop,.18);marcherMarais(s,site.rampBottom,.15);marcherMarais(s,site.anchors.b,.16);
 assert.ok(atMaraisAnchor(233,s.marais!.hydraulics,presentationMarais(s)!.player,'b'));
 console.log('Manivelle sans installation et zéro coût, secondes',manual);
});
test('première passe réellement engagée puis reprise en mer, aucune visite inventée ; retour avant accostage efface l’enveloppe',()=>{
 let s=beginMarais(42);legacyTravel(s,'shoal');approachMaraisGate(s);
 const origin=poseMarais(s),legacy=serialize(s.core.world);
 assert.ok(interactMarais(s).ok);assert.equal(s.marais!.seen,false);
 assert.deepEqual(poseMarais(s),origin);assert.equal(serialize(s.core.world),legacy);
 rowMarais(s,{x:196,z:53});const raw=saveMaraisSession(s);s=repriseMarais(s);
 assert.equal(saveMaraisSession(s),raw);assert.equal(s.marais!.seen,false);
 assert.equal(s.marais!.hydraulics.basin,MAX_BASIN);
 const w=s.core.world,dock=w.chart.docks.shoal,west={x:dock.berth.x-12,z:dock.berth.z};
 rowMarais(s,{x:190,z:50});rowMarais(s,{x:west.x,z:40});rowMarais(s,west);rowMarais(s,dock.berth);
 assert.ok(interactMarais(s).ok);assert.equal(s.marais,undefined);assert.equal(s.core.world.region,'shoal');
 assert.equal(saveMaraisSession(s),saveClochesSession(s.core));
});
test('la pompe continue pendant une autre excursion réellement engagée et reprenable, sans mélanger les deux poses',()=>{
 let s=beginMarais(42);legacyTravel(s,'shoal');enterMarais(s);toLever(s);
 assert.ok(installMaraisPump(s).ok);assert.ok(setMaraisAuto(s,true).ok);leaveMarais(s);
 const w=s.core.world,oldDock=w.chart.docks.shoal,west={x:oldDock.berth.x-12,z:oldDock.berth.z};
 assert.ok(interactMarais(s).ok);
 [west,{x:west.x,z:40},{x:110,z:40},{x:110,z:46}].forEach(p=>rowMarais(s,p));
 assert.equal(maraisPassageDisponible(s),false);
 const before=s.marais!.hydraulics.basin;assert.ok(before>0);assert.ok(interactMarais(s).ok);
 assert.ok(s.core.excursion);assert.equal(s.marais!.excursion,undefined);assert.equal(s.core.seen,undefined);
 const wrapped=saveMaraisSession(s),coreRaw=saveClochesSession(s.core);
 const resumed=readMaraisSession(wrapped)!;assert.ok(resumed);assert.equal(saveMaraisSession(resumed),wrapped);
 assert.equal(saveClochesSession(resumed.core),coreRaw);assert.deepEqual(poseMarais(resumed),poseMarais(s));s=resumed;
 [{x:105.9,z:48.2},{x:106.9,z:54.9},{x:110,z:57.3}].forEach(p=>rowMarais(s,p));
 assert.ok(interactMarais(s).ok);assert.equal(s.core.seen,true);assert.equal(s.core.excursion?.nav.mode,'moored');
 assert.equal(s.marais!.excursion,undefined);assert.ok(s.marais!.hydraulics.basin<before);
 const after=saveMaraisSession(s),restored=readMaraisSession(after)!;assert.ok(restored);assert.equal(saveMaraisSession(restored),after);
 console.log('Autre excursion Cloches, volume pompe avant/après',before,s.marais!.hydraulics.basin);
});
