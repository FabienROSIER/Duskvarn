import {atSea,dist,type State} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
/** No invisible wall or door collision near the survivor. An actual Mur I mesh safely
 * represents the existing footprint of Mur II while its distinct appearance is unavailable. */
export function constructionAssetBarrier(s:State,ready:boolean,excursion:boolean,wallIReady=true){
  return !excursion&&!atSea(s)&&s.buildings.some(b=>legacyBuildingShore(b)===s.region&&dist(b,s.player)<=6&&
    (b.kind==='porte'&&!ready||b.kind==='mur'&&(b.braced?!ready&&!wallIReady:!wallIReady)));
}

/** The native production sites keep their footprint; no invisible workstation at hand. */
export function productionAssetBarrier(s:State,ready:{jardin:boolean;scierie:boolean;feu?:boolean},excursion:boolean){
  return !excursion&&!atSea(s)&&s.buildings.some(b=>legacyBuildingShore(b)===s.region&&dist(b,s.player)<=6&&
    (b.kind==='jardin'&&!ready.jardin||b.kind==='scierie'&&!ready.scierie||b.kind==='feu'&&ready.feu===false));
}
