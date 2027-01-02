// A35 — native controls only. No injected stock, positions, flags, clock or
// fabricated coast. A failed scripted route is not by itself a world defect.
// Run from candidate root with Node --experimental-strip-types.
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {campSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,bouche} from '../../tests/premiere-nuit-fixture.ts';
const seeds=[0,1,7,8,42,77,118,233,317,29039,2147483647,2147483648,4294967294,4294967295];
let seed=1552027;
while(seeds.length<128){seed=(Math.imul(seed,1664525)+1013904223)>>>0;if(!seeds.includes(seed))seeds.push(seed);}
const results=[],failures=[];
function read(s){const raw=W.serialize(s),r=W.restore(raw);assert.ok(r);assert.equal(W.serialize(r),raw);return r;}
function sail(s,dest,pass){
 const before={...s.bag};assert.ok(W.choosePassage(s,pass).ok);
 assert.equal(W.footInteraction(s).kind,'boat');const start=W.act(s);assert.ok(typeof start!=='string'&&start.ok);
 assert.ok(W.atSea(s));let frames=0,reloads=0,temp=s.player.temp,minTemp=temp;
 while(frames++<4600){
  const v=W.voyageStatus(s),b=W.boatPose(s);
  if(v.action==='dock'){assert.ok(W.act(s).ok);break;}
  const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=W.dist(b,v.target);
  W.step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});
  assert.ok(W.dist(b,W.boatPose(s))<.19);assert.ok(W.dist(s.player,W.boatPose(s))<1e-8);
  minTemp=Math.min(minTemp,s.player.temp);
  if(frames===300){s=read(s);reloads++;}
 }
 assert.equal(W.atSea(s),false);assert.equal(s.region,dest);assert.equal(s.died,0);assert.deepEqual(s.bag,before);s=read(s);reloads++;
 return {s,frames,reloads,minTemp};
}
// If the simple scripted heading gets stuck, look for a natural detour on
// the actual terrain. The grid only supplies waypoints: every move remains
// native, and no position or time is assigned. No grid is added to the game.
function detourToQuay(s,target){
 const origin={x:s.player.x,z:s.player.z},cell=.8;
 const solids=s.nodes.filter(n=>n.left>0&&n.max>=5&&(n.kind==='pierre'||n.kind==='bois')).map(n=>({...n,r:n.kind==='pierre'?1.15:.64}));
 const point=(x,z)=>({x:origin.x+x*cell,z:origin.z+z*cell});
 const height=p=>W.walkingHeight(s,p.x,p.z);
 const canEdge=(a,b)=>{
  const length=W.dist(a,b),steps=Math.ceil(length/.10);let previous=height(a);
  for(let i=1;i<=steps;i++){
   const p={x:a.x+(b.x-a.x)*i/steps,z:a.z+(b.z-a.z)*i/steps},y=height(p);
   if(y<.34||Math.abs(y-previous)>1.85*length/steps)return false;
   if(solids.some(n=>W.dist(n,p)<n.r+.11&&W.dist(n,p)<=W.dist(n,a)))return false;
   previous=y;
  }return true;
 };
 const key=(x,z)=>x+','+z,open=[{x:0,z:0,g:0,f:W.dist(origin,target),prev:null}],best=new Map([['0,0',0]]);
 let end;
 while(open.length){
  open.sort((a,b)=>b.f-a.f);const n=open.pop(),p=point(n.x,n.z);
  if(n.g!==best.get(key(n.x,n.z)))continue;
  if(W.dist(p,target)<2.35){end=n;break;}
  if(n.g>100)continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=n.x+dx,z=n.z+dz,q=point(x,z),g=n.g+Math.hypot(dx,dz)*cell,k=key(x,z);
   if(q.x<4||q.x>72||Math.abs(q.z)>34||g>=(best.get(k)??Infinity)||!canEdge(p,q))continue;
   best.set(k,g);open.push({x,z,g,f:g+W.dist(q,target),prev:n});
  }
 }
 if(!end)throw Error('Aucun détour terrain conservateur vers le quai');
 const path=[];for(let n=end;n.prev;n=n.prev)path.push(point(n.x,n.z));
 for(const q of path.reverse())marcher(s,q,.10);
 assert.ok(W.dist(s.player,target)<=2.8);
 return {waypoints:path.length,metres:end.g};
}
for(const [i,seed] of seeds.entries()){
 let s,phase='feu';try{
  s=campSansHache(seed);const start=s.t;
  assert.equal(s.serial,1);assert.equal(s.buildings.length,1);assert.equal(s.buildings[0].kind,'feu');assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});
  assert.equal(s.axe,false);assert.equal(s.cargo,'absent');assert.equal(s.visits.ruins,false);assert.deepEqual(W.warmth(s),{covered:true,fire:true});
  assert.equal(W.navigationUnlocked(s),false);let reads=0,minHp=s.player.hp,minTemp=s.player.temp;
  phase='nuit';s=read(s);reads++;
  for(const time of [650,730,899.98,900.02]){
   while(s.t<time-1e-7){W.step(s,Math.min(1/60,time-s.t),{x:0,z:0});minHp=Math.min(minHp,s.player.hp);minTemp=Math.min(minTemp,s.player.temp);}
   s=read(s);reads++;
  }
  assert.ok(s.dawn&&W.navigationUnlocked(s));assert.equal(s.died,0);assert.equal(s.player.hp,100);assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);
  assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});
  phase='quai';for(const p of [bouche(s),{x:s.shelter.x+10,z:s.shelter.z+12},{x:22,z:-9}])marcher(s,p,1);
  let detour=null;
  try{marcher(s,s.chart.docks.home.land,1.3);}catch(e){detour=detourToQuay(s,s.chart.docks.home.land);}
  assert.equal(W.footInteraction(s).kind,'boat');s=read(s);reads++;const depart=s.t;
  phase='Goulet';const first=sail(s,'shoal',i%2?'chenal':'large');s=first.s;reads+=first.reloads;const arrive=s.t;
  assert.equal(s.shoalVisited,true);assert.equal(s.player.hp,100);assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);
  phase='retour';const last=sail(s,'home',i%2?'large':'chenal');s=last.s;reads+=last.reloads;assert.equal(s.player.hp,100);assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});
  results.push({seed,start,depart,arrive,retour:s.t,frames:[first.frames,last.frames],minHp,minTemp,seaMinTemp:Math.min(first.minTemp,last.minTemp),reads,detour});
 }catch(e){const error={seed,phase,error:e.message,stack:e.stack?.split('\n').slice(0,5),t:s?.t,position:s?.player,bag:s?.bag,cargo:s?.cargo,region:s?.region};failures.push(error);console.error(JSON.stringify(error));}
}
const stats=key=>results.length?{min:Math.min(...results.map(x=>x[key])),max:Math.max(...results.map(x=>x[key]))}:null;
console.log(JSON.stringify({seeds:seeds.length,success:results.length,reads:results.reduce((a,x)=>a+x.reads,0),stats:{start:stats('start'),depart:stats('depart'),arrive:stats('arrive'),retour:stats('retour'),minHp:stats('minHp'),minTemp:stats('minTemp'),seaMinTemp:stats('seaMinTemp')},results,failures},null,2));
assert.equal(failures.length,0);assert.equal(results.length,seeds.length);
