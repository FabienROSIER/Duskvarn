import {atSea,boatPose,dist,voyageStatus,type State} from './world.ts';
import {BERTH_RANGE} from './navigation.ts';
/** Ne pas lancer un geste terrestre devant un quai absent ; l'accostage marin vers la balise et le sol natifs reste une sortie sûre. */
export function quayRivageBlocked(s:State,gesture:string,ready:boolean,excursion=false){
  return !ready&&!excursion&&!atSea(s)&&s.region==='home'&&['sailcloth','choose','cargo','boat'].includes(gesture);
}

/** Le cap de voyage peut viser une bouée même lorsque le retour au quai actuel est autorisé. */
export function nearReturnQuay(s:State,v=voyageStatus(s)){
  return v.atSea&&['return','dock'].includes(v.action)&&dist(boatPose(s),s.chart.docks.home.berth)<=BERTH_RANGE;
}
