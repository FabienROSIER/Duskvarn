import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,Raycaster,SkinnedMesh,Vector3,type Intersection,type Material,type Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import type {AtelierPart} from './ateliers-blender.ts';
import {CANOPY_POST_CENTRES,CANOPY_SOCKET,canopyPoint,canopySocketFits} from './construction-auvent.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {atSea,constructionGround,dist,type Build,type P,type State} from './world.ts';
const contract={CanopyFrame:{tri:1644,bounds:[-2.01,-.28,-1.843972,2.01,2.9545,1.843972]},CanopyCloth:{tri:928,bounds:[-2.1,2.65,-1.9,2.1,2.974,1.9]}} as const;
type Name=keyof typeof contract;
type Parts=Record<Name,AtelierPart>;
export function selectCanopy(root:Object3D):Parts|null{
 if(root.children.length!==2)return null;root.updateMatrixWorld(true);
 const identity=new Matrix4().elements,parts={} as Parts;let common:MeshStandardMaterial|undefined;
 for(const name of Object.keys(contract) as Name[]){
  const matches=root.children.filter(n=>n.name===name);if(matches.length!==1)return null;
  const mesh=matches[0];if(!(mesh instanceof Mesh)||mesh instanceof SkinnedMesh||mesh instanceof InstancedMesh||mesh.children.length||mesh.morphTargetInfluences?.length)return null;
  const {geometry:g,material:m}=mesh,p=g.getAttribute('position'),n=g.getAttribute('normal'),u=g.getAttribute('uv');
  if(!(m instanceof MeshStandardMaterial)||!m.map||m.transparent||m.opacity!==1||m.emissiveMap||m.emissive.r||m.emissive.g||m.emissive.b||common&&common!==m||g.index?.count!==contract[name].tri*3||!p||!n||!u||p.itemSize!==3||n.itemSize!==3||u.itemSize!==2||n.count!==p.count||u.count!==p.count||
    ![p,n,u].every(v=>Array.from(v.array).every(Number.isFinite))||Array.from(g.index.array as ArrayLike<number>).some(v=>!Number.isInteger(v)||v<0||v>=p.count)||Array.from(u.array as ArrayLike<number>).some(v=>v<-.00001||v>1.00001))return null;
  if([root,mesh].some(o=>o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)))return null;
  const box=new Box3().setFromObject(mesh);if([...box.min.toArray(),...box.max.toArray()].some((v,i)=>Math.abs(v-contract[name].bounds[i])>.0001))return null;
  if(name==='CanopyFrame'){
   const anchored=new Set<number>();for(let i=0;i<p.count;i++)if(p.getY(i)<2.60-.0001){
    const post=CANOPY_POST_CENTRES.findIndex(q=>Math.abs(p.getX(i)-q.x)<=.1601&&Math.abs(p.getZ(i)-q.z)<=.1601);
    if(post<0)return null;if(p.getY(i)<-.279)anchored.add(post);
   }
   if(anchored.size!==4)return null;
  }
  common=m;parts[name]=mesh as AtelierPart;
 }
 return parts;
}
export async function makeCanopy(url:string){
 const {scene,animations}=await new GLTFLoader().loadAsync(url),parts=selectCanopy(scene);
 if(!parts||animations.length){releaseStaticModel(scene);throw Error('Auvent de travail : modèle, appuis ou atlas hors contrat.');}
 let dead=false;return {parts,dispose(){if(!dead){dead=true;releaseStaticModel(scene);}}};
}
/** Le même export, les mêmes ancrages, aucune géométrie visible de secours. */
export function canopyVisual(root:Object3D,parts:Parts,frameMaterial?:Material,clothMaterial?:Material){
 const frame=new Mesh(parts.CanopyFrame.geometry,frameMaterial??parts.CanopyFrame.material),cloth=new Mesh(parts.CanopyCloth.geometry,clothMaterial??parts.CanopyCloth.material);
 frame.castShadow=frame.receiveShadow=!frameMaterial;cloth.castShadow=cloth.receiveShadow=!clothMaterial;
 root.add(frame,cloth);return {frame,cloth};
}
/** Une collision invisible n'est jamais autorisée près du joueur; pas de pause sur une autre rive. */
export function canopyAssetBarrier(s:State,ready:boolean,excursion:boolean){
 return !ready&&!excursion&&!atSea(s)&&s.buildings.some(b=>b.kind==='auvent'&&legacyBuildingShore(b)===s.region&&dist(b,s.player)<=6);
}
/** Aide de visée uniquement; le coût, le sol, le passage, les collisions et les missions
 * sont toujours contrôlés par canPlace/place. Le mode Libre ne passe pas ici. */
export function snapCanopySocket(s:State,kind:Build,p:P,_a:number){
 if(kind!=='auvent'&&kind!=='scierie')return undefined;
 let best=.95,result:{x:number;z:number;a:number;canopySocket:string}|undefined;
 for(const b of s.buildings){
  if(b.kind!==(kind==='auvent'?'scierie':'auvent')||legacyBuildingShore(b)!==s.region)continue;
  const direction=kind==='auvent'?-1:1,target=canopyPoint(b,direction*CANOPY_SOCKET.x,direction*CANOPY_SOCKET.z),d=dist(target,p);
  if(d<best){best=d;result={...target,a:b.a,canopySocket:b.id};}
 }
 return result;
}

/** Portée native de l'atelier : uniquement une vraie scierie alignée, près du joueur. */
export function canopyWorkingSaw(s:State,cover:P&{a:number}){
 if(atSea(s)||legacyBuildingShore(cover)!==s.region||dist(s.player,cover)>4)return undefined;
 return s.buildings.find(b=>b.kind==='scierie'&&dist(b,cover)<.5&&dist(b,s.player)<=3.5&&
   legacyBuildingShore(b)===s.region&&canopySocketFits(cover,b,(x,z)=>constructionGround(s,x,z)));
}
/** Rayon orthographique du point réellement masqué vers la caméra. Le cadre et ses
 * quatre pieds sont exclus du test et gardent leur matériau Blender opaque. */
export function makeCanopySightTest(){
 const ray=new Raycaster(undefined,undefined,0,6),origin=new Vector3(),hits:Intersection[]=[];
 return (cloth:Mesh,direction:Vector3,target:Vector3)=>{
  cloth.updateWorldMatrix(true,false);origin.copy(target).addScaledVector(direction,-6);
  ray.set(origin,direction);hits.length=0;cloth.raycast(ray,hits);
  return hits.some(hit=>hit.distance<5.99);
 };
}
