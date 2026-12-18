import {BufferGeometry,Mesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

/** Vérifier tout le lot avant de remplacer les géométries partagées du jeu. */
export async function loadRivage(targets:Record<string,BufferGeometry>,closed:()=>boolean){
  const url=new URL('./assets/rivage.glb',import.meta.url);
  const {scene}=await new GLTFLoader().loadAsync(url.href);
  if(closed())return;
  const pairs=Object.entries(targets).map(([name,target])=>{
    const mesh=scene.getObjectByName(name);
    if(!(mesh instanceof Mesh)||!mesh.geometry.hasAttribute('color'))
      throw Error('Maillage du rivage manquant ou sans couleur : '+name);
    return {target,source:mesh.geometry};
  });
  for(const {target,source} of pairs){
    target.dispose();
    target.copy(source);
  }
}
