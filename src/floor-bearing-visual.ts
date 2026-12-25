import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,SkinnedMesh,type Group,type Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {authenticatedSquarePart,type AtelierPack,type AtelierPart} from './ateliers-blender.ts';
import {mountedSupplyPart} from './approvisionnement-visual.ts';
import {atSea,buildingBaseHeight,type Building,type State} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';

// Authored and measured before integration: the top and the old physical
// envelope are identical. This optional visual may fail without changing State.
export const FLOOR_BEARING_SHA256='43634d55c2d05f49181253b7c930d9b99e24e3c749ce650401d292a923223cc5';
export type FloorBearingAsset={readonly model:AtelierPart;dispose():void};
const accepted=new WeakMap<FloorBearingAsset,{root:Object3D;mesh:AtelierPart;geometry:Mesh['geometry'];material:MeshStandardMaterial;map:MeshStandardMaterial['map']}>();
const neutral=(o:Object3D)=>o.matrixWorld.elements.every((v,i)=>Number.isFinite(v)&&Math.abs(v-(i%5===0?1:0))<1e-5);
function bearingMesh(root:Object3D):AtelierPart|null{
 if(root.children.length!==1)return null;
 const mesh=root.children[0];if(!(mesh instanceof Mesh)||mesh.name!=='CaillebotisPorteur'||mesh instanceof InstancedMesh||mesh instanceof SkinnedMesh||mesh.children.length||mesh.morphTargetInfluences?.length)return null;
 const {geometry:g,material:m}=mesh,p=g.getAttribute('position'),n=g.getAttribute('normal'),u=g.getAttribute('uv');
 const image=m instanceof MeshStandardMaterial?m.map?.image as {width?:number;height?:number}|undefined:undefined;
 if(!(m instanceof MeshStandardMaterial)||m.transparent||m.opacity!==1||m.emissiveMap||m.emissive.r||m.emissive.g||m.emissive.b||m.metalness!==0||Math.abs(m.roughness-.8899999856948853)>1e-5||
  !m.map||image?.width!==768||image?.height!==384||g.index?.count!==2772||!p||!n||!u||p.count!==1600||p.itemSize!==3||n.itemSize!==3||u.itemSize!==2||n.count!==p.count||u.count!==p.count||
  ![p,n,u].every(a=>Array.from(a.array).every(Number.isFinite))||Array.from(g.index.array as ArrayLike<number>).some(v=>!Number.isInteger(v)||v<0||v>=p.count)||Array.from(u.array as ArrayLike<number>).some(v=>v<-.00001||v>1.00001))return null;
 root.updateMatrixWorld(true);if(!neutral(root)||!neutral(mesh))return null;
 const box=new Box3().setFromObject(mesh);if([...box.min.toArray(),...box.max.toArray()].some((v,i)=>Math.abs(v-[-.749,-.15,-.7335,.749,.1124,.7335][i])>.00001))return null;
 return mesh as AtelierPart;
}
export async function makeFloorBearing(url:string):Promise<FloorBearingAsset>{
 const response=await fetch(url);if(!response.ok)throw Error('Plancher porteur : transport indisponible');
 const data=await response.arrayBuffer();const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
 if(data.byteLength!==126936||digest!==FLOOR_BEARING_SHA256)throw Error('Plancher porteur : empreinte GLB invalide');
 const {scene,animations}=await new GLTFLoader().parseAsync(data,'');const model=bearingMesh(scene);
 if(!model||animations.length){releaseStaticModel(scene);throw Error('Plancher porteur : modèle Blender hors contrat');}
 let dead=false;const asset:FloorBearingAsset={model,dispose(){if(!dead){dead=true;accepted.delete(asset);releaseStaticModel(scene);}}};
 accepted.set(asset,{root:scene,mesh:model,geometry:model.geometry,material:model.material,map:model.material.map});return asset;
}
export function authenticatedBearingPart(asset:FloorBearingAsset|undefined):AtelierPart|undefined{
 const known=asset&&accepted.get(asset);if(!known||!asset||asset.model!==known.mesh||known.mesh.parent!==known.root||known.root.children.length!==1||known.mesh.geometry!==known.geometry||known.mesh.material!==known.material||known.material.map!==known.map)return;
 known.mesh.updateWorldMatrix(true,false);return neutral(known.root)&&neutral(known.mesh)?known.mesh:undefined;
}
export type FloorVisual='sol'|'porteur'|'provisoire'|'aucun';
export function floorVariant(bearing:boolean,pack?:AtelierPack,porter?:FloorBearingAsset):{part:AtelierPart|undefined;label:FloorVisual}{
 const base=authenticatedSquarePart(pack);if(!base)return {part:undefined,label:'aucun'};
 const target=bearing?authenticatedBearingPart(porter):undefined;
 return {part:target??base,label:target?'porteur':bearing?'provisoire':'sol'};
}
// State/owner, stage, mesh, real pose, and the accepted asset all have to
// agree. Loading a pack is not proof of actual mount. No persistent receipt.
type Mount={b:Building;root:Group;atelier?:Mesh};
type Input={stage:Object3D;owner:State|undefined;state:State;id:string;mounted:Mount|undefined;pack?:AtelierPack;porter?:FloorBearingAsset};
export function floorMountState(input:Input):FloorVisual{
 const {stage,owner,state,id,mounted,pack,porter}=input;
 if(owner!==state||!mounted||atSea(state)||!mounted.root.matrixAutoUpdate||!mounted.atelier?.matrixAutoUpdate)return 'aucun';
 const floor=state.buildings.find(b=>b.id===id&&b.kind==='caillebotis'&&b.angleSol===undefined);
 if(!floor||legacyBuildingShore(floor)!==state.region)return 'aucun';
 const base=authenticatedSquarePart(pack);if(!base)return 'aucun';
 stage.updateWorldMatrix(true,false);if(!neutral(stage))return 'aucun';
 const mountedReal=(part:AtelierPart|undefined)=>!!part&&mountedSupplyPart(stage,mounted,floor,buildingBaseHeight(state,floor),part);
 if(floor.floorBearing&&mountedReal(authenticatedBearingPart(porter)))return 'porteur';
 if(mountedReal(base))return floor.floorBearing?'provisoire':'sol';
 return 'aucun';
}
export function floorSupplyReady(input:Input){const visual=floorMountState(input);return visual==='porteur'||visual==='provisoire';}
export function floorCampTitle(bearing:boolean){return bearing?'Plancher porteur':'Caillebotis';}
export function floorCampIcon(bearing:boolean){return bearing?'caillebotis-porteur':'caillebotis';}
export function floorVisualLabel(bearing:boolean,visual:FloorVisual){
 return (bearing?'Porteur actif':'Au sol')+' · '+(visual==='porteur'||visual==='sol'?'Blender':visual==='provisoire'?'ancien modèle Blender provisoire':'modèle indisponible ou en chargement');
}
