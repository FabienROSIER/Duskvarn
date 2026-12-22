import {activeLisiere,dist,type P,type State} from './world.ts';

const clamp=(v:number,min=0,max=1)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):min;
const PINCE_SECONDS=.28;

/** Uniquement une barrière de présentation, pas un état du monde.
 * 4,5 m de signal natif + 0,5 m de marge avant le prochain pas (7,3 m/s au sprint).
 * 0,02 s couvrent aussi le retour visible d'un répit >10 s au prochain pas.
 */
export function lisiereAssetBarrier(s:State,ready:boolean,excursion:boolean){
  if(ready||excursion)return false;
  const site=activeLisiere(s);
  return !!site&&dist(s.player,site)<=5&&(s.lisiere?.rest??0)<=10.02;
}

/** Lecture de l'état réel. Ne touche jamais les compteurs ou la cadence native. */
export function createLisierePose(){
  let owner:State|undefined,key='',last=0,pince=0;
  return (s:State,site:P|null,visible:boolean,dt:number,reduced:boolean)=>{
    const siteKey=site?site.x+':'+site.z:'';
    const current=s.lisiereImpact??0;
    if(!visible||!site||owner!==s||siteKey!==key||current<last){
      owner=visible&&site?s:undefined;key=siteKey;last=current;pince=0;
    }else{
      pince=current>last?PINCE_SECONDS:Math.max(0,pince-clamp(dt,0,1));
      last=current;
    }
    const alert=visible&&site?clamp((s.lisiere?.warning??0)/1.35):0;
    return {alert,pinch:reduced?Number(pince>0):clamp(pince/PINCE_SECONDS)};
  };
}

/** Le bouquet est ancré exactement au site natif. Aucun déplacement de la ressource :
 * rabattre seulement sa hauteur rend la collerette lisible, le même bouquet reste en place.
 */
export function lisiereReedHeight(resource:string|undefined,node:P,visibleSite:P|null){
  return resource==='reeds'&&visibleSite&&node.x===visibleSite.x&&node.z===visibleSite.z ? .27 : 1;
}
