import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,SkinnedMesh,type Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import type {AtelierPart} from './ateliers-blender.ts';
import type {AtelierStatus} from './ateliers-display.ts';
const authored={Mur:{tri:2674,bounds:[-1.385,-.22,-.195,1.385,2.23,.265]},Etabli:{tri:2892,bounds:[-1.053066,-.117949,-.500286,1.142,1.595,.506778]},Scierie:{tri:1968,bounds:[-1.122389,-.048435,-.489126,1.122467,2.174170,.490174]},Jardin:{tri:1420,bounds:[-1.089936,-.052954,-.770473,1.090170,1.365,.770564]}} as const;
export type StationUpgradeName=keyof typeof authored;
type Parts=Record<StationUpgradeName,AtelierPart>;
const confirmedPacks=new WeakMap<Parts,Map<StationUpgradeName,{mesh:AtelierPart;geometry:Mesh['geometry'];material:Mesh['material']}>>();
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
 confirmedPacks.set(parts,new Map((Object.keys(parts) as StationUpgradeName[]).map(k=>[k,{mesh:parts[k],geometry:parts[k].geometry,material:parts[k].material}])));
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

type StationAction='brace'|'improve'|'bench2';
type OwnedBuilding=import('./world.ts').State['buildings'][number];
type MountedStation={b:OwnedBuilding;root:Object3D;mesh?:Mesh};
type StationMountInput={stage:Object3D;owner:State|undefined;state:State;id:string;mounted:MountedStation|undefined;part:Part|undefined;y:number};
import {atSea,buildingBaseHeight,dist,benchPhysicalII,nextProductionDuration,type State} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
export function mountedStationPart({stage,owner,state,id,mounted,part,y}:StationMountInput){
 if(owner!==state||!mounted||!part||!Number.isFinite(y))return false;
 const b=state.buildings.find(x=>x.id===id),{root,mesh}=mounted,eps=1e-5;
 if(!b||mounted.b!==b||!mesh||!stage.visible||!root.visible||!mesh.visible||root.parent!==stage||mesh.parent!==root)return false;
 const neutral=(o:Object3D)=>o.scale.x===1&&o.scale.y===1&&o.scale.z===1&&o.rotation.x===0&&o.rotation.z===0;
 return mesh.geometry===part.geometry&&mesh.material===part.material&&!!mesh.geometry.getAttribute('position')?.count&&neutral(root)&&neutral(mesh)&&mesh.position.lengthSq()===0&&mesh.rotation.y===0&&
  Math.abs(root.position.x-b.x)<eps&&Math.abs(root.position.y-y)<eps&&Math.abs(root.position.z-b.z)<eps&&Math.abs(root.rotation.y-(b.kind==='mur'?-b.a:b.a))<eps;
}
export function stationUpgradeMounted(input:Omit<StationMountInput,'part'|'y'>&{action:StationAction;base:Part|undefined;target:AtelierPart|undefined;pack:Parts|undefined;historic:boolean}){
 const {state,id,action,base,target,historic}=input,b=state.buildings.find(x=>x.id===id);
 if(!b||!historic||!target||atSea(state)||legacyBuildingShore(b)!==state.region||dist(state.player,b)>3.5)return false;
 const targetName=action==='brace'&&b.kind==='mur'&&!b.braced?'Mur':action==='bench2'&&b.kind==='etabli'&&!state.atelier?.bench2?'Etabli':
  action==='improve'&&!b.improved?(b.kind==='scierie'?'Scierie':b.kind==='jardin'?'Jardin':undefined):undefined;
 if(!targetName||!input.pack||input.pack[targetName]!==target||target.name!==targetName||target.geometry===base?.geometry)return false;
 const confirmed=confirmedPacks.get(input.pack)?.get(targetName);
 if(!confirmed||confirmed.mesh!==target||confirmed.geometry!==target.geometry||confirmed.material!==target.material)return false;
 target.updateWorldMatrix(true,false);
 const identity=new Matrix4().elements;
 if(target.matrixWorld.elements.some((v,i)=>Math.abs(v-identity[i])>1e-5||!Number.isFinite(v)))return false;
 return mountedStationPart({...input,part:base,y:buildingBaseHeight(state,b)});
}
export type StationVisual='nouveau'|'provisoire'|'provisoire-I'|'provisoire-II'|'base'|'aucun';
export function stationVisualLabel(up:boolean,visual:StationVisual){
 const level='Niveau acquis '+(up?'II':'I')+' · ';
 return level+(visual==='aucun'?'modèle indisponible ou en chargement':visual==='provisoire'?'ancien modèle Blender provisoire':visual==='provisoire-I'?'modèle I provisoire (Blender)':visual==='provisoire-II'?'modèle II historique provisoire (Blender)':visual==='nouveau'?'modèle II Blender monté':'modèle I Blender monté');
}

/** Acquired native effects first; the visual diagnostic remains separate. */
export function stationEffect(s:State,b:OwnedBuilding){
 const rank=b.improved||b.braced||benchPhysicalII(s,b)?'II':'I';
 if(b.kind==='scierie')return 'Niveau '+rank+' · 3 bois → 3 planches · '+String(nextProductionDuration(s,b,'sciage')).replace('.',',')+' s le nouveau lot';
 if(b.kind==='jardin')return 'Niveau '+rank+' · '+(b.improved?'culture 2× plus rapide':'cultive des baies ou du lin');
 if(b.kind==='mur')return 'Niveau '+rank+' · '+(b.braced?'repousse les charges interceptées du Fend-Sel':'paroi de bois fixe');
 return 'Niveau '+rank+' · '+(s.atelier?.bench2?'plans II appris':'travail à l’établi');
}
