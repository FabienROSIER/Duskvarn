import {test} from 'node:test';
import assert from 'node:assert/strict';
import {worldPoint,type Terrain,type Walker,type Volume} from '../src/construction-mezzanine.ts';
import {createAutonomousDatum} from '../src/construction-mezzanine-autonomous.ts';
import {planMezzanineTerrain,advanceMezzanineTerrain} from '../src/construction-mezzanine-terrain.ts';
import {newWorld,constructionGround,serialize,dist} from '../src/world.ts';
import {legacyBuildingShore} from '../src/rive-ouvrages.ts';
import {planAssembly,advanceAssembly,transitionAssembly,validateAssembly,type AssemblyPlan,type AssemblyOptions} from '../src/construction-mezzanine-assembly.ts';
const flat:Terrain=()=>({y:2,dry:true}),pose={x:0,z:0,a:0};
const opts:AssemblyOptions={perimeter:'left'};
function ref(g=flat,p=pose,mode:'fixed'|'toe'='fixed'){const r=createAutonomousDatum('assembly-a',p,mode,g);assert.ok(r.ok,r.why);return r.reference;}
function make(m:('D'|'L'|'B'|'H')[],g=flat,o=opts,r=ref(g)){const q=planAssembly(r,m,g,o);assert.ok(q.ok,q.why);return q.plan;}
function go(p:AssemblyPlan,w:Walker,targets:number[][],g=flat,o=opts){let crossings=0;for(const [x,z] of targets){const t=worldPoint(p.reference.pose,x,z),r=advanceAssembly(p,w,t.x-w.x,t.z-w.z,g,o);assert.equal(r.blocked,false,r.why);crossings+=r.crossings.length;w=r.walker;}return {w,crossings};}
const ground=(p:AssemblyPlan,x:number,z:number):Walker=>({...worldPoint(p.reference.pose,x,z),surfaceId:'ground'});
const obstacle:Volume={id:'future high',bounds:{xMin:.2,xMax:.8,zMin:-4.4,zMax:-3.9},yMin:2,yMax:5};
test('B local flight owns four P18 stacks, real seat and 11 seams, only L low cap removed, walking and reverse',()=>{
 const p=make(['L','B']),c=planMezzanineTerrain(pose,flat,'fixed');assert.ok(c.ok);assert.equal(p.stacks.length,8);assert.deepEqual(p.stacks.slice(4),c.plan.stacks.slice(8,12));assert.equal(p.surfaces.length,12);assert.equal(p.portals.length,12);assert.deepEqual(p.seats,c.plan.seats.slice(0,1));assert.equal(p.volumes.some(v=>v.id==='landing-low-cap'),false);assert.equal(p.volumes.some(v=>v.id==='landing-high-cap'),true);assert.equal(p.volumes.some(v=>v.id.startsWith('deck-')||v.id.startsWith('high:')),false);
 const start=ground(p,-3,-1.82),up=go(p,start,[[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62]]);assert.equal(up.crossings,12);assert.equal(up.w.surfaceId,'landing:high');const back=go(p,up.w,[[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);assert.equal(back.crossings,12);assert.equal(back.w.surfaceId,'ground');
 const cap=advanceAssembly(p,up.w,0,1.8,flat,opts);assert.ok(cap.blocked);assert.match(cap.why??'',/landing-high-cap/);
});
test('B local accepts absent future H obstacle/terrain, rejects bad actual threshold, seat dependency and real collision',()=>{
 const g:Terrain=(x,z)=>({y:x>.2&&x<.8&&z<-3.9&&z>-4.4?9:2,dry:true});assert.equal(planMezzanineTerrain(pose,g,'fixed').ok,false);assert.equal(planAssembly(ref(g),['L','B'],g,{...opts,obstacles:[obstacle]}).ok,true);assert.equal(planAssembly(ref(),['B'],flat,opts).ok,false);
 const toe:Terrain=(x,z)=>({y:Math.hypot(x+1.37,z+1.95)<.12?2.1:2,dry:true});assert.equal(planAssembly(ref(toe),['L','B'],toe,opts).ok,false);
 const own:Volume={id:'B obstacle',bounds:{xMin:-1.5,xMax:-1.2,zMin:-3.6,zMax:-3.2},yMin:2,yMax:3.5};assert.equal(planAssembly(ref(),['L','B'],flat,{...opts,obstacles:[own]}).ok,false);
});
test('atomic B add/remove: current bytes unchanged, no new foot teleport, last exit and occupied volume refuse',()=>{
 const l=make(['L']),start=ground(l,-3,-1.82),before=JSON.stringify(l);const add=transitionAssembly(l,{kind:'B',action:'add'},start,flat,opts);assert.ok(add.ok,add.why);assert.equal(JSON.stringify(l),before);assert.deepEqual(add.walker,start);assert.equal(add.plan.volumes.some(v=>v.id==='landing-low-cap'),false);
 assert.equal(transitionAssembly(l,{kind:'B',action:'add'},ground(l,-1.37,-3),flat,opts).ok,false);assert.equal(transitionAssembly(add.plan,{kind:'B',action:'add'},start,flat,opts).ok,false);assert.equal(transitionAssembly(add.plan,{kind:'L',action:'remove'},start,flat,opts).ok,false);
 const up=go(add.plan,start,[[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62]]);assert.equal(transitionAssembly(add.plan,{kind:'B',action:'remove'},up.w,flat,opts).ok,false);
 const back=go(add.plan,up.w,[[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);const rm=transitionAssembly(add.plan,{kind:'B',action:'remove'},back.w,flat,opts);assert.ok(rm.ok,rm.why);assert.deepEqual(rm.plan,l);assert.equal(rm.plan.volumes.some(v=>v.id==='landing-low-cap'),true);
 const forged=advanceAssembly(l,{...worldPoint(pose,-1.37,-6.62),surfaceId:'landing:low'},1,0,flat,opts);assert.ok(forged.blocked);assert.equal(forged.samples.length,0);
});
test('native 42/233 true B+L independent actual ground, route/protection and no world mutation',t=>{
 for(const [seed,p] of [[42,{x:1,z:-20,a:3*Math.PI/4}],[233,{x:-1,z:-10,a:Math.PI/2}]] as const){const s=newWorld(seed),before=serialize(s),g:Terrain=(x,z)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};};const permitted=(x:number,z:number)=>{const q={x,z};return legacyBuildingShore(q)==='home'&&dist(q,s.chart.docks.home.land)>=4.4&&dist(q,s.shelter)>=4&&dist(q,s.ruins)>=3&&dist(q,s.rack)>=3&&!s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,q)<1.17);};const o:AssemblyOptions={perimeter:'left',permitted},r=ref(g,p,'toe'),a=make(['L','B'],g,o,r);const up=go(a,ground(a,-3,-1.82),[[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62]],g,o);assert.equal(up.crossings,12);const b=go(a,up.w,[[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]],g,o);assert.equal(b.crossings,12);assert.equal(serialize(s),before);t.diagnostic(JSON.stringify({seed,p,G:r.datum,stacks:a.stacks.length,portals:a.portals.length,routes:a.routes.map(q=>({id:q.id,probes:q.samples.length,clearance:q.clearance?.minHeadroom??null}))}));}
});
test('independent D/L additions and removals use explicit future perimeter preference without phantom reserve',()=>{
 const d=make(['D'],flat,{}),w=ground(d,-3,2.5);assert.equal(d.perimeter,null);const add=transitionAssembly(d,{kind:'L',action:'add'},w,flat,opts);assert.ok(add.ok,add.why);assert.equal(add.plan.perimeter,'left');const remove=transitionAssembly(add.plan,{kind:'L',action:'remove'},w,flat,opts);assert.ok(remove.ok,remove.why);assert.deepEqual(remove.plan,d);
 const last=transitionAssembly(d,{kind:'D',action:'remove'},w,flat,{});assert.ok(last.ok,last.why);assert.deepEqual(last.plan.members,[]);assert.equal(last.plan.volumes.length,0);assert.equal(last.plan.routes.length,0);assert.equal(last.plan.portals.length,0);
});
