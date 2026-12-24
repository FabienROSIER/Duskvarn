import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worldPoint,localPoint,type Terrain,type Walker,type Volume} from '../src/construction-mezzanine.ts';
import {planMezzanineTerrain} from '../src/construction-mezzanine-terrain.ts';
import {newWorld,constructionGround,serialize,dist} from '../src/world.ts';
import {legacyBuildingShore} from '../src/rive-ouvrages.ts';
import {createAutonomousDatum,planAutonomousUnit,advanceAutonomousUnit,validateAutonomousUnit,type AutonomousPlan,type AutonomousOptions} from '../src/construction-mezzanine-autonomous.ts';
const flat:Terrain=()=>({y:2,dry:true}),pose={x:0,z:0,a:0};
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function datum(g=flat,mode:'fixed'|'toe'='fixed',p=pose){const r=createAutonomousDatum('ref-a',p,mode,g);assert.ok(r.ok,r.why);return r.reference;}
function make(kind:'D'|'L',g=flat,options:AutonomousOptions=kind==='L'?{perimeter:'left'}:{},ref=datum(g)):AutonomousPlan{const r=planAutonomousUnit(ref,kind,g,options);assert.ok(r.ok,r.why);return r.plan;}
const box=(id:string,xMin:number,xMax:number,zMin:number,zMax:number,yMin:number,yMax:number):Volume=>({id,bounds:{xMin,xMax,zMin,zMax},yMin,yMax});
test('D autonomous actual four stacks, cap, same C owner geometry, two proven actual ground routes',()=>{
 const p=make('D'),c=planMezzanineTerrain(pose,flat,'fixed');assert.ok(c.ok);assert.deepEqual(p.stacks,c.plan.stacks.slice(0,4));assert.deepEqual(p.surfaces,c.plan.surfaces.slice(0,1));assert.deepEqual(p.volumes.filter(v=>!v.id.endsWith('-cap')),c.plan.volumes.filter(v=>v.id.startsWith('deck-')));assert.deepEqual(p.volumes.find(v=>v.id==='deck-front-cap'),box('deck-front-cap',-.25,1.55,-1.5,-1.4,5.15,6.11));
 assert.equal(p.portals.length,0);assert.equal(p.routes.length,2);for(const q of p.routes){assert.ok(q.clearance.ok);near(q.clearance.minHeadroom,2.97);assert.ok(q.samples.length>25);assert.equal(q.samples.every(w=>w.surfaceId==='ground'),true);assert.ok(q.sweeps.length>0);}
 const a=advanceAutonomousUnit(p,{x:0,z:0,surfaceId:'ground'},1.9,0,flat);assert.equal(a.blocked,false,a.why);assert.equal(a.walker.surfaceId,'ground');
 const foot=advanceAutonomousUnit(p,{x:1.5,z:0,surfaceId:'ground'},0,1.3,flat);assert.equal(foot.blocked,true);assert.match(foot.why??'',/deck-foot/);
 const top=advanceAutonomousUnit(p,{x:.65,z:-.8,surfaceId:'deck'},0,-1,flat);assert.equal(top.blocked,true);assert.match(top.why??'',/deck-front-cap/);assert.equal(top.walker.surfaceId,'deck');assert.ok(top.walker.z>-1.4);
});
test('L autonomous shared real seam, own four stacks, two closures and local perimeter, no impossible underpass',()=>{
 const p=make('L'),c=planMezzanineTerrain(pose,flat,'fixed');assert.ok(c.ok);assert.deepEqual(p.stacks,c.plan.stacks.slice(4,8));assert.deepEqual(p.surfaces,c.plan.surfaces.slice(1,3));assert.deepEqual(p.volumes.filter(v=>!v.id.endsWith('-cap')),c.plan.volumes.filter(v=>v.id.startsWith('landing:')||v.id.startsWith('landing-')));assert.deepEqual(p.portals,c.plan.portals.filter(q=>q.from==='landing:low'&&q.to==='landing:high'));assert.equal(p.stacks.length,4);assert.equal(p.surfaces.length,2);assert.equal(p.portals.length,1);assert.deepEqual(p.volumes.find(v=>v.id==='landing-low-cap'),box('landing-low-cap',-2.27,-.47,-5.52,-5.42,3.5,4.46));assert.deepEqual(p.volumes.find(v=>v.id==='landing-high-cap'),box('landing-high-cap',-.25,1.55,-5.12,-5.02,3.5,4.46));assert.equal(p.routes.length,1);assert.ok(p.routes[0].clearance.ok);assert.ok(p.routes[0].samples.length>25);
 const under=advanceAutonomousUnit(p,{x:-3.1,z:-6.62,surfaceId:'ground'},1.8,0,flat,{perimeter:'left'});assert.ok(under.blocked);assert.match(under.why??'',/landing:low-slab/);assert.equal(under.walker.surfaceId,'ground');
 const turn=advanceAutonomousUnit(p,{x:-1.37,z:-6.62,surfaceId:'landing:low'},2.02,0,flat,{perimeter:'left'});assert.equal(turn.blocked,false,turn.why);assert.deepEqual(turn.crossings.map(c=>c.to),['landing:high']);const back=advanceAutonomousUnit(p,turn.walker,-2.02,0,flat,{perimeter:'left'});assert.equal(back.blocked,false,back.why);assert.deepEqual(back.crossings.map(c=>c.to),['landing:low']);
 for(const [x,z,id,cap] of [[-1.37,-6.1,'landing:low','landing-low-cap'],[.65,-5.7,'landing:high','landing-high-cap']] as const){const w=advanceAutonomousUnit(p,{x,z,surfaceId:id},0,1,flat,{perimeter:'left'});assert.ok(w.blocked);assert.match(w.why??'',new RegExp(cap));}
});
test('absent future solids/obstacles do not validate or reserve them; own solid, actual routes and perimeter still reject',()=>{
 const absent:Terrain=(x,z)=>({y:z< -4&&z> -4.8&&x>-.2&&x<1.2?9:2,dry:!(z< -3&&z> -3.4&&x> -2&&x< -1)});
 assert.equal(planMezzanineTerrain(pose,absent,'fixed').ok,false);
 const obs=[box('future stair',.2,.8,-4.5,-3.8,2,5)];
 assert.equal(planAutonomousUnit(datum(absent),'D',absent,{obstacles:obs}).ok,true);assert.equal(planAutonomousUnit(datum(absent),'L',absent,{perimeter:'left',obstacles:obs}).ok,true);
 const badD:Terrain=(x,z)=>({y:x>.8&&x<1.1&&z>.5&&z<.9?5:2,dry:true});assert.equal(planAutonomousUnit(datum(badD),'D',badD).ok,false);
 const badL:Terrain=(x,z)=>({y:x>-1.5&&x<-1.2&&z<-6.4&&z>-6.8?4:2,dry:true});assert.equal(planAutonomousUnit(datum(badL),'L',badL,{perimeter:'left'}).ok,false);
 assert.equal(planAutonomousUnit(datum(),'D',flat,{obstacles:[box('path',.2,.4,-.05,.05,4.75,4.77)]}).ok,false);
 assert.equal(planAutonomousUnit(datum(),'L',flat,{perimeter:'left',obstacles:[box('actual perimeter',-3.1,-2.9,-6.8,-6.4,2,2.5)]}).ok,false);
 assert.equal(planAutonomousUnit(datum(),'L',flat,{perimeter:'right',obstacles:[box('left side',-3.1,-2.9,-6.8,-6.4,2,2.5)]}).ok,true);
});
test('phase real reference choice, rotation, no imaginary toe reserve, no auto fallback or forged G',()=>{
 const rotated={x:8,z:-6,a:Math.PI/4};const g:Terrain=(x,z)=>{const q=localPoint(rotated,x,z);return {y:2+(Math.hypot(q.x+1.37,q.z+2.22)<.05?.025:0),dry:true};};
 const f=datum(g,'fixed',rotated),t=datum(g,'toe',rotated);near(f.datum,2);near(t.datum,2.025);assert.ok(Object.isFrozen(t));assert.ok(Object.isFrozen(t.pose));
 const d=make('D',g,{},t),l=make('L',g,{perimeter:'left'},t);assert.deepEqual(d.reference,t);assert.deepEqual(l.reference,t);near(d.surfaces[0].y,5.175);near(l.surfaces[0].y,3.525);
 assert.equal(planAutonomousUnit({...t,datum:2.2},'D',g).ok,false);
 assert.equal(planAutonomousUnit(t,'D',flat).ok,false);assert.equal(validateAutonomousUnit({...d,volumes:d.volumes.filter(v=>!v.id.endsWith('-cap'))},g),false);
 const q=advanceAutonomousUnit(d,{...worldPoint(rotated,0,0),surfaceId:'ground'},worldPoint(rotated,1,0).x-rotated.x,worldPoint(rotated,1,0).z-rotated.z,g);assert.equal(q.blocked,false,q.why);assert.equal(q.walker.surfaceId,'ground');
 assert.equal(createAutonomousDatum('ref-a',rotated,'toe',(x,z)=>({y:2,dry:Math.hypot(localPoint(rotated,x,z).x+1.37,localPoint(rotated,x,z).z+2.22)>.05})).ok,false);
});
test('true native terrain seed42/233: independent D and L route certificates with actual world ground/protection, no world mutation',(t)=>{
 for(const [seed,p] of [[42,{x:1,z:-20,a:3*Math.PI/4}],[233,{x:-1,z:-10,a:Math.PI/2}]] as const){const s=newWorld(seed),before=serialize(s),g:Terrain=(x,z)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};};const ref=datum(g,'toe',p);const permitted=(x:number,z:number)=>{const q={x,z};return legacyBuildingShore(q)==='home'&&dist(q,s.chart.docks.home.land)>=4.4&&dist(q,s.shelter)>=4&&dist(q,s.ruins)>=3&&dist(q,s.rack)>=3&&!s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,q)<1.17);};
 const d=make('D',g,{permitted},ref),l=make('L',g,{perimeter:'left',permitted},ref);assert.ok(d.routes.every(q=>q.clearance.minHeadroom>=2.782));assert.ok(l.routes[0].clearance.minHeadroom>=2.782);assert.equal(serialize(s),before);t.diagnostic(JSON.stringify({seed,pose:p,datum:ref.datum,D:d.routes.map(q=>({id:q.id,probes:q.samples.length,clearance:q.clearance.minHeadroom})),L:l.routes.map(q=>({id:q.id,probes:q.samples.length,openSky:q.clearance.minHeadroom===Infinity})),stacksD:d.stacks.length,stacksL:l.stacks.length}));}
});

