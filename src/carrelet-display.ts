import {atSea,type State} from './world.ts';
import type {CounterweightAction} from './contrepoids.ts';
export type CarreletAssets=Readonly<{rack:boolean;weight:boolean}>;
export type CarreletAction=CounterweightAction|'release-fish';
/** Ne concerne que le geste désigné, jamais les autres activités de la rive. */
export function carreletAssetBlocked(s:State,action:CarreletAction,assets:CarreletAssets){
  if(atSea(s)||s.region!=='shoal')return false;
  if(action==='install')return !assets.rack||!assets.weight;
  if(action==='lower-net'||action==='raise-net'||action==='release-fish')return !assets.rack;
  if(action==='brake'||action==='resume')return s.carrelet?.state.block.place==='descending'&&!assets.weight;
  return !assets.weight;
}
/** Une reprise en portage exige la vraie pierre ; aucune marche à charge invisible. */
export function carreletHeldBarrier(s:State,weightReady:boolean,excursion:boolean){
  return !excursion&&!atSea(s)&&s.region==='shoal'&&s.carrelet?.state.block.place==='held'&&!weightReady;
}
