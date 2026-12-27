import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {frame} from '../src/solides.ts';
import {fixtureMurFerrure,fixtureEtapesFours,sailFoursToGoulet,sailFoursBackCloches,harvestFoursAtHome,approachFoursPost,retourFoursRivage} from './fours-fixture.ts';
import assert from 'node:assert/strict';
import {journey,row,walkCloches,returnRivage,type ChalkJourney} from './arpenteur-fixture.ts';
import {stepClochesSession,saveClochesSession,readClochesSession,futureClochesSession,interactClochesSession,presentationCloches,type ClochesSession} from '../src/cloches-session.ts';
import {forgeSites,forgeAction,useForge,ferrureSupports,ferrureStock,canPlaceFerrure,placeFerrure,manageClochesSession,forgeWarmth} from '../src/fours.ts';
import {newWorld,canPlace,place,dist,choosePassage,atSea,boatPose,voyageStatus,step,reach,gather,transferCrate,futureCarnet,restore,type State,type P} from '../src/world.ts';
import {marcher,avancer,bouche} from './premiere-nuit-fixture.ts';
import {readCarnet} from '../src/carnets-accueil.ts';
import {slotWriter} from '../src/carnet-ecriture.ts';
import {chalkSite} from '../src/arpenteur.ts';
const idle={throttle:0,steer:0};
function resume(s:ClochesSession){const raw=saveClochesSession(s),r=readClochesSession(raw);assert.ok(r);assert.equal(saveClochesSession(r),raw);return r;}
function actAt(s:ClochesSession,p:P,kind:NonNullable<ReturnType<typeof forgeAction>>['kind']){approachFoursPost(s,kind);const a=forgeAction(s);assert.equal(a?.kind,kind);assert.ok(a?.ready,a?.hint);assert.ok(interactClochesSession(s).ok);return resume(s);}
function refused(s:ClochesSession){const before=saveClochesSession(s);assert.equal(useForge(s).ok,false);assert.equal(saveClochesSession(s),before);}
function count(s:ClochesSession){const f=s.ferrage!;assert.equal(f.rawLeft+(f.work?1:0)+f.kits+Number(f.shelterInstalled)+f.walls.length,3);}
function gatherAtHome(s:State,kind:'bois'|'fibre',amount:number){while(s.bag[kind]<amount){const n=s.nodes.find(n=>n.kind===kind&&n.left>0&&n.id.startsWith('start-'));assert.ok(n,kind);marcher(s,n,2.1);assert.equal(reach(s)?.id,n.id);assert.ok(gather(s).ok);avancer(s,.1);}}
function sailToGoulet(s:ClochesSession){const w=s.world;assert.equal(w.region,'home');marcher(w,{x:w.shelter.x+10,z:w.shelter.z+12},1);marcher(w,{x:22,z:-9},1);marcher(w,w.chart.docks.home.land,1.3);assert.ok(choosePassage(w,'chenal').ok);assert.ok(interactClochesSession(s).ok);assert.ok(atSea(w));
 for(let i=0;i<4600;i++){const v=voyageStatus(w),b=boatPose(w);if(v.action==='dock'){assert.ok(interactClochesSession(s).ok);assert.equal(w.region,'shoal');assert.equal(atSea(w),false);return;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=dist(b,v.target);stepClochesSession(s,1/60,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});}assert.fail('Cale inaccessible');}
function sailBackCloches(s:ClochesSession,route:ChalkJourney){const {dock,bypass,south,side,x,cap}=route;assert.equal(s.world.region,'shoal');assert.ok(interactClochesSession(s).ok);[bypass,south,{x,z:40},{x,z:46}].forEach(p=>row(s,p));assert.equal(interactClochesSession(s).why,'Tu prends la passe.');[{x:x+side*4.1,z:48.2},cap,{x,z:57.3}].forEach(p=>row(s,p));assert.ok(interactClochesSession(s).ok);return s;}
function firstPair(seed:number){let route=journey(seed),s=route.session,sites=forgeSites(seed);assert.equal(ferrureStock(s),0);assert.equal(forgeAction(s),null);assert.equal(s.ferrage,undefined);assert.equal(JSON.parse(saveClochesSession(s)).version,7);refused(s);
 walkCloches(s,{x:sites.four.x,z:sites.latte.z-2},.8); // west side, no pose injection
 s=actAt(s,sites.latte,'latte');assert.equal(s.world.bag.bois,2);assert.equal(JSON.parse(saveClochesSession(s)).version,9);assert.equal(futureCarnet(saveClochesSession(s)),true);assert.equal(futureClochesSession(saveClochesSession(s)),false);refused(s);count(s);
 s=actAt(s,sites.tas,'prepare');assert.equal(s.ferrage?.work,'cold');count(s);refused(s);
 approachFoursPost(s,'form');assert.equal(forgeAction(s)?.ready,false);refused(s);
 s=actAt(s,sites.four,'heat');assert.equal(s.world.bag.bois,1);assert.equal(s.ferrage?.work,'prepared');count(s);refused(s);
 s=actAt(s,sites.enclume,'form');assert.equal(s.ferrage?.work,null);assert.equal(ferrureStock(s),1);count(s);refused(s);return {...route,session:s,sites};}
