import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectQuay} from './quai-rivage-modele.ts';

export async function makeQuay(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectQuay(scene);
  if(!model){releaseStaticModel(scene);throw Error('Quai de départ : modules ou atlas hors contrat');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}
