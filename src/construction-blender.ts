import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import type {State} from './world.ts';

const contract={
  WallII:[1714,[-1.385,-.22,-.195],[1.385,2.23,.265]],
  DoorPosts:[40,[-1.385,-.22,-.195],[1.385,1.8,.265]],
  DoorLeaf:[532,[.012,.085,-.108],[2.152,1.675,.078]],
} as const;
type PartName=keyof typeof contract;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Parts=Record<PartName,Part>;
const near=(x:number,y:number,tol=1e-5)=>Number.isFinite(x)&&Math.abs(x-y)<tol;
export function selectConstructionRig(scene:T.Object3D):Parts|null{
  if(scene.children.length!==3)return null;
  let common:T.MeshStandardMaterial|undefined;
  const parts={} as Parts;
  for(const name of Object.keys(contract) as PartName[]){
    const [tris,lo,hi]=contract[name],found=scene.children.filter(n=>n.name===name),m=found[0];
    if(found.length!==1||!(m instanceof T.Mesh)||m.children.length||m instanceof T.SkinnedMesh||m instanceof T.InstancedMesh||
      !m.position.toArray().every(x=>near(x,0))||!m.scale.toArray().every(x=>near(x,1))||
      !m.quaternion.toArray().every((x,i)=>near(x,i===3?1:0))||m.morphTargetInfluences?.length)return null;
    const g=m.geometry as T.BufferGeometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!(mat instanceof T.MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||
      common&&common!==mat||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||
      !uv||uv.itemSize!==2||uv.count!==p.count||(g.index?.count??p.count)!==3*tris)return null;
    common=mat;g.computeBoundingBox();
    if(!g.boundingBox?.min.toArray().every((v,i)=>near(v,lo[i],.0011))||
      !g.boundingBox?.max.toArray().every((v,i)=>near(v,hi[i],.0011)))return null;
    parts[name]=m as Part;
  }
  return parts;
}
export async function makeConstructionBlender(url:string){
  const {scene,animations}=await new GLTFLoader().loadAsync(url);
  const parts=selectConstructionRig(scene);
  if(!parts||animations.length){releaseStaticModel(scene);throw Error('Construction : géométrie, charnière ou atlas hors contrat.');}
  let disposed=false;
  return {parts,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
export function constructionVariant(b:State['buildings'][number]){
  return b.kind==='porte'?'Door':b.kind==='mur'?(b.braced?'WallII':'WallI'):null;
}
export function doorVisual(root:T.Group,parts:Parts,material?:T.Material){
  const posts=new T.Mesh(parts.DoorPosts.geometry,material??parts.DoorPosts.material),
    leaf=new T.Mesh(parts.DoorLeaf.geometry,material??parts.DoorLeaf.material);
  posts.castShadow=posts.receiveShadow=leaf.castShadow=leaf.receiveShadow=true;
  const hinge=new T.Group();hinge.position.set(-1.11,0,.03);hinge.add(leaf);root.add(posts,hinge);
  return {posts,leaf,hinge};
}
export function constructionRetryUrl(source:string,attempt:number){if(attempt<=1)return source;const url=new URL(source);url.searchParams.set('retry',String(attempt));return url.href;}
export function constructionDeadline<A extends {dispose():void}>(load:()=>Promise<A>,ms=12000):Promise<A>{
  return new Promise((resolve,reject)=>{
    let expired=false;
    const timer=setTimeout(()=>{expired=true;reject(Error('Délai du modèle de construction dépassé.'));},ms);
    void Promise.resolve().then(load).then(asset=>{
      if(expired)asset.dispose();else{clearTimeout(timer);resolve(asset);}
    },error=>{clearTimeout(timer);if(!expired)reject(error);});
  });
}