for(const seed of [42,233])test('première paire payée par la vraie latte, retour et mur sur vrais appuis puis restitution '+seed,()=>{
 let route=firstPair(seed),s=route.session;const before=saveClochesSession(s);assert.equal(placeFerrure(s,{x:0,z:0},0).ok,false);assert.equal(saveClochesSession(s),before);
 s=retourFoursRivage(route);assert.equal(s.ferrage?.kits,1);gatherAtHome(s.world,'bois',3);gatherAtHome(s.world,'fibre',1);sailToGoulet(s);
 const p=seed===42?{x:145.989,z:5.064}:{x:145.404,z:12.172},a=3*Math.PI/4;
 marcher(s.world,s.world.shoal.plateau,.6);marcher(s.world,{x:p.x-1.6,z:p.z-1},.35);assert.equal(s.world.player.hp,100);assert.equal(canPlace(s.world,'mur',p,a).why,'Un pied du mur ne touche pas le sol');
 const feet=ferrureSupports(s.world,p,a);assert.ok(feet.ok,feet.why);assert.ok(feet.feet.every(f=>f.length>0&&f.ground>=.36));
 assert.ok(canPlaceFerrure(s,p,a).ok);const untouched=saveClochesSession(s);assert.equal(placeFerrure(s,{x:999,z:999},a).ok,false);assert.equal(saveClochesSession(s),untouched);
 const oldBag={...s.world.bag},control=resume(s);assert.ok(placeFerrure(s,p,a).ok);const id=s.world.buildings.at(-1)!.id;assert.deepEqual(s.ferrage?.walls,[id]);assert.equal(ferrureStock(s),0);assert.equal(s.world.bag.bois,oldBag.bois-3);assert.equal(s.world.bag.fibre,oldBag.fibre-1);count(s);
 // Même marche avec/sans l'ouvrage : le terrain seul est franchissable, le mur garde sa collision.
 const move={x:Math.sin(a),z:-Math.cos(a)};for(const tested of [control,s])for(let i=0;i<60;i++)step(tested.world,1/60,move);
 assert.ok(frame(p,a).local(control.world.player).z<-.5);assert.ok(frame(p,a).local(s.world.player).z>.5);
 s=resume(s);assert.equal(canPlaceFerrure(s,p,a).ok,false);assert.equal(s.world.player.hp,100);assert.ok(manageClochesSession(s,id,'remove').ok);assert.equal(ferrureStock(s),1);assert.deepEqual(s.ferrage?.walls,[]);count(s);assert.equal(manageClochesSession(s,id,'remove').ok,false);assert.equal(ferrureStock(s),1);s=resume(s);
});
test('choix abri local sans feu gratuit, reprise et second voyage avec bois réel',()=>{
 let route=firstPair(233),s=route.session;const p=route.sites.abri;approachFoursPost(s,'shelter');assert.deepEqual(forgeWarmth(s),{covered:false,fire:false});
 let wet=resume(s);wet.world.t=1550;wet.world.player.temp=60;const witness=resume(wet);assert.ok(interactClochesSession(wet).ok);assert.equal(wet.ferrage?.shelterInstalled,true);assert.equal(wet.ferrage?.hearthLit,false);assert.equal(ferrureStock(wet),0);count(wet);assert.deepEqual(forgeWarmth(wet),{covered:true,fire:false});
 for(let i=0;i<60;i++){stepClochesSession(wet,1/60,idle);stepClochesSession(witness,1/60,idle);}assert.ok(wet.world.player.temp>witness.world.player.temp);assert.equal(wet.world.player.hp,100);
 // The progression path keeps the real unmodified time of the journey, not the wet laboratory fixture.
 assert.ok(interactClochesSession(s).ok);assert.equal(s.ferrage?.hearthLit,false);count(s);s=actAt(s,p,'light');assert.equal(s.world.bag.bois,0);assert.equal(s.ferrage?.hearthLit,true);refused(s);s=resume(s);approachFoursPost(s,'heat');assert.deepEqual(forgeWarmth(s),{covered:false,fire:false});
 s=retourFoursRivage({...route,session:s});gatherAtHome(s.world,'bois',1);sailToGoulet(s);sailBackCloches(s,route);
 assert.equal(s.ferrage?.shelterInstalled,true);approachFoursPost(s,'light');assert.equal(s.world.bag.bois,1);assert.deepEqual(forgeWarmth(s),{covered:true,fire:true});
 s=actAt(s,route.sites.tas,'prepare');s=actAt(s,route.sites.four,'heat');s=actAt(s,route.sites.enclume,'form');assert.equal(ferrureStock(s),1);assert.equal(s.world.bag.bois,0);assert.equal(s.ferrage?.rawLeft,1);count(s);resume(s);
});
test('version 9 stricte et secours/slots : ancien primaire ne masque pas un vrai carnet de forge',()=>{
 let {session:s}=journey(42);walkCloches(s,chalkSite(42),.45);assert.ok(interactClochesSession(s).ok);const v8=saveClochesSession(s);assert.equal(JSON.parse(v8).version,8);assert.equal(saveClochesSession(readClochesSession(v8)!),v8);
 s=actAt(s,forgeSites(42).latte,'latte');const raw=saveClochesSession(s),j=JSON.parse(raw);assert.equal(JSON.parse(raw).version,9);assert.equal(readClochesSession(raw)?.arpentage!==undefined,true);assert.equal(futureCarnet(raw),true);assert.equal(restore(raw),null);
 for(const f of [{...j.cloches.ferrage,rawLeft:4},{...j.cloches.ferrage,kits:1},{...j.cloches.ferrage,hearthLit:true},{...j.cloches.ferrage,walls:['pose-999']},{...j.cloches.ferrage,latteTaken:false}])assert.equal(readClochesSession(JSON.stringify({...j,cloches:{...j.cloches,ferrage:f}})),null);
 assert.equal(readClochesSession(JSON.stringify({...j,version:8})),null);
 assert.equal(readClochesSession(JSON.stringify({...j,requires:j.requires.filter((x:string)=>x!=='metal-feet.v1')})),null);
 const key='duskvarn-v1-1',bytes=new Map([[key,v8],[key+'-backup',raw],['duskvarn-v1-2',v8]]),store={getItem:(k:string)=>bytes.get(k)??null,setItem:(k:string,v:string)=>{bytes.set(k,v);}};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});try{const found=readCarnet('1',true);assert.equal(found.selectedRaw,raw);assert.equal(found.canRotate(v8),false);assert.equal(readCarnet('1').future,true);const writer=slotWriter(key,{raw:v8,backup:raw});assert.ok(writer.write(store,raw,found.canRotate,r=>!!readClochesSession(r)));assert.equal(bytes.get(key+'-backup'),raw);assert.equal(bytes.get('duskvarn-v1-2'),v8);}finally{Reflect.deleteProperty(globalThis,'localStorage');}
});

