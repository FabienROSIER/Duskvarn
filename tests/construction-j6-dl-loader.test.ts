import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createAutonomousDatum} from '../src/construction-mezzanine-autonomous.ts';
import {planAssembly,type Member} from '../src/construction-mezzanine-assembly.ts';
import {foundationLengths,planFoundationStack} from '../src/construction-foundation-stack.ts';
import {verifyJ6DLBytes,loadJ6DLBytes,makeJ6DLPack,selectJ6DLPack,createJ6DLProjection,mountedJ6DLProjection,j6DLProjectionKey,createJ6DLP28Stack} from '../src/construction-j6-dl-loader.ts';
const raw=readFileSync(new URL('../src/assets/construction-j6-dl.glb',import.meta.url)),bytes=()=>raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength) as ArrayBuffer;
const hex=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const ATLAS='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208';
let bitmapCount=0;
Object.defineProperty(globalThis,'self',{configurable:true,value:globalThis});
Object.defineProperty(globalThis,'createImageBitmap',{configurable:true,value:async(blob:Blob)=>{
 const b=Buffer.from(await blob.arrayBuffer());assert.equal(hex(b),ATLAS);assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');bitmapCount++;
 return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};
}});
const names=['J6_D_Dalle','J6_L_Palier','J6_D_CapAvant','J6_L_CapBas','J6_L_CapHaut','P28_Base_006','P28_Coiffe_004','P28_Segment_005','P28_Segment_010','P28_Segment_020','P28_Segment_040','P28_Segment_080','P28_Segment_160'];
const near=(a:number,b:number)=>Math.abs(a-b)<2e-5;
test('J6 D/L bytes source exact, vrai GLTFLoader et 13 meshes/atlas, rejet mutation',async()=>{
 assert.equal(hex(raw),'e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67');assert(await verifyJ6DLBytes(bytes()));
 const corrupt=bytes();new Uint8Array(corrupt)[corrupt.byteLength-1]^=1;
 assert.equal(await verifyJ6DLBytes(corrupt),false);await assert.rejects(loadJ6DLBytes(corrupt));
 const loaded=await loadJ6DLBytes(bytes());assert.deepEqual(Object.keys(loaded.model),names);assert(bitmapCount>0);
 const g=await new GLTFLoader().parseAsync(bytes(),'');assert.ok(selectJ6DLPack(g.scene));
 const d=g.scene.getObjectByName('J6_D_Dalle') as T.Mesh;d.position.y=.01;assert.equal(selectJ6DLPack(g.scene),null);d.position.y=0;
 const uv=d.geometry.getAttribute('uv');const old=uv.getX(0);uv.setX(0,NaN);assert.equal(selectJ6DLPack(g.scene),null);uv.setX(0,old);
 const index=d.geometry.index!,prior=index.getX(0);index.setX(0,999999);assert.equal(selectJ6DLPack(g.scene),null);index.setX(0,prior);
 const renamed=g.scene.getObjectByName('P28_Coiffe_004')!;renamed.name='B_FAUX';assert.equal(selectJ6DLPack(g.scene),null);
 loaded.dispose();loaded.dispose();
});
test('J6 vrai transport refuse HTTP ou octets différents, aucun substitut',async()=>{
 const old=globalThis.fetch;
 try{
  globalThis.fetch=async()=>new Response('',{status:404});await assert.rejects(makeJ6DLPack('https://example.test/j6.glb'));
  globalThis.fetch=async()=>new Response(new Uint8Array([1,2,3]));await assert.rejects(makeJ6DLPack('https://example.test/j6.glb'));
 }finally{globalThis.fetch=old;}
});
test('J6 64 longueurs P28 natives : vrai montage rigide, faces et joints sans trou',async()=>{
 const load=await loadJ6DLBytes(bytes());
 try{for(const entry of foundationLengths()){
  const terrain=()=>({dry:true,y:.055}),r=planFoundationStack({id:'probe',owner:'deck',pose:{x:0,z:0,a:0},x:0,z:0,socketY:entry.length,family:'P28'},terrain);assert(r.ok,r.why);
  assert(near(r.stack.length,entry.length));const group=createJ6DLP28Stack(load.model,r.stack,terrain);assert(group);
  assert.equal(group.children.length,entry.segments.length+2);group.updateMatrixWorld(true);
  for(const child of group.children){assert.deepEqual(child.scale.toArray(),[1,1,1]);assert(child instanceof T.Mesh);}
  for(const x of [-.139,-.07,0,.07,.139])for(const z of [-.139,-.07,0,.07,.139]){
   const rays=[[new T.Vector3(x,entry.length+.02,z),new T.Vector3(0,-1,0),entry.length],[new T.Vector3(x,-.02,z),new T.Vector3(0,1,0),0]] as const;
   for(const [p,dir,y] of rays){const hit=new T.Raycaster(p,dir,0,.05).intersectObject(group,true)[0];assert(hit);assert(near(hit.point.y,y));}
  }
  for(const part of r.stack.parts.slice(0,-1))for(const dy of [-.00001,0,.00001])for(const z of [-.13,0,.13]){
   for(const direction of [-1,1]){
    const hitX=new T.Raycaster(new T.Vector3(-direction*.2,part.yMax+dy,z),new T.Vector3(direction,0,0),0,.12).intersectObject(group,true)[0];
    const hitZ=new T.Raycaster(new T.Vector3(z,part.yMax+dy,-direction*.2),new T.Vector3(0,0,direction),0,.12).intersectObject(group,true)[0];
    assert(hitX&&hitZ);assert(near(hitX.point.x,-direction*.14));assert(near(hitZ.point.z,-direction*.14));
   }
  }
 }}finally{load.dispose();}
});
test('J6 projection de 8 états légaux: D/L,caps,P28 exactement, ni B ni H, propriétaire/pose/stacks stricts',async()=>{
 const load=await loadJ6DLBytes(bytes()),terrain=()=>({dry:true,y:3}),owner={},stage=new T.Group();
 try{const d=createAutonomousDatum('proof',{x:1,z:2,a:Math.PI/2},'fixed',terrain);assert(d.ok);
 const states:([Member[],string[]])[]=[[[],[]],[['D'],['J6_D_CapAvant']],[['L'],['J6_L_CapBas','J6_L_CapHaut']],[['D','L'],['J6_D_CapAvant','J6_L_CapBas','J6_L_CapHaut']],[['L','B'],['J6_L_CapHaut']],[['D','L','B'],['J6_D_CapAvant','J6_L_CapHaut']],[['D','L','H'],['J6_L_CapBas']],[['D','L','B','H'],[]]];
 for(const [members,caps] of states){
  const opts=members.includes('L')?{perimeter:'left' as const}:{},r=planAssembly(d.reference,members,terrain,opts);assert(r.ok,r.why);
  const root=createJ6DLProjection(load.model,owner,r.plan,terrain,opts);assert(root);
  // A replaced source geometry cannot acquire the original pack's readiness.
  const source=load.model.J6_D_Dalle,savedGeometry=source.geometry;
  source.geometry=new T.BoxGeometry(1,1,1);assert.equal(createJ6DLProjection(load.model,owner,r.plan,terrain,opts),null);
  source.geometry.dispose();source.geometry=savedGeometry;
  stage.add(root);assert(mountedJ6DLProjection(stage,root,load.model,owner,r.plan));assert(!mountedJ6DLProjection(stage,root,load.model,{},r.plan));
  assert.equal(root.userData.j6DLComplete,!members.includes('B')&&!members.includes('H'));
  assert.deepEqual(root.children.filter(c=>c.name.includes('Cap')).map(c=>c.name),caps);
  const expected=Number(members.includes('D'))+Number(members.includes('L'))+caps.length+r.plan.stacks.filter(f=>f.request.family==='P28').reduce((n,f)=>n+f.parts.length,0);
  assert.equal(root.children.length,expected);assert(root.children.every(c=>names.includes(c.name)&&c.scale.equals(new T.Vector3(1,1,1))));
  assert(root.position.equals(new T.Vector3(r.plan.pose.x,r.plan.datum,r.plan.pose.z)));assert(near(root.rotation.y,-r.plan.pose.a));
  assert.equal(root.userData.j6DLKey,j6DLProjectionKey(r.plan));root.updateMatrixWorld(true);
  let index=Number(members.includes('D'))+Number(members.includes('L'))+caps.length;
  for(const stack of r.plan.stacks.filter(f=>f.request.family==='P28')){
   const x=r.plan.pose.x+Math.cos(r.plan.pose.a)*stack.request.x-Math.sin(r.plan.pose.a)*stack.request.z;
   const z=r.plan.pose.z+Math.sin(r.plan.pose.a)*stack.request.x+Math.cos(r.plan.pose.a)*stack.request.z;
   let lastY=stack.tipY;
   for(const part of stack.parts){const mesh=root.children[index++],position=mesh.getWorldPosition(new T.Vector3());
    assert(near(position.x,x)&&near(position.z,z)&&near(position.y,part.yMin));assert(near(part.yMin,lastY));assert(near(part.yMax-part.yMin,part.length));lastY=part.yMax;
   }
   assert(near(lastY,stack.socketY));
   const head=root.children[index-1],body=root.children.find(m=>m.name===(stack.request.owner==='deck'?'J6_D_Dalle':'J6_L_Palier'));assert(body);
   for(const dx of [-.139,0,.139])for(const dz of [-.139,0,.139]){
    const px=x+Math.cos(r.plan.pose.a)*dx-Math.sin(r.plan.pose.a)*dz,pz=z+Math.sin(r.plan.pose.a)*dx+Math.cos(r.plan.pose.a)*dz;
    const top=new T.Raycaster(new T.Vector3(px,stack.socketY+.02,pz),new T.Vector3(0,-1,0),0,.05).intersectObject(head)[0];
    const underside=new T.Raycaster(new T.Vector3(px,stack.socketY-.02,pz),new T.Vector3(0,1,0),0,.05).intersectObject(body)[0];
    assert(top&&underside);assert(near(top.point.y,stack.socketY)&&near(underside.point.y,stack.socketY));
   }
  }
  // Stale or incorrect plan selection/visibility must not certify an owned root.
  assert(!mountedJ6DLProjection(stage,root,load.model,owner,structuredClone(r.plan)));
  stage.visible=false;assert(!mountedJ6DLProjection(stage,root,load.model,owner,r.plan));stage.visible=true;
  stage.scale.x=2;assert(!mountedJ6DLProjection(stage,root,load.model,owner,r.plan));stage.scale.x=1;
  if(root.children.length){root.children[0].position.x+=.01;assert(!mountedJ6DLProjection(stage,root,load.model,owner,r.plan));}
  stage.remove(root);assert(!mountedJ6DLProjection(stage,root,load.model,owner,r.plan));
  assert.equal(createJ6DLProjection(undefined,owner,r.plan,terrain,opts),null);
  const forged=structuredClone(r.plan);forged.pose.x+=.01;assert.equal(createJ6DLProjection(load.model,owner,forged,terrain,opts),null);
 }
 }finally{load.dispose();}
});

