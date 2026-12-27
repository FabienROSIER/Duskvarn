import type {MeshStandardMaterial} from 'three';
import type {P,State} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';

export function firstChoiceShelterId(s:Pick<State,'choice'|'shelter'|'buildings'>):string|undefined{
  if(s.choice!=='toit')return undefined;
  let order=-1,found:string|undefined;
  for(const b of s.buildings){
    if(b.kind!=='toit'||b.roofPaid===true||b.x!==s.shelter.x||b.z!==s.shelter.z||b.a!==0)continue;
    // La voile du choix est gratuite. Une reconstruction payée peut reprendre
    // exactement cette position après démontage, sans hériter de son modèle.
    const n=Number(b.id.slice(5));
    if(n>order){order=n;found=b.id;}
  }
  return found;
}

const CLOSE_ROOF=1.70, CARRIER_ROOF_LIMIT=2.45;

export function roofVeiled(distance:number,mode:State['cameraMode']){
  return distance<CLOSE_ROOF&&mode!=='construction';
}

/** Seul le porteur au Goulet peut prolonger le voile historique : le rendu vérifie ensuite la toile. */
export function carrierRoofInReach(s:Pick<State,'region'|'cameraMode'|'carrelet'>,roof:P,distance:number){
  return distance>=CLOSE_ROOF&&distance<CARRIER_ROOF_LIMIT&&s.cameraMode!=='construction'&&
    s.region==='shoal'&&s.carrelet?.state.block.place==='held'&&legacyBuildingShore(roof)==='shoal';
}

export function makeRoofVeil(opaque:MeshStandardMaterial){
  const veil=opaque.clone();
  veil.transparent=true;veil.opacity=.31;veil.depthWrite=false;veil.forceSinglePass=true;
  return veil;
}
