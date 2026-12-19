import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {selectWorkbench} from './etabli-modele.ts';

import {releaseStaticModel} from './detruire-maillage.ts';

export async function makeWorkbench(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectWorkbench(scene);
  if(!model){releaseStaticModel(scene);throw Error('Établi Blender : maillage, texture ou dimensions non conformes');}
  return {model,dispose:()=>releaseStaticModel(scene)};
}
