import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {makeRoofVeil} from './toit-modele.ts';

const contract={
  Frame:{count:4260,min:[-1.827846,-.230,-1.338724],max:[1.838952,2.518263,1.34],side:T.FrontSide},
  Cloth:{count:756,min:[-1.850,1.901646,-1.340],max:[1.850,2.490,1.340],side:T.DoubleSide},
} as const;
const recoveredContract={
  Frame:{count:1632,min:[-1.813673,-.234012,.873694],max:[1.813686,2.626977,1.924099],side:T.FrontSide},
  Cloth:{count:720,min:[-1.180,2.541,.950],max:[1.180,2.620,2.220],side:T.DoubleSide},
} as const;
type Name=keyof typeof contract;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;

export async function makeShelter(url:string,recovered=false){
  const expected=recovered?recoveredContract:contract;
  const {scene}=await new GLTFLoader().loadAsync(url);
  const meshes:T.Mesh[]=[];
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});
  function refuse():never{releaseStaticModel(scene);throw Error('Abri : emprise, pivot ou atlas hors contrat.');}
  if(meshes.length!==2)refuse();
  const identity=new T.Matrix4().elements,parts={} as Record<Name,Part>;
  for(const name of Object.keys(expected) as Name[]){
    const part=meshes.find(mesh=>mesh.name===name),c=expected[name];
    if(!part||part instanceof T.SkinnedMesh||part instanceof T.InstancedMesh)refuse();
    const g=part.geometry as T.BufferGeometry,m=part.material;
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!(m instanceof T.MeshStandardMaterial)||!m.map||m.transparent||m.side!==c.side||
        m.emissiveMap||m.emissive.r!==0||m.emissive.g!==0||m.emissive.b!==0||
        !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
        (g.index?.count??p.count)!==c.count||
        part.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5))refuse();
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    const agrees=(values:number[],limits:readonly number[])=>values.every((v,i)=>Number.isFinite(v)&&Math.abs(v-limits[i])<1e-5);
    if(!agrees(min.toArray(),c.min)||!agrees(max.toArray(),c.max))refuse();
    parts[name]=part as Part;
  }
  const veil=makeRoofVeil(parts.Cloth.material);
  return {parts,veil,dispose(){veil.dispose();releaseStaticModel(scene);}};
}
