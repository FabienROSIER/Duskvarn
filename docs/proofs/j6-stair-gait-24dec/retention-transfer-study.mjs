// Diagnostic only. Exact runtime GLB skin and analytical C volumes; no J6 runtime.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {makeBlenderHero} from '../../../src/heros-blender.ts';
import {actionPose} from '../../../src/hero-action.ts';
import {aimLimb} from '../../../src/heros-pose.ts';
import {solveTwoSegments} from '../../../src/hero-gait.ts';
import {planMezzanineTerrain,advanceMezzanineTerrain,surfaceHeightTerrain} from './geometry/construction-mezzanine-terrain.ts';
const terrain=()=>({y:2,dry:true}),pose={x:0,z:0,a:0},r=planMezzanineTerrain(pose,terrain,'fixed');assert.ok(r.ok,r.why);const p=r.plan;
const raw=JSON.stringify(p),dt=1/60;const tread=p.volumes.filter(v=>/^(low|high):\d+$/.test(v.id)),rails=p.volumes.filter(v=>v.id.includes('rail')||/^(deck|landing)-(left|right|back|front)/.test(v.id));assert.equal(tread.length,21);
const route=[];let walker={x:-3,z:-1.82,surfaceId:'ground'},cross=[];route.push({...walker,y:2,phase:'up',target:0});
function walk(targets,phase){for(const [i,[x,z]] of targets.entries()){const q=advanceMezzanineTerrain(p,walker,x-walker.x,z-walker.z,terrain);assert.ok(!q.blocked,q.why);route.push(...q.samples.map(v=>({...v,phase,target:i})));cross.push(...q.crossings);walker=q.walker;}}
walk([[-1.37,-1.82],[-1.37,-6.62],[.65,-6.62],[.65,.1]],'up');assert.equal(walker.surfaceId,'deck');assert.equal(cross.length,24);walk([[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]],'down');assert.equal(cross.length,48);assert.equal(walker.surfaceId,'ground');assert.deepEqual(cross.slice(0,24).map(q=>q.to),p.portals.map(q=>q.to));assert.deepEqual(cross.slice(24).map(q=>q.to),p.portals.toReversed().map(q=>q.from));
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
function scanPairs(a,b,fn){const aa=meshTriangles(a),bb=meshTriangles(b),box=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(const t of aa)for(let k=0;k<6;k++)box[k]=k%2?Math.max(box[k],t.box[k]):Math.min(box[k],t.box[k]);const candidates=bb.filter(x=>overlap(x.box,box));let n=0;for(const x of aa)for(const y of candidates){if(!overlap(x.box,y.box))continue;const h=crossing(x.tri,y.tri);if(h){n++;fn(h,x.id,y.id);}}return n;}

