// Recif pilot harness; no product import altered on disk.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
const repo=process.cwd();
const native=readFileSync(path.join(repo,'src/navigation.ts'),'utf8');
const terrainUrl=pathToFileURL(path.join(repo,'src/terrain.ts')).href;
const {generate,heightAt,radiusAt}=await import(terrainUrl);
const encode=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const baseline=await import(encode(stripTypeScriptTypes(native)));
function patch(source){
 const edit=(a,b)=>{assert.equal(source.split(a).length,2,'patch context exact');source=source.replace(a,b);};
 edit('onLandBlocked?:()=>void,','onLandBlocked?:()=>void,\n  localCurrent?: (point:NavPoint)=>NavPoint,');
 edit('if (Math.abs(speed) < 1e-8) { speed = 0; continue; }','if (Math.abs(speed) < 1e-8) speed = 0;\n    const current = localCurrent?.({x,z});\n    const magnitude = current && finitePoint(current) ? Math.hypot(current.x,current.z) : 0;\n    const ratio = magnitude > 1.2 ? 1.2 / magnitude : 1;\n    const cx = magnitude ? current!.x * ratio : 0, cz = magnitude ? current!.z * ratio : 0;\n    if (speed === 0 && cx === 0 && cz === 0) continue;');
 edit('x: x + (Math.sin(heading) * speed + localDrift.x * drift) * h,','x: x + (Math.sin(heading) * speed + localDrift.x * drift + cx) * h,');
 edit('z: z + (Math.cos(heading) * speed + localDrift.z * drift) * h,','z: z + (Math.cos(heading) * speed + localDrift.z * drift + cz) * h,');
 return source;
}
const patched=patch(native);
const candidate=process.argv.includes('--red') ? baseline : await import(encode(stripTypeScriptTypes(patched)));
const {initialNavigation, islandCenters, launch, makeNavigationMap, stepNavigation, tryDock, decodeNavigation, waterExposure}=candidate;
const T=.025, CALM={wind:0,storm:0}, SQUALL={wind:.78,storm:.9}, N={throttle:0,steer:0};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), clamp=n=>Math.max(-1,Math.min(1,n)), turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
function fixture(seed){
 const centers=islandCenters(seed), scale=id=>id==='home'?1:.43, iseed=id=>id==='home'?seed:seed^0x8632f11b;
 const sample=(id,p)=>heightAt(iseed(id),p.x/scale(id),p.z/scale(id))*(id==='home'?1:.58);
 const ports={radiusAt:(id,a)=>radiusAt(iseed(id),a)*scale(id),heightAt:sample,
  isLand:p=>['home','shoal'].some(id=>sample(id,{x:p.x-centers[id].x,z:p.z-centers[id].z})>.08),canDock:()=>true};
 const map=makeNavigationMap(seed,ports,{homeLand:generate(seed).rack});
 return {map,ports};
}
const field=(map,phase)=>(p)=>{
 const r=dist(p,map.routes.chenal[1]),f=r>=10?0:r<=4?1:(10-r)/6;
 return {x:map.side.x*phase*1.2*f,z:map.side.z*phase*1.2*f};
};
function step(map,ports,s,dt,input,current,onBlocked){
 return stepNavigation(map,ports,s,dt,input,CALM,map.side,onBlocked,current);
}
function depart(map,ports,origin){
 const moored=origin==='home'?initialNavigation():{version:1,mode:'moored',dock:origin};
 const r=launch(map,ports,moored,map.docks[origin].land);assert.equal(r.ok,true);return r.state;
}
function drive(map,ports,origin,route,current,implementation=candidate){
 let s=depart(map,ports,origin),time=0,blocked=0,steer=0,maxDeflection=0,states=[], maxCurrent=0;
 const dest=origin==='home'?'shoal':'home';
 const targets=origin==='home'?[...map.routes[route],map.docks[dest].berth]:[...map.routes[route]].reverse().concat(map.docks[dest].berth);
 for(let i=0;i<targets.length;i++){
  const goal=targets[i],berth=i===targets.length-1;let done=false;
  for(let f=0;f<1400;f++){
   const gap=dist(s,goal);
   if((!berth&&gap<1.8)||(berth&&gap<2.15&&Math.abs(s.speed)<.58)){done=true;break;}
   const angle=turn(Math.atan2(goal.x-s.x,goal.z-s.z)-s.heading);
   const throttle=Math.abs(angle)>.63||(berth&&gap<2.05)?0:berth&&gap<7?Math.max(.28,Math.min(.65,(gap-1.4)/5)):1;
   const ctrl={throttle,steer:clamp(angle*2.8)};
   steer+=Math.abs(ctrl.steer)*T;
   const next=implementation.stepNavigation(map,ports,s,T,ctrl,CALM,map.side,()=>blocked++,current);
   assert.ok(dist(s,next)<.19,'no teleport');assert.equal(ports.isLand(next),false);
   assert.deepEqual(decodeNavigation(map,ports,JSON.parse(JSON.stringify(next))),next,'valid native codec');
   maxCurrent=Math.max(maxCurrent,Math.hypot(current?.(s).x??0,current?.(s).z??0));
   states.push({s,ctrl});s=next;time+=T;
  }
  assert.ok(done, 'unreachable '+i+' '+JSON.stringify(s));
 }
 const dock=tryDock(map,ports,s);assert.equal(dock.ok,true);assert.equal(dock.dock.island,dest);
 return {s,time,blocked,steer,maxCurrent,states};
}
let report=[];
for(const seed of [42,317]){
 const {map,ports}=fixture(seed);
 for(const phase of [-1,1]){
  const current=field(map,phase),p=map.routes.chenal[1],at={...depart(map,ports,'home'),...p,speed:0};
  assert.ok(decodeNavigation(map,ports,at),'neutral field fixture valid water');
  let s=at;
  for(let i=0;i<80;i++)s=step(map,ports,s,T,N,current);
  const projection=(s.x-at.x)*map.side.x+(s.z-at.z)*map.side.z;
  assert.ok(projection*phase>=1,'autonomous current drift at rest: '+projection);
  const moored=initialNavigation();assert.deepEqual(step(map,ports,moored,.25,N,current),moored);
  const near=depart(map,ports,'home');assert.deepEqual(step(map,ports,near,.25,N,current),near);
  for(const origin of ['home','shoal']){
   const calm=drive(map,ports,origin,'large',current),active=drive(map,ports,origin,'chenal',current),ref=drive(map,ports,origin,'chenal',undefined);
   assert.equal(calm.blocked+active.blocked,0);assert.equal(calm.maxCurrent,0);assert.ok(active.maxCurrent>.5);
   let same=ref.states[0].s, maxDelta=0;
   for(const {s,ctrl} of ref.states){maxDelta=Math.max(maxDelta,dist(s,same));same=step(map,ports,same,T,ctrl,current);}
   assert.ok(maxDelta>=2,'same inputs must diverge >=2m: '+maxDelta);
   report.push({seed,phase,origin,drift:projection,calmTime:calm.time,activeTime:active.time,refTime:ref.time,calmSteer:calm.steer,activeSteer:active.steer,refSteer:ref.steer,maxDelta,blocked:active.blocked,calmBlocked:calm.blocked});
  }
 }
}

