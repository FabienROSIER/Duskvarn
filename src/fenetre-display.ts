import type {BufferGeometry,Group,Material,Mesh,Object3D} from 'three';
import {atSea,type State} from './world.ts';
type Building=State['buildings'][number];
type Part={geometry:BufferGeometry;material:Material|Material[]};
type Mounted={b:Building;root:Group;fenetre?:Mesh};

/** Exact snapshot of owned window poses. No status-only bypass or stale slot reuse. */
export function windowMountKey(s:State){
  const poses=s.buildings.filter(b=>b.kind==='fenetre').map(b=>b.windowShutters===undefined?[b.id,b.x,b.z,b.a]:[b.id,b.x,b.z,b.a,b.windowShutters]);
  return poses.length?JSON.stringify([s.seed,s.region,s.cite?.ouvrage??null,poses]):'';
}
// The I capability remains a codec marker even for a world containing only II.
export const hasWindowI=(s:State)=>s.buildings.some(b=>b.kind==='fenetre'&&b.windowShutters===undefined);
export const hasWindowII=(s:State)=>s.buildings.some(b=>b.kind==='fenetre'&&b.windowShutters!==undefined);
export function windowAssetBarrier(s:State,ready:boolean,mounted:string|undefined,excursion:boolean,shuttersReady=false){
  // A missing II model must not be satisfied by I readiness, even during an excursion.
  if(!shuttersReady&&hasWindowII(s))return true;
  if(excursion||atSea(s))return false;
  const key=windowMountKey(s);
  return !!key&&(hasWindowI(s)&&!ready||mounted!==key);
}
export function mountedFenetrePart(stage:Object3D,mounted:Mounted|undefined,b:Building,y:number,part:Part|undefined){
  if(!mounted||!part||b.kind!=='fenetre'||b.windowShutters!==undefined||!Number.isFinite(y))return false;
  const {root,fenetre:mesh}=mounted,eps=1e-5;
  const neutral=(o:Object3D)=>o.rotation.x===0&&o.rotation.z===0&&o.scale.x===1&&o.scale.y===1&&o.scale.z===1;
  return mounted.b===b&&root.parent===stage&&stage.visible&&root.visible&&!!mesh&&mesh.parent===root&&mesh.visible&&
    mesh.geometry===part.geometry&&mesh.material===part.material&&neutral(root)&&neutral(mesh)&&mesh.rotation.y===0&&mesh.position.lengthSq()===0&&
    Math.abs(root.position.x-b.x)<eps&&Math.abs(root.position.y-y)<eps&&Math.abs(root.position.z-b.z)<eps&&Math.abs(root.rotation.y+b.a)<eps;
}

/** Notice type distincte des autres modèles et des autres messages de fenêtre. */
export const windowModelNotice=(unavailable:boolean)=>unavailable?
  'Mur à fenêtre I : modèle indisponible · réessaie depuis Pause.':
  'Mur à fenêtre I : modèle en chargement · attends avant de construire.';
export function obsoleteWindowModelNotice(source:boolean,text:string|null,tone:string|undefined,previewValid:boolean){
  return source&&previewValid&&tone==='warn'&&(text===windowModelNotice(true)||text===windowModelNotice(false));
}
