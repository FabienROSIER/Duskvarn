import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorld,constructionGround,serialize} from '../src/world.ts';
import {J2,planPlatform,worldPoint,type Platform,type Ground} from '../src/construction-elevation.ts';
import {frame,PLAYER_CLEARANCE} from '../src/solides.ts';
import {J3,planExtension,validateExtension,terraceHeight,advanceTerrace,type TerraceWalker} from '../src/construction-extension.ts';
const flat=()=>2;
const near=(a:number,b:number)=>Math.abs(a-b)<1e-8;
function parent(a=0,g:Ground=flat){const r=planPlatform({x:0,z:0,a},g);assert.ok(r.ok,r.why);return r.platform;}
function walker(p:Platform,x:number,z:number,surface:TerraceWalker['surface']='ground'):TerraceWalker{return {...worldPoint(p.pose,x,z),surface};}
function move(p:Platform,e:Platform,w:TerraceWalker,x:number,z:number,g:Ground=flat){const d=frame(p.pose,-p.pose.a).normal(x,z);return advanceTerrace(p,e,w,d.x,d.z,g);}
test('J3 exact rear anchor, same datum, four independent 060 and unchanged parent',()=>{
 for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2,.713]){
  const p=parent(a),before=JSON.stringify(p),r=planExtension(p,flat);assert.ok(r.ok,r.why);const e=r.platform;
  assert.equal(JSON.stringify(p),before);assert.deepEqual(e.pose,{...worldPoint(p.pose,0,1.5),a});assert.equal(e.datum,p.datum);assert.equal(e.top,p.top);
  assert.equal(e.feet.length,4);assert.ok(e.feet.every(f=>f.variant==='Pilotis060'&&near(f.tipY,1.94)&&near(f.socketY,2.54)&&near(f.embedMin,.06)&&near(f.embedMax,.06)));
  assert.equal(validateExtension(p,e,flat),true);assert.equal(planExtension(e,flat).ok,false,'no chain from child pure plan');assert.equal(validateExtension(p,{...e,top:e.top+.01},flat),false);
  assert.equal(validateExtension(p,{...e,feet:e.feet.slice(0,3)},flat),false);
  assert.equal(validateExtension(p,{...e,pose:{...e.pose,a:a+.01}},flat),false);
  assert.equal(validateExtension(p,{...e,feet:[{...e.feet[0],variant:'Pilotis070'},...e.feet.slice(1)]},flat),false);
  assert.equal(planExtension({...p,feet:p.feet.slice(0,3)},flat).ok,false);
 }
});
test('J3 natural fixed-datum feet two seeds and two actual negative grounds; pure no save mutation',()=>{
 for(const [seed,pose,ok] of [[42,{x:-18.5,z:7.5,a:0},true],[233,{x:-18.5,z:9,a:3*Math.PI/2},true],[42,{x:-20,z:9,a:3*Math.PI/2},false],[233,{x:-25,z:18,a:Math.PI},false]] as const){
  const s=newWorld(seed),before=serialize(s),g=(x:number,z:number)=>constructionGround(s,x,z),r=planPlatform(pose,g);assert.ok(r.ok,r.why);
  const e=planExtension(r.platform,g);assert.equal(e.ok,ok,e.why);
  if(e.ok){assert.equal(e.platform.top,r.platform.top);assert.ok(!near(g(e.platform.pose.x,e.platform.pose.z),e.platform.datum));assert.equal(validateExtension(r.platform,e.platform,g),true);
   let w=walker(r.platform,0,-2.65);for(let i=0;i<53;i++){const m=move(r.platform,e.platform,w,0,4.7/60,g);assert.ok(!m.blocked);w=m.walker;}
   assert.equal(w.surface,'extension');assert.ok(near(terraceHeight(r.platform,e.platform,w,g)!,r.platform.top));
   for(let i=0;i<53;i++){const m=move(r.platform,e.platform,w,0,-4.7/60,g);assert.ok(!m.blocked);w=m.walker;}assert.equal(w.surface,'ground');
  }
  assert.equal(serialize(s),before);
 }
});
test('J3 dry foot, whole sole, high terrain and reserved clearance deny without unrelated veto',()=>{
 const p=parent();
 const g=(x:number,z:number)=>Math.abs(x-.56)<.12&&Math.abs(z-2.06)<.12?1.91:2;
 assert.equal(planExtension(p,g).ok,false);
 assert.equal(planExtension(p,(x,z)=>Math.abs(x)<.06&&Math.abs(z-1.5)<.06?2.7:2).ok,false);
 assert.equal(planExtension(p,(x,z)=>Math.abs(x+.56)<.12&&Math.abs(z-2.06)<.12?.2:2).ok,false);
 assert.equal(planExtension(p,flat,{protectedArea:(x,z)=>x>.99&&x<1.05&&z>1.4&&z<1.6}).ok,false);
 assert.equal(planExtension(p,flat,{protectedArea:(x,z)=>x>1.2&&z>1.4&&z<1.6}).ok,true);
});
test('J3 actual union full seam, deterministic joint, native substeps, no height jump',()=>{
 for(const a of [0,Math.PI/2,Math.PI,.713])for(const speed of [2.35,4.7,7.3]){
  const p=parent(a),r=planExtension(p,flat);assert.ok(r.ok);const e=r.platform;
  let w=walker(p,0,-2.65),y=terraceHeight(p,e,w,flat)!,seen=new Set([w.surface]);
  const n=Math.ceil(4.25/(speed/60));
  for(let i=0;i<n;i++){const m=move(p,e,w,0,speed/60);assert.ok(!m.blocked);assert.ok(Math.hypot(m.walker.x-w.x,m.walker.z-w.z)<=speed/60+1e-8);for(const v of m.path){assert.ok(Math.abs(v.y-y)<=J2.maxRise+1e-8);if((v.surface==='deck'||v.surface==='extension')&&y===p.top)assert.equal(v.y,p.top);y=v.y;seen.add(v.surface);}w=m.walker;}
  assert.deepEqual([...seen],['ground','ramp','deck','extension']);
  for(let i=0;i<n;i++){const m=move(p,e,w,0,-speed/60);assert.ok(!m.blocked);w=m.walker;}assert.equal(w.surface,'ground');
  for(const x of [-.37,0,.37]){
   const joint=walker(p,x,J3.seam,'deck');assert.equal(terraceHeight(p,e,joint,flat),p.top);
   assert.equal(terraceHeight(p,e,{...joint,surface:'extension'},flat),undefined);
   const m=move(p,e,joint,0,.1);assert.ok(!m.blocked);assert.equal(m.walker.surface,'extension');assert.equal(m.path[0].y,p.top);
   const back=move(p,e,m.walker,0,-.1);assert.ok(!back.blocked);assert.equal(back.walker.surface,'deck');
  }
 }
});
test('J3 no side or rear entry from ground, no underpass, rails, no diagonal corner slip',()=>{
 const p=parent(),r=planExtension(p,flat);assert.ok(r.ok);const e=r.platform;
 for(const [x,z,dx,dz] of [[1.2,1.5,-1.2,0],[0,3,0,-1.5],[1.2,2.5,-1,-.8]]){
  const m=move(p,e,walker(p,x,z),dx,dz);assert.ok(m.blocked);assert.equal(m.walker.surface,'ground');
 }
 assert.equal(terraceHeight(p,e,walker(p,0,1.5),flat),undefined);
 assert.equal(terraceHeight(p,e,walker(p,0,1.5,'deck'),flat),undefined);
 assert.equal(terraceHeight(p,e,walker(p,0,0,'extension'),flat),undefined);
 const back=move(p,e,walker(p,0,1.5,'extension'),0,1);assert.ok(back.blocked);assert.ok(back.walker.z<=J3.rearCenter+1e-8);
 const side=move(p,e,walker(p,0,1.5,'extension'),1,0);assert.ok(side.blocked);assert.ok(side.walker.x<=.37+1e-8);
 assert.ok(move(p,e,walker(p,.35,-.40,'deck'),-.12,-.20).blocked,'front wing cannot be cut diagonally');
 assert.ok(move(p,e,walker(p,.35,J2.frontClear,'deck'),-.15,-.1).blocked,'exact corner starting on the threshold cannot cut the wing');
 assert.ok(move(p,e,walker(p,.20,J2.frontClear-.1,'deck'),.15,.1).blocked,'reverse exact corner cannot cut the wing');
 const bad=move(p,{...e,feet:e.feet.slice(0,3)},walker(p,0,0,'deck'),0,1);assert.ok(bad.blocked);
});

