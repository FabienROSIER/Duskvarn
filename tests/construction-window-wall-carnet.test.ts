import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as g from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {PONTON_AULNAIE,VEILLEMER_CORDAGE} from '../src/aulnaie.ts';
import {futureClochesSession,readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {arriverAuGoulet} from './cale-contrepoids-fixture.ts';
import {readCarnet} from '../src/carnets-accueil.ts';

const WINDOW='fenetre' as g.Build, CAP='construction-window-wall.v1';
function stand(s:g.State,p:g.P){Object.assign(s.player,p);g.discover(s);}
function addFixture(s:g.State,kind:g.Build,p:g.P,a=0){
 const b={id:'pose-'+ ++s.serial,kind,x:p.x,z:p.z,a};
 s.buildings.push(b);return b;
}
function materials(s:g.State){s.bag={bois:100,pierre:100,fibre:100,baies:0};}
function paid(s:g.State,p:g.P,a=0){
 const native=g.canPlace(s,'porte',p,a);
 assert.ok(native.ok,'valid reference door spot: '+native.why);
 const r=g.place(s,WINDOW,p,a);assert.ok(r.ok,r.why);return s.buildings.at(-1)!;
}
function camp(){
 const s=g.newWorld(42);materials(s);
 assert.ok(g.place(s,'etabli',{x:s.spawn.x,z:s.spawn.z-3},0).ok);
 return {s,p:{x:s.spawn.x,z:s.spawn.z+2.2}};
}
function bad(raw:string,fn:(j:any)=>void){
 const j=JSON.parse(raw);fn(j);assert.equal(g.restore(JSON.stringify(j)),null);
}
function rejectLike(s:g.State,p:g.P,a:number,why:string){
 assert.deepEqual(g.canPlace(s,'porte',p,a),{ok:false,why},'old native rule proves positive fixture');
 const before=g.serialize(s);
 assert.deepEqual(g.canPlace(s,WINDOW,p,a),{ok:false,why});
 assert.equal(g.place(s,WINDOW,p,a).ok,false);assert.equal(g.serialize(s),before);
}
function boundedSite(s:g.State,centre:g.P,why:string,radius=3.0){
 // Locate the exact existing gate on generated terrain; never make a fake flat
 // terrain or force a rejection. A missing fixture is an explicit test failure.
 for(let x=-radius;x<=radius;x+=.5)for(let z=-radius;z<=radius;z+=.5)for(const a of [0,Math.PI/4,Math.PI/2]){
  const p={x:centre.x+x,z:centre.z+z};
  if(g.canPlace(s,'porte',p,a).why===why)return {p,a};
 }
 assert.fail('native reference fixture not found: '+why);
}

test('fenêtre I seule : nouveau carnet v6 strict sans exiger la porte ni établi II',()=>{
 const {s,p}=camp(),old=g.serialize(s);
 assert.equal(JSON.parse(old).requires,undefined);assert.equal(g.serialize(g.restore(old)!),old);
 const b=paid(s,p,Math.PI/4),raw=g.serialize(s),j=JSON.parse(raw);
 assert.equal(j.version,6);assert.deepEqual(j.requires,[CAP]);
 assert.equal(g.futureCarnet(raw),false);
 const restored=g.restore(raw);assert.ok(restored);assert.equal(g.serialize(restored),raw);assert.deepEqual(restored.buildings.at(-1),b);
 assert.equal(restored.atelier?.bench2,undefined);
 for(const requires of [undefined,[],[CAP,CAP]])bad(raw,d=>{d.requires=requires;});
 bad(raw,d=>{d.buildings=d.buildings.filter((x:g.Building)=>x.id!==b.id);});
 bad(raw,d=>{d.buildings.at(-1).kind='inconnu';});
 for(const props of [{doorOpen:true},{braced:true},{improved:true},{roofPaid:true},{angleSol:90},{floorBearing:true},{support:{floors:['pose-1']}},{crate:{bois:1,pierre:0,fibre:0}},{batch:{job:'sciage',start:0}}])
  bad(raw,d=>Object.assign(d.buildings.at(-1),props));
 // Removal must consume just the capability belonging to that last module.
 const bag={...restored.bag};assert.ok(g.manage(restored,b.id,'remove').ok);
 assert.deepEqual(restored.bag,{...bag,bois:bag.bois+4,fibre:bag.fibre+1});
 assert.equal(JSON.parse(g.serialize(restored)).requires,undefined);
 assert.ok(g.restore(g.serialize(restored)));
});
test('fenêtre I : ancien carnet sans module reste byte à byte identique',()=>{
 for(const seed of [42,118,233]){
  const s=g.newWorld(seed);g.discover(s);const raw=g.serialize(s);
  assert.equal(g.serialize(g.restore(raw)!),raw);
  assert.equal(JSON.parse(raw).requires,undefined);
 }
 const old=readFileSync(new URL('./fixtures/bac-halte-233.v5.json',import.meta.url),'utf8').trim();
 assert.equal(g.serialize(g.restore(old)!),old);
});
for(const [version,file] of [[7,'fours-ancien-dans-four.v7.json'],[8,'cloches-retour-neutre.v8.json'],[9,'fours-abri-neutre.v9.json']] as const)
test('fenêtre I : capacité additive dans carnet annexé v'+version+' sans altération des annexes',()=>{
 const before=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8');
 const session=readClochesSession(before);assert.ok(session);assert.equal(saveClochesSession(session),before);
 // Existing historical world fixtures may be on excursion. Add the previously
 // paid Rivage module to its persistent world, not a fictional excursion placement.
 const s=session.world,window=addFixture(s,WINDOW,{x:s.spawn.x,z:s.spawn.z+2.2});
 const raw=saveClochesSession(session),j=JSON.parse(raw);
 assert.equal(j.version,version);assert.equal(j.cloches.prior,6);assert.equal(j.requires.at(-1),CAP);
 assert.deepEqual({...j.cloches,prior:JSON.parse(before).cloches.prior},JSON.parse(before).cloches);
 assert.equal(futureClochesSession(raw),false);
 const resumed=readClochesSession(raw);assert.ok(resumed);assert.equal(saveClochesSession(resumed),raw);
 assert.deepEqual(resumed.world.buildings.at(-1),window);
 for(const requires of [j.requires.filter((v:string)=>v!==CAP),[...j.requires,CAP],[...j.requires].reverse()]){
  assert.equal(readClochesSession(JSON.stringify({...j,requires})),null);
 }
 const orphan={...j,buildings:j.buildings.filter((b:g.Building)=>b.id!==window.id)};
 assert.equal(readClochesSession(JSON.stringify(orphan)),null);
 if(version===9){const forged=JSON.parse(raw);forged.cloches.ferrage.walls.push(window.id);assert.equal(readClochesSession(JSON.stringify(forged)),null);}
});
test('fenêtre I : le module et les capacités J2/J3 restent indépendants et canoniques',()=>{
 const s=g.newWorld(233),pose={x:-18.5,z:9,a:3*Math.PI/2};materials(s);
 s.atelier={...g.stock(s),bench2:true,planche:20,corde:20};
 stand(s,worldPoint(pose,0,-2.65));assert.ok(g.placeJ2Kit(s,pose).ok);
 const id=s.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(s,id).ok);
 stand(s,worldPoint(pose,1.35,.75));assert.ok(g.attachJ3Extension(s,id).ok);
 // Existing J2/J3 source fixture above; isolate save codec with dry Rivage module
 // away from it. Window actual placement/refund separately tested in native file.
 const b=addFixture(s,WINDOW,{x:-25,z:18},Math.PI);
 const raw=g.serialize(s),j=JSON.parse(raw);
 assert.deepEqual(j.requires,[g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY,CAP]);
 const restored=g.restore(raw);assert.ok(restored);assert.equal(g.serialize(restored),raw);
 assert.deepEqual(restored.j2,s.j2);assert.deepEqual(restored.buildings.at(-1),b);
 for(const cap of j.requires)bad(raw,d=>{d.requires=d.requires.filter((v:string)=>v!==cap);});
 bad(raw,d=>d.requires.reverse());bad(raw,d=>d.requires.push(CAP));
 stand(restored,{x:b.x,z:b.z-1.6});assert.ok(g.manage(restored,b.id,'remove').ok);
 assert.deepEqual(JSON.parse(g.serialize(restored)).requires,[g.CONSTRUCTION_J2_CAPABILITY,g.CONSTRUCTION_J3_CAPABILITY]);
 assert.deepEqual(restored.j2,s.j2);
});
test('fenêtre I : les refus terrain sec/pente/pieds reprennent ceux de la paroi native',()=>{
 const remaining=new Set(['Sol trop près de l’eau','Terrain trop incliné','Un pied du mur ne touche pas le sol']);
 // Reference scan stays bounded around existing landmarks and tests no invented
 // fake terrain. Each distinct native gate must be observed before comparison.
 outer:for(const seed of [42,118,233,0]){
  for(const key of ['rack','ruins','spawn'] as const){
   const s=g.newWorld(seed);materials(s);const centre=s[key];
   stand(s,{x:centre.x,z:centre.z-2.6});
   addFixture(s,'etabli',{x:s.player.x-2.8,z:s.player.z});
   for(let x=-4;x<=4;x+=.5)for(let z=-4;z<=4;z+=.5)for(const a of [0,Math.PI/4,Math.PI/2]){
    const p={x:centre.x+x,z:centre.z+z},why=g.canPlace(s,'porte',p,a).why;
    if(!remaining.has(why))continue;
    rejectLike(s,p,a,why);remaining.delete(why);
    if(!remaining.size)break outer;
   }
  }
 }
 assert.deepEqual([...remaining],[],'missing generated terrain gate fixture');
});
test('fenêtre I : palier J2 réellement construit, interdit de condamner son emprise',()=>{
 const s=g.newWorld(233),pose={x:-25,z:18,a:Math.PI};materials(s);
 s.atelier={...g.stock(s),bench2:true,planche:20,corde:20};
 stand(s,worldPoint(pose,0,-2.65));
 assert.ok(g.placeJ2Kit(s,pose).ok);assert.ok(g.attachJ2Ramp(s,s.j2!.kits[0].id).ok);
 addFixture(s,'etabli',{x:s.player.x-2.8,z:s.player.z});
 const why='Laisse le palier et son accès dégagés.',{p,a}=boundedSite(s,pose,why,2);
 rejectLike(s,p,a,why);
});
test('fenêtre I : dernière approche du casier porté, refus natif et retrait intact',()=>{
 // Real geometry from construction-j2-cumul.test.ts (last east approach).
 const s=g.newWorld(42),p={x:-21,z:6.5};materials(s);s.atelier={...g.stock(s),bench2:true};
 stand(s,{x:p.x+2.4,z:p.z+2.4});
 assert.ok(g.place(s,'caillebotis',p,0).ok);
 assert.ok(g.place(s,'casier',p,0,false,false,{kind:'floor',ids:['pose-1']}).ok);
 assert.ok(g.transferCrate(s,'pose-2','bois','deposit').ok);
 for(const w of [{x:p.x,z:p.z-1.3,a:0},{x:p.x,z:p.z+1.3,a:0},{x:p.x-1.3,z:p.z,a:Math.PI/2}])
  assert.ok(g.place(s,'mur',w,w.a).ok);
 addFixture(s,'etabli',{x:p.x+4,z:p.z+2.4});
 stand(s,{x:p.x+2,z:p.z});
 const withAccess=g.restore(g.serialize(s));assert.ok(withAccess);assert.ok(g.withdrawCrate(withAccess,'pose-2').ok);
 stand(s,{x:p.x+2.4,z:p.z+2.4});
 const east={x:p.x+1.3,z:p.z},a=Math.PI/2,why='Laisse un accès praticable au casier.';
 // Door can be deliberately reopened; use the full non-traversable wall as oracle
 // for the final approach, not the door.
 assert.deepEqual(g.canPlace(s,'mur',east,a),{ok:false,why});
 const before=g.serialize(s);assert.deepEqual(g.canPlace(s,WINDOW,east,a),{ok:false,why});
 assert.equal(g.place(s,WINDOW,east,a).ok,false);assert.equal(g.serialize(s),before);
 stand(s,{x:p.x+2,z:p.z});assert.ok(g.withdrawCrate(s,'pose-2').ok);
});
test('fenêtre I : Goulet atteint par navigation native, cale et crête non condamnées; Rembarquer reste possible',()=>{
 const s=arriverAuGoulet();materials(s);const landing={x:s.player.x,z:s.player.z};
 addFixture(s,'etabli',{x:landing.x-2.8,z:landing.z});
 const why='Garde la cale dégagée.',{p,a}=boundedSite(s,s.chart.docks.shoal.land,why);
 assert.equal(g.footInteraction(s).label,'Rembarquer');const objective=g.objective(s);
 rejectLike(s,p,a,why);assert.equal(g.objective(s),objective);assert.equal(g.footInteraction(s).label,'Rembarquer');
 const crest=structuredClone(s),q=g.worldPatelleSite(crest).origin;
 stand(crest,{x:q.x,z:q.z+3});addFixture(crest,'etabli',{x:crest.player.x-2.8,z:crest.player.z});
 const reliefWhy='Laisse la crête et son vestige dégagés.',relief=boundedSite(crest,q,reliefWhy);
 rejectLike(crest,relief.p,relief.a,reliefWhy);
 assert.equal(g.footInteraction(s).label,'Rembarquer');const depart=g.act(s);assert.ok(depart!=='voile'&&depart.ok);assert.ok(g.atSea(s));
});
test('fenêtre I : écran au vent absent au Goulet, témoin mur plein positif et carnet de mission conservé',()=>{
 const s=arriverAuGoulet();materials(s);s.t=Math.floor(s.t/900)*900+650;
 const centre=s.shoal.lee;
 let found:{trial:g.State,p:g.P}|undefined;
 outer:for(let x=-5;x<=5;x+=1)for(let z=-5;z<=5;z+=1){
  const trial=structuredClone(s),p={x:centre.x+x,z:centre.z+z};
  stand(trial,{x:p.x,z:p.z+1.9});
  addFixture(trial,'etabli',{x:trial.player.x+2.8,z:trial.player.z});
  if(g.shoalWindShelter(trial)!==null||!g.canPlace(trial,'porte',p,0).ok)continue;
  const control=structuredClone(trial);
  if(g.place(control,'mur',p,0).ok&&g.shoalWindShelter(control)==='mur'){found={trial,p};break outer;}
 }
 assert.ok(found,'generated site with real wind-blocking wall reference');
 const {trial,p}=found;
 const objective=g.objective(trial),route=g.worldCableGuidance(trial);
 paid(trial,p);
 assert.equal(g.shoalWindShelter(trial),null);
 assert.equal(g.objective(trial),objective);assert.deepEqual(g.worldCableGuidance(trial),route);
});

