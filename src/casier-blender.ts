import {Box3,Matrix4,Mesh,MeshStandardMaterial,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

export async function makeCrate(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const parts:Mesh[]=[];
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{if(o instanceof Mesh)parts.push(o);});
  const m=parts[0], e=new Matrix4().elements;
  if(parts.length===1&&m.name==='RetreatCrate'&&m.material instanceof MeshStandardMaterial&&m.material.map
    &&m.geometry.hasAttribute('uv')&&m.matrixWorld.elements.every((v,i)=>Math.abs(v-e[i])<1e-5)){
    const b=new Box3().setFromObject(m), span=b.getSize(new Vector3());
    if(span.x>1.10&&span.x<1.14&&span.z>.75&&span.z<.80&&span.y>.60&&span.y<.65&&Math.abs(b.min.y)<.03)
      return {model:m as Mesh<import('three').BufferGeometry,MeshStandardMaterial>,dispose:()=>releaseStaticModel(scene)};
  }
  releaseStaticModel(scene);
  throw new Error('Casier Blender : géométrie ou atlas non conforme');
}