test('J6 vraies dalles source : sols pleins, joint L ouvert et caps distincts',async()=>{
 const load=await loadJ6DLBytes(bytes());
 try{
  const {J6_D_Dalle:D,J6_L_Palier:L}=load.model;
  for(const [m,x0,x1,z0,z1,down,up] of [[D,-1.8,1.8,-1.5,1.5,2.97,3.15],[L,-2.57,-.36,-7.82,-5.42,1.32,1.5],[L,-.36,1.85,-7.82,-5.02,1.32,1.5]] as const){
   for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
    const x=x0+.001+(x1-x0-.002)*i/16,z=z0+.001+(z1-z0-.002)*j/16;
    const bottom=new T.Raycaster(new T.Vector3(x,down-.02,z),new T.Vector3(0,1,0),0,.05).intersectObject(m)[0];assert(bottom&&near(bottom.point.y,down));
    const tx=x0+.101+(x1-x0-.202)*i/16,tz=z0+.101+(z1-z0-.202)*j/16;
    const top=new T.Raycaster(new T.Vector3(tx,up+.02,tz),new T.Vector3(0,-1,0),0,.05).intersectObject(m)[0];assert(top&&near(top.point.y,up));
   }
  }
  for(let i=0;i<=35;i++)for(const dx of [-.025,-.001,0,.001,.025]){
   const z=-7.69+2.14*i/35,x=-.36+dx;
   const top=new T.Raycaster(new T.Vector3(x,1.52,z),new T.Vector3(0,-1,0),0,.05).intersectObject(L)[0];assert(top&&near(top.point.y,1.5));
   for(const y of [1.515,1.8,2,2.4])assert.equal(new T.Raycaster(new T.Vector3(-.42,y,z),new T.Vector3(1,0,0),0,.12).intersectObject(L).length,0);
  }
 }finally{load.dispose();}
});