test('fenêtre I : angle, casier porteur, auvent et lot natifs gardent leurs capacités sans réordonner les précédentes',()=>{
 const s=g.newWorld(42),F={x:-16.5,z:3.5},C={x:-26.5,z:21},SAW={x:-26.5,z:20.55},T={x:-35,z:4,angleSol:90};materials(s);
 s.atelier={...g.stock(s),bench2:true,planche:20,corde:20};
 stand(s,{x:F.x,z:F.z-2});assert.ok(g.place(s,'caillebotis',F,0).ok);
 assert.ok(g.place(s,'casier',F,0,false,false,{kind:'floor',ids:[s.buildings.at(-1)!.id]}).ok);
 stand(s,{x:C.x,z:C.z+2.7});assert.ok(g.place(s,'auvent',C,0).ok);assert.ok(g.place(s,'scierie',SAW,0).ok);
 const saw=s.buildings.at(-1)!;
 assert.ok(g.manage(s,saw.id,'sciage').ok);assert.equal(saw.batch?.covered,true);
 stand(s,{x:T.x,z:T.z-2});assert.ok(g.place(s,'caillebotis',T,0).ok);
 const old=g.serialize(s),oldTokens=JSON.parse(old).requires;
 assert.equal(g.serialize(g.restore(old)!),old);
 const b=addFixture(s,WINDOW,{x:s.spawn.x,z:s.spawn.z+2.2});
 const raw=g.serialize(s),j=JSON.parse(raw);
 assert.deepEqual(j.requires,[...oldTokens,CAP]);
 const restored=g.restore(raw);assert.ok(restored);assert.equal(g.serialize(restored),raw);assert.deepEqual(restored.buildings,s.buildings);
 for(const cap of j.requires)bad(raw,d=>{d.requires=d.requires.filter((v:string)=>v!==cap);});
 bad(raw,d=>d.requires.reverse());
 stand(restored,{x:b.x,z:b.z-1.6});assert.ok(g.manage(restored,b.id,'remove').ok);
 assert.deepEqual(JSON.parse(g.serialize(restored)).requires,oldTokens);
});

