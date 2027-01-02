// Real paid first night and actual crossing, no injected stock, positions or flags.
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {PONTON_AULNAIE,VEILLEMER_CORDAGE,VEILLEMER_CLAIE} from '../../src/aulnaie.ts';
import {premierAccostage} from '../../tests/defile-fixture.ts';
import {marcher} from '../../tests/premiere-nuit-fixture.ts';
const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610],out=[],fail=[];
function row(s,p){for(let i=0;i<3200;i++){const b=W.boatPose(s),dx=p.x-b.x,dz=p.z-b.z,length=Math.hypot(dx,dz);if(length<.95&&Math.abs(b.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(dx,dz)-b.heading),Math.cos(Math.atan2(dx,dz)-b.heading));W.step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&length>.8?Math.min(.75,length*.48):0});}throw Error('Trajectoire bloquée '+JSON.stringify(p)+' depuis '+JSON.stringify(W.boatPose(s)));}
function straight(s,goal){for(let i=0;i<400;i++){const dx=goal.x-s.player.x,dz=goal.z-s.player.z,d=Math.hypot(dx,dz);if(d<.15)return true;W.step(s,1/60,{x:dx/d,z:dz/d});}return W.dist(s.player,goal)<.15;}
for(const seed of seeds){let phase='départ';try{
 let s=premierAccostage(seed);const p=(x,z)=>W.islandToWorld(seed,'shoal',{x,z});
 const initial={...s.bag},road=[[0,11],[-1,17],[-1,24],[1,30],[1,33]];
 let reReads=0;const read=x=>{const raw=W.serialize(x),r=W.restore(raw);assert.ok(r);assert.equal(W.serialize(r),raw);reReads++;return r;};
 assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);assert.equal(s.died,0);assert.equal(s.region,'shoal');
 marcher(s,s.shoal.lee,.15);for(const q of road)marcher(s,p(...q),.15);
 phase='digue réversible';
 assert.equal(s.aulnaieDigue,undefined);assert.equal(W.footInteraction(s).kind,'digue-aulnaie');assert.match(W.aideOuvrageGoulet(s).hint,/saules.*Réversible/);
 marcher(s,p(1,34),.1);assert.equal(straight(s,p(-15,34)),false);assert.equal(straight(s,p(1,34)),true);
 assert.ok(W.act(s).ok);assert.equal(s.aulnaieDigue,'oseraie');assert.match(W.aideOuvrageGoulet(s).hint,/disparaît/);
 assert.equal(straight(s,p(-15,34)),true);s=read(s);
 assert.equal(straight(s,p(1,34)),true);assert.equal(straight(s,p(15,34)),false);assert.equal(straight(s,p(1,34)),true);
 assert.ok(W.act(s).ok);assert.equal(s.aulnaieDigue,'mare');
 assert.equal(straight(s,p(15,34)),true);s=read(s);assert.equal(straight(s,p(1,34)),true);assert.equal(straight(s,p(-15,34)),false);assert.equal(straight(s,p(1,34)),true);
 const fork=read(s);assert.deepEqual(fork.bag,initial);assert.equal(fork.player.hp,100);
 for(const mode of ['passerelle','ponton']){
   phase=mode;let x=read(fork);
   const target=mode==='ponton'?VEILLEMER_CORDAGE:VEILLEMER_CLAIE;
   marcher(x,p(target.x,target.z),.15);
   const kind=mode==='ponton'?'veillemer-ponton':'veillemer';
   assert.equal(W.footInteraction(x).kind,kind);assert.match(W.aideOuvrageGoulet(x).hint,/Choix définitif, sans matériaux/);
   const before=W.serialize(x);assert.equal(W.fixerClaie(x,mode).ok,false);assert.equal(W.act(x),'fixer-claie');assert.equal(W.apercuClaie(x),mode);assert.equal(W.serialize(x),before);W.annulerClaie(x);assert.equal(W.serialize(x),before);assert.equal(W.fixerClaie(x,mode).ok,false);
   assert.equal(W.act(x),'fixer-claie');const done=W.fixerClaie(x,mode);assert.ok(done.ok,done.why);
   assert.equal(x.aulnaieDigue,'mare');assert.equal(x.veillemerPassage,mode==='passerelle'?true:undefined);assert.equal(x.veillemerPonton,mode==='ponton'?true:undefined);
   const fixed=W.serialize(x);assert.equal(W.fixerClaie(x,mode).ok,false);assert.equal(W.serialize(x),fixed);x=read(x);
   if(mode==='passerelle'){
     assert.equal(straight(x,p(-15,36.4)),true);x=read(x);assert.equal(straight(x,p(0,36.4)),true);marcher(x,p(1,34),.15);
     assert.match(W.aideOuvrageGoulet(x).hint,/de la mare vers les saules/);
     // Keep the digue on the mare; the west passage is independent.
     assert.equal(straight(x,p(15,34)),true);assert.equal(straight(x,p(1,34)),true);
   }else{
     marcher(x,p(1,34),.15);assert.equal(straight(x,p(-15,34)),false);assert.equal(straight(x,p(1,34)),true);
   }
   for(const q of [...road].reverse())marcher(x,p(...q),.15);
   for(const q of [x.shoal.lee,x.chart.docks.shoal.land])marcher(x,q,.25);
   assert.equal(x.nav.mode,'moored');assert.equal(x.region,'shoal');assert.deepEqual(x.bag,initial);x=read(x);
   if(mode==='ponton'){
     phase='ponton nautique';assert.ok(W.act(x).ok);assert.ok(W.atSea(x));const normal=x.chart.docks.shoal,via=[p(-38,1),p(-38,40)],berth=p(PONTON_AULNAIE.berth.x,PONTON_AULNAIE.berth.z);
     for(const q of [...via,berth])row(x,q);assert.equal(W.voyageStatus(x).action,'dock');assert.match(W.act(x).why,/ponton de l’Aulnaie/);assert.equal(x.aulnaieDocked,true);
     x=read(x);marcher(x,p(-15,34),.15);assert.equal(straight(x,p(1,34)),false);assert.equal(straight(x,p(-15,34)),true);marcher(x,p(PONTON_AULNAIE.land.x,PONTON_AULNAIE.land.z),.15);assert.equal(W.footInteraction(x).kind,'boat');
     assert.ok(W.act(x).ok);assert.ok(W.atSea(x));for(const q of [...via].reverse().concat(normal.berth))row(x,q);assert.ok(W.act(x).ok);assert.equal(x.nav.mode,'moored');assert.equal(x.aulnaieDocked,undefined);x=read(x);
   }
   phase='retour '+mode;assert.ok(W.act(x).ok);assert.ok(W.atSea(x));let frames=0;
   while(W.atSea(x)&&frames++<4600){const v=W.voyageStatus(x),b=W.boatPose(x);if(v.action==='dock'){assert.ok(W.act(x).ok);break;}const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=W.dist(b,v.target);W.step(x,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});}
   assert.equal(W.atSea(x),false);assert.equal(x.region,'home');assert.equal(x.died,0);assert.deepEqual(x.bag,initial);x=read(x);assert.equal(x.aulnaieDigue,'mare');assert.equal(x.veillemerPassage,mode==='passerelle'?true:undefined);assert.equal(x.veillemerPonton,mode==='ponton'?true:undefined);
   out.push({seed,mode,t:x.t,hp:x.player.hp,frames,reReads,bag:x.bag});
 }
}catch(e){fail.push({seed,phase,error:e.message});console.log(JSON.stringify(fail.at(-1)));}}
console.log(JSON.stringify({out,fail},null,2));assert.equal(fail.length,0);assert.equal(out.length,seeds.length*2);
