import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectFours} from './fours-modele.ts';

/** Chargement seul ; le moteur décide où et quand monter les pièces, sans collision ajoutée. */
export async function makeFoursBlender(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectFours(scene);
  if(!model){releaseStaticModel(scene);throw Error('Fours : pivots, maillage ou atlas non conformes');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}
