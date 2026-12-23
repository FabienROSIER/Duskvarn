import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeBlenderHero} from '../../src/heros-blender.ts';
import {inspectHeroRig} from '../../src/heros-rig.ts';
import {combeJourney} from '../../tests/massif-combe-journey-fixture.ts';
import {walkMassif} from '../../tests/massif-recovery-fixture.ts';
import {massifBaseSite,presentationMassif,stepMassifSession,readMassifSession} from '../../src/massif.ts';
import {combeGeometry,combeNodes} from '../../src/massif-combe.ts';
import {enableHeatStone,extractHeatStone} from '../../src/massif-pierre.ts';
import {placeMassifCamp} from '../../src/massif-camp.ts';
const idle={steer:0,throttle:0};const baseWest=f=>f.west[4];
const fetchOriginal=globalThis.fetch;
Object.assign(globalThis,{ProgressEvent:Event,self:globalThis,createImageBitmap:async()=>({width:256,height:256})});
globalThis.fetch=async (i,o)=>{const request=i instanceof Request?i.url:String(i);if(request.startsWith('file:'))return new Response(readFileSync(new URL(request)),{status:200,headers:{'Content-Type':'model/gltf-binary'}});return fetchOriginal(i,o);};
const glb=(p)=>'data:model/gltf-binary;base64,'+readFileSync(new URL(p,import.meta.url)).toString('base64');
const sledModel=(await new GLTFLoader().loadAsync(glb('../../src/assets/traineau-alpin.glb'))).scene;const sledMount=new T.Group(),sledCarry=new T.Group();sledCarry.position.set(0,.92,-.42);sledCarry.rotation.x=-Math.PI/2;sledCarry.add(sledModel);sledMount.add(sledCarry);
const stone=(await new GLTFLoader().loadAsync(glb('../../art/massif-pierre-chauffe/PierreChauffe.glb'))).scene.getObjectByName('GaletChauffe');stone.geometry.computeBoundingBox();
const box=stone.geometry.boundingBox.clone().translate(stone.geometry.boundingBox.getCenter(new T.Vector3()).negate()).expandByScalar(.005);
const specs=[[0,0],[.06,0],[.08,0]].map(([x,z])=>({x,z,box:box.clone().translate(new T.Vector3(x,0,z)),handMin:Infinity,otherMax:0,capeMax:0,sledMax:0,frames:0,clearFrames:0}));
for(const seed of [42,317]){
 const j=combeJourney(seed,false),s=readMassifSession(j.quai);assert.ok(enableHeatStone(s).ok);
 const f=massifBaseSite(s),g=combeGeometry(f),n=combeNodes(s).find(n=>n.kind==='pierre');
 for(const q of [f.at(0,122),...f.west.slice(4).reverse(),g.approaches[0]])walkMassif(s,q);
 assert.ok(placeMassifCamp(s,'toit',g.camp,0).ok);assert.ok(placeMassifCamp(s,'feu',g.camp).ok);
 for(const q of [{x:g.center.x-3.5,z:g.center.z+8},{x:n.x-1.8,z:n.z+.2}])walkMassif(s,q,.05);
 assert.ok(extractHeatStone(s).ok);
 const hero=await makeBlenderHero(glb('../../src/assets/naufrage.glb'),(x,z)=>f.height({x,z}),new T.Group());
 const r=inspectHeroRig(hero.scene);assert.ok(r.ok);const grip=r.markers.Grip_R;
 let elapsed=0;
 function frame(speed){const p=presentationMassif(s).player,h=f.height(p)+.032;
  hero.scene.position.set(p.x,h,p.z);hero.scene.rotation.y=p.a;hero.update({x:p.x,y:h,z:p.z,heading:p.a,zone:'massif',dt:1/60,speed,reduced:false,armed:false,elapsed,equippedPic:true,equippedCape:true});
  hero.scene.updateMatrixWorld(true);sledMount.position.set(p.x,h,p.z);sledMount.rotation.y=p.a;sledMount.updateMatrixWorld(true);elapsed+=1/60;
 }
 frame(0);for(let i=0;i<100&&!hero.capeVisible;i++){await new Promise(r=>setTimeout(r,10));frame(0);}assert.ok(hero.capeVisible);
 const inspect=()=>{const P=grip.getWorldPosition(new T.Vector3()),inv=grip.getWorldQuaternion(new T.Quaternion()).invert();const sums=specs.map(()=>({hand:0,other:0,cape:0,sled:0}));
 const check=(o,isSled=false)=>{if(!(o instanceof T.Mesh)||!o.visible||!isSled&&!o.isSkinnedMesh&&o.name!=='CapeDoublee')return;
  if(o.isSkinnedMesh)o.skeleton.update();const pos=o.geometry.attributes.position,idx=o.geometry.index,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight;
  const vv=Array.from({length:pos.count},(_,i)=>o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld).sub(P).applyQuaternion(inv));
  const names=o.isSkinnedMesh?Array.from({length:pos.count},(_,i)=>{const w=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)],j=w.indexOf(Math.max(...w));return o.skeleton.bones[si.getComponent(i,j)].name;}):[];
  for(let i=0;i<(idx?.count??pos.count);i+=3){const a=[0,1,2].map(j=>idx?idx.getX(i+j):i+j),tri=new T.Triangle(vv[a[0]],vv[a[1]],vv[a[2]]);
   for(let k=0;k<specs.length;k++)if(specs[k].box.intersectsTriangle(tri)){const sum=sums[k];if(isSled)sum.sled++;else if(!o.isSkinnedMesh)sum.cape++;else if(a.every(q=>names[q]==='Hand_R'))sum.hand++;else sum.other++;}
  }
 };hero.scene.traverse(o=>check(o));sledMount.traverse(o=>check(o,true));
 for(let k=0;k<specs.length;k++){const a=specs[k],v=sums[k];a.handMin=Math.min(a.handMin,v.hand);a.otherMax=Math.max(a.otherMax,v.other);a.capeMax=Math.max(a.capeMax,v.cape);a.sledMax=Math.max(a.sledMax,v.sled);a.frames++;if(v.hand>0&&!v.other&&!v.cape&&!v.sled)a.clearFrames++;}
 };
 for(let i=0;i<15;i++){frame(0);inspect();}
 for(const q of [{x:g.center.x-3.5,z:g.center.z+8},g.approaches[0],{x:g.center.x+4,z:g.center.z+8},baseWest(f)]){
  let done=false;for(let i=0;i<1500;i++){const p=presentationMassif(s).player,L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.11){done=true;break;}stepMassifSession(s,1/60,idle,{x:(q.x-p.x)/L,z:(q.z-p.z)/L});const p2=presentationMassif(s).player;frame(Math.hypot(p2.x-p.x,p2.z-p.z)*60);inspect();}
  assert.ok(done,'native route blocked');for(let i=0;i<15;i++){frame(0);inspect();}
 }
 hero.disposeTools();
}
const candidate=specs.find(s=>s.x===.06&&s.z===0);assert.ok(candidate.frames>300);assert.equal(candidate.clearFrames,candidate.frames);assert.ok(candidate.handMin>0);assert.ok(specs[0].otherMax>0);console.log(JSON.stringify(specs.map(({box,...r})=>r),null,2));
