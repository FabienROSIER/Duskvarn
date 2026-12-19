import type {MeshStandardMaterial} from 'three';
import type {State} from './world.ts';

export function firstChoiceShelterId(s:Pick<State,'choice'|'shelter'|'buildings'>):string|undefined{
  if(s.choice!=='toit')return undefined;
  let order=-1,found:string|undefined;
  for(const b of s.buildings){
    if(b.kind!=='toit'||b.x!==s.shelter.x||b.z!==s.shelter.z||b.a!==0)continue;
    // Le choix ajoute un ID monotone à l'emplacement exact ; une pose ultérieure là est refusée.
    const n=Number(b.id.slice(5));
    if(n>order){order=n;found=b.id;}
  }
  return found;
}

export function roofVeiled(distance:number,mode:State['cameraMode']){
  return distance<1.70&&mode!=='construction';
}

export function makeRoofVeil(opaque:MeshStandardMaterial){
  const veil=opaque.clone();
  veil.transparent=true;veil.opacity=.31;veil.depthWrite=false;veil.forceSinglePass=true;
  return veil;
}
