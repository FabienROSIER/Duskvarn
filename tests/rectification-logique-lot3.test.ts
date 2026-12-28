import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/world.ts';
import {canotAssetBarrier,canotEmbarkBarrier} from '../src/canot-display.ts';
import {marcher,bouche,hacheEtMateriaux} from './premiere-nuit-fixture.ts';

function trace(s:W.State,goal:W.P,range:number,points:W.P[]){let stuck=0,shift=0,side=1;for(let i=0;i<650;i++){const gap=W.dist(s.player,goal);if(gap<=range)return;if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}if(stuck===0&&i%20===0)shift*=.36;const a=shift+Math.atan2(goal.x-s.player.x,goal.z-s.player.z);W.step(s,1/30,{x:Math.sin(a),z:Math.cos(a)});if(W.dist(s.player,points.at(-1)!)>=1.5)points.push({x:s.player.x,z:s.player.z});stuck=W.dist(s.player,goal)<gap-.008?Math.max(0,stuck-1):stuck+1;}assert.fail('Trajet bloqué '+JSON.stringify(goal));}
for(const seed of [42,233])test('L04 : la toile récupérée à pied ne protège que réellement tendue au refuge, graine '+seed,()=>{
 let s=W.newWorld(seed);marcher(s,bouche(s),.4);const path=[{x:s.player.x,z:s.player.z}];for(const p of [{x:s.shelter.x+10,z:s.shelter.z+12},{x:22,z:-9},s.chart.docks.home.land])trace(s,p,1,path);
 assert.equal(W.footInteraction(s).kind,'sailcloth');const stock={...s.bag},serial=s.serial;assert.ok(W.choose(s,'toit').ok);assert.equal(s.buildings.length,0,'la toile ne doit pas apparaître au refuge depuis le quai');assert.equal(s.serial,serial);assert.deepEqual(s.bag,stock);assert.equal(s.sailCarried,true);assert.equal(W.choose(s,'treuil').ok,false);
 const raw=W.serialize(s);s=W.restore(raw)!;assert.equal(W.serialize(s),raw);assert.equal(W.installSail(s).ok,false);assert.equal(W.serialize(s),raw);for(const p of path.reverse())marcher(s,p,.25);marcher(s,{x:s.shelter.x,z:s.shelter.z+3.3},.24);assert.equal(s.player.hp,100);assert.equal(s.died,0);assert.equal(W.warmth(s).covered,false);assert.equal(W.footInteraction(s).kind,'install-sail');assert.ok(W.footActionReady(s,W.footInteraction(s)));
 const r=W.act(s);assert.ok(typeof r!=='string'&&r.ok,JSON.stringify(r));assert.equal(s.sailCarried,undefined);assert.equal(s.serial,serial+1);assert.deepEqual(s.bag,stock);assert.deepEqual(s.buildings,[{id:'pose-'+s.serial,kind:'toit',x:s.shelter.x,z:s.shelter.z,a:0}]);assert.equal(W.serialize(W.restore(W.serialize(s))!),W.serialize(s));const installed=W.serialize(s);assert.equal(W.installSail(s).ok,false);assert.equal(W.serialize(s),installed);marcher(s,s.shelter,1.1);assert.ok(W.warmth(s).covered);assert.ok(W.manage(s,s.buildings[0].id,'remove').ok);assert.deepEqual(s.bag,stock);const removed=W.serialize(s);s=W.restore(removed)!;assert.equal(W.serialize(s),removed);assert.equal(s.sailCarried,undefined);assert.equal(W.installSail(s).ok,false);assert.equal(s.choice,'toit');
});
test('NEO02 : conseil de survie naturel, choix de voile ou caisse réellement accessible avant la nuit, avec ou sans hache',()=>{
 for(const s of [W.newWorld(42),hacheEtMateriaux()]){
  assert.equal(W.objective(s),'La nuit sera froide. Un feu à l’abri aide à tenir.');
  assert.equal(W.firstNightPreparation(s),'voile');
  assert.equal(W.navigationUnlocked(s),false);
  assert.equal(W.sailclothNearby(s),false,'ne pas présenter la voile comme un geste disponible au départ');
  marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
  assert.ok(W.sailclothNearby(s));assert.equal(W.footInteraction(s).kind,'sailcloth');assert.ok(W.footActionReady(s,W.footInteraction(s)));
  const raw=W.serialize(s),bag={...s.bag};assert.equal(W.act(s),'voile');assert.equal(W.serialize(s),raw,'l’ouverture du choix ne paie rien');
  const roof=W.restore(raw)!,haul=W.restore(raw)!;
  assert.ok(W.choose(roof,'toit').ok);assert.equal(roof.sailCarried,true);assert.equal(roof.buildings.length,s.buildings.length);assert.deepEqual(roof.bag,bag);
  assert.ok(W.choose(haul,'treuil').ok);assert.equal(haul.cargo,'enRoute');assert.deepEqual(haul.bag,bag);
 }
});
test('L03 : près du quai canot pré-aube ne bloque jamais les gestes de terre ni le choix',()=>{const s=W.newWorld(42);Object.assign(s.player,s.rack);assert.equal(W.navigationUnlocked(s),false);assert.equal(W.footInteraction(s).kind,'sailcloth');assert.equal(canotAssetBarrier({world:s},false),false);assert.equal(canotEmbarkBarrier({world:s},false),false);assert.equal(W.choosePassage(s,'chenal').ok,false);});
test('L03 : le vrai canot est demandé au quai même avant l’aube sans révéler la destination',()=>{const s=W.newWorld(233);assert.equal(W.canotDisplayExpected(s),false);Object.assign(s.player,s.rack);assert.equal(W.canotDisplayExpected(s),true);assert.equal(W.navigationUnlocked(s),false);});

