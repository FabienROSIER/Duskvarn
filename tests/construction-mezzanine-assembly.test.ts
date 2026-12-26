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
test('H independently fits D+L without B, real upper seat only, 13 seams but no ground access',()=>{
 const absentB:Terrain=(x,z)=>({y:x< -1&&x>-1.8&&z< -3.2&&z>-3.8?9:2,dry:true});const o:AssemblyOptions={...opts,obstacles:[{id:'future B',bounds:{xMin:-1.8,xMax:-1.2,zMin:-3.8,zMax:-3.2},yMin:2,yMax:5}]};
 assert.equal(planMezzanineTerrain(pose,absentB,'fixed').ok,false);const p=make(['D','L','H'],absentB,o);assert.equal(p.stacks.length,14);assert.equal(p.portals.length,13);assert.equal(p.portals.some(q=>q.from==='ground'||q.to==='ground'),false);assert.equal(p.seats.length,1);assert.equal(p.seats[0].dependent,'high:11');assert.equal(p.seats[0].support,'deck-slab');assert.equal(p.volumes.some(v=>v.id==='landing-low-cap'),true);assert.equal(p.volumes.some(v=>v.id==='landing-high-cap'||v.id==='deck-front-cap'||v.id.startsWith('low:')),false);
 assert.equal(p.routes.some(q=>q.id==='isolated-high-up'),true);assert.equal(p.routes.some(q=>q.id==='isolated-high-down'),true);assert.equal('fullCertificate' in p,false);
 const forged=advanceAssembly(p,{...worldPoint(pose,.65,-.4),surfaceId:'deck'},0,1,absentB,o);assert.ok(forged.blocked);assert.equal(forged.samples.length,0);
 assert.equal(planAssembly(ref(),['D','H'],flat,opts).ok,false);assert.equal(planAssembly(ref(),['L','H'],flat,opts).ok,false);
});
test('full U exact original C physical geometry, ordered 24+24 and 637 trace probes, no broad phantom reserve',()=>{
 for(const mode of ['fixed','toe'] as const){const q=planMezzanineTerrain(pose,flat,mode);assert.ok(q.ok,q.why);const a=make(['D','L','B','H'],flat,opts,ref(flat,pose,mode));assert.deepEqual(a.stacks,q.plan.stacks);assert.deepEqual(a.feet,q.plan.feet);assert.deepEqual(a.surfaces,q.plan.surfaces);assert.deepEqual(a.volumes,q.plan.volumes);assert.deepEqual(a.seats,q.plan.seats);assert.deepEqual(a.portals,q.plan.portals);assert.deepEqual(a.fullCertificate,q.plan.certificate);assert.equal('reservations' in a,false);assert.equal(a.routes.filter(x=>x.id.startsWith('perimeter')).length,1);
  const up=go(a,ground(a,-3,-1.82),[[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62],[.65,.1]]);assert.equal(up.crossings,24);assert.equal(up.w.surfaceId,'deck');const down=go(a,up.w,[[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);assert.equal(down.crossings,24);assert.equal(down.w.surfaceId,'ground');
  for(const route of a.routes.filter(q=>q.id!=='perimeter-left')){let w:Walker=route.samples[0];w={x:w.x,z:w.z,surfaceId:w.surfaceId};const traces=[{...w,y:route.samples[0].y}],crossings=[];const targets=route.id==='x'?[[2.5,0]]:route.id==='z'?[[0,-1.7],[0,2.2]]:route.id==='approach'?[[-1.37,-1.82]]:route.id==='up'?[[-1.37,-6.62],[.65,-6.62],[.65,.1]]:[[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]];for(const [x,z] of targets){const e=worldPoint(pose,x,z),r=advanceMezzanineTerrain(q.plan,w,e.x-w.x,e.z-w.z,flat);assert.equal(r.blocked,false,r.why);traces.push(...r.samples);crossings.push(...r.crossings);w=r.walker;}assert.deepEqual(route.samples,traces);assert.deepEqual(route.crossings,crossings);}
 }
});
test('H activation and removal atomically toggles both caps; last exits, occupation, forged states and no scope shrink',()=>{
 const b=make(['D','L','B']),w=ground(b,-3,-1.82),before=JSON.stringify(b);const h=transitionAssembly(b,{kind:'H',action:'add'},w,flat,opts);assert.ok(h.ok,h.why);assert.equal(JSON.stringify(b),before);assert.deepEqual(h.walker,w);assert.equal(h.plan.volumes.some(v=>v.id.endsWith('-cap')),false);
 const up=go(h.plan,w,[[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62],[.65,.1]]);assert.equal(transitionAssembly(h.plan,{kind:'H',action:'remove'},up.w,flat,opts).ok,false);assert.equal(transitionAssembly(h.plan,{kind:'B',action:'remove'},up.w,flat,opts).ok,false);assert.equal(transitionAssembly(h.plan,{kind:'D',action:'remove'},w,flat,opts).ok,false);
 const l=go(h.plan,up.w,[[.65,-6.62]]);const ok=transitionAssembly(h.plan,{kind:'H',action:'remove'},l.w,flat,opts);assert.ok(ok.ok,ok.why);assert.equal(ok.plan.volumes.filter(v=>v.id==='deck-front-cap'||v.id==='landing-high-cap').length,2);assert.deepEqual(ok.walker,l.w);assert.deepEqual(ok.plan,b);
 const near=go(h.plan,up.w,[[.65,-5.25]]);assert.equal(transitionAssembly(h.plan,{kind:'H',action:'remove'},near.w,flat,opts).ok,false);
 assert.equal(validateAssembly({...h.plan,portals:h.plan.portals.slice(1)},flat,opts),false);assert.equal(transitionAssembly({...h.plan,datum:3},{kind:'H',action:'remove'},w,flat,opts).ok,false);
});
test('all eight legal subsets actual constructors, eight invalid; true native 42/233 full U on same explicit datum',t=>{
 const kinds=['D','L','B','H'] as const;let good=0,bad=0;for(let mask=0;mask<16;mask++){const m=kinds.filter((_,i)=>mask&(1<<i));const legal=(!m.includes('B')||m.includes('L'))&&(!m.includes('H')||m.includes('D')&&m.includes('L'));const r=planAssembly(ref(),m,flat,opts);assert.equal(r.ok,legal,m.join('')+' '+r.why);if(r.ok)good++;else bad++;}assert.equal(good,8);assert.equal(bad,8);
 for(const [seed,p] of [[42,{x:1,z:-20,a:3*Math.PI/4}],[233,{x:-1,z:-10,a:Math.PI/2}]] as const){const s=newWorld(seed),before=serialize(s),g:Terrain=(x,z)=>{const y=constructionGround(s,x,z);return {y,dry:Number.isFinite(y)&&y>=.36};};const permitted=(x:number,z:number)=>{const q={x,z};return legacyBuildingShore(q)==='home'&&dist(q,s.chart.docks.home.land)>=4.4&&dist(q,s.shelter)>=4&&dist(q,s.ruins)>=3&&dist(q,s.rack)>=3&&!s.nodes.some(n=>n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(n,q)<1.17);};const o:AssemblyOptions={perimeter:'left',permitted},a=make(['D','L','B','H'],g,o,ref(g,p,'toe')),c=planMezzanineTerrain(p,g,'toe');assert.ok(c.ok,c.why);assert.deepEqual(a.fullCertificate,c.plan.certificate);assert.deepEqual(a.volumes,c.plan.volumes);const h=make(['D','L','H'],g,o,ref(g,p,'toe'));assert.equal(h.portals.length,13);assert.equal(h.portals.some(q=>q.from==='ground'),false);assert.equal(h.routes.find(q=>q.id==='isolated-high-up')?.crossings.length,12);assert.equal(h.routes.find(q=>q.id==='isolated-high-down')?.crossings.length,12);assert.equal(serialize(s),before);t.diagnostic(JSON.stringify({seed,p,G:a.datum,certificate:a.fullCertificate,extraPerimeter:a.routes.find(q=>q.id==='perimeter-left')?.samples.length,isolatedHPortals:h.portals.length,isolatedHUp:h.routes.find(q=>q.id==='isolated-high-up')?.crossings.length}));}
});
test('occupied elevated pocket cannot authorize a change solely by connected owner graph; actual sweep to certified descent required',()=>{
 const pocket:Volume={id:'landing side partition',bounds:{xMin:-1.85,xMax:-1.75,zMin:-7.72,zMax:-5.42},yMin:3.5,yMax:4.6};const o:AssemblyOptions={...opts,obstacles:[pocket]},p=make(['D','L','B','H'],flat,o),w:Walker={x:-2.16,z:-6.4,surfaceId:'landing:low'};
 assert.equal(advanceAssembly(p,w,0,0,flat,o).blocked,false);const before=JSON.stringify(p);const move=transitionAssembly(p,{kind:'H',action:'remove'},w,flat,o);assert.equal(move.ok,false);assert.equal(JSON.stringify(p),before);
});
test('active H has no phantom cap collision and cannot remove H if external object occupies the returned cap',()=>{
 const o:AssemblyOptions={...opts,obstacles:[{id:'real object at unused cap edge',bounds:{xMin:-.21,xMax:-.13,zMin:-1.49,zMax:-1.43},yMin:5.5,yMax:5.7}]};
 assert.equal(planAssembly(ref(),['D','L','B'],flat,o).ok,false);const a=make(['D','L','B','H'],flat,o);assert.equal(a.volumes.some(v=>v.id==='deck-front-cap'),false);const before=JSON.stringify(a);const rm=transitionAssembly(a,{kind:'H',action:'remove'},ground(a,-3,-1.82),flat,o);assert.equal(rm.ok,false);assert.equal(JSON.stringify(a),before);
});
