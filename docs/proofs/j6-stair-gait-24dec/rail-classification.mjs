// Diagnostic only. Exact runtime GLB skin and analytical C volumes; no J6 runtime.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {makeBlenderHero} from '../../../src/heros-blender.ts';
import {actionPose} from '../../../src/hero-action.ts';
import {turnStride} from '../../../src/turn-stride.ts';
import {planMezzanineTerrain,advanceMezzanineTerrain,surfaceHeightTerrain} from './geometry/construction-mezzanine-terrain.ts';
const terrain=()=>({y:2,dry:true}),pose={x:0,z:0,a:0},r=planMezzanineTerrain(pose,terrain,'fixed');assert.ok(r.ok,r.why);const p=r.plan;
const raw=JSON.stringify(p),dt=1/60;const tread=p.volumes.filter(v=>/^(low|high):\d+$/.test(v.id)),rails=p.volumes.filter(v=>v.id.includes('rail')||/^(deck|landing)-(left|right|back|front)/.test(v.id));assert.equal(tread.length,21);
const route=[];let walker={x:-3,z:-1.82,surfaceId:'ground'},cross=[];route.push({...walker,y:2,phase:'up',target:0});
function walk(targets,phase){for(const [i,[x,z]] of targets.entries()){const q=advanceMezzanineTerrain(p,walker,x-walker.x,z-walker.z,terrain);assert.ok(!q.blocked,q.why);route.push(...q.samples.map(v=>({...v,phase,target:i})));cross.push(...q.crossings);walker=q.walker;}}
walk([[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62],[.65,.1]],'up');assert.equal(walker.surfaceId,'deck');assert.equal(cross.length,24);walk([[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]],'down');assert.equal(cross.length,48);assert.equal(walker.surfaceId,'ground');assert.deepEqual(cross.slice(0,24).map(q=>q.to),p.portals.map(q=>q.to));assert.deepEqual(cross.slice(24).map(q=>q.to),p.portals.toReversed().map(q=>q.from));
// A separately admitted off-centre lower flight sample. No route centring or pose override.
let off={x:-3,z:-1.82,surfaceId:'ground'},offset=[];for(const [x,z] of [[-1.17,-1.82],[-1.17,-5.45]]){const q=advanceMezzanineTerrain(p,off,x-off.x,z-off.z,terrain);assert.ok(!q.blocked,q.why);offset.push(...q.samples.map(v=>({...v,phase:'off',target:0})));off=q.walker;}
// Another genuinely admitted route near the right guard, no forced root offset.
const edgeAttempts=[];let edge=[];
for(const requested of [.50,.40]){let edgeWalker={x:-3,z:-1.82,surfaceId:'ground'},samples=[],refusal=null;
 for(const [x,z] of [[-1.37+requested,-1.82],[-1.37+requested,-5.45]]){const q=advanceMezzanineTerrain(p,edgeWalker,x-edgeWalker.x,z-edgeWalker.z,terrain);samples.push(...q.samples.map(v=>({...v,phase:'edge',target:0})));edgeWalker=q.walker;if(q.blocked){refusal=q.why;break;}}
 edgeAttempts.push({requested,admitted:!refusal,refusal,end:edgeWalker,samples:samples.length});if(requested===.40&&!refusal)edge=samples;
}
const assetsRoot=new URL('../../../src/assets/',import.meta.url),files=['naufrage.glb','hache.glb','heros-ameliorations.glb','pic-carrier.glb','cape-doublee.glb'],assets={};for(const f of files){const b=await readFile(new URL(f,assetsRoot));assets[f]={sha256:createHash('sha256').update(b).digest('hex'),bytes:b.length};}
GLTFLoader.prototype.loadAsync=async function(url){const file=new URL(url);file.search='';assert.ok(files.includes(file.pathname.split('/').at(-1)));const b=await readFile(file);this.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new T.Texture())}}));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),new URL('.',file).pathname)};
const v=new T.Vector3(),gear={armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true};const near=(b,x,z)=>x>=b.xMin-1e-8&&x<=b.xMax+1e-8&&z>=b.zMin-1e-8&&z<=b.zMax+1e-8;
function cut(poly,k,h,greater){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=greater?a[k]>=h:a[k]<=h,ib=greater?b[k]>=h:b[k]<=h;if(ia)out.push(a);if(ia!==ib){const f=(h-a[k])/(b[k]-a[k]);out.push(a.map((x,j)=>x+(b[j]-x)*f));}}return out;}
function clip(tri,b,y0=-Infinity,y1=Infinity){let a=tri;for(const [k,h,greater] of [[0,b.xMin,true],[0,b.xMax,false],[2,b.zMin,true],[2,b.zMax,false],[1,y0,true],[1,y1,false]]){if(!Number.isFinite(h))continue;a=cut(a,k,h,greater);if(!a.length)break;}return a;}
function inside(tri,box){const b=box.bounds,e=.001;const poly=clip(tri,{xMin:b.xMin+e,xMax:b.xMax-e,zMin:b.zMin+e,zMax:b.zMax-e},box.yMin+e,box.yMax-e);if(poly.length<3)return null;let area=0,a=new T.Vector3().fromArray(poly[0]);for(let i=1;i+1<poly.length;i++)area+=new T.Vector3().fromArray(poly[i]).sub(a).cross(new T.Vector3().fromArray(poly[i+1]).sub(a)).length()/2;return area>1e-10?poly:null;}