test('LAB natif sans modèle : les deux copies de carnet fenêtre restent intègres, jeu et rotation interdits',()=>{
 const {s,p}=camp(),old=g.serialize(s);paid(s,p);const raw=g.serialize(s);
 assert.ok(g.restore(raw)); // Native codec knows I, the playable application cannot yet represent it.
 const key='duskvarn-v1-1';
 for(const [primary,backup] of [[raw,old],[old,raw]]){
  const bytes=new Map([[key,primary],[key+'-backup',backup]]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
  try{
   for(const withCloches of [false,true]){
    const entry=readCarnet('1',withCloches);
    assert.equal(entry.future,true);assert.equal(entry.state,null);assert.equal(entry.selectedRaw,null);
    assert.equal(entry.canRotate(old),false);assert.equal(entry.canRotate(raw),false);
    assert.equal(bytes.get(key),primary);assert.equal(bytes.get(key+'-backup'),backup);
   }
  }finally{Reflect.deleteProperty(globalThis,'localStorage');}
 }
 for(const file of ['fours-ancien-dans-four.v7.json','cloches-retour-neutre.v8.json','fours-abri-neutre.v9.json']){
  const legacy=readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'),session=readClochesSession(legacy)!;
  assert.ok(session);addFixture(session.world,WINDOW,{x:session.world.spawn.x,z:session.world.spawn.z+2.2});
  const future=saveClochesSession(session);assert.equal(saveClochesSession(readClochesSession(future)!),future);
  for(const [primary,backup] of [[future,legacy],[legacy,future]]){
   const bytes=new Map([[key,primary],[key+'-backup',backup]]);
   Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>bytes.get(k)??null}});
   try{
    const entry=readCarnet('1',true);assert.equal(entry.future,true);assert.equal(entry.state,null);
    assert.equal(entry.selectedRaw,null);assert.equal(entry.canRotate(legacy),false);assert.equal(entry.canRotate(future),false);
    assert.equal(bytes.get(key),primary);assert.equal(bytes.get(key+'-backup'),backup);
   }finally{Reflect.deleteProperty(globalThis,'localStorage');}
  }
 }
});
test('fenêtre I : le codec refuse un ouvrage aux pieds noyés et un identifiant non attribué',()=>{
 const {s,p}=camp();paid(s,p);const raw=g.serialize(s);
 const wet={x:64.2095393460013,z:10.921798409555969}; // measured native rack rejection on seed42
 bad(raw,d=>Object.assign(d.buildings.at(-1),wet));
 bad(raw,d=>{d.buildings.at(-1).id='pose-999';});
 bad(raw,d=>{d.buildings.at(-1).id='pose-0';});
});

