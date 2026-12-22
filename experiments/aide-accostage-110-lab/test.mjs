import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {stripTypeScriptTypes} from 'node:module';
const base=path.resolve('src'),native=await import(pathToFileURL(path.join(base,'navigation.ts')).href),world=await import(pathToFileURL(path.join(base,'world.ts')).href),{clochesApproaches}=await import(pathToFileURL(path.join(base,'cloches-approaches-trial.ts')).href);
const raw=readFileSync(path.join(base,'world.ts'),'utf8').replace(/from\s+(['"])(\.\/[^'"]+)\1/g,(m,q,p)=>'from '+JSON.stringify(pathToFileURL(path.resolve(base,p)).href))+'\nexport {sailingChart as labChart, chartsCite as labCite, sailingPorts as labPorts};';
const lab=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(raw)).toString('base64'));
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function fixture(seed,kind='shoal'){
 const s=world.newWorld(seed);s.t=1000;s.dawn=true;s.visits.ruins=true;s.axe=true;s.shoalVisited=true;
 if(kind==='cloches'){
  const c=clochesApproaches(seed,s.chart,p=>world.worldHeight(seed,p.x,p.z));
  return {s,map:c.chart,ports:c.ports,id:'shoal',branches:Object.entries(c.branches).map(([id,points])=>({id,points})),dock:c.site.dock};
 }
 const map=lab.labChart(s),ports=lab.labPorts(s);return {s,map,ports,id:kind,dock:map.docks[kind],branches:[]};
}
function at(f,a,b=0,speed=0,offsetHeading=0){
 const d=f.dock,u={x:Math.sin(d.departHeading),z:Math.cos(d.departHeading)},cross={x:-u.z,z:u.x};
 return {version:1,mode:'sailing',x:d.berth.x+u.x*a+cross.x*b,z:d.berth.z+u.z*a+cross.z*b,heading:wrap(d.departHeading+Math.PI+offsetHeading),speed,lastDock:f.id==='home'?'shoal':'home'};
}
import {advisory,segment} from './advice.mjs';
const dot=(a,b)=>a.x*b.x+a.z*b.z;
const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
let report=[];
for(const seed of [42,317])for(const id of ['home','shoal']){
 const f=fixture(seed,id),s=at(f,8,0,5.55),copy=JSON.stringify(s),worldBefore=world.serialize(f.s);
 const prepare=advisory(f,s);assert.equal(prepare.brake,'prepare');assert.equal(prepare.canDock,false);
 assert.equal(JSON.stringify(s),copy);assert.equal(world.serialize(f.s),worldBefore);
 const now=advisory(f,at(f,6,0,5.55));assert.equal(now.brake,'now');
 assert.ok(Math.abs(now.stop-2.982)<.03);assert.ok(Math.abs(now.entry-3.45)<1e-8);
 assert.equal(advisory(f,at(f,2,0,.60,Math.PI)).status,'dock','native facing-away docking remains allowed');
 const fast=advisory(f,at(f,2,0,.7));assert.equal(fast.status,'approach');assert.equal(fast.brake,'now');assert.equal(fast.canDock,false);
 const offLeft=advisory(f,at(f,8,-2,0)),offRight=advisory(f,at(f,8,2,0));
 assert.equal(offLeft.axisSide,'left');assert.equal(offRight.axisSide,'right');assert.equal(offLeft.relative.side,'right');assert.equal(offRight.relative.side,'left');
 assert.equal(offLeft.movement,'stopped');assert.equal(offLeft.brake,'none');
 const behind=advisory(f,at(f,8,0,0,Math.PI));assert.equal(behind.relative.longitudinal,'behind');assert.equal(behind.relative.bowTurn,'either');
 const back=advisory(f,at(f,6,0,-2.3,Math.PI));assert.equal(back.movement,'reverse');assert.ok(back.entry!==null);assert.equal(back.movingAway,false);
 const away=advisory(f,at(f,4,0,4,Math.PI));assert.equal(away.movingAway,true);assert.equal(away.brake,'none');
 assert.equal(advisory(f,at(f,20,0,5.55)).status,'remote');
 assert.equal(advisory(f,s,false).status,'none');
 assert.equal(advisory(f,{...s,speed:NaN}).status,'invalid');
 assert.equal(advisory(f,{version:1,mode:'moored',dock:id}).status,'none');
 const denied={...f,ports:{...f.ports,canDock:()=>false}};
 assert.equal(advisory(denied,at(f,2,0,0)).status,'unavailable');
 // Native exact capture respects a land lip. Inject only an isolated geometry test port.
 const lip=at(f,1.1),blocked={...f,ports:{...f.ports,isLand:p=>D(p,lip)<.29||f.ports.isLand(p)}};
 const q=at(f,2.2,0,0),b=advisory(blocked,q);assert.equal(b.canDock,false);assert.equal(b.status,'blocked');
 const otherId=id==='home'?'shoal':'home',other={...f,id:otherId,dock:f.map.docks[otherId]};
 const otherCue=advisory(other,at(f,2,0,0));assert.equal(otherCue.status,'other-dock');assert.equal(otherCue.nativeDock,id);assert.equal(otherCue.canDock,false);
 report.push({seed,id,prepare:{gap:prepare.gap,entry:prepare.entry,stop:prepare.stop},now:now.brake,offLeft:offLeft.relative.side,offRight:offRight.relative.side,back:back.relative.longitudinal,away:away.suggestion});
}
for(const seed of [42,317]){
 const f=fixture(seed,'cloches');
 const q=at(f,10,0,0),cue=advisory(f,q);assert.equal(cue.status,'blocked');assert.equal(cue.target,null);assert.equal(cue.alternatives.length,2);
 for(const a of cue.alternatives){assert.ok(a.via.length>=2);const chain=[q,...a.via];assert.ok(chain.slice(1).every((p,i)=>segment(f,q,chain[i],p)));}
 const no=advisory({...f,branches:[]},q);assert.equal(no.status,'blocked');assert.equal(no.alternatives.length,0);
 const stack=advisory(f,at(f,8,0,0));assert.equal(stack.status,'invalid');
 assert.equal(advisory(f,at(f,2,0,.6)).status,'dock');
 report.push({seed,id:'cloches',blocked:cue.status,alternatives:cue.alternatives.map(a=>({id:a.id,waypoint:a.waypoint,length:a.length})),invalidStack:stack.status});
}
console.log(JSON.stringify(report,null,2));function simulate(f,b,policy){
 let s=at(f,8,b,5.55),time=0,braked=false,brakeGap=null,blocked=0,passed=false,minimum=Infinity,creep=false,success=false,end=null;
 const u={x:Math.sin(f.dock.departHeading),z:Math.cos(f.dock.departHeading)};
 for(let i=0;i<480;i++){
  const dock=native.tryDock(f.map,f.ports,s),gap=D(s,f.dock.berth),along=dot(sub(s,f.dock.berth),u);
  minimum=Math.min(minimum,along);if(along<0)passed=true;
  if(dock.ok){success=true;end=s;break;}
  let signal=policy==='native'?(dock.reason==='too-fast'&&gap<3?'now':'none'):advisory(f,s).brake;
  if(!braked&&signal==='now'){braked=true;brakeGap=gap;}
  if(braked&&!creep&&Math.abs(s.speed)<.10)creep=true;
  const throttle=!braked?1:creep?.10:0;
  // Same simple human-like policy: no steer, same held throttle/release/creep after stop. Helper only supplies advisory.
  s=native.stepNavigation(f.map,f.ports,s,.025,{steer:0,throttle},{wind:0,storm:0},f.map.side,()=>blocked++);
  time+=.025;
 }
 return {seed:f.s.seed,id:f.id,b,policy,success,passed,minimum,brakeGap,blocked,time,creep,finalSpeed:end?.speed};
}
const policies=[];
for(const seed of [42,317])for(const id of ['home','shoal'])for(const b of [0,-2,2]){
 const f=fixture(seed,id);policies.push({seed,id,b,control:simulate(f,b,'native'),candidate:simulate(f,b,'helper')});
}
assert.ok(policies.every(p=>p.control.success&&p.candidate.success&&p.control.passed&&!p.candidate.passed&&p.control.blocked===0&&p.candidate.blocked===0));console.log(JSON.stringify(policies,null,2));
function routePilot(f,initial,alt){
 let s=initial,time=0,blocked=0,failed=null;
 const targets=alt.via;
 for(let i=0;i<targets.length;i++){
  const goal=targets[i],berth=i===targets.length-1;let done=false;
  for(let n=0;n<1600;n++){
   const gap=D(s,goal);
   if((!berth&&gap<.65)||(berth&&gap<2.15&&Math.abs(s.speed)<.58)){done=true;break;}
   const angle=wrap(Math.atan2(goal.x-s.x,goal.z-s.z)-s.heading);
   const throttle=Math.abs(angle)>.63||(berth&&gap<2.05)?0:gap<4?Math.max(.20,Math.min(.5,(gap-.5)/5)):.6;
   s=native.stepNavigation(f.map,f.ports,s,.025,{throttle,steer:Math.max(-1,Math.min(1,angle*2.8))},{wind:0,storm:0},f.map.side,()=>blocked++);
   time+=.025;
  }
  if(!done){failed=i;break;}
 }
 const dock=native.tryDock(f.map,f.ports,s);
 return {seed:f.s.seed,route:alt.id,failed,success:dock.ok,blocked,time};
}
const routes=[];
for(const seed of [42,317]){
 const f=fixture(seed,'cloches'),s=at(f,10,0,0),cue=advisory(f,s);
 for(const a of cue.alternatives)routes.push(routePilot(f,s,a));
}
assert.ok(routes.every(r=>r.success&&!r.failed&&r.blocked===0));console.log(JSON.stringify(routes,null,2));