import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createAutonomousDatum} from '../src/construction-mezzanine-autonomous.ts';
import {planAssembly,type Member} from '../src/construction-mezzanine-assembly.ts';
import {foundationLengths,planFoundationStack} from '../src/construction-foundation-stack.ts';
import {loadJ6DLBytes,createJ6DLProjection,mountedJ6DLProjection} from '../src/construction-j6-dl-loader.ts';
import {verifyJ6BHBytes,loadJ6BHBytes,selectJ6BHPack,makeJ6BHPack,createJ6BHP18Stack,createJ6FullProjection,mountedJ6FullProjection} from '../src/construction-j6-bh-loader.ts';
const raw=readFileSync(new URL('../src/assets/construction-j6-bh.glb',import.meta.url)),dl=readFileSync(new URL('../src/assets/construction-j6-dl.glb',import.meta.url));
const bytes=(r:Buffer=raw)=>r.buffer.slice(r.byteOffset,r.byteOffset+r.byteLength) as ArrayBuffer;
const hex=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const ATLAS='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208';
let bitmapCount=0;
Object.defineProperty(globalThis,'self',{configurable:true,value:globalThis});
Object.defineProperty(globalThis,'createImageBitmap',{configurable:true,value:async(blob:Blob)=>{
 const b=Buffer.from(await blob.arrayBuffer());assert.equal(hex(b),ATLAS);assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');bitmapCount++;return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};
}});
const names=['J6_B_VoleeBasse','J6_H_VoleeHaute','P18_Base_006','P18_Coiffe_004','P18_Segment_005','P18_Segment_010','P18_Segment_020','P18_Segment_040','P18_Segment_080','P18_Segment_160'];
const near=(a:number,b:number)=>Math.abs(a-b)<2e-5;
const hit=(m:T.Object3D,x:number,y:number,z:number,dx:number,dy:number,dz:number,far=.05)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(m,true)[0];
test('J6 B/H authentique SHA, dix vrais meshes et atlas, pas de fallback transport ou mutant',async()=>{
 assert.equal(hex(raw),'0d8f389af488ba0c31578959f3f50effd73b3197b41dc7c9968969d305b3629a');assert(await verifyJ6BHBytes(bytes()));
 const corrupt=bytes();new Uint8Array(corrupt)[corrupt.byteLength-1]^=1;assert.equal(await verifyJ6BHBytes(corrupt),false);await assert.rejects(loadJ6BHBytes(corrupt));
 const pack=await loadJ6BHBytes(bytes());assert.deepEqual(Object.keys(pack.model),names);assert(bitmapCount>0);
 const gltf=await new GLTFLoader().parseAsync(bytes(),'');assert(selectJ6BHPack(gltf.scene));
 const body=gltf.scene.getObjectByName(names[0]) as T.Mesh;
 body.scale.x=1.01;assert.equal(selectJ6BHPack(gltf.scene),null);body.scale.x=1;
 const uv=body.geometry.getAttribute('uv'),u=uv.getX(0);uv.setX(0,NaN);assert.equal(selectJ6BHPack(gltf.scene),null);uv.setX(0,u);
 const ix=body.geometry.index!,v=ix.getX(0);ix.setX(0,999999);assert.equal(selectJ6BHPack(gltf.scene),null);ix.setX(0,v);
 const renamed=gltf.scene.getObjectByName(names[2])!;renamed.name='P28_Base_006';assert.equal(selectJ6BHPack(gltf.scene),null);
 const old=globalThis.fetch;
 try{globalThis.fetch=async()=>new Response('',{status:404});await assert.rejects(makeJ6BHPack('https://example.test/bh.glb'));globalThis.fetch=async()=>new Response('bad');await assert.rejects(makeJ6BHPack('https://example.test/bh.glb'));}
 finally{globalThis.fetch=old;pack.dispose();pack.dispose();}
});
test('J6 P18 64 longueurs natives, chaines rigides et véritables faces/joints',async()=>{
 const pack=await loadJ6BHBytes(bytes());
 try{for(const e of foundationLengths()){
  const ground=()=>({dry:true,y:.055}),r=planFoundationStack({id:'proof',owner:'low:1',pose:{x:0,z:0,a:0},x:0,z:0,socketY:e.length,family:'P18'},ground);assert(r.ok,r.why);assert(near(r.stack.length,e.length));
  const group=createJ6BHP18Stack(pack.model,r.stack,ground);assert(group);assert.equal(group.children.length,e.segments.length+2);group.updateMatrixWorld(true);
  for(const child of group.children){assert(child instanceof T.Mesh);assert.deepEqual(child.scale.toArray(),[1,1,1]);}
  for(const x of [-.089,-.04,0,.04,.089])for(const z of [-.089,-.04,0,.04,.089]){
   const top=hit(group,x,e.length+.02,z,0,-1,0),bottom=hit(group,x,-.02,z,0,1,0);assert(top&&bottom);assert(near(top.point.y,e.length)&&near(bottom.point.y,0));
  }
  for(const p of r.stack.parts.slice(0,-1))for(const dy of [-.00001,0,.00001])for(const v of [-.08,0,.08])for(const dir of [-1,1]){
   const a=hit(group,-dir*.15,p.yMax+dy,v,dir,0,0,.1),b=hit(group,v,p.yMax+dy,-dir*.15,0,0,dir,.1);assert(a&&b);assert(near(a.point.x,-dir*.09)&&near(b.point.z,-dir*.09));
  }
 }}finally{pack.dispose();}
});
test('B/H : 21 girons pleins, garde-corps, jours natifs et deux vraies assises ; L/H1 non porteur',async()=>{
 const bh=await loadJ6BHBytes(bytes()),d=await loadJ6DLBytes(bytes(dl));
 try{
  for(const [m,count,c,start,dir,base] of [[bh.model.J6_B_VoleeBasse,10,-1.37,-2.22,-1,0],[bh.model.J6_H_VoleeHaute,11,.65,-5.02,1,1.5]] as const){
   for(let i=1;i<=count;i++){
    const z0=Math.min(start+dir*(i-1)*.32,start+dir*i*.32),z1=z0+.32,top=base+i*.15,low=top-.1;
    for(let a=0;a<=8;a++)for(let b=0;b<=8;b++){
     const z=z0+.001+.318*b/8,x=c-.999+1.998*a/8;
     const under=hit(m,x,low-.015,z,0,1,0);assert(under&&near(under.point.y,low));
     const face=hit(m,c-.899+1.798*a/8,top+.015,z,0,-1,0);assert(face&&near(face.point.y,top));
    }
    const z=(z0+z1)/2;
    for(const x of [c-.95,c+.95]){const rail=hit(m,x,top+.98,z,0,-1,0);assert(rail&&near(rail.point.y,top+.96));}
    if(i<count){
     const seam=start+dir*i*.32,y=top+.025;
     // .05 vertical clear gap before the next tread's underside.
     assert.equal(hit(m,c,y,seam-dir*.023,0,0,dir,.046),undefined);
    }
   }
  }
  // Both real adjacent bearing faces, measured separately from each side.
  for(const [a,b,x0,x1,y0,y1,z,dir] of [[bh.model.J6_B_VoleeBasse,d.model.J6_L_Palier,-2.37,-.37,1.40,1.50,-5.42,-1],[bh.model.J6_H_VoleeHaute,d.model.J6_D_Dalle,-.35,1.65,3.05,3.15,-1.50,1]] as const){
   for(let i=0;i<=12;i++)for(let j=0;j<=3;j++){
    const x=x0+.001+(x1-x0-.002)*i/12,y=y0+.001+(y1-y0-.002)*j/3;
    const f=hit(a,x,y,z+dir*.02,0,0,-dir),g=hit(b,x,y,z-dir*.02,0,0,dir);assert(f&&g);assert(near(f.point.z,z)&&near(g.point.z,z));
   }
  }
  for(let i=0;i<=12;i++){const x=-.249+1.798*i/12;
   const h=hit(bh.model.J6_H_VoleeHaute,x,1.53,-4.86,0,1,0),l=hit(d.model.J6_L_Palier,x,1.52,-5.12,0,-1,0);
   assert(h&&l&&near(h.point.y,1.55)&&near(l.point.y,1.50));
   assert.equal(hit(bh.model.J6_H_VoleeHaute,x,1.525,-5.04,0,0,1,.06),undefined);
   assert.equal(hit(d.model.J6_L_Palier,x,1.525,-5.04,0,0,1,.06),undefined);
  }
 }finally{bh.dispose();d.dispose();}
});
test('J6 complet pur sur huit subsets : packs requis, trois caps, exact owner/pose/stack, aucun membre fantôme',async()=>{
 const bh=await loadJ6BHBytes(bytes()),dlpack=await loadJ6DLBytes(bytes(dl)),terrain=()=>({dry:true,y:3}),owner={},stage=new T.Group();
 try{const ref=createAutonomousDatum('full-proof',{x:4,z:-2,a:Math.PI/2},'fixed',terrain);assert(ref.ok);
 const states:([Member[],string[]])[]=[[[],[]],[['D'],['J6_D_CapAvant']],[['L'],['J6_L_CapBas','J6_L_CapHaut']],[['D','L'],['J6_D_CapAvant','J6_L_CapBas','J6_L_CapHaut']],[['L','B'],['J6_L_CapHaut']],[['D','L','B'],['J6_D_CapAvant','J6_L_CapHaut']],[['D','L','H'],['J6_L_CapBas']],[['D','L','B','H'],[]]];
 for(const [members,caps] of states){
  const opts=members.includes('L')?{perimeter:'left' as const}:{},r=planAssembly(ref.reference,members,terrain,opts);assert(r.ok,r.why);
  const needsBH=members.includes('B')||members.includes('H'),needsDL=members.includes('D')||members.includes('L');
  const root=createJ6FullProjection(needsDL?dlpack.model:undefined,needsBH?bh.model:undefined,owner,r.plan,terrain,opts);assert(root);stage.add(root);
  assert(mountedJ6FullProjection(stage,root,needsDL?dlpack.model:undefined,needsBH?bh.model:undefined,owner,r.plan));
  assert(!mountedJ6FullProjection(stage,root,dlpack.model,bh.model,{},r.plan));
  const mesh:T.Mesh[]=[];root.traverse(o=>{if(o instanceof T.Mesh)mesh.push(o);});
  assert.deepEqual(mesh.filter(m=>m.name.includes('Cap')).map(m=>m.name),caps);
  assert.equal(mesh.filter(m=>m.name.startsWith('J6_')&&!m.name.includes('Cap')).length,members.length);
  assert.equal(mesh.filter(m=>m.name.startsWith('P18_')).length,r.plan.stacks.filter(f=>f.request.family==='P18').reduce((n,f)=>n+f.parts.length,0));
  assert.equal(mesh.filter(m=>m.name.startsWith('P28_')).length,r.plan.stacks.filter(f=>f.request.family==='P28').reduce((n,f)=>n+f.parts.length,0));
  assert(mesh.every(m=>m.scale.equals(new T.Vector3(1,1,1))));
  root.updateMatrixWorld(true);
  for(const f of r.plan.stacks){
   const key=f.request.family==='P18'?'j6BHPart':'j6DLPart',angle=r.plan.pose.a;
   const x=r.plan.pose.x+Math.cos(angle)*f.request.x-Math.sin(angle)*f.request.z,z=r.plan.pose.z+Math.sin(angle)*f.request.x+Math.cos(angle)*f.request.z;
   let lastMesh:T.Mesh|undefined,lastY=f.tipY;
   for(const p of f.parts){
    const part=mesh.find(m=>m.userData[key]===p.id);assert(part);const q=part.getWorldPosition(new T.Vector3());
    assert(near(q.x,x)&&near(q.y,p.yMin)&&near(q.z,z));assert(near(lastY,p.yMin));lastY=p.yMax;lastMesh=part;
   }
   assert(lastMesh&&near(lastY,f.socketY));
   const bodyName=f.request.owner==='deck'?'J6_D_Dalle':f.request.owner.startsWith('landing')?'J6_L_Palier':f.request.owner.startsWith('low:')?'J6_B_VoleeBasse':'J6_H_VoleeHaute';
   const body=mesh.find(m=>m.name===bodyName);assert(body);
   const half=f.request.family==='P18'?.089:.139;
   for(const dx of [-half,0,half])for(const dz of [-half,0,half]){
    const px=x+Math.cos(angle)*dx-Math.sin(angle)*dz,pz=z+Math.sin(angle)*dx+Math.cos(angle)*dz;
    const a=hit(lastMesh,px,f.socketY+.02,pz,0,-1,0),b=hit(body,px,f.socketY-.02,pz,0,1,0);
    assert(a&&b);assert(near(a.point.y,f.socketY)&&near(b.point.y,f.socketY));
   }
  }
  assert(!mountedJ6FullProjection(stage,root,dlpack.model,bh.model,owner,structuredClone(r.plan)));
  const forged=structuredClone(r.plan);forged.pose.x+=.01;assert.equal(createJ6FullProjection(dlpack.model,bh.model,owner,forged,terrain,opts),null);
  if(needsBH){
   const source=bh.model.J6_B_VoleeBasse,saved=source.geometry;source.geometry=new T.BoxGeometry(1,1,1);
   assert.equal(createJ6FullProjection(dlpack.model,bh.model,owner,r.plan,terrain,opts),null);
   assert(!mountedJ6FullProjection(stage,root,dlpack.model,bh.model,owner,r.plan));
   source.geometry.dispose();source.geometry=saved;
  }
  if(needsBH){assert.equal(createJ6FullProjection(dlpack.model,undefined,owner,r.plan,terrain,opts),null);const partial=createJ6DLProjection(dlpack.model,owner,r.plan,terrain,opts);assert(partial&&partial.userData.j6DLComplete===false);}
  if(needsDL)assert.equal(createJ6FullProjection(undefined,bh.model,owner,r.plan,terrain,opts),null);
  stage.scale.x=2;assert(!mountedJ6FullProjection(stage,root,needsDL?dlpack.model:undefined,needsBH?bh.model:undefined,owner,r.plan));stage.scale.x=1;
  if(mesh.length){mesh[0].position.x+=.001;assert(!mountedJ6FullProjection(stage,root,needsDL?dlpack.model:undefined,needsBH?bh.model:undefined,owner,r.plan));}
  stage.remove(root);
 }
 }finally{bh.dispose();dlpack.dispose();}
});
