import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectStations} from './stations-modele.ts';

export async function makeCableStations(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectStations(scene);
  if(!model){releaseStaticModel(scene);throw Error('Stations du Goulet : pivots, maillage ou atlas non conformes');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}
