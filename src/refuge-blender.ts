import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectRefuge} from './refuge-modele.ts';

export async function makeRockRefuge(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectRefuge(scene);
  if(!model){releaseStaticModel(scene);throw Error('Refuge sous roche : maillage, abri ou atlas hors contrat');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}
