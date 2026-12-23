import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {selectTether} from './tether-goulet-modele.ts';
export async function makeCableTether(url:string){const {scene}=await new GLTFLoader().loadAsync(url),model=selectTether(scene);if(!model){releaseStaticModel(scene);throw Error('Câble Goulet : segment, UV, atlas ou gabarit non conforme');}return {model,dispose:()=>releaseStaticModel(scene)};}
