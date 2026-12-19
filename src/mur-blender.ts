import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

export async function makeWall(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const meshes:T.Mesh[]=[];
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});
  function refuse():never{releaseStaticModel(scene);throw Error('Mur : pivot, maillage ou atlas hors contrat.');}
  const wall=meshes[0];
  if(meshes.length!==1||wall.name!=='Wall'||wall instanceof T.SkinnedMesh||wall instanceof T.InstancedMesh)refuse();
  const g=wall.geometry as T.BufferGeometry,m=wall.material;
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  const identity=new T.Matrix4().elements;
  if(!(m instanceof T.MeshStandardMaterial)||!m.map||m.transparent||m.emissiveMap||
      m.emissive.r!==0||m.emissive.g!==0||m.emissive.b!==0||
      !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
      (g.index?.count??p.count)!==4962||
      wall.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5))refuse();
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  const lo=[-1.385,-.22,-.195],hi=[1.385,2.23,.265];
  if(!min.toArray().every((v,i)=>Number.isFinite(v)&&Math.abs(v-lo[i])<1e-5)||
     !max.toArray().every((v,i)=>Number.isFinite(v)&&Math.abs(v-hi[i])<1e-5))refuse();
  const panel=wall as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  return {panel,dispose:()=>releaseStaticModel(scene)};
}
