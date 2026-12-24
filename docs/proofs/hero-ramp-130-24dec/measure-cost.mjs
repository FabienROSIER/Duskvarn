// CPU-only comparative update cost and sole continuity on the native paid routes.
// This is not a GPU draw, FPS benchmark or proof of every device/pose.
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';import {performance} from 'node:perf_hooks';
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as W from '../../../src/world.ts';import {worldPoint} from '../../../src/construction-elevation.ts';
import {makeBlenderHero} from '../../../src/heros-blender.ts';import {turnStride} from '../../../src/turn-stride.ts';
const root=new URL('../../../src/assets/',import.meta.url),original=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){const file=new URL(url);file.search='';assert.ok(['naufrage.glb','hache.glb','heros-ameliorations.glb','pic-carrier.glb','cape-doublee.glb'].includes(file.pathname.split('/').at(-1)));const b=await readFile(file);this.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new T.Texture());}}));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),new URL('.',file).pathname);};
const dt=1/60,repeats=5,rows=[];let groundCalls=0,seed=42;
const h=await makeBlenderHero(new URL('naufrage.glb',root).href,(x,z)=>{groundCalls++;return W.worldHeight(seed,x,z);}),carrier=new T.Group();carrier.add(h.scene);h.requestAxe();h.requestUpgrades();
const gear={armed:true,lame:true,axe2:true,equippedCape:true,jacket2:true,equippedPic:true,pick2:true};
const warm={x:0,y:0,z:0,heading:0,zone:'load',dt,speed:0,reduced:false,elapsed:0,...gear};h.update(warm);
for(let i=0;i<200&&(h.axeStatus!=='blender'||h.upgradeStatus!=='blender');i++){await new Promise(r=>setTimeout(r,5));h.update(warm);}
assert.equal(h.axeStatus,'blender');assert.equal(h.upgradeStatus,'blender');
function fixture(extension){const pose=extension?{x:-18.5,z:7.5,a:0}:{x:-20,z:9,a:3*Math.PI/2},s=W.newWorld(seed);s.atelier={...W.stock(s),bench2:true,corde:20,planche:20,lame:true,axe2:true,pic:true,pick2:true,cape:true,jacket2:true};s.bag={bois:100,pierre:100,fibre:20,baies:0};s.axe=true;
 Object.assign(s.player,worldPoint(pose,0,-2.65));W.discover(s);assert.ok(W.placeJ2Kit(s,pose).ok);const id=s.j2.kits[0].id;assert.ok(W.attachJ2Ramp(s,id).ok);if(extension){Object.assign(s.player,worldPoint(pose,1.35,.75));W.discover(s);assert.ok(W.attachJ3Extension(s,id).ok);}return {s,pose};}
const percent=(xs,p)=>{const a=[...xs].sort((a,b)=>a-b);return a[Math.floor((a.length-1)*p)];};
for(const [extension,reduced] of [[false,false],[true,false],[true,true]]){
 const frames=[],digests=[],deltas={ground:0,ramp:0,transition:0,other:0};let worstTransition=null;
 for(let rep=0;rep<repeats;rep++){
  const {s,pose}=fixture(extension),digest=createHash('sha256');let i=0,heading=s.player.a,observed=0,lastX=s.player.x,lastZ=s.player.z,prev=null,prevPart=null;
  function capture(){const {x,z,a}=s.player,y=W.playerFootHeight(s),part=s.j2?.on?.part??'ground';observed+=(Math.min(15,Math.hypot(x-lastX,z-lastZ)/dt)-observed)*(1-Math.exp(-dt*12));lastX=x;lastZ=z;heading+=Math.atan2(Math.sin(a-heading),Math.cos(a-heading))*(1-Math.exp(-dt*20));
   carrier.position.set(x,y+.032,z);carrier.rotation.y=heading;let heightCalls=0,planeCalls=0;const actual=W.visualFootSupport(s);groundCalls=0;
   const wrapped=actual&&Object.assign((x,z)=>{heightCalls++;return actual(x,z);},{part:actual.part,...(actual.planeAt?{planeAt:(x,z)=>{planeCalls++;return actual.planeAt(x,z);}}:{})});
   const f={x,y,z,heading,zone:`${extension}/${reduced}/${rep}`,dt,speed:observed*turnStride(heading,a),reduced,elapsed:i*dt,...gear,supportHeight:wrapped};
   const start=performance.now();h.update(f);carrier.updateMatrixWorld(true);const ms=performance.now()-start;
   frames.push({part,ms,groundCalls,heightCalls,planeCalls,rep,i});const soles=['Sole_L','Sole_R'].map(n=>h.scene.getObjectByName(n).getWorldPosition(new T.Vector3()));
   if(prev){const d=Math.max(soles[0].distanceTo(prev[0]),soles[1].distanceTo(prev[1]));const key=prevPart!==part?'transition':part==='ramp'?'ramp':part==='ground'?'ground':'other';if(d>deltas[key]){deltas[key]=d;if(key==='transition')worstTransition={rep,i,from:prevPart,to:part,d};}}
   prev=soles;prevPart=part;i++;digest.update(W.serialize(s));
  }
  const walk=(n,x,z)=>{const v=worldPoint({...pose,x:0,z:0},x,z);for(let i=0;i<n;i++){W.step(s,dt,v);capture();}};
  capture();if(extension){walk(45,0,-1);walk(17,-1,0);walk(60,0,1);}else walk(32,0,1);assert.equal(s.j2.on.part,extension?'extension':'deck');walk(45,0,0);walk(extension?60:32,0,-1);assert.equal(s.j2.on,undefined);walk(16,0,0);digests.push(digest.digest('hex'));
 }
 assert.equal(new Set(digests).size,1);const stats={};for(const part of ['ground','ramp','deck','extension']){const f=frames.filter(x=>x.part===part);if(!f.length)continue;const ms=f.map(x=>x.ms);stats[part]={frames:f.length,p50Ms:percent(ms,.5),p95Ms:percent(ms,.95),meanMs:ms.reduce((a,b)=>a+b,0)/ms.length,maxMs:Math.max(...ms),maxGround:Math.max(...f.map(x=>x.groundCalls)),maxSupportHeight:Math.max(...f.map(x=>x.heightCalls)),maxSupportPlane:Math.max(...f.map(x=>x.planeCalls)),maxQueries:Math.max(...f.map(x=>x.heightCalls+x.planeCalls+x.groundCalls))};}
 rows.push({extension,reduced,repeats,nativeDigest:digests[0],stats,deltas,worstTransition});
}
console.log(JSON.stringify({source:process.argv[2]??'unlabeled',three:T.REVISION,rows},null,2));h.disposeTools();GLTFLoader.prototype.loadAsync=original;