test('J3 trace portrait #275 : une tolérance de navigation ne garantit pas le dégagement latéral',()=>{
 const s=newWorld(42),before=serialize(s),g=(x:number,z:number)=>constructionGround(s,x,z),r=planPlatform({x:-18.5,z:7.5,a:0},g);assert.ok(r.ok,r.why);
 const e=planExtension(r.platform,g);assert.ok(e.ok,e.why);
 const x=.6221067854021953,blockedZ=-2.535448466170327,retryZ=-2.687183446;
 assert.ok(Math.abs(blockedZ+2.75)<.22);assert.ok(blockedZ>J2.toe-PLAYER_CLEARANCE);
 const from=walker(r.platform,x,blockedZ),blocked=move(r.platform,e.platform,from,-J2.probe,0,g);assert.ok(blocked.blocked);assert.deepEqual(blocked.walker,from);
 for(const z of [retryZ,-2.75,J2.toe-PLAYER_CLEARANCE]){assert.ok(z<=J2.toe-PLAYER_CLEARANCE);let w=walker(r.platform,x,z);for(let i=0;i<8;i++){const m=move(r.platform,e.platform,w,-J2.probe,0,g);assert.ok(!m.blocked);w=m.walker;}assert.ok(Math.abs(w.x-r.platform.pose.x)<.22);assert.equal(w.z,r.platform.pose.z+z);}
 assert.equal(serialize(s),before);
});
