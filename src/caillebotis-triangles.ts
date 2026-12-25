import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {triangle} from './jonctions.ts';
import {triangleBaseAngle} from './construction-formes-ui.ts';
import type {AtelierPart} from './ateliers-blender.ts';

const contract={Caillebotis45:216,Caillebotis90:180,Caillebotis135:156} as const;
type Name=keyof typeof contract;
export type TrianglePack=Record<Name,AtelierPart>;
type Variant={part:AtelierPart;scale:[number,number,number]};
const near=(x:number,y:number,tol=1e-5)=>Number.isFinite(x)&&Math.abs(x-y)<tol;

/** Le pack est indivisible : vrais UV, pigment commun, pivots et contours de Blender. */
export function selectTrianglePack(scene:T.Object3D):TrianglePack|null{
  if(scene.children.length!==3)return null;
  scene.updateWorldMatrix(true,true);
  const parts={} as TrianglePack,identity=new T.Matrix4().elements;
  let common:T.MeshStandardMaterial|undefined;
  for(const name of Object.keys(contract) as Name[]){
    const matches=scene.children.filter(n=>n.name===name),m=matches[0];
    if(matches.length!==1||!(m instanceof T.Mesh)||m.children.length||m instanceof T.SkinnedMesh||m instanceof T.InstancedMesh||
      !m.matrixWorld.elements.every((v,i)=>near(v,identity[i]))||m.morphTargetInfluences?.length)return null;
    const g=m.geometry as T.BufferGeometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!(mat instanceof T.MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||common&&common!==mat||
      !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
      (g.index?.count??p.count)!==3*contract[name])return null;
    const {demi:d,largeur:l}=triangle(Number(name.slice('Caillebotis'.length)));
    g.computeBoundingBox();const b=g.boundingBox;
    if(!b||!b.min.toArray().every((v,i)=>near(v,[-l,-.15,-d][i]))||!b.max.toArray().every((v,i)=>near(v,[l,.1124,d][i])))return null;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      if(!Number.isFinite(x+z+p.getY(i))||Math.abs(x)>l*(z+d)/(2*d)+1e-6)return null;
    }
    common=mat;parts[name]=m as AtelierPart;
  }
  return parts;
}
export async function makeTrianglePack(url:string){
  const {scene,animations}=await new GLTFLoader().loadAsync(url),model=selectTrianglePack(scene);
  if(!model||animations.length){releaseStaticModel(scene);throw Error('Caillebotis Blender : pièces, pivots ou pigments hors contrat.');}
  let disposed=false;
  return {model,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
/** L'angle du carnet ne change jamais. Seul le placement de l'instance varie :
 * échelle X/Z positive pour conserver précisément le contour analytique, Y inchangé.
 * Les lattes, UV, normales et géométries demeurent ceux du fichier Blender. */
export function triangleVariant(pack:TrianglePack|undefined,angle:number):Variant|undefined{
  const base=triangleBaseAngle(angle);
  if(!pack||base===undefined)return;
  const src=triangle(base),dst=triangle(angle),part=pack[`Caillebotis${base}`];
  return {part,scale:[dst.largeur/src.largeur,1,dst.demi/src.demi]};
}
/** Le clone conserve sa vraie géométrie ; aucun substitut, même pour l'aperçu. */
export function mountTriangle(root:T.Group,current:T.Mesh|undefined,variant:Variant|undefined,ghost?:T.Material){
  if(current&&(!variant||current.geometry!==variant.part.geometry||current.name!==variant.part.name)){
    root.remove(current);current=undefined;
  }
  if(!variant)return;
  if(!current){current=variant.part.clone();current.castShadow=current.receiveShadow=!ghost;root.add(current);}
  current.material=ghost??variant.part.material;
  current.scale.set(...variant.scale);current.visible=true;
  return current;
}