function shoalFixture(seed:number){
 const s=g.newWorld(seed);s.t=1100;s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;s.region='shoal';
 s.nav={mode:'moored',version:1,dock:'shoal'};materials(s);return s;
}
test('fenêtre I : chantier Cité et ponton Aulnaie natifs demeurent réservés, choix sans altération',()=>{
 const s=shoalFixture(42),w=(x:number,z:number)=>g.islandToWorld(42,'shoal',{x,z});
 stand(s,w(41,8.5));rejectLike(s,w(37,13.4),0,'Laisse libres le chantier et le quai haut.');
 stand(s,w(VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z));
 assert.equal(g.footInteraction(s).kind,'veillemer-ponton');assert.equal(g.act(s),'fixer-claie');const decision=g.fixerClaie(s,'ponton');assert.ok(decision.ok);assert.equal(s.veillemerPonton,true);
 const land=w(PONTON_AULNAIE.land.x,PONTON_AULNAIE.land.z);
 stand(s,{x:land.x,z:land.z-2.6});addFixture(s,'etabli',{x:s.player.x-2.8,z:s.player.z});
 const why='Laisse la sortie du ponton de l’Aulnaie dégagée.',{p,a}=boundedSite(s,land,why);
 rejectLike(s,p,a,why);assert.equal(s.veillemerPonton,true);
});
test('fenêtre I : contrepoids réellement soulevé et reposé, levier et bloc restent dégagés',()=>{
 const s=shoalFixture(233),site=g.worldCarreletStatus(s)!.site;
 stand(s,site.block);assert.ok(g.useCarrelet(s,'lift').ok);assert.ok(g.useCarrelet(s,'set-down').ok);
 const status=g.worldCarreletStatus(s)!;assert.equal(status.phase,'ground');assert.ok(status.blockAt);
 for(const [q,why] of [[status.site.lever,'Laisse l’accès au levier du carrelet.'],[status.blockAt,'Laisse l’accès au contrepoids.']] as const){
  const trial=structuredClone(s);
  stand(trial,{x:q.x,z:q.z+2.6});addFixture(trial,'etabli',{x:trial.player.x-2.8,z:trial.player.z});
  const found=boundedSite(trial,q,why);rejectLike(trial,found.p,found.a,why);assert.equal(g.worldCarreletStatus(trial)?.phase,'ground');
 }
});
test('fenêtre I : vrai tronc debout, refus natif de pose au travers',()=>{
 const s=g.newWorld(42);materials(s);const trunk=s.nodes.find(n=>n.id==='wild-0')!;
 assert.ok(trunk&&trunk.kind==='bois'&&trunk.max>=5&&trunk.left>0);
 stand(s,{x:trunk.x,z:trunk.z-2.6});addFixture(s,'etabli',{x:s.player.x-2.8,z:s.player.z});
 rejectLike(s,trunk,0,'Tronc sur l’emplacement');
});
test('fenêtre I : extension J3 réellement liée, emplacement libre avant J3 mais emprise condamnée après',()=>{
 const s=g.newWorld(233),pose={x:-18.5,z:9,a:3*Math.PI/2};materials(s);
 s.atelier={...g.stock(s),bench2:true,planche:20,corde:20};
 stand(s,worldPoint(pose,0,-2.65));assert.ok(g.placeJ2Kit(s,pose).ok);
 const id=s.j2!.kits[0].id;assert.ok(g.attachJ2Ramp(s,id).ok);
 stand(s,worldPoint(pose,1.35,.75));const before=structuredClone(s);
 assert.ok(g.attachJ3Extension(s,id).ok);
 for(const t of [s,before]){
  stand(t,worldPoint(pose,2.9,1.75));addFixture(t,'etabli',{x:t.player.x-2.8,z:t.player.z});
 }
 const p={x:-20.75,z:7},a=Math.PI/4;assert.ok(g.canPlace(before,'porte',p,a).ok);
 assert.ok(g.canPlace(before,WINDOW,p,a).ok);
 rejectLike(s,p,a,'Laisse le palier et son accès dégagés.');
});

