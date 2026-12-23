import {footInteraction,atSea} from './world.ts';
import {presentationCloches,type ClochesSession} from './cloches-session.ts';
/** Ne pas avancer le temps ou piloter dans une embarcation invisible. */
export function canotAssetBarrier(session:ClochesSession,ready:boolean){
 return !ready&&(session.excursion?session.excursion.nav.mode==='sailing':atSea(session.world));
}
/** Le modèle absent ne bloque pas la rive, seulement le vrai geste de départ. */
export function canotEmbarkBarrier(session:ClochesSession,ready:boolean){
 if(ready)return false;
 const trip=presentationCloches(session);
 return trip?!trip.atSea&&trip.action:!atSea(session.world)&&footInteraction(session.world).kind==='boat';
}
