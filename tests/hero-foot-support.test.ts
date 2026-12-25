import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import * as W from '../src/world.ts';
import {makeBlenderHero,type HeroFrame} from '../src/heros-blender.ts';
import {J2,planPlatform,worldPoint} from '../src/construction-elevation.ts';
import {J3} from '../src/construction-extension.ts';
import {frame as localFrame} from '../src/solides.ts';
import {turnStride} from '../src/turn-stride.ts';

type Support=((x:number,z:number)=>number|undefined)&Readonly<{part:'ramp'|'deck'|'extension'}>;
// Test-first: the old source runs the real existing gait without this optional
// port, rather than failing merely because the new symbol does not yet exist.
const support=(s:W.State)=>(W as unknown as {visualFootSupport?:(s:W.State)=>Support|undefined}).visualFootSupport?.(s);
const root=new URL('../src/assets/',import.meta.url);
const gear={armed:true,lame:true,axe2:true,equippedCape:true,jacket2:true,equippedPic:true,pick2:true};
const originalLoad=GLTFLoader.prototype.loadAsync;
// Original binary buffers, scene graphs, exact inverse bind matrices, skin
// weights and mesh indices; only image decoding is bypassed for CPU geometry.
GLTFLoader.prototype.loadAsync=async function(url:string){const file=new URL(url);file.search='';assert.ok(['naufrage.glb','hache.glb','heros-lisibilite-v2.glb','pic-carrier.glb','cape-doublee.glb'].includes(file.pathname.split('/').at(-1)!));const b=await readFile(file);this.register(()=>({name:'CPU_GEOMETRY_ONLY',loadTexture(){return Promise.resolve(new T.Texture({width:file.pathname.endsWith('/heros-lisibilite-v2.glb')?512:256,height:file.pathname.endsWith('/heros-lisibilite-v2.glb')?256:128}));}}));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),new URL('.',file).pathname);};
process.on('exit',()=>{GLTFLoader.prototype.loadAsync=originalLoad;});
function fixture(extension:boolean){
 const pose=extension?{x:-18.5,z:7.5,a:0}:{x:-20,z:9,a:3*Math.PI/2},s=W.newWorld(42);
 s.atelier={...W.stock(s),bench2:true,corde:20,planche:20,lame:true,axe2:true,pic:true,pick2:true,cape:true,jacket2:true};s.bag={bois:100,pierre:100,fibre:20,baies:0};s.axe=true;
 Object.assign(s.player,worldPoint(pose,0,-2.65));W.discover(s);assert.ok(W.placeJ2Kit(s,pose).ok);const id=s.j2!.kits[0].id;assert.ok(W.attachJ2Ramp(s,id).ok);
 if(extension){Object.assign(s.player,worldPoint(pose,1.35,.75));W.discover(s);assert.ok(W.attachJ3Extension(s,id).ok);}
 const ground=(x:number,z:number)=>W.constructionGround(s,x,z),p=planPlatform(pose,ground);assert.ok(p.ok);
 const axis=localFrame(pose,-pose.a),top=p.platform.top,datum=p.platform.datum;
 // Independent physical top/portal geometry oracle. Actor centre constraints
 // are narrower than the visible authored top used by individual foot points.
 function oracle(x:number,z:number){const q=axis.local({x,z});
  if(Math.abs(q.x)<=J2.half&&q.z>=-J2.half&&q.z<=(extension?J3.offset+J2.half:J2.half))return {part:q.z>J3.seam?'extension':'deck',height:top};
  if(Math.abs(q.x)<=J2.rampHalf&&q.z>=J2.toe&&q.z<=J2.portal)return {part:'ramp',height:datum+(q.z-J2.toe)*J2.rise/J2.rampLength};
 }
 return {s,id,pose,top,datum,oracle};
}
const dt=1/60;
const dir=(pose:{a:number},x:number,z:number)=>worldPoint({...pose,x:0,z:0},x,z);
function walk(s:W.State,pose:{a:number},n:number,x:number,z:number,after?:()=>void){for(let i=0;i<n;i++){W.step(s,dt,dir(pose,x,z));after?.();}}
function toDeck(s:W.State,pose:{a:number},extension:boolean,after?:()=>void){if(extension){walk(s,pose,45,0,-1,after);walk(s,pose,17,-1,0,after);walk(s,pose,60,0,1,after);}else walk(s,pose,32,0,1,after);}

