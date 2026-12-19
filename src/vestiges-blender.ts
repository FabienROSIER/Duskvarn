import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectVestiges} from './vestiges-modele.ts';
export async function makeVestiges(url:string){
 const {scene}=await new GLTFLoader().loadAsync(url);
 const model=selectVestiges(scene);
 if(!model){releaseStaticModel(scene);throw Error('Vestiges : maillages non conformes');}
 model.material.vertexColors=true;
 return {model,dispose:()=>releaseStaticModel(scene)};
}
