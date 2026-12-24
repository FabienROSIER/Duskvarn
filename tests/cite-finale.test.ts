import {test} from 'node:test';
import assert from 'node:assert/strict';
import {islandToWorld,newWorld,restore,serialize,step,type P,type State} from '../src/world.ts';

function partie(seed:number){
  const s=newWorld(seed),sign=seed%2===0?1:-1;
  s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
  const w=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z:z*sign});
  Object.assign(s.player,w(41,0),{temp:85});
  return {s,w};
}
function marche(s:State,vers:P){
  for(let i=0;i<800;i++){
    const dx=vers.x-s.player.x,dz=vers.z-s.player.z,d=Math.hypot(dx,dz);
    if(d<.12)return;
    step(s,1/60,{x:dx/d,z:dz/d});
  }
  assert.fail('Terrain infranchissable vers '+JSON.stringify(vers)+' depuis '+JSON.stringify(s.player));
}

for(const seed of [42,233])test('Cité '+seed+' : marcher des toits à la halle et ressortir sans valider le signal ni abaisser le pont',()=>{
  const {s,w}=partie(seed);
  const chemin=[w(41,0),w(41,8.5),w(35,8.5)];
  chemin.slice(1).forEach(p=>marche(s,p));
  const raw=serialize(s),reprise=restore(raw);
  assert.ok(reprise);assert.equal(serialize(reprise),raw);
  assert.equal(JSON.parse(raw).version,5);
  assert.equal(s.aiguillesServiceOpen,undefined);assert.equal(s.aiguillesCitySeen,undefined);
  chemin.slice(0,-1).reverse().forEach(p=>marche(reprise,p));
});

import * as jeu from '../src/world.ts';
for(const seed of [42,233])test('Cité '+seed+' : chantier réversible, des terrasses constructibles seulement après confirmation',()=>{
  const {s,w}=partie(seed);
  const terrain=w(37,13.4),quai=w(41,8.5),service=w(34,8.5),appui=w(42,8.5);
  s.bag.bois=8;s.bag.pierre=6;
  s.buildings.push({id:'pose-1',x:s.spawn.x,z:s.spawn.z,a:0,kind:'porte',doorOpen:true});s.serial=1;
  s.atelier={...jeu.stock(s),bench2:true};s.aiguillesServiceOpen=true;
  marche(s,quai);
  assert.equal(jeu.canPlace(s,'feu',terrain).ok,false);
  marche(s,service);
  assert.equal(jeu.footInteraction(s).kind,'cite-caisson');
  const garder=JSON.parse(serialize(s));
  assert.equal((jeu.act(s) as {ok:boolean}).ok,true);
  assert.equal(JSON.parse(serialize(s)).cite,undefined);
  marche(s,appui);
  assert.equal((jeu.act(s) as {ok:boolean}).ok,true); // Mettre le caisson sur ses appuis, sans encore changer le terrain.
  assert.equal(jeu.canPlace(s,'feu',terrain).ok,false);
  assert.equal(jeu.fixerCaisson(s,'terrasses').ok,false);
  assert.equal(jeu.act(s),'fixer-caisson');
  assert.equal(jeu.fixerCaisson(s,'ponton').ok,false);
  jeu.annulerFixation(s);
  assert.equal(jeu.fixerCaisson(s,'terrasses').ok,false);
  assert.equal(jeu.act(s),'fixer-caisson');
  assert.equal(jeu.fixerCaisson(s,'terrasses').ok,true);
  assert.equal(jeu.fixerCaisson(s,'terrasses').ok,false);
  assert.deepEqual(s.bag,garder.bag);assert.deepEqual(s.buildings,garder.buildings);
  assert.deepEqual(s.cite,{ouvrage:'terrasses'});
  assert.equal(jeu.canPlace(s,'feu',quai).ok,false); // la sortie piétonne reste dégagée
  marche(s,w(39,8.5));marche(s,w(39,13.4));
  assert.equal(jeu.place(s,'feu',terrain,0).ok,true);
  const raw=serialize(s),reprise=restore(raw)!;
  assert.ok(reprise);assert.equal(JSON.parse(raw).version,6);assert.equal(JSON.parse(raw).baseVersion,5);
  assert.deepEqual(reprise.cite,{ouvrage:'terrasses'});assert.equal(serialize(reprise),raw);
  assert.equal(reprise.buildings[0].doorOpen,true);assert.equal(reprise.atelier?.bench2,true);assert.equal(reprise.aiguillesServiceOpen,true);
  assert.equal(reprise.buildings[1].kind,'feu');
  marche(reprise,w(39,8.5));marche(reprise,quai);marche(reprise,w(41,0));
});