test('real disk headroom and actual route protection fail closed, no hidden toe reservation or injected Y',()=>{
 const mound:Terrain=(x,z)=>({y:2+.30*Math.max(0,1-Math.hypot(x-.8,z-.20)/.10),dry:true});assert.equal(planAutonomousUnit(datum(mound),'D',mound).ok,false);
 const forbidden=(x:number,z:number)=>Math.hypot(x+1.37,z+2.22)>.05;const t=datum(flat,'toe');assert.equal(planAutonomousUnit(t,'D',flat,{permitted:forbidden}).ok,true);assert.equal(planAutonomousUnit(t,'L',flat,{perimeter:'left',permitted:forbidden}).ok,true);
 assert.equal(planAutonomousUnit(datum(),'D',flat,{permitted:(x,z)=>Math.hypot(x-.6,z)<.05?false:true}).ok,false);
 assert.equal(planAutonomousUnit(datum(),'L',flat,{perimeter:'left',permitted:(x,z)=>Math.hypot(x+2.99,z+6.6)<.10?false:true}).ok,false);
 const p=make('D');const forged=advanceAutonomousUnit(p,{x:0,z:0,surfaceId:'ground',y:p.surfaces[0].y} as Walker,1,0,flat);assert.equal(forged.blocked,true);assert.equal(forged.samples.length,0);
 assert.equal(advanceAutonomousUnit(p,{x:0,z:0,surfaceId:'landing:low'},1,0,flat).blocked,true);
});
