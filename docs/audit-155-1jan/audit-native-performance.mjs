// node --experimental-strip-types docs/audit-155-1jan/audit-native-performance.mjs /path/to/old-checkout
// Paired measurements on one Node runner; not a benchmark of any smartphone/GPU.
// Synthetic load fixture: budget and positions are assigned for construction
// probes, all buildings are committed by actual place, each save restored by
// both versions. No game/player production state modified.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import * as C from '../../src/world.ts';
const B=await import(pathToFileURL(resolve(process.argv[2],'src/world.ts')).href);
const seeds=[42,233,317],sizes=[0,24,80],samples=7;
const emptyDir={x:0,z:0},probeCount=600;
const timing=(fn,n)=>{let k=0,t=performance.now();for(let i=0;i<n;i++)k+=fn(i);return {ms:performance.now()-t,k};};
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
const metrics=[];
function fixture(seed,size){
 const s=C.newWorld(seed);s.bag={bois:100,pierre:100,fibre:100,baies:100};s.t=930;s.dawn=true;
 const node=s.nodes.find(n=>n.id==='start-0');const stand={x:node.x+2.1,z:node.z};
 Object.assign(s.player,stand);C.discover(s);
 const center={...stand};let attempts=0;
 // Place accepted walls in a broad grid, but don't obstruct the deliberate
 // harvest witness. Offset fixture positions only to isolate placement cost.
 for(let ring=1;ring<30&&s.buildings.length<size;ring++){
  for(let ix=-ring;ix<=ring&&s.buildings.length<size;ix++)for(let iz=-ring;iz<=ring&&s.buildings.length<size;iz++){
   if(Math.max(Math.abs(ix),Math.abs(iz))!==ring)continue;
   const p={x:center.x+ix*3.1,z:center.z+iz*2.7};if(C.dist(p,stand)<4.4||C.dist(p,node)<3.5)continue;
   Object.assign(s.player,{x:p.x,z:p.z+2.1});s.bag.bois=100;s.bag.fibre=100;
   attempts++;
   C.place(s,'mur',p,(ix+iz)%2?Math.PI/2:0);
  }
 }
 assert.equal(s.buildings.length,size,seed+' '+size);Object.assign(s.player,stand);s.bag={bois:100,pierre:100,fibre:100,baies:100};C.discover(s);
 const raw=C.serialize(s),a=C.restore(raw),b=B.restore(raw);
 assert.ok(a&&b);assert.equal(C.serialize(a),raw);assert.equal(B.serialize(b),raw);
 assert.equal(C.reach(a)?.id,node.id);assert.equal(B.reach(b)?.id,node.id);
 return {raw,attempts,stand,node};
}
function ops(W,raw,stand,node){
 const s=W.restore(raw),walk=W.restore(raw),points=[];
 assert.ok(s&&walk);
 for(let i=0;i<32;i++){const a=i*Math.PI/16,r=2.8+(i%3)*1.3;points.push({p:{x:stand.x+r*Math.cos(a),z:stand.z+r*Math.sin(a)},a});}
 return {
  reach:{n:40000,fn:()=>W.reach(s)?.left??0},
  hud:{n:8000,fn:()=>{const f=W.footInteraction(s);return W.resourceCycleHud(s,f.hint,true).length+W.context(s).length;}},
  ghost:{n:probeCount,fn:i=>{const {p,a}=points[i%points.length];return W.inspectConstruction(s,i%2?'mur':'scierie',p,a).result.ok?1:0;}},
  step:{n:3500,fn:()=>{W.step(walk,1/60,emptyDir);return walk.player.hp;}},
 };
}
for(const seed of seeds)for(const size of sizes){
 const f=fixture(seed,size),base=ops(B,f.raw,f.stand,f.node),candidate=ops(C,f.raw,f.stand,f.node);
 for(const key of Object.keys(base)){
  const a=base[key],b=candidate[key],times=[],checks=[];
  timing(a.fn,a.n);timing(b.fn,b.n);
  for(let i=0;i<samples;i++){
   // Alternate order; each state is regenerated for mutating time steps.
   const aa=key==='step'?ops(B,f.raw,f.stand,f.node)[key]:a,bb=key==='step'?ops(C,f.raw,f.stand,f.node)[key]:b;
   let t0,t1;if(i%2){t1=timing(bb.fn,bb.n);t0=timing(aa.fn,aa.n);}else{t0=timing(aa.fn,aa.n);t1=timing(bb.fn,bb.n);}
   times.push([t0.ms,t1.ms]);checks.push([t0.k,t1.k]);
  }
  // Resource text and permitted construction change for intentionally fixed
  // bugs; don't equate length/result counts to an invariant.
  if(key==='reach'||key==='step')assert.ok(checks.every(([a,b])=>a===b),JSON.stringify({seed,size,key,checks}));
  const old=median(times.map(x=>x[0])),next=median(times.map(x=>x[1]));
  const row={seed,size,key,n:a.n,attempts:f.attempts,baseMilliseconds:old,candidateMilliseconds:next,pairedRatio:median(times.map(([x,y])=>y/x)),times,checks};metrics.push(row);console.log(JSON.stringify(row));
 }
}
console.log(JSON.stringify({metrics},null,2));
