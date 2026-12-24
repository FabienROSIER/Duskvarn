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
const assetsRoot=new URL('../../../src/assets/',import.meta.url),files=['naufrage.glb','hache.glb','heros-ameliorations.glb','pic-carrier.glb','cape-doublee.glb','RetenuesHache.glb'],assets={};for(const f of files){const b=await readFile(f==='RetenuesHache.glb'?new URL('../../../art/port-hache-retenues-mobile/RetenuesHache.glb',import.meta.url):new URL(f,assetsRoot));assets[f]={sha256:createHash('sha256').update(b).digest('hex'),bytes:b.length};}
GLTFLoader.prototype.loadAsync=async function(url){const file=new URL(url);file.search='';assert.ok(files.includes(file.pathname.split('/').at(-1)));const b=await readFile(file);this.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new T.Texture())}}));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),new URL('.',file).pathname)};
const v=new T.Vector3(),gear={armed:true,lame:true,axe2:true,equippedPic:true,pick2:true,equippedCape:true,jacket2:true};const near=(b,x,z)=>x>=b.xMin-1e-8&&x<=b.xMax+1e-8&&z>=b.zMin-1e-8&&z<=b.zMax+1e-8;
function cut(poly,k,h,greater){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=greater?a[k]>=h:a[k]<=h,ib=greater?b[k]>=h:b[k]<=h;if(ia)out.push(a);if(ia!==ib){const f=(h-a[k])/(b[k]-a[k]);out.push(a.map((x,j)=>x+(b[j]-x)*f));}}return out;}
function clip(tri,b,y0=-Infinity,y1=Infinity){let a=tri;for(const [k,h,greater] of [[0,b.xMin,true],[0,b.xMax,false],[2,b.zMin,true],[2,b.zMax,false],[1,y0,true],[1,y1,false]]){if(!Number.isFinite(h))continue;a=cut(a,k,h,greater);if(!a.length)break;}return a;}
function inside(tri,box){const b=box.bounds,e=.001;const poly=clip(tri,{xMin:b.xMin+e,xMax:b.xMax-e,zMin:b.zMin+e,zMax:b.zMax-e},box.yMin+e,box.yMax-e);if(poly.length<3)return null;let area=0,a=new T.Vector3().fromArray(poly[0]);for(let i=1;i+1<poly.length;i++)area+=new T.Vector3().fromArray(poly[i]).sub(a).cross(new T.Vector3().fromArray(poly[i+1]).sub(a)).length()/2;return area>1e-10?poly:null;}