function viseEnMer(s:State,vers:P){
  for(let i=0;i<3200;i++){
    const bateau=jeu.boatPose(s),dx=vers.x-bateau.x,dz=vers.z-bateau.z,d=Math.hypot(dx,dz);
    if(d<.6&&Math.abs(bateau.speed)<.5)return;
    const cap=Math.atan2(dx,dz),arc=Math.atan2(Math.sin(cap-bateau.heading),Math.cos(cap-bateau.heading));
    const steer=Math.max(-1,Math.min(1,arc*2.7));
    const throttle=Math.abs(arc)>.66||d<.48?0:Math.min(.88,d/2.5);
    step(s,.06,{x:0,z:0},false,{steer,throttle});
  }
  assert.fail('Navigation bloquée vers '+JSON.stringify(vers)+' depuis '+JSON.stringify(jeu.boatPose(s)));
}
for(const seed of [42,233])test('Cité '+seed+' : le canot navigue vraiment jusqu’au ponton, y est amarré à la reprise puis en repart',()=>{
  const {s,w}=partie(seed);
  marche(s,w(41,8.5));marche(s,w(34,8.5));jeu.act(s);
  marche(s,w(37,8.5));assert.equal((jeu.act(s) as {ok:boolean}).ok,true);
  assert.equal(jeu.act(s),'fixer-caisson');assert.equal(jeu.fixerCaisson(s,'ponton').ok,true);
  assert.equal(jeu.canPlace(s,'feu',w(37,13.4)).ok,false);
  marche(s,w(41,8.5));marche(s,w(41,0));
  // Reprendre à la cale historique, pour isoler le parcours marin de la preuve de sortie à pied.
  Object.assign(s.player,s.chart.docks.shoal.land,{temp:100});
  assert.equal((jeu.act(s) as {ok:boolean}).ok,true);
  assert.equal(jeu.atSea(s),true);
  const berth=w(41,13.3);
  // The northern detour leaves both the Cloches headland and the Aulnaie shoals clear.
  const north=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
  for(const p of [north(-39,0),north(-39,-28),north(49,-28),w(49,13.3),berth])viseEnMer(s,p);
  assert.ok(restore(serialize(s))); // reprise réelle en mer à l’est du cadre historique
  assert.match((jeu.act(s) as {why:string}).why,/ponton de Duskvarn/);
  const raw=serialize(s),reprise=restore(raw)!;
  assert.ok(reprise);assert.equal(serialize(reprise),raw);
  assert.deepEqual(reprise.cite,{ouvrage:'ponton',auPonton:true});
  assert.deepEqual({x:jeu.boatPose(reprise).x,z:jeu.boatPose(reprise).z},berth);
  assert.equal(jeu.atSea(reprise),false);
  marche(reprise,w(41,8.5));marche(reprise,w(41,0));
  marche(reprise,w(41,8.5));marche(reprise,w(41,10.5));
  assert.equal((jeu.act(reprise) as {ok:boolean}).ok,true);
  viseEnMer(reprise,w(49,13.3));
  assert.equal(jeu.atSea(reprise),true);assert.deepEqual(reprise.cite,{ouvrage:'ponton'});
});

