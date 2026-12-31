import assert from 'node:assert/strict';
const W=await import(new URL('src/world.ts','file://'+process.cwd()+'/'));
const {matinSansHache}=await import(new URL('tests/cap-camp-fixture.ts','file://'+process.cwd()+'/'));
const {avancer,bouche,marcher,sousRoche}=await import(new URL('tests/premiere-nuit-fixture.ts','file://'+process.cwd()+'/'));
const zero={x:0,z:0};
const EPS=1e-8;
const round=n=>Number(n.toFixed(3));
const vitals=s=>({t:round(s.t),temp:round(s.player.temp),hp:round(s.player.hp),died:s.died,bag:{...s.bag},region:s.region,point:{x:round(s.player.x),z:round(s.player.z)},warmth:W.warmth(s)});
const assertNoDeath=s=>assert.equal(s.died,0,JSON.stringify(vitals(s)));
const clone=s=>{const restored=W.restore(W.serialize(s));assert.ok(restored);return restored;};
function action(s) { const result=W.act(s);assert.ok(result!=='voile'&&result.ok,JSON.stringify(result));return result; }
function travel(s,destination,passage='large'){
 const initial=vitals(s),departure=s.t,bag={...s.bag};assert.ok(W.choosePassage(s,passage).ok);
 action(s);assert.ok(W.atSea(s));let distance=0;
 for(let i=0;i<10000;i++){const v=W.voyageStatus(s),b=W.boatPose(s);
   if(v.action==='dock'){action(s);assert.equal(s.region,destination);assert.equal(W.atSea(s),false);assertNoDeath(s);assert.deepEqual(s.bag,bag);return {seconds:round(s.t-departure),distance:round(distance),coldLoss:round(initial.temp-s.player.temp),departure:initial,arrived:vitals(s)};}
   const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,turn=Math.atan2(Math.sin(a),Math.cos(a)),gap=W.dist(b,v.target);
   W.step(s,1/60,zero,false,{steer:Math.max(-1,Math.min(1,turn*2.9)),throttle:Math.abs(turn)>.58||v.action==='slow'||v.targetKind==='mouillage'&&gap<1.6?0:gap<6?.42:1});
   distance+=W.dist(b,W.boatPose(s));
   assertNoDeath(s);
 }
 throw Error('route timeout');
}
function routeMarch(s,goal,range=.52,trace=[]){
 let stuck=0,shift=0,side=1;
 for(let i=0;i<480;i++){
  const gap=W.dist(s.player,goal);if(gap<=range){trace.push({x:s.player.x,z:s.player.z});return;}
  if(stuck>6&&i%18===0){shift=side*Math.min(1.62,Math.abs(shift)+.48);side*=-1;}
  if(stuck===0&&i%20===0)shift*=.36;
  const a=shift+Math.atan2(goal.x-s.player.x,goal.z-s.player.z);W.step(s,1/30,{x:Math.sin(a),z:Math.cos(a)});
  assertNoDeath(s);if(!trace.length||W.dist(trace.at(-1),s.player)>.7)trace.push({x:s.player.x,z:s.player.z});
  stuck=W.dist(s.player,goal)<gap-.008?Math.max(0,stuck-1):stuck+1;
 }
 throw Error('routeMarch '+JSON.stringify({seed:s.seed,goal,player:s.player}));
}
function prepare(seed,departAt){
 const s=matinSansHache(seed),start=s.t;
 marcher(s,bouche(s),.52);
 for(const [id,n] of [['start-1',4],['start-2',3],['start-4',3],['start-5',3]]){
  const node=s.nodes.find(v=>v.id===id);assert.ok(node);marcher(s,node,2.1);
  for(let i=0;i<n;i++){assert.equal(W.reach(s)?.id,id);assert.ok(W.gather(s).ok);avancer(s,.1);}
 }
 assert.deepEqual(s.bag,{bois:7,pierre:3,fibre:3,baies:0});assertNoDeath(s);sousRoche(s);
 const gathered=round(s.t-start);
 // Actual simulation at a functioning refuge, not direct t, pose or inventory assignment.
 if(departAt!==undefined)avancer(s,departAt-s.t);
 assertNoDeath(s);
 const route=[{x:s.player.x,z:s.player.z}];routeMarch(s,bouche(s),.52,route);routeMarch(s,{x:s.shelter.x+10,z:s.shelter.z+12},1,route);routeMarch(s,{x:22,z:-9},1,route);routeMarch(s,s.chart.docks.home.land,1.3,route);
 return {s,gathered,route};
}
function walkPrecise(s,q,range=.2){const start=s.t;let distance=0;for(let i=0;i<2200;i++){const gap=W.dist(s.player,q);if(gap<=range)return {seconds:round(s.t-start),distance:round(distance)};const before={...s.player};W.step(s,.025,{x:(q.x-before.x)/gap,z:(q.z-before.z)/gap});distance+=W.dist(before,s.player);assertNoDeath(s);}throw Error(JSON.stringify({reason:'walk',q,player:s.player,seed:s.seed}));}
function followRoute(s,route){
 const started=s.t;let distance=0;
 for(const q of route){const r=walkPrecise(s,q,.18);distance+=r.distance;}
 return {seconds:round(s.t-started),distance:round(distance)};
}
function homeCamp(s,route){
 return followRoute(s,route.slice().reverse());
}
function homeDock(s,route){
 return followRoute(s,route);
}
function warmUntil(s,target=90,max=60){
 const initial=vitals(s),start=s.t;
 while(s.player.temp<target&&s.t-start<max-EPS){W.step(s,.25,zero);assertNoDeath(s);}
 return {target,reached:s.player.temp>=target,seconds:round(s.t-start),initial,final:vitals(s)};
}
function buildAtPlateau(s,kinds){
 const p={x:s.shoal.plateau.x,z:s.shoal.plateau.z};
 const start=vitals(s),buildings=[];
 for(const kind of kinds){const check=W.inspectConstruction(s,kind,p,0);assert.ok(check.result.ok,check.result.why);assert.equal(check.regrowth.length,0,'avoid renewable obstruction');const result=W.place(s,kind,p,0);assert.ok(result.ok,result.why);buildings.push({kind,id:s.buildings.at(-1).id,pose:p});}
 return {start,final:vitals(s),buildings};
}
function excursion(s,quantity=1){
 const departureForReserve=vitals(s);const toReserve=walkPrecise(s,s.shoal.reserve,1.8);
 const originalReserve=s.shoal.reserve.left,originalBag=s.bag.pierre;for(let i=0;i<quantity;i++){assert.equal(W.reach(s)?.id,s.shoal.reserve.id);assert.ok(W.gather(s).ok);}
 assert.equal(s.shoal.reserve.left,originalReserve-quantity);assert.equal(s.bag.pierre,originalBag+quantity);
 const harvest=vitals(s);const returnToPlateau=walkPrecise(s,s.shoal.plateau);
 return {departureForReserve,toReserve,harvest,returnToPlateau,beforeWarm:vitals(s),reserveLeft:s.shoal.reserve.left};
}
function returnHome(s,route,reenter=true,passage='chenal'){
 const fromPlateau=vitals(s),walkToDock=walkPrecise(s,s.chart.docks.shoal.land,.45);
 const inward=travel(s,'home',passage),footToBase=homeCamp(s,route),atBase=vitals(s),warm=warmUntil(s,90,60);
 if(!reenter)return {fromPlateau,walkToDock,inward,footToBase,atBase,warm,end:vitals(s),seconds:round(s.t-fromPlateau.t)};
 // Route back to same expedition site for next productive outing.
 const footToQuay=homeDock(s,route),outward=travel(s,'shoal','chenal'),walkToPlateau=walkPrecise(s,s.shoal.plateau);
 return {fromPlateau,walkToDock,inward,footToBase,atBase,warm,footToQuay,outward,walkToPlateau,end:vitals(s),seconds:round(s.t-fromPlateau.t)};
}
const rows=[];
for(const seed of [42,233])for(const departAt of [1460,1474]){
 const {s,gathered,route}=prepare(seed,departAt);
 const outward=travel(s,'shoal');
 const walkToPlateau=walkPrecise(s,s.shoal.plateau);
 const origin=clone(s),snapshot=W.serialize(origin);
 const branches=[];
 for(const kind of ['none','roof','roof-fire']){
  const a=clone(origin);assert.equal(W.serialize(a),snapshot);
  const construction=buildAtPlateau(a,kind==='none'?[]:kind==='roof'?['toit']:['toit','feu']);
  const first=excursion(a);
  const afterFirst=clone(a);
  // No construction: only warm locally if it is actually warm (dry conditions).
  let recovery=null,second=null;
  if(kind==='none'&&a.player.temp<90){
    // Retreat is prudent: do not wait a full 35 sec exposed, risking a preventable death.
    recovery={kind:'returnHome',...returnHome(a,route)};
  } else recovery={kind:'local',...warmUntil(a,90,35)};
  if(a.player.temp>=75){
    second=excursion(a);
    if(kind!=='none'||a.player.temp>=90)second.recovery={kind:'local',...warmUntil(a,90,35)};
  }
  const raw=W.serialize(a),r=W.restore(raw);assert.ok(r);assert.equal(W.serialize(r),raw);
  branches.push({kind,construction,first,afterFirstForecast:W.thermalForecast(afterFirst,.25),recovery,second,end:vitals(a),reserveLeft:a.shoal.reserve.left});
 }
 const allAtOnce=[];
 for(const passage of ['chenal','large']){
   const direct=clone(origin);const work=excursion(direct,4);const retreat=returnHome(direct,route,false,passage);
   assert.equal(direct.shoal.reserve.left,0);assert.deepEqual(direct.bag,{bois:7,pierre:7,fibre:3,baies:0});assertNoDeath(direct);
   allAtOnce.push({passage,work,retreat,totalSeconds:round(direct.t-origin.t)});
 }
 const relief=clone(origin);const reliefWork=excursion(relief);
 const reliefStart=vitals(relief);const shelterKind=W.shoalWindShelter(relief);
 avancer(relief,10);assertNoDeath(relief);
 assert.equal(W.serialize(origin),snapshot,'all trials use independent read-only diagnostic clones');
 rows.push({seed,gathered,departAtRefuge:departAt,outward,walkToPlateau,arrival:vitals(origin),branches,allAtOnce,naturalRelief:{shelterKind,first:reliefWork,start:reliefStart,after10s:vitals(relief)}});
}
console.log(JSON.stringify({source:'579c42ace21ab5e7e6b770c2ff279c807aef263c',scope:'Branches cloned at identical arrival, actual paid gather/place/travel; no inventory or pose injection; native timings not human playtest',rows}));
