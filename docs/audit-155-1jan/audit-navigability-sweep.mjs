// Run from candidate root: node --experimental-strip-types docs/audit-155-1jan/audit-navigability-sweep.mjs
// Native controls, not a human playtest or route-finder. Prequalified dawn
// fixtures at the real quay isolate maritime mechanics, not first-night survival.
import assert from 'node:assert/strict';
import * as W from '../../src/world.ts';
const seeds=[];let x=1552027;
for(let i=0;i<64;i++){x=(Math.imul(x,1664525)+1013904223)>>>0;seeds.push(x);}
let arrivals=0,reloads=0,maxTicks=0;const failures=[],routes={large:0,chenal:0};
function driveOne(s){
 const v=W.voyageStatus(s),b=W.boatPose(s);
 if(v.action==='dock'){const r=W.act(s);assert.ok(typeof r!=='string'&&r.ok);return true;}
 const a=Math.atan2(v.target.x-b.x,v.target.z-b.z)-b.heading,d=Math.atan2(Math.sin(a),Math.cos(a)),g=W.dist(b,v.target);
 W.step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,d*2.9)),throttle:Math.abs(d)>.58||v.action==='slow'||v.targetKind==='mouillage'&&g<1.6?0:g<6?.42:1});
 assert.ok(W.dist(b,W.boatPose(s))<.19);assert.ok(W.dist(s.player,W.boatPose(s))<1e-8);
 return false;
}
for(const [i,seed] of seeds.entries()){
 let s=W.newWorld(seed);s.t=[900.05,1030,1520,1690][i%4];s.dawn=true;Object.assign(s.player,s.chart.docks.home.land);s.bag={bois:4,pierre:3,fibre:2,baies:1};W.discover(s);
 const bag={...s.bag};
 for(const target of ['shoal','home']){
  const pass=(i+(target==='home'?1:0))%2?'chenal':'large';
  try{
   assert.ok(W.choosePassage(s,pass).ok);const a=W.act(s);assert.ok(typeof a!=='string'&&a.ok);
   let landed=false;
   for(let k=0;k<4800;k++){
    if(driveOne(s)){landed=true;maxTicks=Math.max(maxTicks,k);break;}
    if(k===300){const raw=W.serialize(s),back=W.restore(raw);assert.ok(back);assert.equal(W.serialize(back),raw);assert.deepEqual(W.boatPose(back),W.boatPose(s));s=back;reloads++;}
   }
   assert.ok(landed);assert.equal(s.region,target);assert.equal(W.atSea(s),false);assert.equal(s.died,0);assert.deepEqual(s.bag,bag);
   const land=W.serialize(s),back=W.restore(land);assert.ok(back);assert.equal(W.serialize(back),land);s=back;
   arrivals++;routes[pass]++;
  }catch(e){failures.push({seed,target,pass,error:e.message,boat:W.boatPose(s),voyage:W.voyageStatus(s)});break;}
 }
}
console.log(JSON.stringify({seeds:seeds.length,arrivals,reloads,landRoundtrips:arrivals,routes,maxTicks,maxGameSeconds:maxTicks/60,failures},null,2));
assert.equal(failures.length,0);assert.equal(arrivals,128);assert.equal(reloads,128);
