// A38 — real defeat during first optional choice; keep recovery and durable choice.
// No direct injection of stock, life, enemy, t or position.
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {campSansHache} from '../../tests/cap-camp-fixture.ts';
import {marcher,bouche,sousRoche,avancer,jusqua} from '../../tests/premiere-nuit-fixture.ts';
const seeds=[42,233,317,8,0,1,7,77,118,5,13,34,89,144,377,610];
function trace(s,goal,range,points){
 let stuck=0,shift=0,side=1;
 for(let i=0;i<650;i++){
  const gap=W.dist(s.player,goal);if(gap<=range)return;
  if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}
  if(stuck===0&&i%20===0)shift*=.36;
  const a=shift+Math.atan2(goal.x-s.player.x,goal.z-s.player.z);W.step(s,1/30,{x:Math.sin(a),z:Math.cos(a)});
  if(W.dist(s.player,points.at(-1))>=.8)points.push({x:s.player.x,z:s.player.z});
  stuck=W.dist(s.player,goal)<gap-.008?Math.max(0,stuck-1):stuck+1;
 }
 throw Error('Trajet bloqué '+JSON.stringify({goal,position:s.player}));
}
let reads=0;
function read(s){const raw=W.serialize(s),r=W.restore(raw);assert.ok(r);assert.equal(W.serialize(r),raw);reads++;return r;}
function refuse(s,action){const raw=W.serialize(s);assert.equal(action().ok,false);assert.equal(W.serialize(s),raw);}
function back(s,path){for(const p of [...path].reverse())marcher(s,p,.20);marcher(s,bouche(s),.4);}
function detourToQuay(s,target,path){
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
 const way=[];for(let n=end;n.prev;n=n.prev)way.push(point(n.x,n.z));
 for(const q of way.reverse())trace(s,q,.10,path);
 assert.ok(W.dist(s.player,target)<=2.8);
 return {waypoints:way.length,metres:end.g};
}


const results=[],failures=[];
for(const seed of seeds){
 let phase='camp',s,begin=reads;
 try{
  s=campSansHache(seed);marcher(s,bouche(s),.4);let path=[{x:s.player.x,z:s.player.z}];
  function toQuay(w){
   for(const p of [{x:w.shelter.x+10,z:w.shelter.z+12},{x:22,z:-9}])trace(w,p,1,path);
   try{trace(w,w.chart.docks.home.land,1.3,path);}catch{detourToQuay(w,w.chart.docks.home.land,path);}
   assert.ok(W.sailclothNearby(w)||w.cargo!=='absent');
  }
  toQuay(s);const originalPath=path.slice();assert.equal(W.footInteraction(s).kind,'sailcloth');
  assert.equal(W.act(s),'voile');const baseline=read(s),branches={};
  for(const name of ['toile','caisse-à-ouvrir','caisse-ouverte']){
   phase=name;s=read(baseline);assert.ok(W.choose(s,name==='toile'?'toit':'treuil').ok);
   if(name!=='toile'){
    jusqua(s,s.launchAt+12.02);assert.equal(s.cargo,'livre');
    if(name==='caisse-ouverte'){assert.ok(W.act(s).ok);assert.deepEqual(s.bag,{bois:5,pierre:3,fibre:2,baies:0});}
   }
   s=read(s);back(s,path);sousRoche(s);jusqua(s,701);marcher(s,bouche(s,8),.42);
   assert.deepEqual(W.warmth(s),{covered:false,fire:false});
   phase=name+' défaite';let frames=0;const bag={...s.bag},buildings=JSON.stringify(s.buildings),serial=s.serial;
   while(!s.died&&frames++<7200)W.step(s,1/60,{x:0,z:0});
   assert.equal(s.died,1);assert.equal(s.player.hp,85);assert.equal(s.player.temp,62);assert.equal(s.player.stamina,90);
   assert.equal(s.axe,false);assert.equal(s.enemy,null);assert.equal(s.serial,serial);assert.equal(JSON.stringify(s.buildings),buildings);
   for(const k of Object.keys(bag))assert.equal(s.bag[k],bag[k]-Math.floor(bag[k]*.33));
   const deathT=s.t,afterDeath={...s.bag};s=read(s);assert.equal(s.died,1);
   assert.equal(s.choice,name==='toile'?'toit':'treuil');
   phase=name+' reprise';
   if(name==='toile'){
    assert.equal(s.sailCarried,true);marcher(s,bouche(s),.45);marcher(s,{x:s.shelter.x,z:s.shelter.z+3.3},.24);assert.equal(W.footInteraction(s).kind,'install-sail');assert.ok(W.act(s).ok);
    assert.equal(s.sailCarried,undefined);assert.equal(s.buildings.length,2);refuse(s,()=>W.installSail(s));s=read(s);
   }else{
    assert.equal(s.cargo,name==='caisse-à-ouvrir'?'livre':'pris');
   }
   sousRoche(s);jusqua(s,900.02);assert.ok(s.dawn&&W.navigationUnlocked(s));assert.equal(s.died,1);s=read(s);
   if(name!=='toile'){
    marcher(s,bouche(s),.4);path=[{x:s.player.x,z:s.player.z}];toQuay(s);
    if(name==='caisse-à-ouvrir'){assert.equal(W.footInteraction(s).kind,'cargo');assert.ok(W.act(s).ok);assert.deepEqual(s.bag,{bois:5,pierre:3,fibre:2,baies:0});}
    refuse(s,()=>W.useCargo(s));refuse(s,()=>W.choose(s,'toit'));s=read(s);
   }
   branches[name]={deathT,afterDeath,finalT:s.t,finalBag:s.bag,choice:s.choice,cargo:s.cargo,buildings:s.buildings.length,hp:s.player.hp};
   // Rebuild the original route from the immutable baseline, not the route of
   // the branch just taken. Keep a separate array for subsequent return.
   if(name!=='toile') path=originalPath.slice();
  }
  results.push({seed,branches,reads:reads-begin});
 }catch(e){const error={seed,phase,error:e.message,stack:e.stack?.split('\n').slice(0,5),t:s?.t,position:s?.player,bag:s?.bag,cargo:s?.cargo};failures.push(error);console.error(JSON.stringify(error));}
}
console.log(JSON.stringify({seeds:seeds.length,success:results.length,reads,results,failures},null,2));assert.equal(failures.length,0);
