import {Mesh,MeshStandardMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

export async function makeReserveBasalte(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=scene.getObjectByName('ReserveBasalte');
  if(!(model instanceof Mesh)||!(model.material instanceof MeshStandardMaterial)||!model.material.map){
    releaseStaticModel(scene);
    throw Error('Réserve du Goulet : maillage texturé attendu');
  }
  return {model,dispose:()=>releaseStaticModel(scene)};
}
