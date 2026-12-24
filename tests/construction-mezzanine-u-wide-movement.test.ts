import {test} from 'node:test';
import assert from 'node:assert/strict';
import {J6,worldPoint,localPoint,type Terrain,type Volume,type Walker} from '../src/construction-mezzanine.ts';
import {J6Wide,measureRailClearanceWide,planMezzanineWide,advanceMezzanineWide,surfaceHeightWide,groundRouteClearanceWide,canRemoveMezzanineWidePart,type WidePlan,type WideWalkResult} from '../src/construction-mezzanine-u-wide.ts';
const flat:Terrain=()=>({y:2,dry:true});
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function make(a=0):WidePlan{const r=planMezzanineWide({x:4,z:3,a},flat);assert.ok(r.ok,r.why);return r.plan;}
function walker(p:WidePlan,x:number,z:number,surfaceId='ground'):Walker{return {...worldPoint(p.pose,x,z),surfaceId};}
function move(p:WidePlan,w:Walker,x:number,z:number,obs:Volume[]=[]){const end=worldPoint(p.pose,x,z);return advanceMezzanineWide(p,w,end.x-w.x,end.z-w.z,flat,obs);}
function go(p:WidePlan,w:Walker,x:number,z:number,obs:Volume[]=[]){
 const r=move(p,w,x,z,obs);assert.equal(r.blocked,false,r.why);const q=worldPoint(p.pose,x,z);near(r.walker.x,q.x);near(r.walker.z,q.z);return r;
}
function chain(p:WidePlan,start:Walker,targets:readonly (readonly [number,number])[]){
 const results:WideWalkResult[]=[];let w=start;
 for(const [x,z] of targets){const r=go(p,w,x,z);results.push(r);let prev={...w,y:surfaceHeightWide(p,w,flat)!};
  for(const s of r.samples){assert.ok(Math.hypot(s.x-prev.x,s.z-prev.z)<=J6.maxSubstep+1e-7);assert.ok(Math.abs(s.y-prev.y)<=J6.maxStep+1e-7);prev=s;}w=r.walker;
 }return{w,samples:results.flatMap(r=>r.samples),crossings:results.flatMap(r=>r.crossings)};
}
const low=[-1.37,-1.82] as const,landingLow=[-1.37,-6.62] as const,landingHigh=[.65,-6.62] as const,deck=[.65,.1] as const;
test('J6 wide U true ascent and descent through all 24 portals, real low entrance, XZ turn and upper deck',()=>{
 for(const a of [0,Math.PI/4,-Math.PI/2]){
  const p=make(a),start=walker(p,-3,-1.82),up=chain(p,start,[low,landingLow,landingHigh,deck]);
  assert.deepEqual(up.crossings.map(q=>q.to),p.portals.map(q=>q.to));
  assert.equal(up.w.surfaceId,'deck');near(surfaceHeightWide(p,up.w,flat)!,5.15);
  const across=up.crossings.find(q=>q.axis==='x')!;assert.equal(across.from,'landing:low');assert.equal(across.to,'landing:high');near(across.fromY,3.5);near(across.toY,3.5);near(across.x,-.36);
  assert.ok(up.samples.filter(s=>s.surfaceId.startsWith('landing:')).length>15);
  const down=chain(p,up.w,[landingHigh,landingLow,low,[-3,-1.82]]);
  assert.deepEqual(down.crossings.map(q=>q.to),[...p.portals].reverse().map(q=>q.from));
  assert.equal(down.w.surfaceId,'ground');near(surfaceHeightWide(p,down.w,flat)!,2);
  assert.deepEqual(chain(p,start,[low,landingLow,landingHigh,deck]),up);
  // True direction reversal exactly at the bottom portal.
  const at=go(p,go(p,start,...low).walker,-1.37,-2.22);assert.equal(at.walker.surfaceId,'low:1');
  assert.equal(go(p,at.walker,...low).walker.surfaceId,'ground');
 }
});
test('J6 wide U actual two ground traversals and real lateral low approach, radius and .05 headroom retained',()=>{
 for(const a of [0,.71,Math.PI/2]){
  const p=make(a);
  const x0=walker(p,-2.5,0),x=chain(p,x0,[[2.5,0]]),z0=walker(p,-3,-1.7),z=chain(p,z0,[[0,-1.7],[0,2.2]]),l0=walker(p,-3,-1.82),l=chain(p,l0,[low]);
  for(const r of [x,z,l]){assert.equal(r.w.surfaceId,'ground');assert.equal(r.crossings.length,0);assert.ok(r.samples.every(s=>s.surfaceId==='ground'&&s.y===2));}
  const c=groundRouteClearanceWide(p,[x0,...x.samples,z0,...z.samples,l0,...l.samples],flat);
  assert.ok(c.ok);near(c.minHeadroom,2.90);assert.ok(c.minHeadroom>=J6Wide.requiredHeadroom);
  // Worse terrain under the upper two steps, still quantifiable and within target.
  const highPlane:Terrain=()=>({y:2.05,dry:true});
  const c2=groundRouteClearanceWide(p,[z0,...z.samples],highPlane);
  assert.ok(c2.ok);near(c2.minHeadroom,2.85);
  const g=go(p,x0,0,0).walker,d=walker(p,0,0,'deck');
  near(surfaceHeightWide(p,g,flat)!,2);near(surfaceHeightWide(p,d,flat)!,5.15);
 }
});
test('J6 wide U rail, wrong direction/side, no premature lane crossing, low obstacle and forged state refuse',()=>{
 const p=make(),g=walker(p,-3,-3.2);
 const lower=move(p,g,-1.37,-3.2);assert.ok(lower.blocked);assert.equal(lower.walker.surfaceId,'ground');
 const side=move(p,walker(p,-1.37,-3.3,'low:4'),.65,-3.3);assert.ok(side.blocked);assert.ok(side.walker.surfaceId.startsWith('low:'));
 const edge=move(p,walker(p,.65,0,'deck'),.65,2);assert.ok(edge.blocked);assert.equal(edge.walker.surfaceId,'deck');
 const notch=move(p,walker(p,.2,-5.2,'landing:high'),-.6,-5.2);assert.ok(notch.blocked);assert.equal(notch.walker.surfaceId,'landing:high');
 const y=advanceMezzanineWide(p,{...walker(p,0,0),y:5.15} as Walker,0,0,flat);assert.ok(y.blocked);assert.equal(y.samples.length,0);
 assert.equal(move(p,walker(p,0,0,'low:1'),0,.1).samples.length,0);
 const forged={...p,portals:p.portals.slice(1)};assert.equal(move(forged,walker(p,0,0),0,.1).samples.length,0);
});
test('J6 wide U real layer collision, thin intermediate, and blocked landing/portal without teleport',()=>{
 const p=make(.41),box=(id:string,xMin:number,xMax:number,zMin:number,zMax:number,yMin:number,yMax:number):Volume=>({id,bounds:{xMin,xMax,zMin,zMax},yMin,yMax});
 const g=walker(p,-1,0),d=walker(p,-1,0,'deck'),lo=box('low',-.01,.01,-.03,.03,2.1,3),hi=box('high',-.01,.01,-.03,.03,5.2,6);
 assert.ok(move(p,g,1,0,[lo]).blocked);assert.equal(move(p,d,1,0,[lo]).blocked,false);
 assert.equal(move(p,g,1,0,[hi]).blocked,false);assert.ok(move(p,d,1,0,[hi]).blocked);
 const thin=box('palier',-.361,-.359,-6.63,-6.61,3.6,3.61);
 const r=move(p,walker(p,-1.37,-6.62,'landing:low'),.65,-6.62,[thin]);assert.ok(r.blocked);assert.equal(r.walker.surfaceId,'landing:low');assert.equal(r.crossings.length,0);
 const highPortal=box('upper seam',.63,.67,-1.51,-1.49,5.16,5.20);
 const above=move(p,walker(p,.65,-4.7,'high:1'),.65,0,[highPortal]);assert.ok(above.blocked);assert.notEqual(above.walker.surfaceId,'deck');
});
test('J6 wide U pure removal guards both seats, independent pads, last access and occupancy under flights',()=>{
 const p=make(),outside=walker(p,-3,0);
 for(const id of ['deck','landing',p.feet[0].id])assert.equal(canRemoveMezzanineWidePart(p,id,outside,flat).ok,false);
 assert.equal(canRemoveMezzanineWidePart(p,'stair',walker(p,0,0,'deck'),flat).ok,false);
 assert.equal(canRemoveMezzanineWidePart(p,'stair',walker(p,0,-1.7),flat).ok,false);
 assert.equal(canRemoveMezzanineWidePart(p,'stair',outside,flat).ok,true);
});


