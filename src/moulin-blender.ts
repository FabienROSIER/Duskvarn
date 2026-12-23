import {Mesh, type Object3D,type BufferGeometry,type MeshStandardMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
const parts={rotor:['RotorUnit',252],head:['HeadUnit',148],frame:['DriveFrameUnit',56],shaft:['DriveShaftUnit',120],pinion:['DrivePinionUnit',168],board:['RackBoardUnit',28]} as const;
type Unit=Mesh<BufferGeometry,MeshStandardMaterial>;
export type MoulinParts=Record<keyof typeof parts,Unit>;
export function selectMoulin(scene:Object3D):MoulinParts|null{
 const out:Partial<MoulinParts>={},found:Mesh[]=[];scene.updateWorldMatrix(true,true);
 scene.traverse(o=>{if(o instanceof Mesh)found.push(o);});
 if(found.length!==6)return null;
 for(const [key,[name,count]] of Object.entries(parts)){
  const matches=found.filter(o=>o.name===name);
  if(matches.length!==1)return null;
  const m=matches[0],g=m.geometry,mat=m.material as MeshStandardMaterial;
  const pos=g.getAttribute('position'),uv=g.getAttribute('uv'),nor=g.getAttribute('normal');
  if(Array.isArray(m.material)||!mat?.map||!pos||uv?.count!==pos.count||nor?.count!==pos.count||(g.index?.count??pos.count)!==3*count)return null;
  if(m.matrixWorld.elements.some((value,i)=>Math.abs(value-(i%5===0?1:0))>1e-5))return null;
  if(out.rotor&&mat!==out.rotor.material)return null;
  out[key as keyof MoulinParts]=m as Unit;
 }
 return out as MoulinParts;
}
export async function makeMoulinBlender(url:string){
 const {scene}=await new GLTFLoader().loadAsync(url),model=selectMoulin(scene);
 if(!model){releaseStaticModel(scene);throw Error('Moulin : atlas, maillages ou pivots hors contrat.');}
 let disposed=false;
 return {model,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
