import {atSea,type State} from './world.ts';
/** Ne pas lancer un geste terrestre devant un quai absent ; l'accostage marin vers la balise et le sol natifs reste une sortie sûre. */
export function quayRivageBlocked(s:State,gesture:string,ready:boolean,excursion=false){
  return !ready&&!excursion&&!atSea(s)&&s.region==='home'&&['sailcloth','choose','cargo','boat'].includes(gesture);
}
