import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

const contract={
  Winch:{count:4014,min:[-1.410,-.150,-.809052],max:[1.410,3.210,1.638495]},
  Sail:{count:3984,min:[-1.170,-1.499650,-.045434],max:[1.170,.040986,.667626]},
  Cargo:{count:1464,min:[-.3965,.015,-.475],max:[.3965,.662,.475]},
} as const;
type Name=keyof typeof contract;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;

export async function makeWinch(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const meshes:T.Mesh[]=[];
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});
  function refuse():never{releaseStaticModel(scene);throw Error('Treuil : maillages, pivots ou atlas hors contrat.');}
  if(meshes.length!==3)refuse();
  const identity=new T.Matrix4().elements;
  const parts={} as Record<Name,Part>;
  for(const name of Object.keys(contract) as Name[]){
    const a=meshes.find(mesh=>mesh.name===name);
    if(!a||a instanceof T.SkinnedMesh||a instanceof T.InstancedMesh)refuse();
    const g=a.geometry as T.BufferGeometry,m=a.material;
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!(m instanceof T.MeshStandardMaterial)||!m.map||m.transparent||m.emissiveMap||
        m.emissive.r!==0||m.emissive.g!==0||m.emissive.b!==0||
        !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
        (g.index?.count??p.count)!==contract[name].count||
        a.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5))refuse();
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    const agrees=(values:number[],limits:readonly number[])=>values.every((v,i)=>Number.isFinite(v)&&Math.abs(v-limits[i])<1e-5);
    if(!agrees(min.toArray(),contract[name].min)||!agrees(max.toArray(),contract[name].max))refuse();
    parts[name]=a as Part;
  }
  if(parts.Winch.material!==parts.Sail.material||parts.Winch.material!==parts.Cargo.material)refuse();
  return {parts,dispose:()=>releaseStaticModel(scene)};
}
