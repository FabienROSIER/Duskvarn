import {test} from 'node:test';
import assert from 'node:assert/strict';
import {islandToWorld,newWorld,restore,serialize,step} from '../src/world.ts';
for(const seed of [42,233])test('Accès et retour de la rive basse de l’Aulnaie : '+seed,()=>{
 const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 const world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 Object.assign(s.player,world(0,11));
 function go(p:{x:number;z:number}){
  for(let i=0;i<800;i++){
   const dx=p.x-s.player.x,dz=p.z-s.player.z,d=Math.hypot(dx,dz);
   if(d<.15)return;
   step(s,1/60,{x:dx/d,z:dz/d});
  }
  assert.fail('passage bloqué à '+JSON.stringify(s.player));
 }
 const path=[world(-1,17),world(-1,24),world(1,30),world(1,33)];
 path.forEach(go);
 const bytes=serialize(s);assert.equal(JSON.parse(bytes).version,5);assert.equal(serialize(restore(bytes)!),bytes);
 path.reverse().forEach(go);go(world(0,11));
});

import {act,footInteraction,fixerClaie} from '../src/world.ts';
for(const seed of [42,233])test('digue stable, deux destinations exclusives, reprise : '+seed,()=>{
 const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 const world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 Object.assign(s.player,world(1,34));
 function go(x:number,steps=400){
  const to=world(x,34).x;
  for(let i=0;i<steps;i++){
   const dx=to-s.player.x;if(Math.abs(dx)<.1)break;
   step(s,1/60,{x:Math.sign(dx),z:0});
  }
  return Math.abs(to-s.player.x)<.1;
 }
 assert.equal(go(-15),false);assert.equal(go(1),true);
 assert.equal(footInteraction(s).kind,'digue-aulnaie');act(s);assert.equal(s.aulnaieDigue,'oseraie');
 assert.equal(go(-15),true);assert.equal(footInteraction(s).kind,'none');
 const entry=serialize(s), resumed=restore(entry);assert.ok(resumed);assert.equal(resumed.aulnaieDigue,'oseraie');
 assert.deepEqual(resumed.player,s.player);
 assert.equal(go(1),true);assert.equal(go(15),false);
 assert.equal(go(1),true);act(s);assert.equal(s.aulnaieDigue,'mare');
 assert.equal(go(15),true);assert.equal(go(1),true);assert.equal(go(-15),false);
 const invalid=JSON.parse(entry);invalid.aulnaieDigue='inconnu';
 assert.equal(restore(JSON.stringify(invalid)),null);
});

test('digue, porte et pont partagent une seule enveloppe v6',()=>{
 const s=newWorld(42);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 s.buildings.push({id:'pose-1',kind:'porte',x:s.spawn.x,z:s.spawn.z,a:0,doorOpen:true});
 Object.assign(s.player,islandToWorld(42,'shoal',{x:21,z:3}));act(s);
 Object.assign(s.player,islandToWorld(42,'shoal',{x:1,z:33}));act(s);
 const raw=serialize(s), resumed=restore(raw);
 assert.equal(JSON.parse(raw).version,6);
 assert.equal(resumed?.aulnaieDigue,'oseraie');
 assert.equal(resumed?.aiguillesServiceOpen,true);
 assert.equal(resumed?.buildings[0]?.doorOpen,true);
});

for(const seed of [42,233])test('libérer Veillemer laisse un passage indépendant et durable : '+seed,()=>{
 const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 const world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 Object.assign(s.player,world(1,33));act(s);act(s);assert.equal(s.aulnaieDigue,'mare');
 Object.assign(s.player,world(0,36.4));
 function walk(x:number){
  const to=world(x,36.4).x;
  for(let i=0;i<370;i++){
   const dx=to-s.player.x;if(Math.abs(dx)<.1)break;
   step(s,1/60,{x:Math.sign(dx),z:0});
  }
  return Math.abs(to-s.player.x)<.1;
 }
 assert.equal(walk(-15),false);assert.equal(walk(0),true);
 assert.equal(footInteraction(s).kind,'veillemer');
 assert.equal(act(s),'fixer-claie');assert.match(fixerClaie(s,'passerelle').why,/passage sec/);
 assert.equal(s.aulnaieDigue,'mare');
 assert.equal(walk(-15),true);
 const raw=serialize(s), resumed=restore(raw);
 assert.equal(resumed?.veillemerPassage,true);
 assert.equal(resumed?.aulnaieDigue,'mare');
 const tampered=JSON.parse(raw);tampered.veillemerPassage='ouvert';assert.equal(restore(JSON.stringify(tampered)),null);
 assert.equal(walk(0),true);assert.notEqual(footInteraction(s).kind,'veillemer');
});

import {atSea,boatPose,voyageStatus} from '../src/world.ts';
import {PONTON_AULNAIE,VEILLEMER_CORDAGE} from '../src/aulnaie.ts';
for(const seed of [42,233])test('ponton de Veillemer : vrai trajet en eau, accostage, reprise et retour '+seed,()=>{
 const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 const world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 Object.assign(s.player,world(VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z));
 assert.equal(footInteraction(s).kind,'veillemer-ponton');assert.equal(act(s),'fixer-claie');assert.ok(fixerClaie(s,'ponton').ok);assert.equal(s.veillemerPonton,true);
 assert.equal(s.veillemerPassage,undefined);
 const normal=s.chart.docks.shoal;
 Object.assign(s.player,normal.land);
 assert.equal((act(s) as {ok:boolean}).ok,true);assert.equal(atSea(s),true);
 function row(p:{x:number;z:number}){
  for(let i=0;i<3200;i++){
   const h=boatPose(s),dx=p.x-h.x,dz=p.z-h.z,length=Math.hypot(dx,dz);
   if(length<.95&&Math.abs(h.speed)<.35)return;
   const angle=Math.atan2(dx,dz)-h.heading;
   const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
   step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&length>.8?Math.min(.75,length*.48):0});
  }
  assert.fail('trajectoire bloquée vers '+JSON.stringify(p)+' depuis '+JSON.stringify(boatPose(s)));
 }
 const berth=world(PONTON_AULNAIE.berth.x,PONTON_AULNAIE.berth.z);
 for(const p of [world(-38,1),world(-38,40),berth])row(p);
 const sea=restore(serialize(s));assert.ok(sea&&atSea(sea));
 assert.equal(voyageStatus(s).action,'dock');assert.match((act(s) as {why:string}).why,/ponton de l’Aulnaie/);
 const docked=restore(serialize(s));assert.equal(docked?.aulnaieDocked,true);
 assert.deepEqual({x:boatPose(docked!).x,z:boatPose(docked!).z},berth);
 assert.equal((act(s) as {ok:boolean}).ok,true);assert.equal(s.aulnaieDocked,undefined);
 for(const p of [world(-38,40),world(-38,1),normal.berth])row(p);
 assert.match((act(s) as {why:string}).why,/Goulet noir/);
 assert.equal(restore(serialize(s))?.aulnaieDocked,undefined);
});
