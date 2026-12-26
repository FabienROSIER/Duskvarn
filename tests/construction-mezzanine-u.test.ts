import {test} from 'node:test';
import assert from 'node:assert/strict';
import {J6,sweepLevelVolumes,worldPoint,type Terrain,type Volume} from '../src/construction-mezzanine.ts';
import {J6U,planMezzanineU,validateMezzanineU,surfaceHeightU,type UPlan} from '../src/construction-mezzanine-u.ts';
const flat:Terrain=()=>({y:2,dry:true});
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function make(a=0):UPlan{const r=planMezzanineU({x:4,z:3,a},flat);assert.ok(r.ok,r.why);return r.plan;}
test('J6 U offset H3.15 exact two true flights 10+11, two contiguous landing surfaces and 24 directed seams',()=>{
 for(const a of [0,Math.PI/4,-Math.PI/2]){
  const p=make(a);near(p.top,5.15);near(p.datum,2);assert.equal(p.surfaces.length,24);
  const low=p.surfaces.filter(s=>s.id.startsWith('low:')),high=p.surfaces.filter(s=>s.id.startsWith('high:'));
  assert.equal(low.length,10);assert.equal(high.length,11);
  for(const [steps,base,center] of [[low,2,-1.02],[high,3.5,.60]] as const)for(let i=0;i<steps.length;i++){
   const t=steps[i];near(t.y,base+.15*(i+1));near(t.bounds.xMax-t.bounds.xMin,1.4);near(t.bounds.zMax-t.bounds.zMin,.32);near((t.bounds.xMin+t.bounds.xMax)/2,center);
  }
  near(low[0].bounds.zMax,-2.22);near(low[9].bounds.zMin,-5.42);near(high[0].bounds.zMin,-5.02);near(high[10].bounds.zMax,-1.5);
  const L=p.surfaces.find(s=>s.id==='landing:low')!,R=p.surfaces.find(s=>s.id==='landing:high')!;
  near(L.y,3.5);near(R.y,3.5);near(L.bounds.xMax,R.bounds.xMin);near(L.bounds.zMin,R.bounds.zMin);
  near(L.bounds.zMax-L.bounds.zMin,1.4);near(R.bounds.zMax-R.bounds.zMin,1.8);
  assert.equal(p.portals.length,24);
  const chain=['ground',...low.map(t=>t.id),'landing:low','landing:high',...high.map(t=>t.id),'deck'];
  for(let i=0;i<p.portals.length;i++){
   const q=p.portals[i];assert.equal(q.from,chain[i]);assert.equal(q.to,chain[i+1]);assert.ok(q.spanMax-q.spanMin>=1.4-1e-8);
   assert.ok(Math.abs(q.toY-q.fromY)<=J6.maxStep+1e-8);
  }
  const horizontal=p.portals.find(q=>q.axis==='x')!;assert.equal(horizontal.from,'landing:low');assert.equal(horizontal.to,'landing:high');assert.equal(horizontal.direction,1);near(horizontal.at,L.bounds.xMax);near(horizontal.spanMax-horizontal.spanMin,1.4);
  assert.ok(p.portals.slice(0,11).every(q=>q.axis==='z'&&q.direction===-1));
  assert.ok(p.portals.slice(12).every(q=>q.axis==='z'&&q.direction===1));
  assert.ok(validateMezzanineU(p,flat));
 }
});
test('J6 U deck and landing pads independent, exact two upper face seats, no intersecting solid volumes',()=>{
 const p=make(),groups=['deck','landing:low','landing:high'];
 assert.equal(p.feet.filter(f=>f.owner==='deck').length,4);
 assert.equal(p.feet.filter(f=>f.owner.startsWith('landing:')).length,4);
 for(const f of p.feet){near(f.tipY,1.94);near(f.embedMin,.06);near(f.embedMax,.06);assert.ok(f.socketY>f.tipY);}
 for(const g of groups)assert.ok(p.feet.some(f=>f.owner===g));
 assert.equal(p.seats.length,2);
 for(const s of p.seats){const a=p.volumes.find(v=>v.id===s.dependent)!,b=p.volumes.find(v=>v.id===s.support)!;assert.ok(a&&b);near(s.xMax-s.xMin,1.6);near(s.yMax-s.yMin,.10);assert.ok(Math.abs(a.bounds.zMin-b.bounds.zMax)<1e-8||Math.abs(a.bounds.zMax-b.bounds.zMin)<1e-8);}
 const overlap=(a:Volume,b:Volume)=>Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>1e-8&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>1e-8&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>1e-8;
 for(let i=0;i<p.volumes.length;i++)for(let j=i+1;j<p.volumes.length;j++)assert.equal(overlap(p.volumes[i],p.volumes[j]),false,`${p.volumes[i].id}/${p.volumes[j].id}`);
 assert.ok(p.volumes.some(v=>v.id==='landing-notch-rail'));
});
test('J6 U distinct native layer identities and static swept corridors on flat ground at extra .05 headroom',()=>{
 const p=make(.71),center=worldPoint(p.pose,0,0);
 near(surfaceHeightU(p,{...center,surfaceId:'ground'},flat)!,2);near(surfaceHeightU(p,{...center,surfaceId:'deck'},flat)!,5.15);
 assert.equal(surfaceHeightU(p,{...center,surfaceId:'landing:low'},flat),undefined);
 const segments=[[{x:-2.2,z:0},{x:2.2,z:0}],[{x:-2.5,z:-1.7},{x:0,z:-1.7}],[{x:0,z:-1.7},{x:0,z:2.2}],[{x:-2.5,z:-1.82},{x:-1.02,z:-1.82}]];
 for(const [a,b] of segments){assert.equal(sweepLevelVolumes(a,b,2,2,p.volumes),undefined);assert.equal(sweepLevelVolumes(a,b,2.05,2.05,p.volumes),undefined);}
 const l={x:-1.02,z:-6.15},r={x:.60,z:-6.15};
 assert.equal(sweepLevelVolumes(l,r,3.5,3.5,p.volumes),undefined);
 assert.ok(sweepLevelVolumes({x:-1.02,z:-3.2},{x:.60,z:-3.2},2.45,2.45,p.volumes),'separation before landing');
 assert.ok(sweepLevelVolumes({x:-2.5,z:-3.2},{x:-1.02,z:-3.2},2,2,p.volumes),'under low flight no fake headroom');
 assert.equal(J6U.requiredHeadroom,J6.bodyHeight+.05);
});
test('J6 U terrain/pad samples and protected local volume, exact reconstruction fail closed',()=>{
 const p=make();assert.equal(validateMezzanineU({...p,top:p.top+.01},flat),false);
 assert.equal(validateMezzanineU({...p,feet:p.feet.slice(1)},flat),false);
 assert.equal(validateMezzanineU({...p,seats:p.seats.slice(1)},flat),false);
 assert.equal(validateMezzanineU({...p,portals:p.portals.slice(1)},flat),false);
 const pose={x:0,z:0,a:0};
 assert.equal(planMezzanineU({...pose,a:NaN},flat).ok,false);
 assert.equal(planMezzanineU(pose,()=>({y:2,dry:false})).ok,false);
 assert.equal(planMezzanineU(pose,(x,z)=>({y:Math.abs(x+1.58)<.2&&Math.abs(z+6.68)<.2?2.1:2,dry:true})).ok,false);
 assert.equal(planMezzanineU(pose,flat,[{id:'protected',bounds:{xMin:-2.4,xMax:-2.3,zMin:-1.9,zMax:-1.8},yMin:2,yMax:3}]).ok,false);
 assert.ok(Object.isFrozen(p));assert.deepEqual(make(),p);
});

