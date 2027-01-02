// A36 — genuine first choice from blank world, two branches from authentic
// quay save. Route discovery is audit-only. No stock/position/time injection.
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
import {marcher,bouche,sousRoche,avancer,jusqua} from '../../tests/premiere-nuit-fixture.ts';
const seeds=[0,1,7,8,42,77,118,233,317,29039,2147483647,2147483648,4294967294,4294967295,2342167840,837071309,764765308,2601077525,1524504080,2409795168,868904511,967555563,436724637];
let seed=1552027;
while(seeds.length<32){seed=(Math.imul(seed,1664525)+1013904223)>>>0;if(!seeds.includes(seed))seeds.push(seed);}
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
 let s,phase='départ',before=reads;
 try{
  s=W.newWorld(seed);assert.equal(W.firstNightPreparation(s),'voile');
  assert.equal(s.axe,false);assert.equal(W.navigationUnlocked(s),false);
  marcher(s,bouche(s),.4);let path=[{x:s.player.x,z:s.player.z}];
  for(const p of [{x:s.shelter.x+10,z:s.shelter.z+12},{x:22,z:-9}])trace(s,p,1,path);
  let detour=null;try{trace(s,s.chart.docks.home.land,1.3,path);}catch(e){detour=detourToQuay(s,s.chart.docks.home.land,path);}
  assert.equal(W.footInteraction(s).kind,'sailcloth');assert.ok(W.footActionReady(s,W.footInteraction(s)));
  const raw=W.serialize(s);assert.equal(W.act(s),'voile');assert.equal(W.serialize(s),raw);
  const baseline=read(s),quayT=s.t,branches={};
  for(const choice of ['toit','treuil']){
   phase=choice;s=read(baseline);assert.ok(W.choose(s,choice).ok);assert.equal(s.serial,0);assert.equal(s.buildings.length,0);
   assert.deepEqual(s.bag,{bois:0,pierre:0,fibre:0,baies:0});refuse(s,()=>W.choose(s,choice==='toit'?'treuil':'toit'));
   s=read(s);
   if(choice==='toit'){
    assert.equal(s.sailCarried,true);assert.match(W.objective(s),/Toile emportée/);refuse(s,()=>W.installSail(s));
    back(s,path);marcher(s,{x:s.shelter.x,z:s.shelter.z+3.3},.24);assert.equal(W.warmth(s).covered,false);
    assert.equal(W.footInteraction(s).kind,'install-sail');assert.ok(W.act(s).ok);
    assert.equal(s.sailCarried,undefined);assert.equal(s.buildings.length,1);assert.equal(s.buildings[0].kind,'toit');refuse(s,()=>W.installSail(s));
    s=read(s);
    for(const id of ['start-0','start-3']){const node=s.nodes.find(n=>n.id===id);marcher(s,node,2.1);for(let i=0;i<3;i++){assert.equal(W.reach(s)?.id,id);assert.ok(W.gather(s).ok);avancer(s,.1);}}
   }else{
    assert.equal(s.cargo,'enRoute');assert.equal(W.footInteraction(s).kind,'wait');refuse(s,()=>W.useCargo(s));
    jusqua(s,s.launchAt+11.95);assert.equal(s.cargo,'enRoute');s=read(s);refuse(s,()=>W.useCargo(s));
    jusqua(s,s.launchAt+12.02);assert.equal(s.cargo,'livre');assert.equal(W.footInteraction(s).kind,'cargo');assert.ok(W.act(s).ok);
    assert.deepEqual(s.bag,{bois:5,pierre:3,fibre:2,baies:0});refuse(s,()=>W.useCargo(s));s=read(s);back(s,path);
   }
   phase=choice+' camp';sousRoche(s);assert.ok(W.place(s,'feu',s.shelter,0).ok);assert.deepEqual(W.warmth(s),{covered:true,fire:true});
   const paid={...s.bag};assert.deepEqual(paid,choice==='toit'?{bois:0,pierre:0,fibre:0,baies:0}:{bois:2,pierre:0,fibre:2,baies:0});
   const fireT=s.t;assert.ok(fireT<609.85);assert.equal(W.objective(s),'Camp abrité · feu prêt pour la nuit');
   s=read(s);jusqua(s,730);s=read(s);jusqua(s,900.02);s=read(s);assert.ok(s.dawn&&W.navigationUnlocked(s));assert.equal(s.died,0);assert.equal(s.player.hp,100);
   assert.equal(s.axe,false);assert.equal(s.visits.ruins,false);assert.deepEqual(s.bag,paid);assert.equal(s.choice,choice);
   branches[choice]={fireT,temp:s.player.temp,bag:s.bag,objective:W.objective(s)};
  }
  results.push({seed,quayT,detour,branches,reads:reads-before});
 }catch(e){const error={seed,phase,error:e.message,stack:e.stack?.split('\n').slice(0,5),t:s?.t,position:s?.player,bag:s?.bag,objective:s&&W.objective(s),cargo:s?.cargo};failures.push(error);console.error(JSON.stringify(error));}
}
console.log(JSON.stringify({seeds:seeds.length,success:results.length,reads,results,failures},null,2));
assert.equal(failures.length,0);
