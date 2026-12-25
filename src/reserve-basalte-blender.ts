import {Mesh,MeshPhysicalMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
export const RESERVE_BASALTE_SHA256='041210b9e473e24e93d3324c72ca29b078e8459602cd66f7be87515d4fd25f1d';
export async function makeReserveBasalte(url:string){
  // Le modèle local exact reste visible; une réponse réseau différente ne peut
  // pas venir le remplacer. Authentification avant chargement/decode GLTF.
  const response=await fetch(url);if(!response.ok)throw Error('Réserve du Goulet : transport indisponible');
  const raw=await response.arrayBuffer();
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('');
  if(sha!==RESERVE_BASALTE_SHA256)throw Error('Réserve du Goulet : empreinte GLB invalide');
  const {scene}=await new GLTFLoader().parseAsync(raw,'');
  const model=scene.getObjectByName('ReserveBasalte');
  if(!(model instanceof Mesh)||!(model.material instanceof MeshPhysicalMaterial)||!model.material.map){
    releaseStaticModel(scene);
    throw Error('Réserve du Goulet : maillage texturé attendu');
  }
  return {model,dispose:()=>releaseStaticModel(scene)};
}
