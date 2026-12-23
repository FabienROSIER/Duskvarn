import {atSea,dist,type State} from './world.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
/** No invisible wall or door collision near the survivor. An actual Mur I mesh safely
 * represents the existing footprint of Mur II while its distinct appearance is unavailable. */
export function constructionAssetBarrier(s:State,ready:boolean,excursion:boolean,wallIReady=true){
  return !excursion&&!atSea(s)&&s.buildings.some(b=>legacyBuildingShore(b)===s.region&&dist(b,s.player)<=6&&
    (b.kind==='porte'&&!ready||b.kind==='mur'&&(b.braced?!ready&&!wallIReady:!wallIReady)));
}