import {readFileSync} from 'node:fs';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {readCarnetBytes} from '../src/carnets-accueil.ts';
const token=W.REFUGE_SAIL_CARRY_CAPABILITY;
test('L04 : carnet intermédiaire strict, aucun marker fantôme ni seconde voile',()=>{
 const s=W.newWorld(42);Object.assign(s.player,s.rack);assert.ok(W.choose(s,'toit').ok);const raw=W.serialize(s),j=JSON.parse(raw);assert.equal(j.version,6);assert.deepEqual(j.requires,[token]);assert.equal(j.sailCarried,true);assert.equal(W.serialize(W.restore(raw)!),raw);
 for(const f of [(d:any)=>delete d.sailCarried,(d:any)=>delete d.requires,(d:any)=>d.sailCarried=false,(d:any)=>d.requires.push(token),(d:any)=>d.choice='treuil',(d:any)=>d.cargo='pris',(d:any)=>{d.serial++;d.buildings.push({id:'pose-'+d.serial,kind:'toit',...s.shelter,a:0})},(d:any)=>{d.version=1;delete d.baseVersion;}]){const bad=JSON.parse(raw);f(bad);assert.equal(W.restore(JSON.stringify(bad)),null);}
 const read=readCarnetBytes({raw,backup:W.serialize(W.newWorld(42))},true);assert.equal(read.selectedRaw,raw);assert.equal(read.state?.sailCarried,true);
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)test('L04 : composition réelle du carnet de voyage v'+version,()=>{
 const old=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(old)!;assert.equal(saveClochesSession(session),old);
 // The historical voyage did not use the sail; prepare the same legitimate
 // pending marker on the home world snapshot, while preserving the real excursion.
 const w=session.world;w.choice='toit';w.cargo='absent';w.sailCarried=true;assert.ok(!w.buildings.some(b=>b.kind==='toit'&&!b.roofPaid&&b.x===w.shelter.x&&b.z===w.shelter.z&&b.a===0));
 const raw=saveClochesSession(session),j=JSON.parse(raw);assert.equal(j.version,version);assert.equal(j.requires.at(-1),token);assert.equal(j.cloches.prior,6);const restored=readClochesSession(raw)!;assert.ok(restored);assert.equal(restored.world.sailCarried,true);assert.equal(saveClochesSession(restored),raw);
 for(const f of [(d:any)=>delete d.sailCarried,(d:any)=>d.requires.pop(),(d:any)=>d.requires.push(token),(d:any)=>d.choice='treuil']){const bad=JSON.parse(raw);f(bad);assert.equal(readClochesSession(JSON.stringify(bad)),null);}
});
test('L04 : ancien toit démonté jamais reconstitué et toit payé compatible, thermique au-delà de roche naturelle',()=>{
 const s=W.newWorld(42);s.t=650;s.bag={bois:20,pierre:20,fibre:20,baies:0};Object.assign(s.player,s.rack);assert.ok(W.choose(s,'toit').ok);
 const fire={x:s.shelter.x,z:s.shelter.z+2.25};Object.assign(s.player,{x:fire.x,z:fire.z+2.4});assert.ok(W.place(s,'feu',fire,0).ok);assert.equal(W.hearthBurns(s,fire),false);Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+3.3});assert.ok(W.installSail(s).ok);assert.equal(W.hearthBurns(s,fire),true);
 const roof=s.buildings.at(-1)!;Object.assign(s.player,s.shelter);W.discover(s);assert.ok(W.manage(s,roof.id,'remove').ok);const raw=W.serialize(s),old=W.restore(raw)!;assert.equal(W.serialize(old),raw);assert.equal(old.sailCarried,undefined);assert.equal(W.installSail(old).ok,false);assert.ok(W.place(old,'toit',old.shelter,0).ok);assert.equal(old.buildings.at(-1)?.roofPaid,true);
});
import {matinSansHache} from './cap-camp-fixture.ts';
test('L04 : la toile traverse réellement le Goulet et revient sans déblocage ni perte',()=>{
 let s=matinSansHache(42);marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
 assert.ok(W.choose(s,'toit').ok);const serial=s.serial,bag={...s.bag};assert.ok(W.choosePassage(s,'chenal').ok);
 const action=()=>{const r=W.act(s);assert.ok(typeof r!=='string'&&r.ok,JSON.stringify(r));};
 const checkpoint=()=>{const raw=W.serialize(s);const next=W.restore(raw)!;assert.ok(next);assert.equal(W.serialize(next),raw);assert.equal(next.sailCarried,true);s=next;};
 for(const wanted of ['shoal','home']){action();assert.ok(W.atSea(s));checkpoint();let arrived=false;for(let i=0;i<4600;i++){const v=W.voyageStatus(s),b=W.boatPose(s);if(v.action==='dock'){action();arrived=true;break;}const angle=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(angle),Math.cos(angle)),gap=W.dist(b,v.target);W.step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});if(i===300)checkpoint();}assert.ok(arrived,'vraie cale');assert.equal(s.region,wanted);checkpoint();assert.equal(W.installSail(s).ok,false);}
 assert.equal(s.serial,serial);assert.deepEqual(s.bag,bag);assert.equal(s.sailCarried,true);assert.equal(s.died,0);
});
test('L04 : portée proche mais derrière la roche, aucun changement avant entrée accessible',()=>{
 for(const seed of [42,233]){const s=W.newWorld(seed);Object.assign(s.player,s.rack);assert.ok(W.choose(s,'toit').ok);Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z-3.5});W.discover(s);assert.ok(W.dist(s.player,s.shelter)<4);assert.match(W.installSailBlocker(s)!,/entrée/);const raw=W.serialize(s);assert.equal(W.installSail(s).ok,false);assert.equal(W.serialize(s),raw);Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+3.3});assert.ok(W.installSail(s).ok);}
});
