import {test} from 'node:test';
import assert from 'node:assert/strict';
import {J6,sweepLevelVolumes,worldPoint,type Terrain,type Volume} from '../src/construction-mezzanine.ts';
import {planMezzanineU,validateMezzanineU} from '../src/construction-mezzanine-u.ts';
import {J6Wide,planMezzanineWide,validateMezzanineWide,measureRailClearanceWide,type WidePlan} from '../src/construction-mezzanine-u-wide.ts';
const flat:Terrain=()=>({y:2,dry:true});
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function make(a=0):WidePlan{const r=planMezzanineWide({x:4,z:3,a},flat);assert.ok(r.ok,r.why);return r.plan;}
test('J6 revised U exact deck 3.6×3, 1.8m useful flights, 21 treads and 24 seams, legacy oracle unchanged',()=>{
 for(const a of [0,.71,-Math.PI/2]){
  const p=make(a);near(p.top,5.15);assert.equal(p.surfaces.length,24);assert.equal(p.portals.length,24);
  const deck=p.surfaces.find(s=>s.id==='deck')!;near(deck.bounds.xMax-deck.bounds.xMin,3.6);near(deck.bounds.zMax-deck.bounds.zMin,3);
  const low=p.surfaces.filter(s=>s.id.startsWith('low:')),high=p.surfaces.filter(s=>s.id.startsWith('high:'));assert.equal(low.length,10);assert.equal(high.length,11);
  for(const [steps,base,c] of [[low,2,-1.37],[high,3.5,.65]] as const)for(let i=0;i<steps.length;i++){const s=steps[i];near(s.y,base+(i+1)*.15);near(s.bounds.xMax-s.bounds.xMin,1.8);near(s.bounds.zMax-s.bounds.zMin,.32);near((s.bounds.xMax+s.bounds.xMin)/2,c);}
  const exit=p.portals.at(-1)!;near(exit.spanMin,-.25);near(exit.spanMax,1.55);near(exit.at,-1.5);
  const turn=p.portals.find(q=>q.axis==='x')!;near(turn.at,-.36);near(turn.spanMax-turn.spanMin,2.20);
  assert.ok(validateMezzanineWide(p,flat));assert.equal(validateMezzanineU(p,flat),false);
  const old=planMezzanineU(p.pose,flat);assert.ok(old.ok);assert.equal(validateMezzanineWide(old.plan,flat),false);
 }
});
test('J6 revised U actual rail volumes certify centered tool width and continuous turning capsule, not edge immunity',()=>{
 const p=make(),m=measureRailClearanceWide(p);
 near(m.flightMinHalfClearance,.90);near(m.flightMargin,.90-.81805);near(m.centerOffsetAllowance,.90-.81805-.05);
 near(m.turnMinRadius,1.10);near(m.turnMargin,1.10-1.010276);assert.ok(m.ok);
 assert.equal(measureRailClearanceWide(p,.031).ok,true);
 assert.equal(measureRailClearanceWide(p,.04).ok,false);
 assert.equal(J6.radius,.29);assert.equal(J6Wide.requiredHeadroom,2.782);
 const intruder:Volume={id:'rail-intruder',bounds:{xMin:-.40,xMax:-.32,zMin:-6.57,zMax:-6.47},yMin:3.5,yMax:4.46};
 const altered={...p,volumes:[...p.volumes,intruder]};assert.equal(measureRailClearanceWide(altered).ok,false);
});
test('J6 revised U support contacts, no solid overlap, real deck exit and lower/ground approach clearance',()=>{
 const p=make();assert.equal(p.feet.filter(f=>f.owner==='deck').length,4);assert.equal(p.feet.filter(f=>f.owner.startsWith('landing:')).length,4);assert.equal(p.feet.length,18);
 for(const f of p.feet){near(f.tipY,1.94);near(f.embedMin,.06);near(f.embedMax,.06);}
 for(const f of p.feet.filter(f=>f.owner==='deck')){near(Math.abs(f.x),1.5);near(Math.abs(f.z),1.2);near(f.socketY,4.97);}
 for(const s of p.seats){near(s.xMax-s.xMin,2);near(s.yMax-s.yMin,.10);}
 const overlap=(a:Volume,b:Volume)=>Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>1e-8&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>1e-8&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>1e-8;
 for(let i=0;i<p.volumes.length;i++)for(let j=i+1;j<p.volumes.length;j++)assert.equal(overlap(p.volumes[i],p.volumes[j]),false);
 for(const [a,b] of [[{x:-2.5,z:0},{x:2.5,z:0}],[{x:-3,z:-1.7},{x:0,z:-1.7}],[{x:0,z:-1.7},{x:0,z:2.2}],[{x:-3,z:-1.82},{x:-1.37,z:-1.82}]]){
  assert.equal(sweepLevelVolumes(a,b,2,2,p.volumes),undefined);assert.equal(sweepLevelVolumes(a,b,2.05,2.05,p.volumes),undefined);
 }
 assert.equal(sweepLevelVolumes({x:.65,z:-1.6},{x:.65,z:-1.2},5.15,5.15,p.volumes),undefined);
});
test('J6 revised U new footprint rejects missing/forged joints and bad ground at new outer landing and deck pad',()=>{
 const p=make();assert.equal(validateMezzanineWide({...p,seats:p.seats.slice(1)},flat),false);assert.equal(validateMezzanineWide({...p,feet:p.feet.slice(1)},flat),false);assert.equal(validateMezzanineWide({...p,portals:p.portals.slice(1)},flat),false);
 const pose={x:0,z:0,a:0};
 assert.equal(planMezzanineWide(pose,(x,z)=>({y:Math.abs(x+2.33)<.16&&Math.abs(z+7.48)<.16?2.10:2,dry:true})).ok,false);
 assert.equal(planMezzanineWide(pose,(x,z)=>({y:Math.abs(x-1.5)<.16&&Math.abs(z-1.2)<.16?2.10:2,dry:true})).ok,false);
 assert.equal(planMezzanineWide(pose,flat,[{id:'blocked approach',bounds:{xMin:-2.9,xMax:-2.8,zMin:-1.9,zMax:-1.8},yMin:2,yMax:3}]).ok,false);
 assert.ok(Object.isFrozen(p));assert.deepEqual(make(),p);
});