for(const seed of [42,233])test('repère de craie et ferrure partagent le vrai même point sans consommation par aperçu '+seed,()=>{
 const fixture=fixtureMurFerrure(seed,true),s=readClochesSession(fixture.raw)!;
 assert.ok(s.arpentage&&s.ferrage);assert.equal(saveClochesSession(s),fixture.raw);const before=saveClochesSession(s);
 assert.equal(ferrureStock(s),1);assert.ok(canPlaceFerrure(s,fixture.point,fixture.orientation).ok);assert.equal(saveClochesSession(s),before);
 const missing=resume(s);missing.world.bag.fibre=0;const bad=saveClochesSession(missing);assert.equal(placeFerrure(missing,fixture.point,fixture.orientation).ok,false);assert.equal(saveClochesSession(missing),bad);
 assert.ok(placeFerrure(s,fixture.point,fixture.orientation).ok);assert.ok(s.arpentage.traits.some(m=>m.region==='shoal'&&m.x===fixture.point.x&&m.z===fixture.point.z));
 assert.ok(s.ferrage.walls.length===1);assert.equal(canPlace(s.world,'mur',fixture.point,fixture.orientation,false,true).why,'Emplacement occupé');count(s);resume(s);
});
// v7s from the actual prior complete voluntary passage journeys, both real final Cité options
// and first refuge preserved (proof f378232, no injected stock or pose). They are 900 bytes each.
for(const seed of [42,233])test('Fours après le dénouement réel Cité, ouvrages et camp conservés au retour '+seed,()=>{
 const raw=readFileSync(new URL('./fixtures/fours-apres-cite-'+seed+'.v7.json',import.meta.url),'utf8'),s=readClochesSession(raw)!;assert.ok(s);assert.equal(saveClochesSession(s),raw);
 const before={cite:structuredClone(s.world.cite),buildings:structuredClone(s.world.buildings),digue:s.world.aulnaieDigue,veille:s.world.veillemerPassage??s.world.veillemerPonton};assert.ok(before.cite);
 sailFoursToGoulet(s);const route=journey(seed);sailFoursBackCloches(s,route);const sites=forgeSites(seed);
 approachFoursPost(s,'latte');assert.ok(interactClochesSession(s).ok);approachFoursPost(s,'prepare');assert.ok(interactClochesSession(s).ok);approachFoursPost(s,'heat');assert.ok(interactClochesSession(s).ok);approachFoursPost(s,'form');assert.ok(interactClochesSession(s).ok);
 const next=resume(s);assert.equal(JSON.parse(saveClochesSession(next)).version,9);assert.equal(JSON.parse(saveClochesSession(next)).cloches.prior,6);assert.equal(ferrureStock(next),1);
 const home=retourFoursRivage({...route,session:next});assert.deepEqual(home.world.cite,before.cite);assert.deepEqual(home.world.buildings,before.buildings);assert.equal(home.world.aulnaieDigue,before.digue);assert.equal(home.world.veillemerPassage??home.world.veillemerPonton,before.veille);assert.equal(home.world.died,0);count(home);resume(home);
});
test('la forge n’autorise ni mer, eau, pente excessive, terrain plat ni empiètement sur le mur',()=>{
 const {raw,point,orientation}=fixtureMurFerrure(42),s=readClochesSession(raw)!;assert.ok(canPlaceFerrure(s,point,orientation).ok);
 const reject=(r:ClochesSession,p:P,a:number)=>{const bytes=saveClochesSession(r);assert.equal(placeFerrure(r,p,a).ok,false);assert.equal(saveClochesSession(r),bytes);};
 // The test copies here are geometry fixtures only, not the proof of the real player path.
 const flat=resume(s);Object.assign(flat.world.player,flat.world.shoal.plateau);const flatP={x:flat.world.player.x+1.6,z:flat.world.player.z};assert.equal(ferrureSupports(flat.world,flatP,0).ok,false);reject(flat,flatP,0);
 const water=resume(s);Object.assign(water.world.player,water.world.chart.docks.shoal.land);const wetP=water.world.chart.docks.shoal.berth;assert.equal(ferrureSupports(water.world,wetP,0).ok,false);reject(water,wetP,0);
 const occupied=resume(s);Object.assign(occupied.world.player,point);reject(occupied,point,orientation);
 const invalid=resume(s);reject(invalid,point,NaN);reject(invalid,point,Infinity);reject(invalid,{x:999,z:999},orientation);
 const steep=resume(s);assert.equal(canPlace(steep.world,'mur',{x:142,z:2},0,false,true).why,'Terrain trop incliné');reject(steep,{x:142,z:2},0);
 const sailing=resume(s);marcher(sailing.world,sailing.world.chart.docks.shoal.land,1.3);assert.ok(interactClochesSession(sailing).ok);assert.ok(atSea(sailing.world));reject(sailing,point,orientation);
 assert.ok(placeFerrure(s,point,orientation).ok);assert.equal(canPlace(s.world,'mur',point,orientation,false,true).ok,false);count(s);
});
test('forge seule et craie seule sont un conflit, non un carnet reprenable, dans les deux ordres',()=>{
 const chalk=fixtureEtapesFours(42,true).latte,forge=fixtureEtapesFours(42,false).abri;
 assert.equal(JSON.parse(chalk).version,8);assert.equal(JSON.parse(forge).version,9);
 assert.ok(readClochesSession(chalk)?.arpentage&&!readClochesSession(chalk)?.ferrage);
 assert.ok(readClochesSession(forge)?.ferrage&&!readClochesSession(forge)?.arpentage);
 const key='duskvarn-v1-1';
 for(const [raw,backup] of [[forge,chalk],[chalk,forge]]){
  const bytes=new Map([[key,raw],[key+'-backup',raw],['duskvarn-v1-2',chalk]]),store={getItem:(k:string)=>bytes.get(k)??null,setItem:(k:string,v:string)=>{bytes.set(k,v);}};
  // Writer from before another copy appeared. Even repeated stale writes must not erase either branch.
  const stale=slotWriter(key,{raw,backup:raw});store.setItem(key+'-backup',backup);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
  try{
   for(let i=0;i<2;i++){
    const found=readCarnet('1',true);assert.equal(found.divergent,true);assert.equal(found.future,false);
    assert.equal(found.state,null);assert.equal(found.session,null);assert.equal(found.selectedRaw,null);assert.equal(found.canRotate(raw),false);assert.equal(found.canRotate(backup),false);
    assert.deepEqual(found.candidates.map(c=>({source:c.source,raw:c.raw,capabilities:c.capabilities})),[
      {source:'primary',raw,capabilities:[raw===forge?'forge':'craie']},{source:'backup',raw:backup,capabilities:[backup===forge?'forge':'craie']}]);
    assert.ok(found.candidates.every(c=>c.label.length>0));assert.equal(stale.write(store,raw,found.canRotate,r=>!!readClochesSession(r)),false);
    assert.equal(bytes.get(key),raw);assert.equal(bytes.get(key+'-backup'),backup);assert.equal(bytes.get('duskvarn-v1-2'),chalk);
   }
   // A historical reader cannot consider the v9 a corrupt file to be repaired from the v8.
   const old=readCarnet('1',false);assert.equal(old.future,true);assert.equal(old.selectedRaw,null);assert.equal(old.state,null);
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});

test('la paire respecte paiement natif depuis casier, retrait refusé indivisible et pad sec',()=>{
 const {raw,point,orientation}=fixtureMurFerrure(42),s=readClochesSession(raw)!;const crate={x:144.5,z:5};assert.ok(place(s.world,'casier',crate,0).ok);const id=s.world.buildings.at(-1)!.id;
 // Unit funding to test the additional native casier, after the actual player path provided the original 3+1.
 s.world.bag.bois=3;s.world.bag.fibre=1;
 for(let i=0;i<3;i++)assert.ok(transferCrate(s.world,id,'bois','deposit').ok);assert.ok(transferCrate(s.world,id,'fibre','deposit').ok);
 const before=saveClochesSession(s);assert.equal(placeFerrure(s,point,orientation).ok,false);assert.equal(saveClochesSession(s),before);assert.ok(canPlaceFerrure(s,point,orientation,true).ok);assert.ok(placeFerrure(s,point,orientation,true).ok);assert.equal(s.world.bag.bois,0);assert.equal(s.world.bag.fibre,0);assert.equal(s.world.buildings.find(b=>b.id===id)?.crate,undefined);assert.equal(ferrureStock(s),0);count(s);
 const wall=s.ferrage!.walls[0];s.world.bag.bois=1_000_000;const full=saveClochesSession(s);assert.equal(manageClochesSession(s,wall,'remove').ok,false);assert.equal(saveClochesSession(s),full);s.world.bag.bois=0;assert.ok(manageClochesSession(s,wall,'remove').ok);assert.equal(ferrureStock(s),1);count(s);
});
test('un carnet v9 ne peut pas attribuer une paire au mauvais ouvrage ou à deux fois le même mur',()=>{
 const {raw,point,orientation}=fixtureMurFerrure(42),s=readClochesSession(raw)!;assert.ok(placeFerrure(s,point,orientation).ok);const saved=JSON.parse(saveClochesSession(s)),f=saved.cloches.ferrage;
 for(const walls of [[saved.buildings[0].id],[...f.walls,...f.walls],['pose-999']]){const bad={...saved,cloches:{...saved.cloches,ferrage:{...f,walls}}};assert.equal(readClochesSession(JSON.stringify(bad)),null);}
 const invalid=structuredClone(saved),wall=invalid.buildings.find((b:{id:string})=>b.id===f.walls[0]);wall.x=s.world.shoal.plateau.x;wall.z=s.world.shoal.plateau.z;assert.equal(readClochesSession(JSON.stringify(invalid)),null);
});

test('corps du four et de l’enclume solides, leurs gestes restent à portée hors du volume',()=>{
 const {session:s}=journey(42),sites=forgeSites(42);walkCloches(s,{x:sites.four.x,z:sites.latte.z-2},.8);walkCloches(s,{x:sites.four.x-1.6,z:sites.four.z},.15);
 for(let i=0;i<60;i++)stepClochesSession(s,1/60,idle,{x:1,z:0});let p=presentationCloches(s)!.player;
 assert.ok(p.x<=sites.four.x-.8-.28+1e-3);assert.ok(dist(p,sites.four)<=1.4);assert.equal(forgeAction(s)?.kind,'heat');
 // The anvil is reachable via the open ground, not by walking through the furnace.
 walkCloches(s,{x:sites.enclume.x,z:sites.enclume.z-1.36},.15);for(let i=0;i<30;i++)stepClochesSession(s,1/60,idle,{x:0,z:1});p=presentationCloches(s)!.player;
 assert.ok(p.z<=sites.enclume.z-.4-.28+1e-3);assert.ok(dist(p,sites.enclume)<=1.4);assert.equal(forgeAction(s)?.kind,'form');
});

test('ancien carnet v7 à l’intérieur de la future forge garde sa pose et peut ressortir sans téléportation',()=>{
 const raw=readFileSync(new URL('./fixtures/fours-ancien-dans-four.v7.json',import.meta.url),'utf8'),s=readClochesSession(raw)!;assert.ok(s);assert.equal(saveClochesSession(s),raw);assert.equal(s.ferrage,undefined);
 const site=forgeSites(42).four,before=presentationCloches(s)!.player;assert.ok(dist(before,site)<.06);
 for(let i=0;i<30;i++)stepClochesSession(s,1/60,idle,{x:-1,z:0});const after=presentationCloches(s)!.player;assert.ok(after.x<site.x-1.08);assert.ok(dist(before,after)>1.3);assert.equal(s.ferrage,undefined);assert.equal(JSON.parse(saveClochesSession(s)).version,7);
});

test('la progression comparable reste reprenable avec le bon secours et ne crée pas de conflit artificiel',()=>{
 const old=fixtureEtapesFours(42,true).latte,newer=fixtureEtapesFours(42,true).abri;
 const key='duskvarn-v1-1';
 for(const [raw,backup] of [[old,newer],[newer,old]]){
  const bytes=new Map([[key,raw],[key+'-backup',backup]]);Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
  try{const found=readCarnet('1',true);assert.equal(found.divergent,false);assert.equal(found.future,false);assert.equal(found.selectedRaw,newer);assert.ok(found.session?.arpentage&&found.session.ferrage);assert.deepEqual(found.candidates,[]);assert.equal(found.canRotate(raw),raw===newer);assert.equal(bytes.get(key),raw);assert.equal(bytes.get(key+'-backup'),backup);}finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
});

test('reprise exacte du carnet de la sortie comparative : deux traces, abri restauré, foyer éteint',()=>{
 const raw=readFileSync(new URL('./fixtures/fours-abri-neutre.v9.json',import.meta.url),'utf8'),s=readClochesSession(raw)!;assert.ok(s);assert.equal(saveClochesSession(s),raw);
 assert.equal(s.arpentage?.traits.length,2);assert.equal(s.ferrage?.rawLeft,2);assert.equal(ferrureStock(s),0);
 assert.equal(s.ferrage?.shelterInstalled,true);assert.equal(s.ferrage?.hearthLit,false);
 assert.equal(s.world.bag.bois,0);assert.equal(s.world.player.hp,100);
 assert.deepEqual(forgeWarmth(s),{covered:true,fire:false});
 assert.equal(forgeAction(s)?.kind,'light');assert.equal(forgeAction(s)?.ready,false);
 refused(s);
});

test('chutes groupées : capacité atomique et ancien stock déjà pris ne réapparaît jamais',()=>{
 const s=readClochesSession(fixtureEtapesFours(42).latte)!;s.world.bag.bois=1_000_000-1;const before=saveClochesSession(s);assert.equal(useForge(s,'latte').ok,false);assert.equal(saveClochesSession(s),before);
 const old=readClochesSession(readFileSync(new URL('./fixtures/fours-abri-neutre.v9.json',import.meta.url),'utf8'))!;const bytes=saveClochesSession(old);approachFoursPost(old,'latte');assert.equal(forgeAction(old),null);const beforeTake=saveClochesSession(old);assert.equal(useForge(old,'latte').ok,false);assert.equal(saveClochesSession(old),beforeTake);assert.equal(old.world.bag.bois,0);assert.equal(JSON.parse(bytes).cloches.ferrage.latteTaken,true);
});