test('appui visuel exact : seulement ouvrage réellement occupé, vrai dessus et rampe, pas terrain voisin ni état périmé',()=>{
 for(const extension of [false,true]){
  const {s,id,pose,top,datum}=fixture(extension);assert.equal(support(s),undefined,'sol : aucun raccourci de hauteur via un ouvrage voisin');
  toDeck(s,pose,extension);assert.equal(s.j2?.on?.part,extension?'extension':'deck');
  const raw=W.serialize(s),f=support(s);assert.ok(f,'port visuel natif requis sur palier occupé');assert.equal(f.part,s.j2!.on!.part);
  const q=(x:number,z:number)=>{const p=worldPoint(pose,x,z);return f(p.x,p.z);};
  assert.equal(q(0,0),top);assert.equal(q(.749,.3),top);assert.equal(q(.751,.3),undefined);assert.equal(q(0,-1.5),datum+.36);assert.equal(q(.551,-1.5),undefined);assert.equal(q(0,-2.251),undefined);
  assert.equal(q(0,1.5),extension?top:undefined);assert.equal(q(0,2.251),undefined);assert.equal(f(NaN,0),undefined);assert.equal(W.serialize(s),raw);
  const oldOn=s.j2!.on;delete s.j2!.on;assert.equal(q(0,0),undefined,'ancien callback ne doit pas relever une autre surface');assert.equal(support(s),undefined);s.j2!.on=oldOn;
  const on=s.j2!.on!;s.j2!.on={...on,id:'pose-999'};assert.equal(support(s),undefined);s.j2!.on=on;const savedPos={x:s.player.x,z:s.player.z};s.player.x+=10;assert.equal(support(s),undefined,'centre hors domaine natif');Object.assign(s.player,savedPos);s.region='shoal';assert.equal(support(s),undefined);s.region='home';const savedNav=s.nav;s.nav={...savedNav,mode:'sailing'} as W.State['nav'];assert.equal(support(s),undefined);s.nav=savedNav;
  assert.equal(s.j2!.kits[0].id,id);assert.equal(W.serialize(s),raw);
 }
});

