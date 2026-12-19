import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectRivageResources} from './ressources-rivage-modele.ts';
export async function makeRivageResources(url:string){
 const {scene}=await new GLTFLoader().loadAsync(url);
 const model=selectRivageResources(scene);
 if(!model){releaseStaticModel(scene);throw Error('Ressources du rivage : maillages non conformes');}
 model.material.vertexColors=true;
 return {model,dispose:()=>releaseStaticModel(scene)};
}
