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



const h=await makeBlenderHero(new URL('naufrage.glb',assetsRoot).href,()=>2);const carrier=new T.Group();carrier.add(h.scene);carrier.position.set(0,2.032,0);h.requestAxe();h.requestUpgrades();const f={x:0,y:2,z:0,heading:0,zone:'mount-study',dt,speed:0,reduced:false,elapsed:0,...gear};h.update(f);for(let i=0;i<200&&(h.axeStatus!=='blender'||h.upgradeStatus!=='blender');i++){await new Promise(r=>setTimeout(r,5));h.update(f);}h.update(f);carrier.updateMatrixWorld(true);assert.equal(h.actualGear.axe,'Hache2');assert.equal(h.actualGear.cape,'Veste');
const axe=h.scene.getObjectByName('Hache2'),spine=h.scene.getObjectByName('Spine'),parent=axe.parent,old=axe.matrix.clone();const mount=carrier.matrixWorld.clone().multiply(new T.Matrix4().compose(new T.Vector3(-.05,1.69,-.535),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/15),new T.Vector3(1,1,1))),local=spine.matrixWorld.clone().invert().multiply(mount);spine.add(axe);local.decompose(axe.position,axe.quaternion,axe.scale);carrier.updateMatrixWorld(true);assert.ok(axe.scale.distanceTo(new T.Vector3(1,1,1))<1e-5);
const res={},pos=axe.geometry.getAttribute('position');for(const name of ['Naufrage','Veste']){const ob=h.scene.getObjectByName(name),idx=ob.geometry.index?.array??Array.from({length:ob.geometry.getAttribute('position').count},(_,i)=>i);const verts=[];for(let i=0;i<ob.geometry.getAttribute('position').count;i++)verts.push(ob.getVertexPosition(i,new T.Vector3()).applyMatrix4(ob.matrixWorld));const tris=[];for(let j=0;j<idx.length;j+=3)tris.push(new T.Triangle(verts[idx[j]],verts[idx[j+1]],verts[idx[j+2]]));const shaft=[],head=[],tmp=new T.Vector3();for(let i=0;i<pos.count;i++){const point=axe.getVertexPosition(i,new T.Vector3()).applyMatrix4(axe.matrixWorld);let near=Infinity,closest;for(const tri of tris){tri.closestPointToPoint(point,tmp);const d=tmp.distanceTo(point);if(d<near){near=d;closest=tmp.clone();}}(pos.getY(i)<=.05?shaft:head).push({vertex:i,distance:near,axe:carrier.worldToLocal(point.clone()).toArray(),body:carrier.worldToLocal(closest).toArray()});}const group=a=>({samples:a.length,min:a.sort((x,y)=>x.distance-y.distance)[0],median:a[Math.floor(a.length/2)].distance,max:a.at(-1).distance});res[name]={shaft:group(shaft),head:group(head)};}
parent.add(axe);old.decompose(axe.position,axe.quaternion,axe.scale);h.disposeTools();console.log(JSON.stringify({neutralTransform:{position:[-.05,1.69,-.535],rotationZ:Math.PI/15,scale:1,spineLocal:local.toArray()},closestVertexToTriangle:res},null,2));