function stat(){return {samples:0,anyFrames:0,byMesh:{},byRail:{},examples:{},lateral:{},retention:{},skinVsAxe:{frames:0,pairs:0,awayGripPairs:0,example:null,insideCandidates:0,insideFrames:0},vestVsAxe:{frames:0,pairs:0,awayGripPairs:0,example:null}};}
// True triangle/triangle crossing via finite edge rays both ways. Ignore coplanar
// tangencies and endpoints within 1e-6m; not a volumetric collision solver.
const ray=new T.Ray(),aV=new T.Vector3(),bV=new T.Vector3(),cV=new T.Vector3(),dV=new T.Vector3(),hitV=new T.Vector3();
function triangleBox(tri){return [Math.min(...tri.map(v=>v[0])),Math.max(...tri.map(v=>v[0])),Math.min(...tri.map(v=>v[1])),Math.max(...tri.map(v=>v[1])),Math.min(...tri.map(v=>v[2])),Math.max(...tri.map(v=>v[2]))];}
function overlap(a,b){return a[0]<=b[1]&&a[1]>=b[0]&&a[2]<=b[3]&&a[3]>=b[2]&&a[4]<=b[5]&&a[5]>=b[4];}
function edgeHit(a,b,tri){aV.fromArray(a);dV.fromArray(b).sub(aV);const len=dV.length();if(len<1e-8)return null;ray.origin.copy(aV);ray.direction.copy(dV).divideScalar(len);bV.fromArray(tri[0]);cV.fromArray(tri[1]);dV.fromArray(tri[2]);if(!ray.intersectTriangle(bV,cV,dV,false,hitV))return null;const d=hitV.distanceTo(aV);return d>1e-6&&d<len-1e-6?hitV.toArray():null;}
function crossing(a,b){for(const [x,y] of [[a,b],[b,a]])for(let i=0;i<3;i++){const h=edgeHit(x[i],x[(i+1)%3],y);if(h)return h;}return null;}
function meshTriangles(c){const out=[];for(let j=0;j<c.idx.length;j+=3){const tri=[c.idx[j],c.idx[j+1],c.idx[j+2]].map(i=>Array.from(c.coords.subarray(i*3,i*3+3)));out.push({tri,box:triangleBox(tri),id:j/3});}return out;}
function scanIntersections(axe,other,out,at,grip){const aa=meshTriangles(axe),ob=meshTriangles(other),bb=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(const t of aa)for(let k=0;k<6;k++)bb[k]=k%2?Math.max(bb[k],t.box[k]):Math.min(bb[k],t.box[k]);const candidates=ob.filter(x=>overlap(x.box,bb));let n=0;for(const x of aa)for(const y of candidates){if(!overlap(x.box,y.box))continue;const h=crossing(x.tri,y.tri);if(!h)continue;n++;out.pairs++;if(new T.Vector3().fromArray(h).distanceTo(grip)>.10)out.awayGripPairs++;out.example??={...at,axeTriangle:x.id,otherTriangle:y.id,point:h};}if(n)out.frames++;return ob;}
// Candidate containment on actual sampled axe vertices: two non-axis-degenerate
// ray directions agree odd after near-duplicate hit distances removed. Skin may
// be open at seams; report candidates, not guaranteed inside solid. Full surface
// crossings above remain independently measured.
function parity(p,triangles,dir){const ds=[];ray.origin.fromArray(p);ray.direction.copy(dir);for(const t of triangles){const [a,b,c]=t.tri;bV.fromArray(a);cV.fromArray(b);dV.fromArray(c);if(ray.intersectTriangle(bV,cV,dV,false,hitV)){const d=hitV.distanceTo(ray.origin);if(d>1e-5)ds.push(d);}}ds.sort((a,b)=>a-b);return ds.filter((x,i)=>i===0||x-ds[i-1]>1e-5).length%2===1;}
const plan=JSON.parse(await readFile(new URL('../../../art/port-hache-retenues/retenues-plan.json',import.meta.url),'utf8'));
const prior=JSON.parse(await readFile(new URL('../../../.j6-stow-result.json',import.meta.url),'utf8'));
function retentionStat(){return {samples:0,skinContactFrames:0,skinPairs:0,intendedZonePairs:0,otherPairs:0,otherFrames:0,vestPairs:0,vestFrames:0,axePairs:0,axeFrames:0,packGapMin:null,packGapMax:null,packNearFrames:0,packDeepFrames:0,packLooseFrames:0,probeMissing:0,crossingVertexMaxDepth:0,crossingVertexDeepFrames:0,crossingVertexDepthAt:null,example:null,deepAt:null,looseAt:null,shaftClearanceMin:null};}
function scanPairs(a,b,fn){const aa=meshTriangles(a),bb=meshTriangles(b),box=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(const t of aa)for(let k=0;k<6;k++)box[k]=k%2?Math.max(box[k],t.box[k]):Math.min(box[k],t.box[k]);const candidates=bb.filter(x=>overlap(x.box,box));let n=0;for(const x of aa)for(const y of candidates){if(!overlap(x.box,y.box))continue;const h=crossing(x.tri,y.tri);if(h){n++;fn(h,x.id,y.id);}}return n;}
function localMesh(c,inv){const coords=new Float64Array(c.coords.length),v=new T.Vector3();for(let i=0;i<coords.length;i+=3){v.fromArray(c.coords,i).applyMatrix4(inv);coords.set(v.toArray(),i);}return {coords,idx:c.idx};}
function packRay(tris,x,y){ray.origin.set(x,y,-1.2);ray.direction.set(0,0,1);let z=Infinity;for(const t of tris){if(x<t.box[0]||x>t.box[1]||y<t.box[2]||y>t.box[3])continue;bV.fromArray(t.tri[0]);cV.fromArray(t.tri[1]);dV.fromArray(t.tri[2]);if(ray.intersectTriangle(bV,cV,dV,false,hitV))z=Math.min(z,hitV.z);}return Number.isFinite(z)?z:undefined;}
const neutralData=JSON.parse(await readFile(new URL('../../../.j6-carrier-projection.json',import.meta.url),'utf8'));const ns=neutralData.parts.find(p=>p.name==='Naufrage'),neutralTriangles=meshTriangles({coords:Float64Array.from(ns.verts.flat()),idx:ns.index});
function nearIntent(q,loop){const a=loop.anchorActor.some(p=>Math.abs(q.x-p[0])<=.024&&Math.abs(q.y-p[1])<=.022);const z=loop.zones.saddle,sd=q.x>=z[0][0]-.004&&q.x<=z[1][0]+.004&&q.y>=z[0][1]-.004&&q.y<=z[1][1]+.004;const actual=packRay(neutralTriangles,q.x,q.y);return (a||sd)&&actual!==undefined&&Math.abs(q.z-actual)<=.010;}
function retentionMeasure(o,loop,rc,bc,vc,ac,m,at){const inv=o.matrixWorld.clone().invert(),body=meshTriangles(localMesh(bc,inv)),probe=loop.anchorNearPack.concat(loop.saddleNearPack);let near=0,deep=0,loose=0;for(const p of probe){const z=packRay(body,p[0],p[1]);if(z===undefined){m.probeMissing++;continue;}const gap=z-p[2];m.packGapMin=Math.min(m.packGapMin??Infinity,gap);m.packGapMax=Math.max(m.packGapMax??-Infinity,gap);if(gap>=-.005&&gap<=.005)near++;if(gap<-.005){deep++;if(!m.deepAt||gap<m.deepAt.gap)m.deepAt={...at,gap,probe:p};}if(gap>.008){loose++;if(!m.looseAt||gap>m.looseAt.gap)m.looseAt={...at,gap,probe:p};}}
 if(near===probe.length)m.packNearFrames++;if(deep)m.packDeepFrames++;if(loose)m.packLooseFrames++;let other=0;const hitTris=new Set();const count=scanPairs(rc,bc,(p,x,y)=>{hitTris.add(x);const q=new T.Vector3().fromArray(p).applyMatrix4(inv);if(nearIntent(q,loop))m.intendedZonePairs++;else{m.otherPairs++;other++;m.example??={...at,retainerTriangle:x,skinTriangle:y,actorNeutral:q.toArray()};}});m.skinPairs+=count;if(count)m.skinContactFrames++;if(other)m.otherFrames++;
 let depthThis=0;const tested=new Set();for(const ti of hitTris)for(const id of rc.idx.slice(ti*3,ti*3+3)){if(tested.has(id))continue;tested.add(id);const q=new T.Vector3().fromArray(rc.coords,id*3).applyMatrix4(inv);const z=packRay(body,q.x,q.y);if(z===undefined)continue;const d=Math.max(0,q.z-z);depthThis=Math.max(depthThis,d);if(d>m.crossingVertexMaxDepth){m.crossingVertexMaxDepth=d;m.crossingVertexDepthAt={...at,vertex:id,depth:d,actorNeutral:q.toArray(),packZ:z};}}if(depthThis>.005)m.crossingVertexDeepFrames++;
 let vest=scanPairs(rc,vc,()=>{});m.vestPairs+=vest;if(vest)m.vestFrames++;let ax=scanPairs(rc,ac,()=>{});m.axePairs+=ax;if(ax)m.axeFrames++;m.samples++;
 // Rigid axe and retainer share the same Spine, so shaft gap is invariant;
 // compute sampled vertex-to-triangle distance once per phase/result group.
 if(m.shaftClearanceMin===null){const at=meshTriangles(ac),Ttri=new T.Triangle(),pt=new T.Vector3(),tmp=new T.Vector3();let min=Infinity;for(let i=0;i<rc.coords.length;i+=3*4){pt.fromArray(rc.coords,i);for(const t of at){Ttri.a.fromArray(t.tri[0]);Ttri.b.fromArray(t.tri[1]);Ttri.c.fromArray(t.tri[2]);Ttri.closestPointToPoint(pt,tmp);min=Math.min(min,pt.distanceTo(tmp));}}m.shaftClearanceMin=min;}
}
const dirA=new T.Vector3(1,.071,.031).normalize(),dirB=new T.Vector3(.033,.057,1).normalize();
function containment(axe,body,out){const box=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(const t of body)for(let k=0;k<6;k++)box[k]=k%2?Math.max(box[k],t.box[k]):Math.min(box[k],t.box[k]);let inside=0;for(let i=0;i<axe.coords.length;i+=3*4){const a=Array.from(axe.coords.subarray(i,i+3));if(a[0]<=box[0]||a[0]>=box[1]||a[1]<=box[2]||a[1]>=box[3]||a[2]<=box[4]||a[2]>=box[5])continue;if(parity(a,body,dirA)&&parity(a,body,dirB))inside++;}out.insideCandidates+=inside;if(inside)out.insideFrames++;}

