import {test} from 'node:test';
import assert from 'node:assert/strict';
import {type Terrain,type Walker,type Volume} from '../src/construction-mezzanine.ts';
import {planMezzanineFoundation} from '../src/construction-mezzanine-foundation.ts';
import {planMezzanineTerrain,validateMezzanineTerrain,advanceMezzanineTerrain,type TerrainPlan} from '../src/construction-mezzanine-terrain.ts';
const flat:Terrain=()=>({y:2,dry:true}),pose={x:0,z:0,a:0};
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function make(g=flat,mode:'fixed'|'toe'='fixed'):TerrainPlan{const r=planMezzanineTerrain(pose,g,mode);assert.ok(r.ok,r.why);return r.plan;}
const mound=(x:number,z:number,cx:number,cz:number,r:number,h:number)=>Math.max(0,1-Math.hypot(x-cx,z-cz)/r)*h;
test('foundation C flat exact A/B shapes and mandatory actual route certification, no fabricated test paths',()=>{
 for(const mode of ['fixed','toe'] as const){
  const p=make(flat,mode),base=planMezzanineFoundation(pose,flat,mode);assert.ok(base.ok);
  assert.deepEqual(p.surfaces,base.plan.surfaces);assert.deepEqual(p.portals,base.plan.portals);assert.deepEqual(p.seats,base.plan.seats);assert.deepEqual(p.reservations,base.plan.reservations);assert.deepEqual(p.stacks,base.plan.stacks);
  assert.equal(p.certificate.upCrossings,24);assert.equal(p.certificate.downCrossings,24);assert.equal(p.certificate.probeCount,637);near(p.certificate.minHeadroom,2.90);
  assert.ok(validateMezzanineTerrain(p,flat,mode));
  assert.equal(validateMezzanineTerrain({...p,certificate:{...p.certificate,minHeadroom:3.5}},flat,mode),false);
  assert.equal(validateMezzanineTerrain({...p,portals:p.portals.slice(1)},flat,mode),false);
 }
});
test('foundation C non-route hill under slab no fake free: admitted plan but true local passage collision',()=>{
 const g:Terrain=(x,z)=>({y:2+mound(x,z,.95,.72,.34,.42),dry:true});
 assert.equal(planMezzanineFoundation(pose,g,'fixed').ok,false);
 const p=make(g);assert.ok(p.certificate.minHeadroom>=2.782);assert.ok(validateMezzanineTerrain(p,g));
 const w:Walker={x:.45,z:.72,surfaceId:'ground'},r=advanceMezzanineTerrain(p,w,.55,0,g);
 assert.ok(r.blocked);assert.equal(r.walker.surfaceId,'ground');assert.ok(r.walker.x<1);
 assert.ok(r.why?.includes('contact deck-slab'),r.why);
 // A genuinely clear nearby elevated path remains possible and is never lifted to deck.
 const clear=advanceMezzanineTerrain(p,{x:-.5,z:0,surfaceId:'ground'},1,0,g);assert.equal(clear.blocked,false,clear.why);assert.equal(clear.walker.surfaceId,'ground');
});
test('foundation C swept disk max terrain enforces protected route even if centerline fits and no solid intersects',()=>{
 const g:Terrain=(x,z)=>({y:2+mound(x,z,.8,.20,.10,.30),dry:true});
 const r=planMezzanineTerrain(pose,g,'fixed');assert.equal(r.ok,false);assert.match(r.why??'',/clair/);
 const center:Terrain=(x,z)=>({y:2+mound(x,z,.8,0,.13,.22),dry:true});
 const q=planMezzanineTerrain(pose,center,'fixed');assert.equal(q.ok,false);assert.match(q.why??'',/clair|trajet/);
});
test('foundation C actual penetration/water/pads/approach/obstacle still fail, never modify terrain',()=>{
 const tall:Terrain=(x,z)=>({y:2+mound(x,z,.95,.72,.34,3.1),dry:true});
 const r=planMezzanineTerrain(pose,tall,'fixed');assert.equal(r.ok,false);assert.match(r.why??'',/terrain sous dalle/);
 const wet:Terrain=(x,z)=>({y:2,dry:!(x>.8&&x<1.1&&z>.6&&z<.85)});assert.equal(planMezzanineTerrain(pose,wet,'fixed').ok,false);
 const pad:Terrain=(x,z)=>({y:2+(x>1.32&&x<1.68&&z>1.02&&z<1.38?(x-1.5)*.4:0),dry:true});assert.equal(planMezzanineTerrain(pose,pad,'fixed').ok,false);
 const toe:Terrain=(x,z)=>({y:2+mound(x,z,-1.37,-2.22,.24,.10),dry:true});assert.equal(planMezzanineTerrain(pose,toe,'toe').ok,false);
 const obstruction:Volume={id:'path block',bounds:{xMin:.4,xMax:.5,zMin:-.01,zMax:.01},yMin:4.75,yMax:4.77};
 assert.equal(planMezzanineTerrain(pose,flat,'fixed',[obstruction]).ok,false);
 const p=make();const bad=advanceMezzanineTerrain(p,{x:0,z:0,surfaceId:'ground',y:5.15} as Walker,.1,0,flat);assert.ok(bad.blocked);assert.equal(bad.samples.length,0);
});


test('foundation C certificate open sky exact, nonfinite/nullable forged values cannot alias',()=>{
 const p=make();assert.equal(p.certificate.clearance.approach.minHeadroom,Infinity);
 for(const value of [null,NaN]){
  const f={...p,certificate:{...p.certificate,clearance:{...p.certificate.clearance,approach:{...p.certificate.clearance.approach,minHeadroom:value}}}};
  assert.equal(validateMezzanineTerrain(f as TerrainPlan,flat),false);
 }
});

test('foundation C true disk terrain margin also applies to external overhead volumes above flat reservation',()=>{
 const g:Terrain=(x,z)=>({y:2+mound(x,z,.8,.20,.16,.16),dry:true});
 const p=planMezzanineTerrain(pose,g,'fixed');assert.ok(p.ok,p.why);
 const o:Volume={id:'external high ledge',bounds:{xMin:.72,xMax:.88,zMin:.14,zMax:.26},yMin:4.85,yMax:4.89};
 const r=planMezzanineTerrain(pose,g,'fixed',[o]);assert.equal(r.ok,false);assert.match(r.why??'',/clair|trajet/);
});
