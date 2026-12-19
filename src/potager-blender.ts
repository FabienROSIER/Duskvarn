import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectGarden} from './potager-modele.ts';

export async function makeGarden(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectGarden(scene);
  if(!model){releaseStaticModel(scene);throw Error('Potager Blender : maillage, texture ou dimensions non conformes');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}
