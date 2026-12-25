import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,SkinnedMesh,Texture,type Object3D} from 'three';
import type {HeroStatus} from './hero-strict-slot.ts';
export type BaseGear='pic'|'cape';
const authored={
 pic:{name:'PicCarrier',tri:584,vertices:1098,bounds:[-.21897923946380615,-.18,-.10963152348995209,.365100234746933,.5870000123977661,.1474359631538391]},
 cape:{name:'CapeDoublee',tri:672,vertices:464,bounds:[-.501,1.4532861709594727,-.24435000121593475,.501,1.879,.324]}
} as const;
/** The historical authored model is the only permitted visual I. One mesh, one atlas,
 * identity neutral/Grip_R/Spine origin. No added geometry. */
export function inspectBaseGearModel(root:Object3D,kind:BaseGear){
 const expected=authored[kind],m=root.children[0];
 if(!root.visible||root.children.length!==1||!(m instanceof Mesh)||!m.visible||m.parent!==root||m.children.length||m.name!==expected.name||m instanceof SkinnedMesh||m instanceof InstancedMesh||m.morphTargetInfluences?.length)return false;
 const g=m.geometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
 const image=mat instanceof MeshStandardMaterial?mat.map?.image:undefined,atlas=typeof image==='object'&&image!==null&&'width' in image&&'height' in image&&image.width===256&&image.height===128;
 if(!(mat instanceof MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||mat.emissiveMap||mat.emissive.r||mat.emissive.g||mat.emissive.b||
   Object.values(mat).filter(v=>v instanceof Texture).length!==1||!atlas||
   g.index?.count!==expected.tri*3||p?.count!==expected.vertices||n?.count!==expected.vertices||uv?.count!==expected.vertices||
   p.itemSize!==3||n.itemSize!==3||uv.itemSize!==2||![p,n,uv].every(a=>Array.from(a.array).every(Number.isFinite))||
   Array.from(uv.array as ArrayLike<number>).some(v=>v<-.000001||v>1.000001)||Array.from(g.index.array as ArrayLike<number>).some(v=>!Number.isInteger(v)||v<0||v>=p.count))return false;
 root.updateMatrixWorld(true);const identity=new Matrix4().elements;
 if([root,m].some(o=>o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)))return false;
 const box=new Box3().setFromObject(root);return [...box.min.toArray(),...box.max.toArray()].every((v,i)=>Math.abs(v-expected.bounds[i])<.0001);
}
export type GearVisualStatus=HeroStatus|'none';
/** Transport I must never mark an already mounted II absent. An authored base
 * still mounted during a II pack outage is truthful, not a simulated II. */
export function gearVisualStatus(owned:boolean,improved:boolean,actual:string|undefined,base?:HeroStatus,pack?:HeroStatus):GearVisualStatus{
 if(!owned)return 'none';
 if(actual&&actual!=='none')return 'blender';
 if(base==='blender'||improved&&pack==='blender'||base==='chargement'||improved&&pack==='chargement')return 'chargement';
 if(!base||base==='attente'||improved&&(!pack||pack==='attente'))return 'attente';
 return 'indisponible';
}
/** Pause is derived from real presentation only, not from tool availability for gameplay. */
export function gearPauseStatus(kind:BaseGear,owned:boolean,improved:boolean,actual:string|undefined,status:GearVisualStatus|undefined){
 if(!owned)return {text:'',retry:false};
 const label=kind==='pic'?(improved?'Pic II':'Pic de carrier'):(improved?'Veste II':'Cape doublée');
 const base=kind==='pic'?'Pic I':'Cape I';
 const state=status==='blender'?(improved&&actual==='base'?base+' Blender provisoire':'Blender'):status==='indisponible'?'indisponible (à recharger)':status==='chargement'?'chargement':'en attente';
 return {text:' — '+label+' · '+state,retry:status==='indisponible'};
}