test('J6 wide U actual centered and small offset routes retain position, visual proof separate from physical move',()=>{
 const p=make(.37);
 for(const offset of [0,.031,.04]){
  const lowX=J6Wide.lowCenter+offset,highX=J6Wide.highCenter+offset,z=J6Wide.turnZ;
  const start=walker(p,-3,-1.82);
  const r=chain(p,start,[[lowX,-1.82],[lowX,z],[J6Wide.lowCenter,z],[J6Wide.highCenter,z],[highX,z],[highX,.1]]);
  assert.equal(r.crossings.length,24);assert.equal(r.w.surfaceId,'deck');
  for(const a of r.samples.filter(v=>v.surfaceId.startsWith('low:')||v.surfaceId.startsWith('high:'))){
   const q=localPoint(p.pose,a.x,a.z),c=a.surfaceId.startsWith('low:')?J6Wide.lowCenter:J6Wide.highCenter;
   near(q.x-c,offset);
  }
  assert.equal(measureRailClearanceWide(p,offset).ok,offset<=.031);
  near(localPoint(p.pose,r.w.x,r.w.z).x,highX);
 }
 // Physical movement is not artificially recentered or blocked by the visual study.
 const lateral=go(p,walker(p,-1.37,-3.3,'low:4'),-1.12,-3.3);
 near(localPoint(p.pose,lateral.walker.x,lateral.walker.z).x,-1.12);
 assert.equal(measureRailClearanceWide(p,.25).ok,false);
});