test('fenêtre I : dernier débarcadère du Goulet à 3,75 m, vraie sortie et autre approche possible',()=>{
 const s=shoalFixture(233),dock=s.chart.docks.shoal.land,q=(x:number,z:number)=>({x:dock.x+x,z:dock.z+z});
 const actor=q(5.5,0);stand(s,actor);
 assert.ok(g.place(s,'etabli',q(5.5,2.5),0).ok);
 // The old two sawmills now cross the waterline at their oriented edges;
 // refuse both without debit, then keep the same actual dock-foot obstruction
 // using nearby legal stations (same kinds, count, removal and departure).
 for(const [x,z] of [[-.25,-1.25],[-.5,0]]){const before=g.serialize(s);
  assert.deepEqual(g.place(s,'scierie',q(x,z),3*Math.PI/4),{ok:false,why:'Sol trop près de l’eau'});assert.equal(g.serialize(s),before);}
 for(const [kind,x,z,a] of [['scierie',-.5,-1,Math.PI/2],['scierie',-.75,1.25,Math.PI/2],['etabli',1.25,-1.25,Math.PI/2],['scierie',.75,1,Math.PI/4],['etabli',2.25,-1.25,Math.PI/2]] as const)
  assert.ok(g.place(s,kind,q(x,z),a).ok);
 const p=q(0,-3.75),a=Math.PI/2;
 assert.equal(g.dist(p,dock),3.75); // beyond simple 3.35m exclusion, inside the actual last-foot radius
 rejectLike(s,p,a,'Laisse un passage libre à la cale.');
 const alternate=g.restore(g.serialize(s));assert.ok(alternate);
 const removed=alternate.buildings[1];stand(alternate,{x:removed.x,z:removed.z+1});
 assert.ok(g.manage(alternate,removed.id,'remove').ok);stand(alternate,actor);
 assert.ok(g.canPlace(alternate,'porte',p,a).ok);
 assert.ok(g.place(alternate,WINDOW,p,a).ok,'another actual opening permits the window');
 for(const trial of [s,alternate]){
  stand(trial,dock);assert.equal(g.footInteraction(trial).label,'Rembarquer');
  const depart=g.act(trial);assert.ok(depart!=='voile'&&depart.ok);assert.ok(g.atSea(trial));
 }
});
test('fenêtre I proche du refuge : les deux choix historiques de voile restent gratuits et la vraie entrée praticable',()=>{
 const s=g.newWorld(42),h=s.shelter;materials(s);s.axe=true;s.t=550;
 stand(s,{x:h.x,z:h.z+3});assert.ok(g.place(s,'etabli',{x:h.x+2.7,z:h.z+3.1},0).ok);
 const p={x:h.x-1.65,z:h.z+.3},a=Math.PI/2,w=paid(s,p,a);
 const control=structuredClone(s);control.buildings=control.buildings.filter(b=>b.id!==w.id);
 for(const trial of [s,control]){
  stand(trial,{x:h.x,z:h.z+2.4});
  for(let n=0;n<18;n++)g.step(trial,1/60,{x:0,z:-1});
  assert.equal(g.warmth(trial).covered,true,'native refuge opening remains accessible');
 }
 assert.deepEqual(g.sailRoofPreparation(s),g.sailRoofPreparation(control));assert.equal(g.firstNightPreparation(s),g.firstNightPreparation(control));assert.equal(g.objective(s),g.objective(control));
 for(const trial of [s,control]){
  stand(trial,{x:h.x,z:h.z+2.4});assert.ok(g.place(trial,'feu',h,0).ok);stand(trial,trial.rack);
 }
 assert.deepEqual(g.sailRoofPreparation(s),{fireAtRefuge:true,missing:{bois:0,pierre:0}});
 assert.equal(g.firstNightPreparation(s),'camp');assert.equal(g.firstNightPreparation(s),g.firstNightPreparation(control));assert.equal(g.objective(s),g.objective(control));
 for(const kind of ['toit','treuil'] as const){
  const window=structuredClone(s),without=structuredClone(control),bag={...window.bag};
  const real=g.choose(window,kind),reference=g.choose(without,kind);
  assert.deepEqual(real,reference);assert.ok(real.ok);assert.deepEqual(window.bag,bag);
  assert.equal(g.firstNightPreparation(window),g.firstNightPreparation(without));
  assert.deepEqual(g.sailRoofPreparation(window),g.sailRoofPreparation(without));
  assert.equal(g.objective(window),g.objective(without));
  if(kind==='toit'){assert.equal(window.sailCarried,true);const stance={...window.player};Object.assign(window.player,window.shelter);assert.ok(g.installSail(window).ok);Object.assign(window.player,stance);const roof=window.buildings.at(-1)!;assert.deepEqual(roof,{id:'pose-'+window.serial,kind:'toit',x:h.x,z:h.z,a:0});}
  else {assert.equal(window.cargo,'enRoute');assert.equal(window.buildings.some(b=>b.kind==='toit'),false);}
  const raw=g.serialize(window);assert.equal(g.serialize(g.restore(raw)!),raw);
  stand(window,{x:h.x,z:h.z+2.4});for(let n=0;n<18;n++)g.step(window,1/60,{x:0,z:-1});
  assert.equal(g.warmth(window).covered,true);
 }
});
