import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

export type AtelierPart=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type PartName='WorkbenchII'|'Caillebotis';
export type AtelierPack=Record<PartName,AtelierPart>;
const measures={
  WorkbenchII:{tris:1932,min:[-1.053066,-.117949,-.500286],max:[1.142,1.321,.506778]},
  Caillebotis:{tris:456,min:[-.749,-.15,-.7335],max:[.749,.1124,.7335]},
} as const;

export function selectAtelierPack(scene:T.Object3D):AtelierPack|null{
  const parts:Partial<AtelierPack>={};let count=0,invalid=false;
  scene.updateWorldMatrix(true,true);
  const identity=new T.Matrix4().elements;
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh))return;
    count++;
    const name=o.name==='WorkbenchII'||o.name==='Caillebotis'?o.name:null;
    if(!name||parts[name]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
      !(o.material instanceof T.MeshStandardMaterial)||!o.material.map||
      !o.matrixWorld.elements.every((v,i)=>Number.isFinite(v)&&Math.abs(v-identity[i])<1e-5)){invalid=true;return;}
    const g=o.geometry,position=g.getAttribute('position'),normal=g.getAttribute('normal'),uv=g.getAttribute('uv'),wanted=measures[name];
    if(!position||normal?.count!==position.count||uv?.count!==position.count||
      (g.index?.count??position.count)!==3*wanted.tris){invalid=true;return;}
    g.computeBoundingBox();
    if(!g.boundingBox||!g.boundingBox.min.toArray().every((n:number,i:number)=>Number.isFinite(n)&&Math.abs(n-wanted.min[i])<.001)||
      !g.boundingBox.max.toArray().every((n:number,i:number)=>Number.isFinite(n)&&Math.abs(n-wanted.max[i])<.001)){invalid=true;return;}
    parts[name]=o as AtelierPart;
  });
  return !invalid&&count===2&&parts.WorkbenchII&&parts.Caillebotis&&parts.WorkbenchII.material===parts.Caillebotis.material?
    {WorkbenchII:parts.WorkbenchII,Caillebotis:parts.Caillebotis}:null;
}

export async function makeAteliers(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectAtelierPack(scene);
  if(!model){releaseStaticModel(scene);throw Error('Ateliers Blender : pièces, pivots, UV ou enveloppes non conformes');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}

