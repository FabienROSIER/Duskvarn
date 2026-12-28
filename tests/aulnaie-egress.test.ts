import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,fixerClaie,aideOuvrageGoulet,atSea,boatPose,footActionReady,footInteraction,islandToWorld,manage,newWorld,place,restore,serialize,step,voyageStatus,type State} from '../src/world.ts';

type Point={x:number,z:number};
function fixture(){
 const seed=42,s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 s.bag={bois:100,pierre:100,fibre:100,baies:100};s.axe=true;
 const world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 Object.assign(s.player,world(1,33));assert.equal(footInteraction(s).kind,'digue-aulnaie');assert.equal((act(s) as {ok:boolean}).ok,true);
 function walk(p:Point){for(let i=0;i<2000;i++){const dx=p.x-s.player.x,dz=p.z-s.player.z,d=Math.hypot(dx,dz);if(d<.09)return;step(s,1/60,{x:dx/d,z:dz/d})}assert.fail('passage bloqué '+JSON.stringify(p));}
 function west(){walk(world(1,34));walk(world(-15,34));}
 function cordage(){walk(world(1,34));walk(world(0,34.85));assert.equal(footInteraction(s).kind,'veillemer-ponton');}
 west();
 assert.equal(place(s,'mur',world(-15.25,36),0).ok,true);
 assert.equal(place(s,'mur',world(-16.25,34),Math.PI/4).ok,true);
 return {s,world,walk,west,cordage};
}
function row(s:State,p:Point){
 for(let i=0;i<3200;i++){
  const h=boatPose(s),dx=p.x-h.x,dz=p.z-h.z,length=Math.hypot(dx,dz);
  if(length<.95&&Math.abs(h.speed)<.35)return;
  const delta=Math.atan2(Math.sin(Math.atan2(dx,dz)-h.heading),Math.cos(Math.atan2(dx,dz)-h.heading));
  step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&length>.8?Math.min(.75,length*.48):0});
 }
 assert.fail('trajectoire bloquée '+JSON.stringify(p));
}
function realDock(f:ReturnType<typeof fixture>){
 const {s,world,walk}=f,normal=s.chart.docks.shoal;
 for(const p of [world(1,30),world(-1,24),world(-1,17),world(0,11),normal.land])walk(p);
 assert.equal((act(s) as {ok:boolean}).ok,true);assert.equal(atSea(s),true);
 for(const p of [world(-38,1),world(-38,40),world(-15,41.35)])row(s,p);
 assert.equal(voyageStatus(s).action,'dock');
 assert.match((act(s) as {why:string}).why,/ponton de l’Aulnaie/);assert.equal(s.aulnaieDocked,true);
 assert.equal(serialize(restore(serialize(s))!),serialize(s));
 assert.equal((act(s) as {ok:boolean}).ok,true);assert.equal(atSea(s),true);
}
test('Aulnaie : refuser le choix définitif tant que les constructions antérieures ferment toutes les descentes',()=>{
 const f=fixture(),{s,world,west,cordage}=f;
 assert.equal(place(s,'scierie',world(-14.75,32.75),Math.PI/4).ok,true);
 cordage();const before=serialize(s);
 const blocked=footInteraction(s);assert.equal(footActionReady(s,blocked),true,'inspection remains possible even when confirmation is blocked');
 assert.match(blocked.hint,/dégage|passerelle/i);assert.equal(aideOuvrageGoulet(s,blocked)?.hint,blocked.hint);
 assert.equal(serialize(s),before);
 assert.equal(act(s),'fixer-claie');assert.equal(serialize(s),before);const result=fixerClaie(s,'ponton');
 assert.equal(result.ok,false);assert.match(result.why,/dégage|passerelle/i);
 assert.equal(s.veillemerPonton,undefined);assert.equal(s.veillemerPassage,undefined);assert.equal(serialize(s),before);
 // The existing digue remains usable. Dismantle only our sawmill, then commit the same choice.
 west();const mill=s.buildings.find(b=>b.kind==='scierie')!;
 assert.equal(manage(s,mill.id,'remove').ok,true);cordage();
 assert.equal(footActionReady(s,footInteraction(s)),true);assert.match(footInteraction(s).hint,/Amarrer/);
 assert.equal(act(s),'fixer-claie');assert.equal(fixerClaie(s,'ponton').ok,true);assert.equal(s.veillemerPonton,true);
 realDock(f);
});
test('Aulnaie : refuser une nouvelle empreinte extérieure au rayon qui ferme le dernier accostage, sans paiement',()=>{
 const f=fixture(),{s,world,west,cordage}=f;
 cordage();assert.equal(act(s),'fixer-claie');assert.equal(fixerClaie(s,'ponton').ok,true);assert.equal(s.veillemerPonton,true);
 west();const p=world(-14.75,33),land=world(-15,36.4);
 assert.ok(Math.hypot(p.x-land.x,p.z-land.z)>3.35);
 const before=serialize(s),result=place(s,'mur',p,-Math.PI/4);
 assert.equal(result.ok,false);assert.match(result.why,/ponton|cale/);assert.equal(serialize(s),before);
 // No mandatory redesign: normal landing still works, and the historical choice is preserved.
 cordageForReturn();realDock(f);
 function cordageForReturn(){f.walk(world(1,34));f.walk(world(0,34.85));}
});
test('Aulnaie : la passerelle reste un vrai choix malgré le refus du ponton',()=>{
 const f=fixture(),{s,world,walk,cordage}=f;
 assert.equal(place(s,'scierie',world(-14.75,32.75),Math.PI/4).ok,true);
 cordage();assert.equal(act(s),'fixer-claie');assert.equal(fixerClaie(s,'ponton').ok,false);
 walk(world(0,36.4));assert.equal(footInteraction(s).kind,'veillemer');
 assert.equal(footActionReady(s,footInteraction(s)),true);
 assert.equal(act(s),'fixer-claie');assert.match(fixerClaie(s,'passerelle').why,/passage sec/);
 assert.equal(s.veillemerPassage,true);assert.equal(s.veillemerPonton,undefined);
 assert.equal(serialize(restore(serialize(s))!),serialize(s));
});
test('Aulnaie : une ancienne copie déjà amarrée et obstruée reste lisible et inchangée',()=>{
 const f=fixture(),{s,world,cordage}=f;
 assert.equal(place(s,'scierie',world(-14.75,32.75),Math.PI/4).ok,true);
 cordage();
 // État historique produit par act() avant le correctif (repro RED).
 s.veillemerPonton=true;
 const raw=serialize(s),old=restore(raw);assert.ok(old);
 assert.equal(old.veillemerPonton,true);assert.equal(serialize(old),raw);
});

test('A5 Aulnaie : obstruction nouvelle entre aperçu et fixation, refus sans mutation',()=>{
 const f=fixture(),{s,world,west,cordage}=f;
 cordage();assert.equal(act(s),'fixer-claie');assert.equal(s.veillemerPonton,undefined);
 // A controlled late physical obstruction copied from an independently paid, decoder-valid world.
 const twin=fixture();assert.equal(place(twin.s,'scierie',twin.world(-14.75,32.75),Math.PI/4).ok,true);const paid=twin.s.buildings.find(b=>b.kind==='scierie')!;
 s.buildings.push({...paid,id:'pose-'+(++s.serial)});const raw=serialize(s);assert.ok(restore(raw));
 assert.equal(fixerClaie(s,'ponton').ok,false);assert.equal(serialize(s),raw);assert.equal(s.veillemerPonton,undefined);assert.equal(s.veillemerPassage,undefined);
 west();assert.equal(manage(s,s.buildings.find(b=>b.kind==='scierie')!.id,'remove').ok,true);cordage();assert.equal(act(s),'fixer-claie');assert.equal(fixerClaie(s,'ponton').ok,true);
});
