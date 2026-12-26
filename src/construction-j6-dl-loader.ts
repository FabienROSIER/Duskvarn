/** LAB D/L projection only. No game integration, B/H mesh, placement or substitute. */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {validateAssembly,type AssemblyPlan,type AssemblyOptions} from './construction-mezzanine-assembly.ts';
import {validateFoundationStack,type FoundationStack} from './construction-foundation-stack.ts';
import type {Terrain} from './construction-mezzanine.ts';
const SHA='e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67';
const BOARD='66c5e7ec66f651297d955821c91030cafc5fc592',CONTRACT='fd77ae8f7e0519b905e21b759c0bffdfd67ec823';
type Box=readonly [number,number,number,number,number,number]; // x0,x1,y0,y1,z0,z1
const bounds=(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number):Box=>[x0,x1,y0,y1,z0,z1];
const rail=(x0:number,x1:number,z0:number,z1:number,y:number)=>bounds(x0,x1,y,y+.96,z0,z1);
const pole=(h:number)=>bounds(-.14,.14,0,h,-.14,.14);
const specs={
 J6_D_Dalle:{tris:996,kind:'D',boxes:[bounds(-1.8,1.8,2.97,3.15,-1.5,1.5),rail(-1.8,-1.7,-1.5,1.5,3.15),rail(1.7,1.8,-1.5,1.5,3.15),rail(-1.7,-.25,-1.5,-1.4,3.15),rail(1.55,1.7,-1.5,-1.4,3.15),rail(-1.7,1.7,1.4,1.5,3.15)]},
 J6_L_Palier:{tris:1068,kind:'L',boxes:[bounds(-2.57,-.36,1.32,1.5,-7.82,-5.42),bounds(-.36,1.85,1.32,1.5,-7.82,-5.02),rail(-2.57,-2.47,-7.72,-5.42,1.5),rail(1.75,1.85,-7.72,-5.02,1.5),rail(-2.57,1.85,-7.82,-7.72,1.5),rail(-.47,-.36,-5.52,-5.42,1.5),rail(-2.47,-2.27,-5.52,-5.42,1.5),rail(-.36,-.25,-5.12,-5.02,1.5),rail(1.55,1.75,-5.12,-5.02,1.5),rail(-.36,-.26,-5.42,-5.12,1.5)]},
 J6_D_CapAvant:{tris:96,kind:'cap',boxes:[rail(-.25,1.55,-1.5,-1.4,3.15)]},
 J6_L_CapBas:{tris:96,kind:'cap',boxes:[rail(-2.27,-.47,-5.52,-5.42,1.5)]},
 J6_L_CapHaut:{tris:96,kind:'cap',boxes:[rail(-.25,1.55,-5.12,-5.02,1.5)]},
 P28_Base_006:{tris:24,kind:'foundation:P28:base:6',boxes:[pole(.06)]},
 P28_Coiffe_004:{tris:24,kind:'foundation:P28:head:4',boxes:[pole(.04)]},
 P28_Segment_005:{tris:12,kind:'foundation:P28:segment:5',boxes:[pole(.05)]},
 P28_Segment_010:{tris:12,kind:'foundation:P28:segment:10',boxes:[pole(.10)]},
 P28_Segment_020:{tris:36,kind:'foundation:P28:segment:20',boxes:[pole(.20)]},
 P28_Segment_040:{tris:36,kind:'foundation:P28:segment:40',boxes:[pole(.40)]},
 P28_Segment_080:{tris:36,kind:'foundation:P28:segment:80',boxes:[pole(.80)]},
 P28_Segment_160:{tris:36,kind:'foundation:P28:segment:160',boxes:[pole(1.60)]}
} as const;
type Name=keyof typeof specs;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export type J6DLPack=Readonly<Record<Name,Part>>;
const names=Object.keys(specs) as Name[];
const variantName=new Map(names.filter(n=>specs[n].kind.startsWith('foundation:')).map(n=>[specs[n].kind.slice('foundation:'.length),n]));
const capNames={ 'deck-front-cap':'J6_D_CapAvant','landing-low-cap':'J6_L_CapBas','landing-high-cap':'J6_L_CapHaut'} as const;
const near=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-5;
const sameMatrix=(a:T.Matrix4,b:T.Matrix4)=>a.elements.every((v,i)=>near(v,b.elements[i]));
const unit=(o:T.Object3D)=>o.scale.toArray().every(v=>near(v,1));
const neutral=(o:T.Object3D)=>unit(o)&&o.position.toArray().every(v=>near(v,0))&&o.quaternion.toArray().every((v,i)=>near(v,i===3?1:0));
const visibleTree=(o:T.Object3D):boolean=>o.visible&&(!o.parent||visibleTree(o.parent));
const inside=(p:T.Vector3,b:Box)=>p.x>=b[0]-1e-5&&p.x<=b[1]+1e-5&&p.y>=b[2]-1e-5&&p.y<=b[3]+1e-5&&p.z>=b[4]-1e-5&&p.z<=b[5]+1e-5;
const union=(boxes:readonly Box[])=>[0,2,4].flatMap(i=>[Math.min(...boxes.map(b=>b[i])),Math.max(...boxes.map(b=>b[i+1]))]);
type AssetIdentity={name:Name;geometry:T.BufferGeometry;material:T.MeshStandardMaterial;map:T.Texture|null;index:T.BufferAttribute|null;attributes:readonly unknown[]};
const accepted=new WeakMap<J6DLPack,{live:boolean;scene:T.Object3D;parts:AssetIdentity[]}>();
function livePack(pack:J6DLPack|undefined):pack is J6DLPack{
 const a=pack&&accepted.get(pack);
 return !!a&&a.live&&!!pack&&a.scene.visible&&!a.scene.parent&&neutral(a.scene)&&a.scene.children.length===names.length&&a.parts.every(p=>{
  const m=pack[p.name],g=m.geometry;
  return m.name===p.name&&m.parent===a.scene&&m.visible&&neutral(m)&&!m.children.length&&g===p.geometry&&m.material===p.material&&m.material.visible&&m.material.map===p.map&&g.index===p.index&&
   ['position','normal','uv'].every((key,i)=>g.getAttribute(key)===p.attributes[i]);
 });
}
export async function verifyJ6DLBytes(raw:ArrayBuffer){
 if(raw.byteLength!==312380||!globalThis.crypto?.subtle)return false;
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
export function selectJ6DLPack(scene:T.Object3D):J6DLPack|null{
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
  if(name==='J6_D_Dalle'&&!faceWitness(part,s.boxes[0],true)||name==='J6_L_Palier'&&(!faceWitness(part,s.boxes[0],true)||!faceWitness(part,s.boxes[1]!,true))||name.startsWith('P28_')&&!faceWitness(part,s.boxes[0],false))return null;
  // Top rail witness; native caps are separate, never a substitute for B/H.
  if(s.kind==='cap'){
   const box=s.boxes[0],x=(box[0]+box[1])/2,y=box[3]-.04;
   const hit=new T.Raycaster(new T.Vector3(x,y,box[4]-.05),new T.Vector3(0,0,1),0,.12).intersectObject(part)[0];
   if(!hit||!near(hit.point.z,box[4]))return null;
  }
  material=mat;pack[name]=part;
 }
 if(new Set(names.map(n=>pack[n].geometry)).size!==names.length)return null;
 return Object.freeze(pack);
}
export async function loadJ6DLBytes(raw:ArrayBuffer){
 if(!await verifyJ6DLBytes(raw))throw Error('J6 D/L : octets auteur hors contrat.');
 const gltf=await new GLTFLoader().parseAsync(raw,''),{scene}=gltf;
 let model:J6DLPack|null=null;
 try{if(gltf.animations.length===0&&gltf.scenes.length===1&&gltf.scenes[0]===scene)model=selectJ6DLPack(scene);}catch{/* release below */}
 if(!model){releaseStaticModel(scene);throw Error('J6 D/L : géométrie, atlas, pose ou contact hors contrat.');}
 const life={live:true,scene,parts:names.map(name=>{const m=model![name];return {name,geometry:m.geometry,material:m.material,map:m.material.map,index:m.geometry.index,attributes:['position','normal','uv'].map(key=>m.geometry.getAttribute(key))};})};accepted.set(model,life);
 return {model,dispose(){if(life.live){life.live=false;releaseStaticModel(scene);}}};
}
export async function makeJ6DLPack(url:string){
 const response=await fetch(url);if(!response.ok)throw Error('J6 D/L Blender indisponible.');
 return loadJ6DLBytes(await response.arrayBuffer());
}
type Instance={name:Name;id:string;x:number;y:number;z:number};
const partInstances=(f:FoundationStack,datum:number):Instance[]|null=>{
 if(f.request.family!=='P28')return null;
 const result:Instance[]=[];
 for(const part of f.parts){const name=variantName.get(part.variant);if(!name||part.family!=='P28')return null;result.push({name,id:part.id,x:f.request.x,y:part.yMin-datum,z:f.request.z});}
 return result;
};
function inst(pack:J6DLPack,part:Instance){
 const src=pack[part.name],m=new T.Mesh(src.geometry,src.material);
 m.name=part.name;m.userData.j6DLPart=part.id;m.position.set(part.x,part.y,part.z);m.castShadow=m.receiveShadow=true;
 return m;
}
/** Standalone proof helper, never a terrain solver or scalable pillar. */
export function createJ6DLP28Stack(pack:J6DLPack|undefined,stack:FoundationStack,terrain:Terrain){
 if(!livePack(pack)||!stack||stack.request.family!=='P28')return null;
 try{
  if(!validateFoundationStack(stack,stack.request,terrain))return null;
  const parts=partInstances(stack,0);if(!parts)return null;
  const root=new T.Group();root.position.set(stack.request.pose.x,0,stack.request.pose.z);root.rotation.y=-stack.request.pose.a;
  root.add(...parts.map(p=>inst(pack,p)));return root;
 }catch{return null;}
}
function projectionParts(plan:AssemblyPlan):Instance[]|null{
 const parts:Instance[]=[];const add=(name:Name,id:string)=>parts.push({name,id,x:0,y:0,z:0});
 if(plan.members.includes('D'))add('J6_D_Dalle','D');
 if(plan.members.includes('L'))add('J6_L_Palier','L');
 for(const [id,name] of Object.entries(capNames))if(plan.volumes.some(v=>v.id===id))add(name,id);
 for(const f of plan.stacks){
  if(f.request.family!=='P28')continue; // authored D/L projection only; no P18 or B/H visual.
  const p=partInstances(f,plan.datum);if(!p)return null;parts.push(...p);
 }
 return parts;
}
/** Includes selection and every native stack sequence, even B/H omitted from this projection. */
export function j6DLProjectionKey(plan:AssemblyPlan){
 return JSON.stringify([plan.reference.id,plan.reference.mode,plan.pose,plan.datum,plan.members,plan.perimeter,
  plan.volumes.filter(v=>Object.hasOwn(capNames,v.id)).map(v=>v.id),
  plan.stacks.map(f=>[f.request.id,f.request.owner,f.request.x,f.request.z,f.request.family,f.tipY,f.socketY,f.parts.map(p=>[p.id,p.variant,p.yMin,p.yMax])])]);
}
type Stamp={plan:AssemblyPlan;owner:object;pack:J6DLPack;key:string;parts:Instance[]};
const stamps=new WeakMap<T.Group,Stamp>();
/** Partial authored projection for B/H states, explicitly not complete. Never a game readiness claim. */
export function createJ6DLProjection(pack:J6DLPack|undefined,owner:object,plan:AssemblyPlan,terrain:Terrain,options:AssemblyOptions={}){
 if(!livePack(pack)||!owner||!plan)return null;
 try{
  if(!validateAssembly(plan,terrain,options))return null;
  const parts=projectionParts(plan);if(!parts)return null;
  const key=j6DLProjectionKey(plan),root=new T.Group();root.position.set(plan.pose.x,plan.datum,plan.pose.z);root.rotation.y=-plan.pose.a;
  root.userData.j6DLKey=key;root.userData.j6DLComplete=!plan.members.includes('B')&&!plan.members.includes('H');
  if(parts.length)root.add(...parts.map(p=>inst(pack,p)));stamps.set(root,{plan,owner,pack,key,parts});return root;
 }catch{return null;}
}
export function mountedJ6DLProjection(stage:T.Object3D,root:T.Group,pack:J6DLPack,owner:object,plan:AssemblyPlan){
 const s=stamps.get(root);
 if(!s||s.owner!==owner||s.pack!==pack||s.plan!==plan||!livePack(pack)||root.parent!==stage||!visibleTree(root)||!unit(root)||
  root.userData.j6DLKey!==s.key||root.userData.j6DLComplete!==(!plan.members.includes('B')&&!plan.members.includes('H'))||
  root.children.length!==s.parts.length||j6DLProjectionKey(plan)!==s.key)return false;
 root.updateWorldMatrix(true,true);
 // Native world pose assumes an unscaled, unshifted owning stage.
 if(!sameMatrix(stage.matrixWorld,new T.Matrix4()))return false;
 const local=new T.Matrix4().makeRotationY(-plan.pose.a).setPosition(plan.pose.x,plan.datum,plan.pose.z),world=new T.Matrix4().multiplyMatrices(stage.matrixWorld,local);
 if(!sameMatrix(root.matrix,local)||!sameMatrix(root.matrixWorld,world))return false;
 return s.parts.every((p,i)=>{
  const m=root.children[i],source=pack[p.name],local=new T.Matrix4().makeTranslation(p.x,p.y,p.z),actualWorld=new T.Matrix4().multiplyMatrices(world,local);
  return m instanceof T.Mesh&&!(m instanceof T.InstancedMesh)&&!(m instanceof T.SkinnedMesh)&&m.parent===root&&m.visible&&!m.children.length&&m.name===p.name&&m.userData.j6DLPart===p.id&&m.geometry===source.geometry&&m.material===source.material&&source.material.visible&&unit(m)&&sameMatrix(m.matrix,local)&&sameMatrix(m.matrixWorld,actualWorld);
 });
}
