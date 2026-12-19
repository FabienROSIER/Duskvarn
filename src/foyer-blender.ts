import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

export async function makeHearth(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const meshes:T.Mesh[]=[];
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o);});
  function refuse():never{releaseStaticModel(scene);throw Error('Foyer : géométrie ou atlas hors contrat.');}
  const a=meshes[0];
  if(meshes.length!==1||a.name!=='Hearth'||a instanceof T.SkinnedMesh||a instanceof T.InstancedMesh)refuse();
  const g=a.geometry as T.BufferGeometry,m=a.material;
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  const identity=new T.Matrix4().elements;
  if(!(m instanceof T.MeshStandardMaterial)||!m.map||m.emissiveMap||
      m.emissive.r!==0||m.emissive.g!==0||m.emissive.b!==0||
      !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
      a.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5))refuse();
  const count=(g.index?.count??p.count)/3;
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  const lo=[-.785876,-.099076,-.795274],hi=[.808658,.377535,.795274];
  if(!Number.isInteger(count)||count<=0||count>668||
      !min.toArray().every((v,i)=>Number.isFinite(v)&&v>=lo[i])||!max.toArray().every((v,i)=>Number.isFinite(v)&&v<=hi[i])||
      max.x-min.x<1.50||max.z-min.z<1.50||min.y>-.07||max.y<.34)refuse();
  const base=a as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  base.material.flatShading=true;
  return {base,dispose:()=>releaseStaticModel(scene)};
}
