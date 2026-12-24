import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,SkinnedMesh,type Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import type {AtelierPart} from './ateliers-blender.ts';
import type {AtelierStatus} from './ateliers-display.ts';
const authored={Mur:{tri:2674,bounds:[-1.385,-.22,-.195,1.385,2.23,.265]},Etabli:{tri:2892,bounds:[-1.053066,-.117949,-.500286,1.142,1.595,.506778]},Scierie:{tri:2384,bounds:[-1.122389,-.048435,-.489126,1.122467,2.174170,.490174]},Jardin:{tri:1420,bounds:[-1.089936,-.052954,-.770473,1.090170,1.365,.770564]}} as const;
export type StationUpgradeName=keyof typeof authored;
type Parts=Record<StationUpgradeName,AtelierPart>;
export function selectStationUpgrades(root:Object3D):Parts|null{
 if(root.children.length!==4)return null;
 root.updateMatrixWorld(true);const identity=new Matrix4().elements,parts={} as Parts;
 let common:MeshStandardMaterial|undefined;
 for(const name of Object.keys(authored) as StationUpgradeName[]){
  const matches=root.children.filter(n=>n.name===name);if(matches.length!==1)return null;
  const mesh=matches[0];if(!(mesh instanceof Mesh)||mesh instanceof SkinnedMesh||mesh instanceof InstancedMesh||mesh.children.length||mesh.morphTargetInfluences?.length)return null;
  const {geometry:g,material:m}=mesh,p=g.getAttribute('position'),n=g.getAttribute('normal'),u=g.getAttribute('uv');
  if(!(m instanceof MeshStandardMaterial)||!m.map||m.transparent||m.opacity!==1||m.emissiveMap||m.emissive.r||m.emissive.g||m.emissive.b||common&&common!==m||
    g.index?.count!==authored[name].tri*3||!p||!n||!u||p.itemSize!==3||n.itemSize!==3||u.itemSize!==2||n.count!==p.count||u.count!==p.count||
    ![p,n,u].every(a=>Array.from(a.array).every(Number.isFinite))||Array.from(g.index.array as ArrayLike<number>).some(v=>!Number.isInteger(v)||v<0||v>=p.count)||
    Array.from(u.array as ArrayLike<number>).some(v=>v<-.00001||v>1.00001))return null;
  if([root,mesh].some(o=>o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)))return null;
  const box=new Box3().setFromObject(mesh);if([...box.min.toArray(),...box.max.toArray()].some((v,i)=>Math.abs(v-authored[name].bounds[i])>.0001))return null;
  common=m;parts[name]=mesh as AtelierPart;
 }
 return parts;
}
export async function makeStationUpgrades(url:string){
 const {scene,animations}=await new GLTFLoader().loadAsync(url),parts=selectStationUpgrades(scene);
 if(!parts||animations.length){releaseStaticModel(scene);throw Error('Variantes de bâti : pièces, pivots, UV ou enveloppes hors contrat.');}
 let dead=false;return {parts,dispose(){if(!dead){dead=true;releaseStaticModel(scene);}}};
}
type Part=Pick<Mesh,'geometry'|'material'>;
/** La géométrie complète n'est choisie que si le bâti historique est effectivement disponible.
 * Les pièces mobiles, la racine et les collisions ne font pas partie de cette sélection. */
export function stationVariant<B extends Part>(name:StationUpgradeName,up:boolean,base:B|undefined,pack:Parts|undefined,eligible=true){
 const part=up&&base&&eligible?pack?.[name]:undefined;
 return {part:part??base,label:part?'nouveau':base?(up?'provisoire':'base'):'aucun'};
}
export function replaceStationMesh(current:Mesh,part:Part){
 if(current.geometry!==part.geometry)current.geometry=part.geometry;
 if(current.material!==part.material)current.material=part.material;
}
/** Seulement l'achat neuf du niveau visuel : jamais la production, la reprise ou le retrait. */
export function stationUpgradeReason(action:string,status:AtelierStatus|string|undefined,benchPack?:AtelierStatus|string){
 if(!['bench2','brace','improve'].includes(action))return '';
 if(status!=='blender')return status==='indisponible'?'Bâti amélioré 3D indisponible · Pause pour recharger.':'Bâti amélioré 3D en chargement.';
 // A new workbench II needs the validated historic model too: the renderer selects
 // the complete replacement only over a known II base, not an unavailable pack.
 if(action==='bench2'&&benchPack!=='blender')return benchPack==='indisponible'?'Établi II 3D indisponible · Pause pour recharger.':'Établi II 3D en chargement.';
 return '';
}
