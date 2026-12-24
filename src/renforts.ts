import {Mesh,Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

type Nom='Hache1'|'Hache2'|'Pic'|'Veste'|'Mur'|'Etabli'|'Jardin'|'Scierie';
export type Equiper=(parent:Object3D,nom:Nom|null)=>void;

// Un seul chargement par scène. Les clones partagent matériaux et géométries.
export function renforts(){
  let pack:Object3D|undefined,attente=false,ferme=false,reprise=0;
  const poses=new WeakMap<Object3D,Object3D>();
  const equiper:Equiper=(parent,nom)=>{
    const actuel=poses.get(parent);
    if(actuel?.name===nom)return;
    if(actuel){parent.remove(actuel);poses.delete(parent);}
    if(!nom||ferme)return;
    if(!pack){
      if(attente||Date.now()<reprise)return;
      attente=true;
      new GLTFLoader().load(new URL('./assets/renforts.glb',import.meta.url).href,({scene})=>{
        if(ferme)releaseStaticModel(scene);
        else {
          scene.traverse(o=>{
            if(o instanceof Mesh){o.material.metalness=.12;o.material.roughness=.68;}
          });
          pack=scene;
        }
      },undefined,()=>{attente=false;reprise=Date.now()+15000;});
      return;
    }
    const modele=pack.getObjectByName(nom);
    if(!(modele instanceof Mesh))return;
    const copie=modele.clone();
    copie.castShadow=copie.receiveShadow=true;
    parent.add(copie);poses.set(parent,copie);
  };
  return {equiper,dispose(){ferme=true;if(pack)releaseStaticModel(pack);}};
}