for(const seed of [42,317]){
 const {map,ports}=fixture(seed);
 let native=depart(map,ports,'home'),trial=native;
 for(let f=0;f<500;f++){
  const ctrl={throttle:Math.sin(f*.14),steer:Math.cos(f*.03)};
  native=baseline.stepNavigation(map,ports,native,.025,ctrl,SQUALL,map.side);
  trial=candidate.stepNavigation(map,ports,trial,.025,ctrl,SQUALL,map.side);
  assert.deepEqual(trial,native,'legacy exact with no callback');
 }
 // Native reef lip, zero throttle current toward obstacle, native navigability rejects.
 const p={x:map.reef.center.x-map.forward.x*(map.reef.alongRadius+2.4),z:map.reef.center.z-map.forward.z*(map.reef.alongRadius+2.4)};
 let s={...depart(map,ports,'home'),...p,speed:0},initial=s;
 assert.ok(decodeNavigation(map,ports,s));
 const inflow=()=>({x:map.forward.x*1.2,z:map.forward.z*1.2});
 for(let i=0;i<200;i++){
  const next=step(map,ports,s,.025,N,inflow);assert.ok(decodeNavigation(map,ports,next));s=next;
 }
 assert.ok(dist(initial,s)>1&&dist(initial,s)<2.1,'reef stops current drift');
 assert.equal(s.speed,0);
 // Invalid and excessive field values fail closed or clamp.
 const open={...depart(map,ports,'home'),...map.routes.chenal[1],speed:0};
 assert.deepEqual(step(map,ports,open,.25,N,()=>({x:NaN,z:0})),open);
 assert.ok(dist(open,step(map,ports,open,.25,N,()=>({x:100,z:0})))<=.301);
}
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--legacy')) {
 const raw=readFileSync(path.join(repo,'tests/navigation.test.ts'),'utf8');
 const legacy=raw.replace("'../src/terrain.ts'",JSON.stringify(terrainUrl)).replace("'../src/navigation.ts'",JSON.stringify(encode(stripTypeScriptTypes(patched))));
 await import(encode(stripTypeScriptTypes(legacy)));
}