type Entry={meshMin:number;soleMin:number;meshCount:number;soleCount:number;triangleMin?:number;triangleCount?:number;triangleAt?:{frame:number;triangle:number;point:number[]};meshAt?:{frame:number;vertex:number;position:number[];root:number[];soles:number[][]}};
const entry=():Entry=>({meshMin:Infinity,soleMin:Infinity,meshCount:0,soleCount:0});
async function trial(extension:boolean,aware:boolean,reduced=false,triangles=false){
 const {s,pose,oracle,top,datum}=fixture(extension),h=await makeBlenderHero(new URL('naufrage.glb',root).href,(x,z)=>W.worldHeight(s.seed,x,z));
 const carrier=new T.Group();carrier.add(h.scene);h.requestAxe();h.requestUpgrades();
 const warm={x:0,y:0,z:0,heading:0,zone:'load',dt,speed:0,reduced,elapsed:0,...gear};h.update(warm);
 for(let i=0;i<200&&(h.axeStatus!=='blender'||h.upgradeStatus!=='blender');i++){await new Promise(r=>setTimeout(r,5));h.update(warm);}
 assert.equal(h.axeStatus,'blender');assert.equal(h.upgradeStatus,'blender');h.update(warm);assert.equal(h.actualGear.axe,'Hache2');assert.equal(h.actualGear.cape,'Veste');
 // Async readiness may mount Hache II before the base status settles. Compare
 // the same fully settled visible carry pose, not different loading-frame ages.
 for(let i=0;i<10;i++)h.update(warm);
 const body=h.scene.getObjectByName('Naufrage');assert.ok(body instanceof T.SkinnedMesh);
 const ids=Array.from(new Set(body.geometry.index?.array??Array.from({length:body.geometry.attributes.position.count},(_,i)=>i))),v=new T.Vector3();
 const axis=localFrame(pose,-pose.a),coords=new Float64Array(body.geometry.getAttribute('position').count*3),idx=body.geometry.index?.array;
 const contacts:Record<string,Entry>={},states:string[]=[],groundWitness:{markers:number[];mesh:string}[]=[];let entered=false,heading=s.player.a,observed=0,lastX=s.player.x,lastZ=s.player.z,i=0,groundFinish:{markers:number[];mesh:string}|undefined;
 function capture(){const raw=W.serialize(s),y=W.playerFootHeight(s),{x,z,a}=s.player,part=s.j2?.on?.part??'ground';
  observed+=(Math.min(15,Math.hypot(x-lastX,z-lastZ)/dt)-observed)*(1-Math.exp(-dt*12));lastX=x;lastZ=z;heading+=Math.atan2(Math.sin(a-heading),Math.cos(a-heading))*(1-Math.exp(-dt*20));
  carrier.position.set(x,y+.032,z);carrier.rotation.y=heading;const f={x,y,z,heading,zone:'seed42',dt,speed:observed*turnStride(heading,a),reduced,elapsed:i++*dt,...gear,supportHeight:aware?support(s):undefined};
  h.update(f);carrier.updateMatrixWorld(true);assert.equal(W.serialize(s),raw);assert.equal(carrier.position.y,y+.032);states.push(raw);
  const snap:number[]=[];
  if(part==='ground'){for(const name of ['Sole_L','Sole_R','Foot_L','Foot_R','Head','Grip_R']){h.scene.getObjectByName(name)!.getWorldPosition(v);snap.push(...v.toArray());}const hash=createHash('sha256');h.scene.traverseVisible(o=>{if(!(o instanceof T.Mesh))return;const count=o.geometry.getAttribute('position').count,a=new Float64Array(count*3);for(let n=0;n<count;n++){o.getVertexPosition(n,v).applyMatrix4(o.matrixWorld);a.set(v.toArray(),n*3);}hash.update(o.name).update(Buffer.from(a.buffer));});const witness={markers:snap,mesh:hash.digest('hex')};if(!entered)groundWitness.push(witness);else groundFinish=witness;}
  if(part==='ground')return;entered=true;
  for(const id of ids){body.getVertexPosition(id,v).applyMatrix4(body.matrixWorld);if(triangles){const q=axis.local(v);coords.set([q.x,v.y,q.z],id*3);}const p=oracle(v.x,v.z);if(!p)continue;
   const e=contacts[part+'/'+p.part]??=entry();if(v.y-p.height<e.meshMin){e.meshMin=v.y-p.height;e.meshAt={frame:i-1,vertex:id,position:v.toArray(),root:[x,y,z,heading],soles:['Sole_L','Sole_R'].map(name=>h.scene.getObjectByName(name)!.getWorldPosition(new T.Vector3()).toArray())};}e.meshCount++;
  }
  if(triangles){
   // Intersect actual rendered triangles with physical X/Z support rectangles.
   // On each clipped polygon, y minus the analytic support plane is linear;
   // its minimum is attained at a clipped vertex, not merely an original one.
   const pieces=[{part:'ramp',x0:-J2.rampHalf,x1:J2.rampHalf,z0:J2.toe,z1:J2.portal,height:(z:number)=>datum+(z-J2.toe)*J2.rise/J2.rampLength},
    {part:'deck',x0:-J2.half,x1:J2.half,z0:-J2.half,z1:J2.half,height:()=>top},...(extension?[{part:'extension',x0:-J2.half,x1:J2.half,z0:J3.seam,z1:J3.offset+J2.half,height:()=>top}]:[])];
   const n=idx?.length??body.geometry.getAttribute('position').count;
   for(let ti=0;ti<n;ti+=3){const a=(idx?idx[ti]:ti)*3,b=(idx?idx[ti+1]:ti+1)*3,c=(idx?idx[ti+2]:ti+2)*3;
    if(Math.min(coords[a+1],coords[b+1],coords[c+1])>top+.10)continue;
    const tri=[Array.from(coords.subarray(a,a+3)),Array.from(coords.subarray(b,b+3)),Array.from(coords.subarray(c,c+3))];
    for(const piece of pieces){let poly=tri;for(const [component,L,lower] of [[0,piece.x0,true],[0,piece.x1,false],[2,piece.z0,true],[2,piece.z1,false]] as const){
     const next:number[][]=[];for(let j=0;j<poly.length;j++){const v=poly[j],w=poly[(j+1)%poly.length],iv=lower?v[component]>=L:v[component]<=L,iw=lower?w[component]>=L:w[component]<=L;if(iv)next.push(v);if(iv!==iw){const t=(L-v[component])/(w[component]-v[component]);next.push(v.map((x,k)=>x+(w[k]-x)*t));}}poly=next;if(!poly.length)break;
    }
    if(!poly.length)continue;const e=contacts[part+'/'+piece.part]??=entry();e.triangleCount=(e.triangleCount??0)+1;
    for(const q of poly){const clearance=q[1]-piece.height(q[2]);if(clearance<(e.triangleMin??Infinity)){e.triangleMin=clearance;e.triangleAt={frame:i-1,triangle:ti/3,point:q};}}
    }
   }
  }
  for(const name of ['Sole_L','Sole_R']){h.scene.getObjectByName(name)!.getWorldPosition(v);const p=oracle(v.x,v.z);if(!p)continue;const e=contacts[part+'/'+p.part]??=entry();e.soleMin=Math.min(e.soleMin,v.y-p.height);e.soleCount++;}
 }
 try{capture();toDeck(s,pose,extension,capture);assert.equal(s.j2!.on?.part,extension?'extension':'deck');
  for(let n=0;n<45;n++){W.step(s,dt,{x:0,z:0});capture();}walk(s,pose,extension?60:32,0,-1,capture);assert.equal(s.j2!.on,undefined);
  for(let n=0;n<16;n++){W.step(s,dt,{x:0,z:0});capture();}
  return {contacts,states,groundWitness,groundFinish};
 }finally{h.disposeTools();}
}
for(const [extension,reduced] of [[false,false],[true,false],[true,true]])test('vrai héros GLB, appuis sol témoins et dessus '+(extension?'J3':'J2')+' payé : contact du dessus plat (tolérance 2cm)' +(reduced?' en mouvement réduit':''),async()=>{
 const old=await trial(extension,false,reduced),current=await trial(extension,true,reduced);assert.deepEqual(current.states,old.states,'mêmes états natifs, coût, trajet et carnet');assert.deepEqual(current.groundWitness,old.groundWitness,'gait historique hors support inchangé');assert.deepEqual(current.groundFinish,old.groundFinish,'après descente et repos, retour exact au gait historique');
 console.log(JSON.stringify({extension,reduced,old:old.contacts,current:current.contacts}));
 for(const key of extension?['deck/deck','extension/extension','deck/extension','extension/deck']:['deck/deck']){const e=current.contacts[key];assert.ok(e&&e.meshCount>1000&&e.soleCount>=(key.split('/')[0]===key.split('/')[1]?10:1),key+' réel échantillonné');assert.ok(e.meshMin>=-.02,`${key}: mesh ${e.meshMin}m dans le dessus`);assert.ok(e.soleMin>=-.015,`${key}: semelle ${e.soleMin}m sous la surface`);}
 // Ramp is reported independently, not silently counted as a solved flat deck.
 const a=old.contacts['ramp/ramp'],b=current.contacts['ramp/ramp'];assert.ok(a&&b&&b.soleCount>0);assert.ok(b.meshMin>=a.meshMin-.015,`rampe : régression physique de contact ${a.meshMin} -> ${b.meshMin}`);
});

for(const [extension,reduced] of [[false,false],[true,false],[true,true]])test('rampe réellement payée '+(extension?'J3':'J2')+' : triangles du pied sur pente et raccord (tolérance 2cm)'+(reduced?' en mouvement réduit':''),async()=>{
 const old=await trial(extension,true,reduced,true),current=old; // native exact current path; same tests-first code runs on both sources
 console.log(JSON.stringify({rampProof:true,extension,reduced,contacts:current.contacts}));
 for(const key of ['ramp/ramp','ramp/deck','deck/ramp']){const e=current.contacts[key];assert.ok(e&&e.triangleCount!>100&&e.soleCount>0,key+' échantillonné');assert.ok(e.triangleMin!>=-.02,`${key}: triangle ${e.triangleMin}m dans le support`);assert.ok(e.soleMin>=-.015,`${key}: semelle ${e.soleMin}m sous la surface`);}
});
