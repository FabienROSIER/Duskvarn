import {test} from 'node:test';
import assert from 'node:assert/strict';
import {J6,worldPoint,localPoint,type Terrain,type Volume,type Walker} from '../src/construction-mezzanine.ts';
import {J6U,planMezzanineU,advanceMezzanineU,surfaceHeightU,groundRouteClearanceU,canRemoveMezzanineUPart,type UPlan,type UWalkResult} from '../src/construction-mezzanine-u.ts';
const flat:Terrain=()=>({y:2,dry:true});
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function make(a=0):UPlan{const r=planMezzanineU({x:4,z:3,a},flat);assert.ok(r.ok,r.why);return r.plan;}
function walker(p:UPlan,x:number,z:number,surfaceId='ground'):Walker{return {...worldPoint(p.pose,x,z),surfaceId};}
function move(p:UPlan,w:Walker,x:number,z:number,obs:Volume[]=[]){const end=worldPoint(p.pose,x,z);return advanceMezzanineU(p,w,end.x-w.x,end.z-w.z,flat,obs);}
function go(p:UPlan,w:Walker,x:number,z:number,obs:Volume[]=[]){
 const r=move(p,w,x,z,obs);assert.equal(r.blocked,false,r.why);const q=worldPoint(p.pose,x,z);near(r.walker.x,q.x);near(r.walker.z,q.z);return r;
}
function chain(p:UPlan,start:Walker,targets:readonly (readonly [number,number])[]){
 const results:UWalkResult[]=[];let w=start;
 for(const [x,z] of targets){const r=go(p,w,x,z);results.push(r);let prev={...w,y:surfaceHeightU(p,w,flat)!};
  for(const s of r.samples){assert.ok(Math.hypot(s.x-prev.x,s.z-prev.z)<=J6.maxSubstep+1e-7);assert.ok(Math.abs(s.y-prev.y)<=J6.maxStep+1e-7);prev=s;}w=r.walker;
 }return{w,samples:results.flatMap(r=>r.samples),crossings:results.flatMap(r=>r.crossings)};
}
const low=[-1.02,-1.82] as const,landingLow=[-1.02,-6.15] as const,landingHigh=[.60,-6.15] as const,deck=[.60,.1] as const;
test('J6 U true ascent and descent through all 24 portals, real low entrance, XZ turn and upper deck',()=>{
 for(const a of [0,Math.PI/4,-Math.PI/2]){
  const p=make(a),start=walker(p,-2.5,-1.82),up=chain(p,start,[low,landingLow,landingHigh,deck]);
  assert.deepEqual(up.crossings.map(q=>q.to),p.portals.map(q=>q.to));
  assert.equal(up.w.surfaceId,'deck');near(surfaceHeightU(p,up.w,flat)!,5.15);
  const across=up.crossings.find(q=>q.axis==='x')!;assert.equal(across.from,'landing:low');assert.equal(across.to,'landing:high');near(across.fromY,3.5);near(across.toY,3.5);near(across.x,-.21);
  assert.ok(up.samples.filter(s=>s.surfaceId.startsWith('landing:')).length>15);
  const down=chain(p,up.w,[landingHigh,landingLow,low,[-2.5,-1.82]]);
  assert.deepEqual(down.crossings.map(q=>q.to),[...p.portals].reverse().map(q=>q.from));
  assert.equal(down.w.surfaceId,'ground');near(surfaceHeightU(p,down.w,flat)!,2);
  assert.deepEqual(chain(p,start,[low,landingLow,landingHigh,deck]),up);
  // True direction reversal exactly at the bottom portal.
  const at=go(p,go(p,start,...low).walker,-1.02,-2.22);assert.equal(at.walker.surfaceId,'low:1');
  assert.equal(go(p,at.walker,...low).walker.surfaceId,'ground');
 }
});
test('J6 U actual two ground traversals and real lateral low approach, radius and .05 headroom retained',()=>{
 for(const a of [0,.71,Math.PI/2]){
  const p=make(a);
  const x0=walker(p,-2.2,0),x=chain(p,x0,[[2.2,0]]),z0=walker(p,-2.5,-1.7),z=chain(p,z0,[[0,-1.7],[0,2.2]]),l0=walker(p,-2.5,-1.82),l=chain(p,l0,[low]);
  for(const r of [x,z,l]){assert.equal(r.w.surfaceId,'ground');assert.equal(r.crossings.length,0);assert.ok(r.samples.every(s=>s.surfaceId==='ground'&&s.y===2));}
  const c=groundRouteClearanceU(p,[x0,...x.samples,z0,...z.samples,l0,...l.samples],flat);
  assert.ok(c.ok);near(c.minHeadroom,2.90);assert.ok(c.minHeadroom>=J6U.requiredHeadroom);
  // Worse terrain under the upper two steps, still quantifiable and within target.
  const highPlane:Terrain=()=>({y:2.05,dry:true});
  const c2=groundRouteClearanceU(p,[z0,...z.samples],highPlane);
  assert.ok(c2.ok);near(c2.minHeadroom,2.85);
  const g=go(p,x0,0,0).walker,d=walker(p,0,0,'deck');
  near(surfaceHeightU(p,g,flat)!,2);near(surfaceHeightU(p,d,flat)!,5.15);
 }
});
test('J6 U rail, wrong direction/side, no premature lane crossing, low obstacle and forged state refuse',()=>{
 const p=make(),g=walker(p,-2.5,-3.2);
 const lower=move(p,g,-1.02,-3.2);assert.ok(lower.blocked);assert.equal(lower.walker.surfaceId,'ground');
 const side=move(p,walker(p,-1.02,-3.3,'low:4'),.6,-3.3);assert.ok(side.blocked);assert.ok(side.walker.surfaceId.startsWith('low:'));
 const edge=move(p,walker(p,.6,0,'deck'),.6,2);assert.ok(edge.blocked);assert.equal(edge.walker.surfaceId,'deck');
 const notch=move(p,walker(p,.2,-5.2,'landing:high'),-.6,-5.2);assert.ok(notch.blocked);assert.equal(notch.walker.surfaceId,'landing:high');
 const y=advanceMezzanineU(p,{...walker(p,0,0),y:5.15} as Walker,0,0,flat);assert.ok(y.blocked);assert.equal(y.samples.length,0);
 assert.equal(move(p,walker(p,0,0,'low:1'),0,.1).samples.length,0);
 const forged={...p,portals:p.portals.slice(1)};assert.equal(move(forged,walker(p,0,0),0,.1).samples.length,0);
});
test('J6 U real layer collision, thin intermediate, and blocked landing/portal without teleport',()=>{
 const p=make(.41),box=(id:string,xMin:number,xMax:number,zMin:number,zMax:number,yMin:number,yMax:number):Volume=>({id,bounds:{xMin,xMax,zMin,zMax},yMin,yMax});
 const g=walker(p,-1,0),d=walker(p,-1,0,'deck'),lo=box('low',-.01,.01,-.03,.03,2.1,3),hi=box('high',-.01,.01,-.03,.03,5.2,6);
 assert.ok(move(p,g,1,0,[lo]).blocked);assert.equal(move(p,d,1,0,[lo]).blocked,false);
 assert.equal(move(p,g,1,0,[hi]).blocked,false);assert.ok(move(p,d,1,0,[hi]).blocked);
 const thin=box('palier',-.211,-.209,-6.16,-6.14,3.6,3.61);
 const r=move(p,walker(p,-1.02,-6.15,'landing:low'),.6,-6.15,[thin]);assert.ok(r.blocked);assert.equal(r.walker.surfaceId,'landing:low');assert.equal(r.crossings.length,0);
 const highPortal=box('upper seam',.58,.62,-1.51,-1.49,5.16,5.20);
 const above=move(p,walker(p,.6,-4.7,'high:1'),.6,0,[highPortal]);assert.ok(above.blocked);assert.notEqual(above.walker.surfaceId,'deck');
});
test('J6 U pure removal guards both seats, independent pads, last access and occupancy under flights',()=>{
 const p=make(),outside=walker(p,-3,0);
 for(const id of ['deck','landing',p.feet[0].id])assert.equal(canRemoveMezzanineUPart(p,id,outside,flat).ok,false);
 assert.equal(canRemoveMezzanineUPart(p,'stair',walker(p,0,0,'deck'),flat).ok,false);
 assert.equal(canRemoveMezzanineUPart(p,'stair',walker(p,0,-1.7),flat).ok,false);
 assert.equal(canRemoveMezzanineUPart(p,'stair',outside,flat).ok,true);
});

