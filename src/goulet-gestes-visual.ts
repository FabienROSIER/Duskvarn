import * as T from 'three';
import {aiguillesService} from './aiguilles.ts';
import {DIGUE_MANIVELLE,VEILLEMER_CORDAGE} from './aulnaie.ts';
import {shoalWorldHeight} from './shoal.ts';
import type {State} from './world.ts';
import type {GouletGestesModel} from './goulet-gestes-blender.ts';
/** Scene in Goulet-local coordinates; only borrowed render meshes change. */
export function makeGouletGestesVisual(seed:number){
 const group=new T.Group();group.name='Goulet · repères de gestes';
 const stand=(name:string,x:number,z:number)=>{const g=new T.Group();g.name=name;g.position.set(x,shoalWorldHeight(seed,x,z),z);group.add(g);return g;};
 const site=aiguillesService(seed),lever=stand('levier-aiguilles',site.leverModel.x,site.leverModel.z),manivelle=stand('manivelle-aulnaie',DIGUE_MANIVELLE.x,DIGUE_MANIVELLE.z),
  west=stand('borne-aulnaie-ouest',-15,33),east=stand('borne-aulnaie-est',15,35),cord=stand('cordage-veillemer',VEILLEMER_CORDAGE.x,VEILLEMER_CORDAGE.z);
 const hinge=new T.Group();hinge.name='charniere-levier-aiguilles';hinge.position.set(0,.72,.10);lever.add(hinge);
 let attached:GouletGestesModel|undefined;const borrowed:T.Mesh[]=[];
 function detachBlender(){for(const mesh of borrowed)mesh.removeFromParent();borrowed.length=0;attached=undefined;}
 function useBlender(model:GouletGestesModel){
  if(attached===model)return true;detachBlender();
  const part=(key:keyof GouletGestesModel,parent:T.Group)=>{const source=model[key],m=new T.Mesh(source.geometry,source.material);m.name=key;m.receiveShadow=true;parent.add(m);borrowed.push(m);};
  part('AiguillesLevierSocle',lever);part('AiguillesLevierPoignee',hinge);part('AulnaieManivelle',manivelle);part('AulnaieBorne',west);part('AulnaieBorne',east);part('VeillemerCordage',cord);
  attached=model;return true;
 }
 function sync(s:Pick<State,'aiguillesServiceOpen'|'veillemerPassage'|'veillemerPonton'>){
  hinge.rotation.z=s.aiguillesServiceOpen?Math.PI:0;cord.visible=!s.veillemerPassage&&!s.veillemerPonton;
  return {levier:s.aiguillesServiceOpen?'bas':'haut',cordage:cord.visible?'present':'absent'};
 }
 function dispose(){detachBlender();group.clear();group.removeFromParent();}
 sync({});return {group,sync,useBlender,detachBlender,dispose,modele:()=>attached?'blender':'attente'};
}
