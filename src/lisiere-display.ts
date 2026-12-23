import {PATELLE_TERRITORY} from './patelle.ts';
import {activeLisiere,atSea,worldPatelleSite,dist,type P,type State} from './world.ts';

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

/** Le refuge rocheux GLB est distinct du relief. Le socle natif est testé
 * à moins de 5m (+ longueur du pas) et le couvert réel à 1,58m. */
export function refugeAssetBarrier(s:State,ready:boolean,excursion:boolean):boolean{
 return !ready&&!excursion&&!atSea(s)&&s.region==='home'&&dist(s.player,s.shelter)<=7;
}

/** Les ruines ont des obstacles jusqu'à 2,7m et une lecture à 3,3m.
 * Rayon 6m : garde également toute frappe locale pouvant croiser leur emprise. */
export function vestigesAssetBarrier(s:State,ready:boolean,excursion:boolean):boolean{
 return !ready&&!excursion&&!atSea(s)&&s.region==='home'&&dist(s.player,s.ruins)<=6;
}

/** Le Fend-Sel natif avertit à 3,5 m, frappe à moins de 1,23 m ; le héros
 * peut frapper à 2,7m. Garde locale 5m, avant un pas relatif max .254m. */
export function fendAssetBarrier(s:State,ready:boolean,excursion:boolean):boolean{
  return !ready&&!excursion&&!atSea(s)&&s.region==='home'&&!!s.enemy&&s.enemy.hp>0&&dist(s.player,s.enemy)<=5;
}

/** Marge avant le pas natif (7,3 m/s, 0,25 s max moteur ; boucle UI 1/60s).
 * Le pied reste solide même vaincu ; le pare-vent ne doit pas être étudié invisible. */
export function patelleAssetBarrier(s:State,ready:boolean,relicReady:boolean,excursion:boolean):'patelle'|'vestige'|null{
  if(excursion||s.region!=='shoal'||!s.shoalVisited||atSea(s))return null;
  const site=worldPatelleSite(s);
  if(!ready&&dist(s.player,site.origin)<=PATELLE_TERRITORY+1)return 'patelle';
  if(!relicReady&&!s.shoalWindKnown&&dist(s.player,site.relic)<=2.5)return 'vestige';
  return null;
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
