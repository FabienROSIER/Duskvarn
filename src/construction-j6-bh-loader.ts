/** LAB B/H authored pack and complete pure assembly. No game integration or substitute. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {validateAssembly,type AssemblyPlan,type AssemblyOptions} from './construction-mezzanine-assembly.ts';
import {validateFoundationStack,type FoundationStack} from './construction-foundation-stack.ts';
import type {Terrain} from './construction-mezzanine.ts';
import {createJ6DLProjection,mountedJ6DLProjection,j6DLProjectionKey,type J6DLPack} from './construction-j6-dl-loader.ts';
const SHA='0d8f389af488ba0c31578959f3f50effd73b3197b41dc7c9968969d305b3629a';
const BOARD='1d46171466f600aac88e8a6e2ef9e4442cfda959',CONTRACT='fd77ae8f7e0519b905e21b759c0bffdfd67ec823';
type Box=readonly [number,number,number,number,number,number]; // x0,x1,y0,y1,z0,z1
const bounds=(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number):Box=>[x0,x1,y0,y1,z0,z1];
const rail=(x0:number,x1:number,z0:number,z1:number,y:number)=>bounds(x0,x1,y,y+.96,z0,z1);
const pole=(h:number)=>bounds(-.09,.09,0,h,-.09,.09);
// Analytic metadata only; the authored triangles are never regenerated.
function stairBoxes(c:number,start:number,dir:1|-1,base:number,count:number):Box[]{
 const out:Box[]=[];
 for(let i=1;i<=count;i++){
  const z0=Math.min(start+dir*(i-1)*.32,start+dir*i*.32),z1=z0+.32,y=base+i*.15;
  out.push(bounds(c-1,c+1,y-.10,y,z0,z1),rail(c-1,c-.9,z0,z1,y),rail(c+.9,c+1,z0,z1,y));
 }
 return out;
}
const specs={
 J6_B_VoleeBasse:{tris:2280,kind:'B',boxes:stairBoxes(-1.37,-2.22,-1,0,10)},
 J6_H_VoleeHaute:{tris:2508,kind:'H',boxes:stairBoxes(.65,-5.02,1,1.5,11)},
 P18_Base_006:{tris:24,kind:'foundation:P18:base:6',boxes:[pole(.06)]},
 P18_Coiffe_004:{tris:24,kind:'foundation:P18:head:4',boxes:[pole(.04)]},
 P18_Segment_005:{tris:12,kind:'foundation:P18:segment:5',boxes:[pole(.05)]},
 P18_Segment_010:{tris:12,kind:'foundation:P18:segment:10',boxes:[pole(.10)]},
 P18_Segment_020:{tris:36,kind:'foundation:P18:segment:20',boxes:[pole(.20)]},
 P18_Segment_040:{tris:36,kind:'foundation:P18:segment:40',boxes:[pole(.40)]},
 P18_Segment_080:{tris:36,kind:'foundation:P18:segment:80',boxes:[pole(.80)]},
 P18_Segment_160:{tris:36,kind:'foundation:P18:segment:160',boxes:[pole(1.60)]}
} as const;
type Name=keyof typeof specs;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export type J6BHPack=Readonly<Record<Name,Part>>;
const names=Object.keys(specs) as Name[];
const variantName=new Map(names.filter(n=>specs[n].kind.startsWith('foundation:')).map(n=>[specs[n].kind.slice('foundation:'.length),n]));
const near=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-5;
const sameMatrix=(a:T.Matrix4,b:T.Matrix4)=>a.elements.every((v,i)=>near(v,b.elements[i]));
const unit=(o:T.Object3D)=>o.scale.toArray().every(v=>near(v,1));
const neutral=(o:T.Object3D)=>unit(o)&&o.position.toArray().every(v=>near(v,0))&&o.quaternion.toArray().every((v,i)=>near(v,i===3?1:0));
const visibleTree=(o:T.Object3D):boolean=>o.visible&&(!o.parent||visibleTree(o.parent));
const inside=(p:T.Vector3,b:Box)=>p.x>=b[0]-1e-5&&p.x<=b[1]+1e-5&&p.y>=b[2]-1e-5&&p.y<=b[3]+1e-5&&p.z>=b[4]-1e-5&&p.z<=b[5]+1e-5;
const union=(boxes:readonly Box[])=>[0,2,4].flatMap(i=>[Math.min(...boxes.map(b=>b[i])),Math.max(...boxes.map(b=>b[i+1]))]);
type AssetIdentity={name:Name;geometry:T.BufferGeometry;material:T.MeshStandardMaterial;map:T.Texture|null;index:T.BufferAttribute|null;attributes:readonly unknown[]};
const accepted=new WeakMap<J6BHPack,{live:boolean;scene:T.Object3D;parts:AssetIdentity[]}>();
function livePack(pack:J6BHPack|undefined):pack is J6BHPack{
 const a=pack&&accepted.get(pack);
 return !!a&&a.live&&!!pack&&a.scene.visible&&!a.scene.parent&&neutral(a.scene)&&a.scene.children.length===names.length&&a.parts.every(p=>{
  const m=pack[p.name],g=m.geometry;
  return m.name===p.name&&m.parent===a.scene&&m.visible&&neutral(m)&&!m.children.length&&g===p.geometry&&m.material===p.material&&m.material.visible&&m.material.map===p.map&&g.index===p.index&&
   ['position','normal','uv'].every((key,i)=>g.getAttribute(key)===p.attributes[i]);
 });
}
export async function verifyJ6BHBytes(raw:ArrayBuffer){
 if(raw.byteLength!==481244||!globalThis.crypto?.subtle)return false;
 const hash=await crypto.subtle.digest('SHA-256',raw);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===SHA;
}
function faceWitness(m:Part,b:Box,walkTop:boolean){
 // Actual ray/triangle intersection. Underside across full slab/module;
 // walking surface excludes the native rail strip, not the floor seam.
 const delta=walkTop?.101:.001;
 for(let i=0;i<7;i++)for(let j=0;j<7;j++){
  const x=b[0]+.001+(b[1]-b[0]-.002)*i/6,z=b[4]+.001+(b[5]-b[4]-.002)*j/6;
  const bottom=new T.Raycaster(new T.Vector3(x,b[2]-.02,z),new T.Vector3(0,1,0),0,.05).intersectObject(m)[0];
  if(!bottom||!near(bottom.point.y,b[2]))return false;
  const tx=b[0]+delta+(b[1]-b[0]-2*delta)*i/6,tz=b[4]+delta+(b[5]-b[4]-2*delta)*j/6;
  const top=new T.Raycaster(new T.Vector3(tx,b[3]+.02,tz),new T.Vector3(0,-1,0),0,.05).intersectObject(m)[0];
  if(!top||!near(top.point.y,b[3]))return false;
 }
 return true;
}
export function selectJ6BHPack(scene:T.Object3D):J6BHPack|null{
 if(!scene.visible||scene.parent||!neutral(scene)||scene.children.length!==names.length)return null;
 scene.updateWorldMatrix(true,true);const identity=new T.Matrix4(),pack={} as Record<Name,Part>;let material:T.MeshStandardMaterial|undefined;
 for(const name of names){
  const found=scene.children.filter(o=>o.name===name),m=found[0],s=specs[name];
  if(found.length!==1||!(m instanceof T.Mesh)||m instanceof T.InstancedMesh||m instanceof T.SkinnedMesh||m.children.length||m.morphTargetInfluences?.length||!m.visible||!neutral(m)||!sameMatrix(m.matrixWorld,identity)||
   m.userData.planche_commit!==BOARD||m.userData.contrat_commit!==CONTRACT||m.userData.asset_kind!==s.kind)return null;
  const mat=m.material,g=m.geometry as T.BufferGeometry,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),index=g.index;
  const image=mat instanceof T.MeshStandardMaterial?mat.map?.image as {width?:number;height?:number}|undefined:undefined;
  if(!(mat instanceof T.MeshStandardMaterial)||!mat.visible||!mat.map||image?.width!==512||image?.height!==192||mat.transparent||mat.opacity!==1||mat.side!==T.DoubleSide||mat.emissiveMap||mat.emissive.r||mat.emissive.g||mat.emissive.b||!near(mat.roughness,.85)||!near(mat.metalness,0)||material&&material!==mat||
   !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||index?.count!==s.tris*3||Object.keys(g.attributes).sort().join(',')!=='normal,position,uv'||
   ![p,n,uv].every(a=>Array.from(a.array).every(Number.isFinite))||Array.from(index.array).some(v=>!Number.isInteger(v)||v<0||v>=p.count)||Array.from(uv.array).some(v=>v<-.00001||v>1.00001))return null;
  g.computeBoundingBox();const box=g.boundingBox;
  if(!box||![box.min.x,box.max.x,box.min.y,box.max.y,box.min.z,box.max.z].every((v,i)=>near(v,union(s.boxes)[i])))return null;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<index.count;i+=3){
   a.fromBufferAttribute(p,index.getX(i));b.fromBufferAttribute(p,index.getX(i+1));c.fromBufferAttribute(p,index.getX(i+2));
   if(!s.boxes.some(v=>inside(a,v)&&inside(b,v)&&inside(c,v)))return null;
  }
  const part=m as Part;
  if(name.startsWith('P18_')){
   if(!faceWitness(part,s.boxes[0]!,false))return null;
  }else{
   for(let i=0;i<s.boxes.length;i+=3){
    if(!faceWitness(part,s.boxes[i]!,true))return null;
    for(const box of s.boxes.slice(i+1,i+3)){
     const x=(box[0]+box[1])/2,z=(box[4]+box[5])/2;
     const hit=new T.Raycaster(new T.Vector3(x,box[3]+.02,z),new T.Vector3(0,-1,0),0,.05).intersectObject(part)[0];
     if(!hit||!near(hit.point.y,box[3]))return null;
    }
   }
  }
  material=mat;pack[name]=part;
 }
 if(new Set(names.map(n=>pack[n].geometry)).size!==names.length)return null;
 return Object.freeze(pack);
}
export async function loadJ6BHBytes(raw:ArrayBuffer){
 if(!await verifyJ6BHBytes(raw))throw Error('J6 B/H : octets auteur hors contrat.');
 const gltf=await new GLTFLoader().parseAsync(raw,''),{scene}=gltf;
 let model:J6BHPack|null=null;
 try{if(gltf.animations.length===0&&gltf.scenes.length===1&&gltf.scenes[0]===scene)model=selectJ6BHPack(scene);}catch{/* release below */}
 if(!model){releaseStaticModel(scene);throw Error('J6 B/H : géométrie, atlas, pose ou contact hors contrat.');}
 const life={live:true,scene,parts:names.map(name=>{const m=model![name];return {name,geometry:m.geometry,material:m.material,map:m.material.map,index:m.geometry.index,attributes:['position','normal','uv'].map(key=>m.geometry.getAttribute(key))};})};accepted.set(model,life);
 return {model,dispose(){if(life.live){life.live=false;releaseStaticModel(scene);}}};
}
export async function makeJ6BHPack(url:string){
 const response=await fetch(url);if(!response.ok)throw Error('J6 B/H Blender indisponible.');
 return loadJ6BHBytes(await response.arrayBuffer());
}
type Instance={name:Name;id:string;x:number;y:number;z:number};
const partInstances=(f:FoundationStack,datum:number):Instance[]|null=>{
 if(f.request.family!=='P18')return null;
 const result:Instance[]=[];
 for(const part of f.parts){const name=variantName.get(part.variant);if(!name||part.family!=='P18')return null;result.push({name,id:part.id,x:f.request.x,y:part.yMin-datum,z:f.request.z});}
 return result;
};
function inst(pack:J6BHPack,part:Instance){
 const src=pack[part.name],m=new T.Mesh(src.geometry,src.material);
 m.name=part.name;m.userData.j6BHPart=part.id;m.position.set(part.x,part.y,part.z);m.castShadow=m.receiveShadow=true;
 return m;
}
/** Standalone proof helper, never a terrain solver or scalable pillar. */
export function createJ6BHP18Stack(pack:J6BHPack|undefined,stack:FoundationStack,terrain:Terrain){
 if(!livePack(pack)||!stack||stack.request.family!=='P18')return null;
 try{
  if(!validateFoundationStack(stack,stack.request,terrain))return null;
  const parts=partInstances(stack,0);if(!parts)return null;
  const root=new T.Group();root.position.set(stack.request.pose.x,0,stack.request.pose.z);root.rotation.y=-stack.request.pose.a;
  root.add(...parts.map(p=>inst(pack,p)));return root;
 }catch{return null;}
}
function projectionParts(plan:AssemblyPlan):Instance[]|null{
 const parts:Instance[]=[];const add=(name:Name,id:string)=>parts.push({name,id,x:0,y:0,z:0});
 if(plan.members.includes('B'))add('J6_B_VoleeBasse','B');
 if(plan.members.includes('H'))add('J6_H_VoleeHaute','H');
 for(const f of plan.stacks){
  if(f.request.family!=='P18')continue; // B/H projection only.
  const p=partInstances(f,plan.datum);if(!p)return null;parts.push(...p);
 }
 return parts;
}
type BHStamp={plan:AssemblyPlan;owner:object;pack:J6BHPack;key:string;parts:Instance[]};
const stamps=new WeakMap<T.Group,BHStamp>();
function createBHProjection(pack:J6BHPack|undefined,owner:object,plan:AssemblyPlan,terrain:Terrain,options:AssemblyOptions){
 if(!livePack(pack)||!owner||!plan)return null;
 try{
  if(!validateAssembly(plan,terrain,options))return null;
  const parts=projectionParts(plan);if(!parts)return null;
  const key=j6DLProjectionKey(plan),root=new T.Group();root.position.set(plan.pose.x,plan.datum,plan.pose.z);root.rotation.y=-plan.pose.a;
  root.userData.j6BHKey=key;
  if(parts.length)root.add(...parts.map(p=>inst(pack,p)));stamps.set(root,{plan,owner,pack,key,parts});return root;
 }catch{return null;}
}
function mountedBHProjection(stage:T.Object3D,root:T.Group,pack:J6BHPack,owner:object,plan:AssemblyPlan){
 const s=stamps.get(root);
 if(!s||s.owner!==owner||s.pack!==pack||s.plan!==plan||!livePack(pack)||root.parent!==stage||!visibleTree(root)||!unit(root)||
  root.userData.j6BHKey!==s.key||root.children.length!==s.parts.length||j6DLProjectionKey(plan)!==s.key)return false;
 root.updateWorldMatrix(true,true);
 if(!sameMatrix(stage.matrixWorld,new T.Matrix4()))return false;
 const local=new T.Matrix4().makeRotationY(-plan.pose.a).setPosition(plan.pose.x,plan.datum,plan.pose.z),world=new T.Matrix4().multiplyMatrices(stage.matrixWorld,local);
 if(!sameMatrix(root.matrix,local)||!sameMatrix(root.matrixWorld,world))return false;
 return s.parts.every((p,i)=>{
  const m=root.children[i],source=pack[p.name],local=new T.Matrix4().makeTranslation(p.x,p.y,p.z),actualWorld=new T.Matrix4().multiplyMatrices(world,local);
  return m instanceof T.Mesh&&!(m instanceof T.InstancedMesh)&&!(m instanceof T.SkinnedMesh)&&m.parent===root&&m.visible&&!m.children.length&&m.name===p.name&&m.userData.j6BHPart===p.id&&m.geometry===source.geometry&&m.material===source.material&&source.material.visible&&unit(m)&&sameMatrix(m.matrix,local)&&sameMatrix(m.matrixWorld,actualWorld);
 });
}
type FullStamp={owner:object;plan:AssemblyPlan;key:string;dl?:J6DLPack;bh?:J6BHPack;dlRoot?:T.Group;bhRoot?:T.Group};
const full=new WeakMap<T.Group,FullStamp>();
/** Complete pure authored assembly, not placement/saving/collision or gameplay readiness.
 * A needed pack must be authentic. An unused pack (or missing unused pack) has no effect.
 * Existing D/L partial projection API remains distinct and unchanged. */
