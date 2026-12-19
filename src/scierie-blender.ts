import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectSawmill} from './scierie-modele.ts';

export async function makeSawmill(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model=selectSawmill(scene);
  if(!model){releaseStaticModel(scene);throw Error('Scierie Blender : maillage, texture, dimensions ou pivots non conformes');}
  const {base,blade,stack,stackFloor}=model;
  const parts={base,blade,stack};
  return {model:parts,stackFloor,dispose:()=>releaseStaticModel(scene)};
}
