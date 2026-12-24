// CPU-only reproducible geometry audit. No runtime edits; no image rendering.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {makeBlenderHero} from '../../../src/heros-blender.ts';
import {actionPose} from '../../../src/hero-action.ts';
import {turnStride} from '../../../src/turn-stride.ts';
import * as W from '../../../src/world.ts';
import {worldPoint,J2,planPlatform} from '../../../src/construction-elevation.ts';
import {J3} from '../../../src/construction-extension.ts';
import {frame as localFrame} from '../../../src/solides.ts';
const assetRoot=new URL('../../../src/assets/',import.meta.url);
const files=['naufrage.glb','hache.glb','heros-ameliorations.glb','pic-carrier.glb','cape-doublee.glb'];
const assets={};for(const file of files){const b=await readFile(new URL(file,assetRoot));assets[file]={sha256:createHash('sha256').update(b).digest('hex'),bytes:b.length};}
// Same GLTFLoader parser, original binary buffers, scene graphs, skin weights,
// inverse bind matrices and material JSON. Only image decoding is bypassed;
// CPU position sampling has no need for texture pixels. This is not a GPU
// visual or material-load test. Each requested URL is an allowed original GLB.
const original=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){const file=new URL(url);file.search='';assert.ok(files.includes(file.pathname.split('/').at(-1)));const b=await readFile(file);this.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(index){const t=new T.Texture();t.name='CPU-only image '+index;return Promise.resolve(t)}}));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),new URL('.',file).pathname)};
let terrain=(x,z)=>0;
const h=await makeBlenderHero(new URL('naufrage.glb',assetRoot).href,(x,z)=>terrain(x,z));
const carrier=new T.Group();carrier.add(h.scene);const point=new T.Vector3(),sole=new T.Vector3();
const indexed=new WeakMap(),positions=new WeakMap();
const railOnly=process.env.J6_RAIL_ONLY==='1';
const BAND=[-.25,Number(process.env.J6_RAIL_TOP??1.15)],BOOT=[-.25,.35]; // Actual rail band plus conservative .05 margin; boot/ankle diagnostic separately.
const metrics=()=>({top:-Infinity,bottom:Infinity,maxAbsX:0,maxAbsZ:0,maxRadius:0,topAt:null,radiusAt:null,xAt:null,zAt:null});
function record(m,x,y,z,at){if(y>m.top){m.top=y;m.topAt={...at,vertex:[x,y,z]};}m.bottom=Math.min(m.bottom,y);if(Math.abs(x)>m.maxAbsX){m.maxAbsX=Math.abs(x);m.xAt={...at,vertex:[x,y,z]};}if(Math.abs(z)>m.maxAbsZ){m.maxAbsZ=Math.abs(z);m.zAt={...at,vertex:[x,y,z]};}const r=Math.hypot(x,z);if(r>m.maxRadius){m.maxRadius=r;m.radiusAt={...at,vertex:[x,y,z]};}}
function group(){return {all:metrics(),body:metrics(),meshes:{},low:metrics(),lowBody:metrics(),lowMeshes:{},boot:metrics(),ankles:metrics(),soles:metrics(),samples:0,soleMin:Infinity,soleMax:-Infinity};}
function measure(out,frame,at,bind=false){
 carrier.updateMatrixWorld(true);const c=Math.cos(frame.heading),s=Math.sin(frame.heading);
 h.scene.traverseVisible(mesh=>{if(!mesh.isMesh)return;
  let ids=indexed.get(mesh.geometry);if(!ids){ids=mesh.geometry.index?Array.from(new Set(mesh.geometry.index.array)):Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>i);indexed.set(mesh.geometry,ids);}
  const name=mesh.name||mesh.type,entry=out.meshes[name]??=metrics();const body=mesh.isSkinnedMesh,lowEntry=out.lowMeshes[name]??=metrics();
  let coords=positions.get(mesh.geometry);if(!coords){coords=new Float64Array(mesh.geometry.attributes.position.count*3);positions.set(mesh.geometry,coords);}
  const lowPoint=(x,y,z)=>{record(out.low,x,y,z,at);record(lowEntry,x,y,z,at);if(body)record(out.lowBody,x,y,z,at);};
  for(const id of ids){mesh.getVertexPosition(id,point).applyMatrix4(mesh.matrixWorld);const dx=point.x-frame.x,dz=point.z-frame.z,x=dx*c-dz*s,z=dx*s+dz*c,y=point.y-frame.y;
   assert.ok(Number.isFinite(x+y+z));record(out.all,x,y,z,at);record(entry,x,y,z,at);if(body)record(out.body,x,y,z,at);
   const j=id*3;coords[j]=x;coords[j+1]=y;coords[j+2]=z;if(y>=BAND[0]&&y<=BAND[1])lowPoint(x,y,z);if(body&&y>=BOOT[0]&&y<=BOOT[1])record(out.boot,x,y,z,at);
  }
  // Clip actual rendered triangles at each band plane, not only vertices
  // originally inside. Every clipped polygon extremum of |x|/|z|/radius
  // is attained by a surviving vertex or edge-plane intersection.
  const idx=mesh.geometry.index?.array, count=idx?.length??mesh.geometry.attributes.position.count;
  for(let t=0;t<count;t+=3){for(let e=0;e<3;e++){const a=(idx?idx[t+e]:t+e)*3,b=(idx?idx[t+(e+1)%3]:t+(e+1)%3)*3,ya=coords[a+1],yb=coords[b+1];
   if(ya===yb)continue;const plane=(y,boot)=>{if((ya<y&&yb>y)||(yb<y&&ya>y)){const u=(y-ya)/(yb-ya),x=coords[a]+u*(coords[b]-coords[a]),z=coords[a+2]+u*(coords[b+2]-coords[a+2]);if(boot)record(out.boot,x,y,z,at);else lowPoint(x,y,z);}};
   plane(BAND[0],false);plane(BAND[1],false);if(body)plane(BOOT[1],true);
   if(body&&((ya<BOOT[0]&&yb>BOOT[0])||(yb<BOOT[0]&&ya>BOOT[0])))plane(BOOT[0],true);
  }}
 });
 for(const name of ['Sole_L','Sole_R','Foot_L','Foot_R']){h.scene.getObjectByName(name).getWorldPosition(sole);const dx=sole.x-frame.x,dz=sole.z-frame.z,y=sole.y-frame.y;const isSole=name.startsWith('Sole');record(isSole?out.soles:out.ankles,dx*c-dz*s,y,dx*s+dz*c,at);if(isSole){out.soleMin=Math.min(out.soleMin,y);out.soleMax=Math.max(out.soleMax,y);}}
 out.samples++;
}
const neutral={x:0,y:0,z:0,heading:0,zone:'bind',dt:1/60,speed:0,reduced:false,elapsed:0,armed:false};
const bind=group();measure(bind,neutral,{frame:0});
h.requestAxe();h.requestUpgrades();h.update({...neutral,equippedCape:true,equippedPic:true,armed:true});
for(let i=0;i<200&&(h.axeStatus!=='blender'||h.upgradeStatus!=='blender'||h.actualGear.cape!=='base'||h.actualGear.pic!=='base');i++){
 await new Promise(r=>setTimeout(r,5));h.update({...neutral,equippedCape:true,equippedPic:true,armed:true});
}
assert.equal(h.axeStatus,'blender');assert.equal(h.upgradeStatus,'blender');assert.equal(h.actualGear.cape,'base');assert.equal(h.actualGear.pic,'base');
const axes=['none','base','Hache1','Hache2'],capes=['none','base','Veste'];
const gear=(axe,cape,pic='none')=>({armed:axe!=='none',lame:axe==='Hache1'||axe==='Hache2',axe2:axe==='Hache2',equippedPic:pic!=='none',pick2:pic==='Pic',equippedCape:cape!=='none',jacket2:cape==='Veste'});
let serial=0;
function run({kind,axe,cape,pic='none',speed=0,dt=1/60,seconds=2,reduced=false,turn=false,grade=0,elev=0,action,actionStart=.4}){
 const o=group(),zone='audit-'+ ++serial;terrain=(x,z)=>grade*z;let x=0,z=0,heading=0,observedSpeed=0,previous=-1,lastX=0,lastZ=0;
 const n=Math.ceil(seconds/dt);
 for(let i=0;i<=n;i++){
  const elapsed=i*dt,target=turn&&elapsed>=.80?Math.PI/2:0;
  if(i){x+=Math.sin(target)*speed*dt;z+=Math.cos(target)*speed*dt;}
  // Exact formulas of render.ts makeWalkingPose and visible heading smoothing;
  // inputs are explicit controlled flat/graded straight or right-turn paths.
  const delta=previous<0?0:elapsed-previous,metres=previous<0?0:Math.hypot(x-lastX,z-lastZ);previous=elapsed;lastX=x;lastZ=z;
  if(delta>0)observedSpeed+=(Math.min(15,metres/delta)-observedSpeed)*(1-Math.exp(-delta*12));
  const da=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));heading+=da*(i?1-Math.exp(-dt*20):1);
  const y=terrain(x,z)+elev;
  const f={x,y,z,heading,zone,dt,speed:observedSpeed*turnStride(heading,target),reduced,elapsed,...gear(axe,cape,pic),action:action&&elapsed>=actionStart?actionPose({kind:action,start:actionStart},elapsed,reduced):undefined};
  carrier.position.set(x,y+.032,z);carrier.rotation.y=heading;h.update(f);
  const expectedAxe=axe==='none'?'base':axe,expectedCape=cape==='none'?'base':cape,expectedPic=pic==='none'?'base':pic;
  assert.equal(h.actualGear.axe,expectedAxe);assert.equal(h.actualGear.cape,expectedCape);assert.equal(h.actualGear.pic,expectedPic);
  measure(o,f,{i,t:elapsed,speed:f.speed,action:f.action?.kind??null,phase:f.action?.t??null});
 }
 return {kind,axe,cape,pic,speed,dt,seconds,reduced,turn,grade,elev,action:action??null,metrics:o};
}
const locomotion=[];
for(const axe of axes)for(const cape of (railOnly?['Veste']:capes))for(const [kind,speed] of [['idle',0],['walk',4.7],['run',7.3]])locomotion.push(run({kind,axe,cape,speed,pic:'Pic'}));
// Selected extra contexts rather than a universal sweep. No path is claimed
// to prove shaft clearance in an actual constructed scene.
for(const [kind,opt] of (railOnly?[['turnWalk',{speed:4.7,turn:true}],['turnRun',{speed:7.3,turn:true}],['fineRun',{speed:7.3,dt:1/120}]]:[['slow',{speed:2.35}],['turnWalk',{speed:4.7,turn:true}],['turnRun',{speed:7.3,turn:true}],['reducedRun',{speed:7.3,reduced:true}],['fineRun',{speed:7.3,dt:1/120}],['coarseRun',{speed:7.3,dt:1/30}],['gradedWalk',{speed:4.7,grade:.04}],['gradedRun',{speed:7.3,grade:-.04}],['elevatedWalk',{speed:4.7,elev:3.2}]]))locomotion.push(run({kind,axe:'Hache2',cape:'Veste',pic:'Pic',...opt}));
const actions=[];
if(!railOnly){
for(const axe of ['base','Hache1','Hache2'])for(const action of ['chop','slash'])for(const speed of [0,4.7])actions.push(run({kind:'action',axe,cape:'Veste',pic:'Pic',action,speed,dt:1/120,seconds:1.35}));
for(const pic of ['base','Pic'])for(const speed of [0,4.7])actions.push(run({kind:'action',axe:'Hache2',cape:'Veste',pic,action:'mine',speed,dt:1/120,seconds:1.35}));
for(const action of ['punch','pickup','pluck','use','build','craft','eat'])actions.push(run({kind:'action',axe:'Hache2',cape:'Veste',pic:'Pic',action,speed:0,dt:1/120,seconds:1.35}));
}
// Native paid J3 fixture from the existing browser tests, with actual terrain
// callback and playerFootHeight. Render inputs derived from true world.step,
// including pause/turn approach, seam and surface state. This is a separate
// observation of foot contact, not a proof of a future J6 walking surface.
function realTerrace(surfaceAware=false){
 const pose={x:-18.5,z:7.5,a:0},s=W.newWorld(42);s.atelier={...W.stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));W.discover(s);assert.ok(W.placeJ2Kit(s,pose).ok);const id=s.j2.kits[0].id;assert.ok(W.attachJ2Ramp(s,id).ok);
 Object.assign(s.player,worldPoint(pose,1.35,.75));W.discover(s);assert.ok(W.attachJ3Extension(s,id).ok);
 const ground=(x,z)=>W.worldHeight(s.seed,x,z),plan=planPlatform(pose,ground);assert.ok(plan.ok);const plate=plan.platform;const inverse=localFrame(pose,-pose.a);
 terrain=surfaceAware?(x,z)=>{const p=inverse.local({x,z});if(Math.abs(p.x)<=J2.half&&p.z>=-J2.half&&p.z<=J3.offset+J2.half)return plate.top;if(Math.abs(p.x)<=J2.rampHalf&&p.z>=J2.toe&&p.z<=J2.portal)return plate.datum+(p.z-J2.toe)*J2.rise/J2.rampLength;return ground(x,z);}:ground;const surfaces={};let heading=s.player.a,observedSpeed=0,lastX=s.player.x,lastZ=s.player.z,i=0;
 function frame(){const {x,z,a}=s.player,y=W.playerFootHeight(s),dt=1/60,elapsed=i*dt;
  observedSpeed+=(Math.min(15,Math.hypot(x-lastX,z-lastZ)/dt)-observedSpeed)*(1-Math.exp(-dt*12));lastX=x;lastZ=z;
  heading+=Math.atan2(Math.sin(a-heading),Math.cos(a-heading))*(1-Math.exp(-dt*20));
  const f={x,y,z,heading,zone:'real-terrace-'+surfaceAware,dt,speed:observedSpeed*turnStride(heading,a),reduced:false,elapsed,...gear('Hache2','Veste','Pic')};
  carrier.position.set(x,y+.032,z);carrier.rotation.y=heading;h.update(f);
  const part=s.j2.on?.part??'ground',o=surfaces[part]??=group();measure(o,f,{i,t:elapsed,surface:part,rootY:y,terrain:terrain(x,z),speed:f.speed});i++;
 }
 frame();for(const [n,x,z] of [[45,0,-1],[17,-1,0],[60,0,1]])for(let q=0;q<n;q++){W.step(s,1/60,{x,z});frame();}
 assert.equal(s.j2.on?.part,'extension');for(let q=0;q<45;q++){W.step(s,1/60,{x:0,z:0});frame();}
 assert.ok(surfaces.ground&&surfaces.ramp&&surfaces.deck&&surfaces.extension);
 return {seed:42,pose,surfaceAware,end:s.j2.on,surfaces};
}
const terrace=railOnly?null:realTerrace(),terraceSurfaceWhatIf=railOnly?null:realTerrace(true);
function top(rows,key){return rows.map(r=>({kind:r.kind,axe:r.axe,cape:r.cape,pic:r.pic,action:r.action,speed:r.speed,dt:r.dt,...r.metrics[key]})).sort((a,b)=>b.top-a.top)[0];}
function radial(rows,key){return rows.map(r=>({kind:r.kind,axe:r.axe,cape:r.cape,pic:r.pic,action:r.action,speed:r.speed,dt:r.dt,...r.metrics[key]})).sort((a,b)=>b.maxRadius-a.maxRadius)[0];}
const summary={bind:bind.all,locomotionTop:top(locomotion,'all'),locomotionBodyTop:top(locomotion,'body'),locomotionRadius:radial(locomotion,'all'),locomotionBodyRadius:radial(locomotion,'body'),actionTop:top(actions,'all'),actionBodyTop:top(actions,'body'),actionRadius:radial(actions,'all'),actionBodyRadius:radial(actions,'body'),frames:locomotion.reduce((n,r)=>n+r.metrics.samples,0)+actions.reduce((n,r)=>n+r.metrics.samples,0)};
console.log(JSON.stringify({source:'64acf66a7b5ab596c239716fa05064c0ba99205d',three:T.REVISION,assets,bind,summary,locomotion,actions,terrace,terraceSurfaceWhatIf,band:BAND,bootBand:BOOT},null,2));h.disposeTools();GLTFLoader.prototype.loadAsync=original;