function stat(){return {samples:0,anyFrames:0,byMesh:{},byRail:{},examples:{},lateral:{}};}
function meshName(o){return o.name||o.type;}
async function trial(mode,off=false){let current=route[0];const neighbors=id=>new Set([id,...p.portals.flatMap(q=>q.from===id?[q.to]:q.to===id?[q.from]:[])]);
 const terrainHeight=(x,z)=>{if(current.surfaceId==='ground')return 2;const ids=neighbors(current.surfaceId),a=p.surfaces.filter(s=>ids.has(s.id)&&near(s.bounds,x,z));return a.length?Math.max(...a.map(s=>s.y)):2;};
 const h=await makeBlenderHero(new URL('naufrage.glb',assetsRoot).href,terrainHeight),carrier=new T.Group();carrier.add(h.scene);h.requestAxe();h.requestUpgrades();const reduced=mode==='reduced',warm={x:0,y:0,z:0,heading:0,zone:'warm',dt,speed:0,reduced,elapsed:0,...gear};h.update(warm);for(let i=0;i<200&&(h.axeStatus!=='blender'||h.upgradeStatus!=='blender');i++){await new Promise(r=>setTimeout(r,5));h.update(warm);}assert.equal(h.axeStatus,'blender');assert.equal(h.upgradeStatus,'blender');h.update(warm);assert.equal(h.actualGear.axe,'Hache2');assert.equal(h.actualGear.pic,'Pic');assert.equal(h.actualGear.cape,'Veste');
 let seq=off===.40?[route[0],...edge]:off?[route[0],...offset]:route;const results={};const visibleCounts={},markers={};let prev=seq[0],heading=Math.PI/2,target=heading,speed=0,frame=0,measured=0;const meshCache=new WeakMap();
 for(const q of seq){current=q;const dx=q.x-prev.x,dz=q.z-prev.z,d=Math.hypot(dx,dz);if(d>1e-7)target=Math.atan2(dx,dz);heading+=Math.atan2(Math.sin(target-heading),Math.cos(target-heading))*(1-Math.exp(-dt*20));speed+=(Math.min(15,d/dt)-speed)*(1-Math.exp(-dt*12));carrier.position.set(q.x,q.y+.032,q.z);carrier.rotation.y=heading;const f={x:q.x,y:q.y,z:q.z,heading,zone:'rail-'+mode,dt,speed:speed*turnStride(heading,target),reduced,elapsed:frame*dt,...gear};h.update(f);carrier.updateMatrixWorld(true);prev=q;
 // A genuine rest pose uses the unchanged update path, zero speed and static XZ for .40s.
 // Only measure every third actual accepted sample; no alternate gear pose or transforms.
 if(mode==='normal-sampled'&&frame%3!==0){frame++;continue;}
 if(mode==='idle'||mode==='mine'){
  if(frame%3!==0){frame++;continue;}
  for(let i=0;i<24;i++){h.update({...f,speed:0,elapsed:f.elapsed+(i+1)*dt});carrier.updateMatrixWorld(true);}
  if(mode==='mine'){const action=actionPose({kind:'mine',start:0},.34,false);assert.ok(action);h.update({...f,speed:0,action,elapsed:f.elapsed+.4});carrier.updateMatrixWorld(true);}
 }
 const kind=/^(low|high):/.test(q.surfaceId)?'flight':q.surfaceId.startsWith('landing:')?'landing':q.surfaceId,k=q.phase+'/'+kind,m=results[k]??=stat();m.samples++;measured++;
 const railNear=rails.filter(b=>near({xMin:b.bounds.xMin-2,xMax:b.bounds.xMax+2,zMin:b.bounds.zMin-2,zMax:b.bounds.zMax+2},q.x,q.z)&&b.yMax>=q.y-.4&&b.yMin<=q.y+3.0);const seen=new Set(),seenRail=new Set();
 h.scene.traverseVisible(o=>{if(!o.isMesh)return;const name=meshName(o);visibleCounts[name]=(visibleCounts[name]??0)+1;const counts=m.byMesh[name]??={visibleSamples:0,clipFrames:0,clipTriangles:0};counts.visibleSamples++;
 let cached=meshCache.get(o);if(!cached){const n=o.geometry.getAttribute('position').count;cached={coords:new Float64Array(n*3),idx:o.geometry.index?.array??Array.from({length:n},(_,i)=>i)};meshCache.set(o,cached);}const {coords,idx}=cached;
 for(let n=0;n<coords.length/3;n++){o.getVertexPosition(n,v).applyMatrix4(o.matrixWorld);coords.set(v.toArray(),n*3);}
 const lateral=m.lateral[name]??={minX:null,maxX:null,maxAbsX:0};
 for(let j=0;j<idx.length;j+=3){const tri=[idx[j],idx[j+1],idx[j+2]].map(i=>Array.from(coords.subarray(i*3,i*3+3)));const minY=Math.min(...tri.map(x=>x[1])),maxY=Math.max(...tri.map(x=>x[1]));
 // True clipped triangle in measured rail-height band relative to root, not overall tool radius.
 if(maxY>=q.y-.25&&minY<=q.y+1.01){let band=cut(tri,1,q.y-.25,true);band=cut(band,1,q.y+1.01,false);for(const a of band){const x=a[0]-q.x;lateral.minX=Math.min(lateral.minX??Infinity,x);lateral.maxX=Math.max(lateral.maxX??-Infinity,x);lateral.maxAbsX=Math.max(lateral.maxAbsX,Math.abs(x));}}
 if(!railNear.length)continue;const minX=Math.min(...tri.map(x=>x[0])),maxX=Math.max(...tri.map(x=>x[0])),minZ=Math.min(...tri.map(x=>x[2])),maxZ=Math.max(...tri.map(x=>x[2]));
 for(const box of railNear){if(maxY<box.yMin||minY>box.yMax||maxX<box.bounds.xMin||minX>box.bounds.xMax||maxZ<box.bounds.zMin||minZ>box.bounds.zMax)continue;const poly=inside(tri,box);if(!poly)continue;seen.add(name);seenRail.add(box.id);counts.clipTriangles++;const rc=m.byRail[box.id]??={frames:0,triangles:0};rc.triangles++;m.examples[name]??={frame,surface:q.surfaceId,rail:box.id,mesh:name,triangle:j/3,root:[q.x,q.y,q.z],heading,point:poly[0]};}
 }
 });
 const axe=h.scene.getObjectByName('Hache2'),pic=h.scene.getObjectByName('Pic');const isVisible=o=>{for(let a=o;a;a=a.parent)if(!a.visible)return false;return !!o;};assert.equal(h.actualGear.axe,'Hache2');assert.equal(h.actualGear.pic,'Pic');assert.equal(h.actualGear.cape,'Veste');if(mode==='mine'){assert.ok(isVisible(pic));assert.equal(isVisible(axe),false);}else{assert.ok(isVisible(axe));assert.equal(isVisible(pic),false);}
 if(seen.size)m.anyFrames++;for(const name of seen)m.byMesh[name].clipFrames++;for(const id of seenRail)m.byRail[id].frames++;
 // The source grip/mesh scale is never altered. The actual current held model stays mounted.
 const grip=h.scene.getObjectByName('Grip_R');grip.getWorldPosition(v);markers.gripMaxDistance=Math.max(markers.gripMaxDistance??0,v.distanceTo(new T.Vector3(q.x,q.y,q.z)));frame++;
 }
 h.disposeTools();return {mode,off,samples:measured,sourcePathSamples:seq.length,visibleCounts,markers,results};}
const trials=[];for(const [mode,off] of [['normal',false],['normal',true],['reduced',false],['reduced',true],['idle',true],['mine',true],['normal-sampled',true],...(edge.length?[['normal',.40]]:[])]){const t=await trial(mode,off);trials.push(t);console.error(mode,off,t.samples);}assert.equal(JSON.stringify(p),raw);console.log(JSON.stringify({geometry:'84ddbb32919d241eccbe41f8c3045fbec1632405',hero:'133d31da1b962f2c2c57a52fe5ffdb605be435dc',source:'c21bdc6c9cc3aac984b29dd73d613a3f796efddf',assets,routeSamples:route.length,offsetSamples:offset.length,edgeSamples:edge.length,edgeAttempts,crossings:cross.length,trials},null,2));