const neutralPoint=route[0], firstStep=route.findIndex(q=>q.surfaceId!=='ground'),entryPoint=route[firstStep-1];assert.equal(entryPoint.surfaceId,'ground');
const vec=()=>new T.Vector3(),quat=()=>new T.Quaternion(),M=()=>new T.Matrix4();
const pos=o=>o.getWorldPosition(vec());const mesh=o=>{const n=o.geometry.getAttribute('position').count,coords=new Float64Array(n*3),idx=Array.from(o.geometry.index?.array??Array.from({length:n},(_,i)=>i));for(let i=0;i<n;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);coords.set(v.toArray(),3*i);}return {coords,idx};};
const transform=(c,m)=>{const coords=new Float64Array(c.coords.length);for(let i=0;i<coords.length;i+=3){v.fromArray(c.coords,i).applyMatrix4(m);coords.set(v.toArray(),i);}return {coords,idx:c.idx};};
const translation=(x,y,z)=>M().makeTranslation(x,y,z);
function intersections(a,b){let first=null,n=scanPairs(a,b,(point,ai,bi)=>{first??={point,axeTriangle:ai,otherTriangle:bi};});return {pairs:n,first};}
function railPairs(c){const ts=meshTriangles(c);let pairs=0,first=null;for(const t of ts)for(const r of rails){if(t.box[1]<r.bounds.xMin||t.box[0]>r.bounds.xMax||t.box[3]<r.yMin||t.box[2]>r.yMax||t.box[5]<r.bounds.zMin||t.box[4]>r.bounds.zMax)continue;const q=inside(t.tri,r);if(q){pairs++;first??={rail:r.id,triangle:t.id,point:q[0]};}}return {pairs,first};}
function subset(o,c,bones){const skin=o.geometry.getAttribute('skinIndex'),weights=o.geometry.getAttribute('skinWeight'),wanted=new Set(o.skeleton.bones.map((b,i)=>bones.includes(b.name)?i:-1).filter(i=>i>=0)),sel=[];for(let i=0;i<c.idx.length;i+=3){const ids=c.idx.slice(i,i+3);const score=ids.map(j=>[0,1,2,3].reduce((s,k)=>s+(wanted.has(skin.getComponent(j,k))?weights.getComponent(j,k):0),0));if(score.filter(x=>x>=.5).length>=2)sel.push(...ids);}return {coords:c.coords,idx:sel};}
function excluding(c,part){const keys=new Set();for(let i=0;i<part.idx.length;i+=3)keys.add(part.idx.slice(i,i+3).join(','));return {coords:c.coords,idx:c.idx.filter((_,i)=>!keys.has(c.idx.slice(Math.floor(i/3)*3,Math.floor(i/3)*3+3).join(',')))};}
async function measure(q,heading){
 const h=await makeBlenderHero(new URL('naufrage.glb',assetsRoot).href,terrainHeight),carrier=new T.Group();carrier.add(h.scene);h.requestAxe();h.requestUpgrades();
 const f={x:0,y:2,z:0,heading:0,zone:'transfer-study',dt,speed:0,reduced:false,elapsed:0,...gear};carrier.position.set(0,2.032,0);h.update(f);for(let i=0;i<200&&(h.axeStatus!=='blender'||h.upgradeStatus!=='blender');i++){await new Promise(r=>setTimeout(r,5));h.update(f);}h.update(f);carrier.updateMatrixWorld(true);
 assert.equal(h.actualGear.axe,'Hache2');assert.equal(h.actualGear.cape,'Veste');assert.equal(h.actualGear.pic,'Pic');
 const axe=h.scene.getObjectByName('Hache2'),rig=h.scene.getObjectByName('Naufrage'),vest=h.scene.getObjectByName('Veste'),spine=h.scene.getObjectByName('Spine'),grip=h.scene.getObjectByName('Grip_R'),hand=h.scene.getObjectByName('Hand_R'),fore=h.scene.getObjectByName('ForeArm_R'),upper=h.scene.getObjectByName('UpperArm_R');
 const mountActor=M().compose(new T.Vector3(-.05,1.69,-.535),quat().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/15),new T.Vector3(1,1,1)),mountLocal=spine.matrixWorld.clone().invert().multiply(carrier.matrixWorld.clone().multiply(mountActor)),heldRel=grip.matrixWorld.clone().invert().multiply(axe.matrixWorld);
 const ret=(await new GLTFLoader().loadAsync(new URL('../../../art/port-hache-retenues-mobile/RetenuesHache.glb',import.meta.url).href)).scene;spine.add(ret);spine.matrixWorld.clone().invert().multiply(carrier.matrixWorld).decompose(ret.position,ret.quaternion,ret.scale);
 carrier.position.set(q.x,q.y+.032,q.z);carrier.rotation.y=heading;h.update({...f,x:q.x,y:q.y,z:q.z,heading});carrier.updateMatrixWorld(true);
 const held=mesh(axe),body=mesh(rig),cloth=mesh(vest),handMesh=subset(rig,body,['Hand_R']),remaining=excluding(body,handMesh);
 const heldBaseline={hand:intersections(held,handMesh),otherSkin:intersections(held,remaining),vest:intersections(held,cloth),rail:railPairs(held),grip:pos(grip).toArray()};
 const high=mesh(ret.getObjectByName('RetenueHaute')),low=mesh(ret.getObjectByName('RetenueBasse')),mount=spine.matrixWorld.clone().multiply(mountLocal);
 const axeLocal=transform(held,axe.matrixWorld.clone().invert()),retInv=mount.clone().invert();
 const boundsY=c=>{const ys=[];for(let i=1;i<c.coords.length;i+=3)ys.push(c.coords[i]);return [Math.min(...ys),Math.max(...ys)];};
 const aY=boundsY(axeLocal),hiY=boundsY(transform(high,retInv)),loY=boundsY(transform(low,retInv));
 const moved=(d)=>transform(axeLocal,mount.clone().multiply(translation(0,d,0)));
 // Exact pure rigid axial trajectories. Stop only at full geometric separation along the axis.
 const sweeps=[];
 for(const sign of [1,-1]){
  const travel=sign>0?Math.max(hiY[1],loY[1])-aY[0]+.01:aY[1]-Math.min(hiY[0],loY[0])+.01;
  const n=Math.ceil(travel/.01),rows=[];
  for(let i=0;i<=n;i++){const d=sign*travel*i/n,ac=moved(d),H=intersections(ac,high),L=intersections(ac,low),B=intersections(ac,body),V=intersections(ac,cloth),R=railPairs(ac);rows.push({d,high:H,low:L,body:B,vest:V,rail:R});}
  sweeps.push({direction:sign,travel,samples:rows,blockedFrames:rows.filter(s=>s.high.pairs+s.low.pairs+s.body.pairs+s.vest.pairs+s.rail.pairs>0).length,firstBlocked:rows.find(s=>s.high.pairs+s.low.pairs+s.body.pairs+s.vest.pairs+s.rail.pairs>0)??null});
 }
 // Prospective wrist pose ONLY. Actual original limb lengths, actual Grip_R local frame,
 // no runtime animation, no target stretching. Three explicit exposed handle positions.
 const baseline=Object.fromEntries([upper,fore,hand].map(o=>[o.name,o.quaternion.clone()]));const shoulderAim=aimLimb(upper,fore),elbowAim=aimLimb(fore,hand),armL=fore.position.length(),foreL=hand.position.length();
 const grabs=[];
 for(const offset of [0,-.22,-.39]){
   for(const bone of [upper,fore,hand])bone.quaternion.copy(baseline[bone.name]);carrier.updateMatrixWorld(true);
   const desiredGrip=mount.clone().multiply(translation(0,offset,0)).multiply(heldRel.clone().invert()),desiredHand=desiredGrip.clone().multiply(grip.matrix.clone().invert()),target=vec().setFromMatrixPosition(desiredHand),shoulder=pos(upper);
   const pole=new T.Vector3(-.65,-.24,-1).applyQuaternion(carrier.quaternion),solution={knee:vec(),ankle:vec(),limited:false};solveTwoSegments(shoulder,target,pole,armL,foreL,solution);shoulderAim(solution.knee);carrier.updateMatrixWorld(true);elbowAim(solution.ankle);carrier.updateMatrixWorld(true);
   const desiredQ=quat().setFromRotationMatrix(desiredHand);hand.quaternion.copy(hand.parent.getWorldQuaternion(quat()).invert().multiply(desiredQ));carrier.updateMatrixWorld(true);
   const b=mesh(rig),hm=subset(rig,b,['Hand_R']),arm=subset(rig,b,['UpperArm_R','ForeArm_R','Hand_R']),nonHand=excluding(b,hm),rest=excluding(b,arm),ac=moved(0);
   const targetGrip=vec().setFromMatrixPosition(desiredGrip),actual=pos(grip);
   grabs.push({offset,shoulder:shoulder.toArray(),targetWrist:target.toArray(),wristReach:shoulder.distanceTo(target),maxReach:armL+foreL,limited:solution.limited,markerError:targetGrip.distanceTo(actual),targetGrip:targetGrip.toArray(),actualGrip:actual.toArray(),handAgainstAxe:intersections(ac,hm),nonHandAgainstAxe:intersections(ac,nonHand),armAgainstHigh:intersections(arm,high),armAgainstLow:intersections(arm,low),armAgainstVest:intersections(arm,cloth),armAgainstRest:intersections(arm,rest),armRail:railPairs(arm)});
 }
 for(const bone of [upper,fore,hand])bone.quaternion.copy(baseline[bone.name]);carrier.updateMatrixWorld(true);
 assert.equal(axe.parent.name,axe.parent.name);assert.ok(axe.scale.distanceTo(new T.Vector3(1,1,1))<1e-5);ret.removeFromParent();h.disposeTools();return {point:q,heading,heldBaseline,aY,hiY,loY,sweeps,grabs};
}
function terrainHeight(){return 2;}
const trials=[];for(const [name,q,heading] of [['outside',neutralPoint,0],['entry-facing',entryPoint,Math.PI/2]]){const t=await measure(q,heading);trials.push({name,...t});console.error(name,t.sweeps.map(s=>[s.direction,s.firstBlocked?.d,s.blockedFrames]),t.grabs.map(g=>[g.offset,g.limited,g.markerError,g.handAgainstAxe.pairs,g.armAgainstHigh.pairs,g.armAgainstLow.pairs]));}
console.log(JSON.stringify({source:'133d31da1b962f2c2c57a52fe5ffdb605be435dc',geometry:'84ddbb32919d241eccbe41f8c3045fbec1632405',retention:'f049b6297c71acef8d8c24ad8506736923f28d64',assets,trials},null,2));