function meshName(o){return o.name||o.type;}
async function trial(mode,off=false){let current=route[0];const neighbors=id=>new Set([id,...p.portals.flatMap(q=>q.from===id?[q.to]:q.to===id?[q.from]:[])]);
 const terrainHeight=(x,z)=>{if(current.surfaceId==='ground')return 2;const ids=neighbors(current.surfaceId),a=p.surfaces.filter(s=>ids.has(s.id)&&near(s.bounds,x,z));return a.length?Math.max(...a.map(s=>s.y)):2;};
 const h=await makeBlenderHero(new URL('naufrage.glb',assetsRoot).href,terrainHeight),carrier=new T.Group();carrier.add(h.scene);h.requestAxe();h.requestUpgrades();const reduced=mode==='reduced',warm={x:0,y:0,z:0,heading:0,zone:'warm',dt,speed:0,reduced,elapsed:0,...gear};h.update(warm);for(let i=0;i<200&&(h.axeStatus!=='blender'||h.upgradeStatus!=='blender');i++){await new Promise(r=>setTimeout(r,5));h.update(warm);}assert.equal(h.axeStatus,'blender');assert.equal(h.upgradeStatus,'blender');h.update(warm);assert.equal(h.actualGear.axe,'Hache2');assert.equal(h.actualGear.pic,'Pic');assert.equal(h.actualGear.cape,'Veste');
 // Fix one prospective rigid actor-space transform at the true neutral Spine.
 carrier.position.set(0,.032,0);h.update(warm);carrier.updateMatrixWorld(true);
 const axeMesh=h.scene.getObjectByName('Hache2'),spine=h.scene.getObjectByName('Spine'),originalParent=axeMesh.parent,oldLocal=axeMesh.matrix.clone(),geom=axeMesh.geometry,mat=axeMesh.material;
 const mount=carrier.matrixWorld.clone().multiply(new T.Matrix4().compose(new T.Vector3(-.05,1.69,-.535),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/15),new T.Vector3(1,1,1)));
 const local=spine.matrixWorld.clone().invert().multiply(mount),mountMatrix=local.toArray();
 if(mode==='stow'){spine.add(axeMesh);local.decompose(axeMesh.position,axeMesh.quaternion,axeMesh.scale);assert.ok(axeMesh.scale.distanceTo(new T.Vector3(1,1,1))<1e-5);}
 const ret=(await new GLTFLoader().loadAsync(new URL('../../../art/port-hache-retenues-mobile/RetenuesHache.glb',import.meta.url).href)).scene;const anchor=spine.matrixWorld.clone().invert().multiply(carrier.matrixWorld);spine.add(ret);anchor.decompose(ret.position,ret.quaternion,ret.scale);assert.ok(ret.scale.distanceTo(new T.Vector3(1,1,1))<1e-5);carrier.updateMatrixWorld(true);assert.deepEqual(ret.children.map(o=>o.name).sort(),['RetenueBasse','RetenueHaute']);const bodyHash=createHash('sha256'),rootsHash=createHash('sha256');
 let seq=[route[0]];const results={};const visibleCounts={},markers={};let prev=seq[0],heading=Math.PI/2,target=heading,speed=0,frame=0,measured=0;const meshCache=new WeakMap();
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
 const railNear=rails.filter(b=>near({xMin:b.bounds.xMin-2,xMax:b.bounds.xMax+2,zMin:b.bounds.zMin-2,zMax:b.bounds.zMax+2},q.x,q.z)&&b.yMax>=q.y-.4&&b.yMin<=q.y+3.0);const seen=new Set(),seenRail=new Set(),frameMeshes=new Map();rootsHash.update(JSON.stringify([q.x,q.y,q.z,heading]));
 h.scene.traverseVisible(o=>{if(!o.isMesh)return;const name=meshName(o);visibleCounts[name]=(visibleCounts[name]??0)+1;const counts=m.byMesh[name]??={visibleSamples:0,clipFrames:0,clipTriangles:0};counts.visibleSamples++;
 let cached=meshCache.get(o);if(!cached){const n=o.geometry.getAttribute('position').count;cached={coords:new Float64Array(n*3),idx:o.geometry.index?.array??Array.from({length:n},(_,i)=>i)};meshCache.set(o,cached);}const {coords,idx}=cached;frameMeshes.set(name,cached);
 for(let n=0;n<coords.length/3;n++){o.getVertexPosition(n,v).applyMatrix4(o.matrixWorld);coords.set(v.toArray(),n*3);}
 const lateral=m.lateral[name]??={minX:null,maxX:null,maxAbsX:0};
 for(let j=0;j<idx.length;j+=3){const tri=[idx[j],idx[j+1],idx[j+2]].map(i=>Array.from(coords.subarray(i*3,i*3+3)));const minY=Math.min(...tri.map(x=>x[1])),maxY=Math.max(...tri.map(x=>x[1]));
 // True clipped triangle in measured rail-height band relative to root, not overall tool radius.
 if(maxY>=q.y-.25&&minY<=q.y+1.01){let band=cut(tri,1,q.y-.25,true);band=cut(band,1,q.y+1.01,false);for(const a of band){const x=a[0]-q.x;lateral.minX=Math.min(lateral.minX??Infinity,x);lateral.maxX=Math.max(lateral.maxX??-Infinity,x);lateral.maxAbsX=Math.max(lateral.maxAbsX,Math.abs(x));}}
 if(!railNear.length)continue;const minX=Math.min(...tri.map(x=>x[0])),maxX=Math.max(...tri.map(x=>x[0])),minZ=Math.min(...tri.map(x=>x[2])),maxZ=Math.max(...tri.map(x=>x[2]));
 for(const box of railNear){if(maxY<box.yMin||minY>box.yMax||maxX<box.bounds.xMin||minX>box.bounds.xMax||maxZ<box.bounds.zMin||minZ>box.bounds.zMax)continue;const poly=inside(tri,box);if(!poly)continue;seen.add(name);seenRail.add(box.id);counts.clipTriangles++;const rc=m.byRail[box.id]??={frames:0,triangles:0};rc.triangles++;m.examples[name]??={frame,surface:q.surfaceId,rail:box.id,mesh:name,triangle:j/3,root:[q.x,q.y,q.z],heading,point:poly[0]};}
 }
 });
 const axe=h.scene.getObjectByName('Hache2'),pic=h.scene.getObjectByName('Pic');assert.equal(axe,axeMesh);assert.equal(axe.geometry,geom);assert.equal(axe.material,mat);assert.equal(axe.parent,mode==='stow'?spine:originalParent);assert.ok(axe.scale.distanceTo(new T.Vector3(1,1,1))<1e-5);const isVisible=o=>{for(let a=o;a;a=a.parent)if(!a.visible)return false;return !!o;};assert.equal(h.actualGear.axe,'Hache2');assert.equal(h.actualGear.pic,'Pic');assert.equal(h.actualGear.cape,'Veste');if(mode==='mine'){assert.ok(isVisible(pic));assert.equal(isVisible(axe),false);}else{assert.ok(isVisible(axe));assert.equal(isVisible(pic),false);}
 if(seen.size)m.anyFrames++;for(const name of seen)m.byMesh[name].clipFrames++;for(const id of seenRail)m.byRail[id].frames++;
 // The source grip/mesh scale is never altered. The actual current held model stays mounted.
 const grip=h.scene.getObjectByName('Grip_R');grip.getWorldPosition(v);const at={frame,surface:q.surfaceId,root:[q.x,q.y,q.z],heading};
 const ac=frameMeshes.get('Hache2'),bc=frameMeshes.get('Naufrage'),vc=frameMeshes.get('Veste');assert.ok(ac&&bc&&vc);bodyHash.update(Buffer.from(bc.coords.buffer));bodyHash.update(Buffer.from(vc.coords.buffer));for(const loop of plan.loops){const o=ret.getObjectByName(loop.name),rc=frameMeshes.get(loop.name);assert.ok(o?.visible&&rc);retentionMeasure(o,loop,rc,bc,vc,ac,m.retention[loop.name]??=retentionStat(),at);}
 markers.gripMaxDistance=Math.max(markers.gripMaxDistance??0,v.distanceTo(new T.Vector3(q.x,q.y,q.z)));frame++;
 }
 if(mode==='stow'){originalParent.add(axeMesh);oldLocal.decompose(axeMesh.position,axeMesh.quaternion,axeMesh.scale);}ret.removeFromParent();h.disposeTools();return {mode,off,samples:measured,sourcePathSamples:seq.length,visibleCounts,markers,mountMatrix,bodyHash:bodyHash.digest('hex'),rootsHash:rootsHash.digest('hex'),results};}
const trials=[];for(const [mode,off] of [['stow',false]]){const t=await trial(mode,off);trials.push(t);console.error(mode,off,t.samples);}assert.equal(JSON.stringify(p),raw);console.log(JSON.stringify({geometry:'84ddbb32919d241eccbe41f8c3045fbec1632405',hero:'133d31da1b962f2c2c57a52fe5ffdb605be435dc',source:'c21bdc6c9cc3aac984b29dd73d613a3f796efddf',assets,routeSamples:route.length,offsetSamples:offset.length,edgeSamples:edge.length,edgeAttempts,crossings:cross.length,trials},null,2));
