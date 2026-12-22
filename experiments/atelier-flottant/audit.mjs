/** Pré-audit reproductible, aucun changement de jeu : node --experimental-strip-types experiments/atelier-flottant/audit.mjs */
import assert from 'node:assert/strict';
import {newWorld,worldHeight,islandRadius,canPlace,place,manage,step,stock,dist,act,atSea,boatPose,restore,serialize} from '../../src/world.ts';
const zero={x:0,z:0},clamp=x=>Math.min(1,Math.max(-1,x)),seeds=[42,233,317];
const offset=(p,h,w,u,v)=>({x:p.x+w.x*u+h.x*v,z:p.z+w.z*u+h.z*v});
function wet(seed,p,h,w,x0,x1,z0,z1,grid){
 const nx=Math.ceil((x1-x0)/grid),nz=Math.ceil((z1-z0)/grid);
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const q=offset(p,h,w,x0+(x1-x0)*i/nx,z0+(z1-z0)*j/nz);
  if(worldHeight(seed,q.x,q.z)!==0)return false;
 }return true;
}
function pair(seed,p,h,w){
 return [-1.3,1.3].map(u=>{
  for(let i=0;i<=48;i++){
   const n=.25+.1*i,q=offset(p,h,w,u,-1.1-n),y=worldHeight(seed,q.x,q.z);
   if(y>=.4&&[[-.15,0],[.15,0],[0,-.15],[0,.15]].every(([dx,dz])=>worldHeight(seed,q.x+dx,q.z+dz)>=.32))
   return {q,y,n:+n.toFixed(2)};
  }return null;
 });
}
function inspect(seed,id,whole=false){
 const s=newWorld(seed),f=s.chart.forward,r=s.chart.side,d=s.chart.docks[id],sign=id==='home'?1:-1;
 let tested=0,wetDeck=0,short=0,shortFine=0,best=Infinity,witness=null,shortWitness=null;
 function tryCandidate(p,h,w,parameters){
  if(worldHeight(seed,p.x,p.z)>0)return;
  tested++;
  if(!wet(seed,p,h,w,-1.8,1.8,-1.2,1.2,.3))return;
  wetDeck++;
  const anchors=pair(seed,p,h,w);
  if(!anchors.every(Boolean))return;
  const max=Math.max(...anchors.map(a=>a.n));
  if(max>3&&max>=best)return;
  if(!wet(seed,p,h,w,-1.9,1.9,1.21,2.91,.2))return;
  const fine=wet(seed,p,h,w,-1.8,1.8,-1.2,1.2,.05)&&wet(seed,p,h,w,-1.9,1.9,1.21,2.91,.05);
  const rec={...parameters,p,h,w,boat:offset(p,h,w,0,2.06),anchors,max,fine};
  if(max<=3){short++;if(fine){shortFine++;if(!shortWitness||max<shortWitness.max)shortWitness=rec;}}
  if(max<best){best=max;witness=rec;}
 }
 if(whole){
  for(let degree=0;degree<360;degree+=3)for(let inset=-3;inset<=4;inset+=.25)for(const angle of [0,-15,15,-30,30,-45,45]){
   const t=degree*Math.PI/180,a=t+angle*Math.PI/180,h={x:Math.cos(a),z:Math.sin(a)},w={x:-h.z,z:h.x};
   const radius=islandRadius(seed,id,t)+inset,p={x:Math.cos(t)*radius,z:Math.sin(t)*radius};
   tryCandidate(p,h,w,{degree,inset,angle});
  }
 }else{
  for(let cross=-24;cross<=24;cross+=.5){if(Math.abs(cross)<4.5)continue;for(let along=-8;along<=7;along+=.5)for(const angle of [0,-15,15,-30,30,-45,45,-60,60]){
   const a=angle*Math.PI/180,h={x:f.x*sign*Math.cos(a)+r.x*Math.sin(a),z:f.z*sign*Math.cos(a)+r.z*Math.sin(a)},w={x:r.x*Math.cos(a)-f.x*sign*Math.sin(a),z:r.z*Math.cos(a)-f.z*sign*Math.sin(a)};
   const p={x:d.berth.x+r.x*cross+f.x*sign*along,z:d.berth.z+r.z*cross+f.z*sign*along};
   tryCandidate(p,h,w,{cross,along,angle});
  }}
 }
 return {seed,id,whole,tested,wetDeck,short,shortFine,best,witness,shortWitness};
}
function qualified(seed,id,p,bag){
 const s=newWorld(seed);s.t=920;s.dawn=true;s.region=id;s.nav={version:1,mode:'moored',dock:id};s.shoalVisited=id==='shoal';
 Object.assign(s.player,p);Object.assign(s.bag,bag);return s;
}
function dryControl(seed,id,start){
 const s=qualified(seed,id,start,{bois:9,pierre:4,fibre:2}),candidates=[];
 for(let radius=.75;radius<=9;radius+=.25)for(let deg=0;deg<360;deg+=15){
  const a=deg*Math.PI/180,p={x:start.x+radius*Math.cos(a),z:start.z+radius*Math.sin(a)};
  if(canPlace(s,'scierie',p,0).ok)candidates.push(p);
 }
 let used=null,tries=0;
 for(const p of candidates){
  tries++;const trial=qualified(seed,id,start,{bois:9,pierre:4,fibre:2});if(!place(trial,'scierie',p,0).ok)continue;
  for(let i=0;i<200&&dist(trial.player,p)>3.4;i++){
   const dx=p.x-trial.player.x,dz=p.z-trial.player.z,d=Math.hypot(dx,dz);step(trial,.025,{x:dx/d,z:dz/d});
  }
  const b=trial.buildings.find(b=>b.kind==='scierie');if(!manage(trial,b.id,'sciage').ok)continue;
  const before=trial.t;for(let i=0;i<181;i++)step(trial,.25,zero);
  if(!manage(trial,b.id,'collect').ok)continue;
  used={p,distance:dist(start,p),walkTime:+(before-920).toFixed(3),productionTime:+(trial.t-before).toFixed(3),bag:trial.bag,out:stock(trial).planche,hp:trial.player.hp};break;
 }
 return {seed,id,start,count:candidates.length,tries,used};
}
function station(s){
 let p;for(let r=1.25;r<=3.35;r+=.25)for(let deg=0;deg<360;deg+=15){const a=deg*Math.PI/180,q={x:s.player.x+r*Math.cos(a),z:s.player.z+r*Math.sin(a)};if(!p&&canPlace(s,'scierie',q,0).ok)p=q;}
 assert.ok(p);assert.ok(place(s,'scierie',p,0).ok);const b=s.buildings.at(-1);assert.ok(manage(s,b.id,'sciage').ok);return {id:b.id,p};
}
function trip(s,target){
 let v=act(s);assert.ok(typeof v!=='string'&&v.ok&&atSea(s));let start=s.t,reopened=false;
 const pts=target==='shoal'?[...s.chart.routes.large,s.chart.docks.shoal.berth]:[...s.chart.routes.large.slice().reverse(),s.chart.docks.home.berth];
 for(let idx=0;idx<pts.length;idx++){
  const p=pts[idx],berth=idx===pts.length-1;let done=false;
  for(let i=0;i<2000;i++){
   const b=boatPose(s),gap=dist(b,p);
   if(!berth&&gap<1.8||berth&&gap<2.15&&Math.abs(b.speed)<.58){done=true;break;}
   const a=Math.atan2(p.x-b.x,p.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a));
   const throttle=Math.abs(turn)>.63||berth&&gap<2.05?0:berth&&gap<7?Math.max(.28,Math.min(.65,(gap-1.4)/5)):1;
   step(s,.025,zero,false,{steer:clamp(turn*2.8),throttle});assert.ok(dist(b,boatPose(s))<=.19);
   if(!reopened&&s.t-start>5){let raw=serialize(s);s=restore(raw);assert.ok(s);assert.equal(serialize(s),raw);reopened=true;}
  }assert.ok(done);
 }
 v=act(s);assert.ok(typeof v!=='string'&&v.ok&&s.region===target&&reopened);return {s,seconds:+(s.t-start).toFixed(3)};
}
function twoStations(seed){
 let s=qualified(seed,'home',newWorld(seed).chart.docks.home.land,{bois:18,pierre:8,fibre:4});
 const a=station(s),t1=trip(s,'shoal');s=t1.s;const b=station(s),t2=trip(s,'home');s=t2.s;
 const elapsed=s.t-920;assert.ok(dist(s.player,a.p)<=3.5);
 for(let i=0;i<Math.max(0,Math.ceil((45-elapsed)*4)+1);i++)step(s,.25,zero);
 assert.ok(manage(s,a.id,'collect').ok);const t3=trip(s,'shoal');s=t3.s;
 assert.ok(dist(s.player,b.p)<=3.5);assert.ok(manage(s,b.id,'collect').ok);assert.equal(stock(s).planche,6);assert.equal(s.player.hp,100);
 return {seed,a,b,seconds:[t1.seconds,t2.seconds,t3.seconds],elapsed:+(s.t-920).toFixed(3),bag:s.bag,planches:stock(s).planche,hp:s.player.hp,temp:s.player.temp};
}
const quay=seeds.flatMap(seed=>['home','shoal'].map(id=>inspect(seed,id))),coast=seeds.map(seed=>inspect(seed,'home',true));
const local=seeds.flatMap(seed=>[coast.find(x=>x.seed===seed),quay.find(x=>x.seed===seed&&x.id==='shoal')].map(x=>dryControl(seed,x.id,(x.shortWitness??x.witness).anchors[0].q)));
assert.ok(local.every(x=>x.used?.out===3&&x.used.hp===100),'contrôle sec sur chaque paire candidate');
const paired=seeds.map(twoStations);
console.log(JSON.stringify({quay,coast,local,paired},null,2));
