import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {worldPoint,J2,type Platform} from './construction-elevation.ts';
import {atSea,dist,type State} from './world.ts';
const contract={
 Pilotis060:{min:[-.11,-.60,-.11],max:[.11,0,.11],indices:228},
 Palier150:{min:[-.75,-.18,-.75],max:[.75,.96,.75],indices:2016},
 Rampe150_072:{min:[-.55,-.10,0],max:[.55,1.68,1.50],indices:1440}
} as const;
type Name=keyof typeof contract;
export type J2Pack=Record<Name,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>>;
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<1e-5;
/** An indivisible authored pack; never substitute a plane or box for a missing component. */
export function selectJ2Pack(scene:T.Object3D):J2Pack|null{
 if(scene.children.length!==3)return null;
 scene.updateWorldMatrix(true,true);
 const parts={} as J2Pack,identity=new T.Matrix4().elements;
 let material:T.MeshStandardMaterial|undefined;
 for(const name of Object.keys(contract) as Name[]){
  const matches=scene.children.filter(n=>n.name===name),m=matches[0],c=contract[name];
  if(matches.length!==1||!(m instanceof T.Mesh)||m.children.length||m instanceof T.InstancedMesh||m instanceof T.SkinnedMesh||
   m.morphTargetInfluences?.length||!m.matrixWorld.elements.every((v,i)=>near(v,identity[i])))return null;
  const g=m.geometry as T.BufferGeometry,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),mat=m.material;
  if(!(mat instanceof T.MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||material&&material!==mat||
   !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
   g.index?.count!==c.indices)return null;
  g.computeBoundingBox();const b=g.boundingBox;
  if(!b||!b.min.toArray().every((v,i)=>near(v,c.min[i]))||!b.max.toArray().every((v,i)=>near(v,c.max[i])))return null;
  material=mat;parts[name]=m as J2Pack[Name];
 }
 return parts;
}
export async function makeJ2Pack(url:string){
 const {scene,animations}=await new GLTFLoader().loadAsync(url),model=selectJ2Pack(scene);
 if(!model||animations.length){releaseStaticModel(scene);throw Error('Kit J2 060 Blender hors contrat.');}
 let disposed=false;
 return {model,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
export function clearJ2(root:T.Group){root.clear();}
export function mountJ2(root:T.Group,pack:J2Pack|undefined,p:Platform|undefined,ramp:boolean,ghost?:T.Material,rampOnly=false){
 clearJ2(root);if(!pack||!p||p.feet.length!==4||p.feet.some(f=>f.variant!=='Pilotis060'))return false;
 const add=(name:Name,x:number,y:number,z:number)=>{
  const m=pack[name].clone() as T.Mesh;m.position.set(x,y,z);m.rotation.y=p.pose.a;m.castShadow=m.receiveShadow=!ghost;
  if(ghost)m.material=ghost;root.add(m);
 };
 if(!rampOnly){
  for(const f of p.feet)add('Pilotis060',f.x,f.socketY,f.z);
  add('Palier150',p.pose.x,p.top,p.pose.z);
 }
 if(ramp){const q=worldPoint(p.pose,0,J2.toe);add('Rampe150_072',q.x,p.datum,q.z);}
 return root.children.length>0;
}
export function j2AssetBarrier(s:State,ready:boolean,excursion:boolean){
 return !ready&&!excursion&&!atSea(s)&&s.region==='home'&&!!s.j2?.kits.some(k=>dist(k,s.player)<=6||s.j2?.on?.id===k.id);
}
export function j2MountKey(s:State){
 return JSON.stringify([s.seed,...(s.j2?.kits.map(k=>[k.id,k.x,k.z,k.a,!!k.ramp])??[])]);
}

export function j2PreviewKey(p:Platform,ramp:boolean,rampOnly:boolean){
 return JSON.stringify([p.pose,p.datum,ramp,rampOnly]);
}