export function createJ6FullProjection(dl:J6DLPack|undefined,bh:J6BHPack|undefined,owner:object,plan:AssemblyPlan,terrain:Terrain,options:AssemblyOptions={}){
 if(!owner||typeof owner!=='object'||!plan)return null;
 try{
  if(!validateAssembly(plan,terrain,options))return null;
  const needDL=plan.members.includes('D')||plan.members.includes('L'),needBH=plan.members.includes('B')||plan.members.includes('H');
  const dlRoot=needDL?(createJ6DLProjection(dl,owner,plan,terrain,options)??undefined):undefined;
  if(needDL&&!dlRoot)return null;
  const bhRoot=needBH?(createBHProjection(bh,owner,plan,terrain,options)??undefined):undefined;
  if(needBH&&!bhRoot)return null;
  const root=new T.Group(),key=j6DLProjectionKey(plan);root.userData.j6FullKey=key;
  if(dlRoot)root.add(dlRoot);if(bhRoot)root.add(bhRoot);root.userData.j6FullComplete=true;
  full.set(root,{owner,plan,key,dl:needDL?dl:undefined,bh:needBH?bh:undefined,dlRoot,bhRoot});return root;
 }catch{return null;}
}
export function mountedJ6FullProjection(stage:T.Object3D,root:T.Group,dl:J6DLPack|undefined,bh:J6BHPack|undefined,owner:object,plan:AssemblyPlan){
 const s=full.get(root);
 if(!s||s.owner!==owner||s.plan!==plan||root.parent!==stage||!visibleTree(root)||!neutral(root)||
  s.key!==j6DLProjectionKey(plan)||root.userData.j6FullKey!==s.key||root.userData.j6FullComplete!==true)return false;
 root.updateWorldMatrix(true,true);
 const expected=[s.dlRoot,s.bhRoot].filter((v):v is T.Group=>!!v);
 if(!sameMatrix(root.matrixWorld,new T.Matrix4())||!sameMatrix(stage.matrixWorld,new T.Matrix4())||root.children.length!==expected.length||expected.some((v,i)=>root.children[i]!==v))return false;
 if(s.dlRoot&&(!dl||s.dl!==dl||!mountedJ6DLProjection(root,s.dlRoot,dl,owner,plan)))return false;
 if(s.bhRoot&&(!bh||s.bh!==bh||!mountedBHProjection(root,s.bhRoot,bh,owner,plan)))return false;
 return true;
}