for(const seed of [42,233])test('Cité '+seed+' : du pont de service à la halle basse, sans passer par le belvédère ni lire son indice',()=>{
  const {s,w}=partie(seed);
  Object.assign(s.player,w(21,3));
  assert.equal(jeu.footInteraction(s).kind,'service-aiguilles');
  assert.equal((jeu.act(s) as {ok:boolean}).ok,true);
  const chemin=[w(21,3),w(36.8,3),w(36.8,8.5),w(34,8.5)];
  chemin.slice(1).forEach(p=>marche(s,p));
  assert.equal(jeu.footInteraction(s).kind,'cite-caisson');
  assert.equal(s.aiguillesCitySeen,undefined);
  chemin.slice(0,-1).reverse().forEach(p=>marche(s,p));
});

import {archipelagoSheet} from '../src/carnet.ts';
test('la destination de fin est retrouvable sur la carte, sans renommer ni recalculer la liaison historique',()=>{
  const {s,w}=partie(42);
  const original=archipelagoSheet(s)!;
  assert.equal(original.marks.some(m=>m.id==='cite'),false);
  s.aiguillesCitySeen=true;
  const connue=archipelagoSheet(s)!;
  assert.equal(connue.marks.find(m=>m.id==='cite')?.label,'Duskvarn');
  s.cite={ouvrage:'ponton'};
  Object.assign(s.player,w(41,10.5));
  const achevee=archipelagoSheet(s)!;
  assert.equal(achevee.marks.find(m=>m.id==='cite')?.label,'Ponton de Duskvarn');
  assert.deepEqual(achevee.route,original.route);
  assert.deepEqual(achevee.alternative,original.alternative);
  assert.match(jeu.objective(s),/Duskvarn.*ponton/);
});

for(const seed of [42,233])test('P1a : jardin définitif seulement, plancher porteur facultatif et sortie du quai préservée '+seed,()=>{
 const {s,w}=partie(seed);s.atelier={...jeu.stock(s),bench2:true};s.bag={bois:12,pierre:8,fibre:4,baies:0};
 s.aiguillesServiceOpen=true;
 const garden=w(37,13.7),quai=w(41,8.5);
 marche(s,quai);assert.equal(jeu.canPlace(s,'caillebotis',garden,0).ok,false);
 marche(s,w(34,8.5));assert.equal((jeu.act(s) as {ok:boolean}).ok,true);
 marche(s,w(42,8.5));assert.equal((jeu.act(s) as {ok:boolean}).ok,true);assert.equal(jeu.act(s),'fixer-caisson');
 assert.equal(jeu.fixerCaisson(s,'terrasses').ok,true);marche(s,w(39,8.5));marche(s,w(39,13.7));
 // Old cosmetic board still legal by its historic center test, but cannot
 // turn into a walk-support crossing the garden's protected boundary.
 const edge=w(39.9,13.7);marche(s,w(38,13.7));
 assert.equal(jeu.place(s,'caillebotis',edge,0).ok,true);
 const edgeId=s.buildings.at(-1)!.id,edgeRaw=serialize(s);
 assert.equal(jeu.setFloorBearing(s,edgeId,true).ok,false);assert.equal(serialize(s),edgeRaw);
 const forged=JSON.parse(edgeRaw);forged.requires=['construction-floor-support.v1'];forged.buildings.at(-1).floorBearing=true;
 assert.equal(restore(JSON.stringify(forged)),null);
 assert.equal(jeu.manage(s,edgeId,'remove').ok,true);marche(s,w(39,13.7));
 const initial={...s.bag};assert.equal(jeu.place(s,'caillebotis',garden,0).ok,true);
 const f=s.buildings.at(-1)!;
 assert.equal(jeu.setFloorBearing(s,f.id,true).ok,true,'une dalle sur le jardin achevé doit être activable');
 assert.equal(jeu.place(s,'casier',garden,0,false,false,{kind:'floor',ids:[f.id]}).ok,true);
 assert.deepEqual(s.bag,{...initial,bois:initial.bois-6,pierre:initial.pierre-1,fibre:initial.fibre-1});
 assert.equal(jeu.canPlace(s,'caillebotis',quai,0).ok,false);
 const revived=restore(serialize(s))!;assert.ok(revived);
 marche(revived,w(39,8.5));marche(revived,quai);marche(revived,w(41,0));
});
