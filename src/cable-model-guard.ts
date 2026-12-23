import {atSea,constructionFromCable,worldCableRoute,worldCableStatus,worldCarreletStatus,type State,type Build,type P,type useCable,type useCarrelet} from './world.ts';
/** Garde de présentation uniquement. Les règles et mutations natives restent uniques. */
export const cableCommandBlocked=(s:State,ready:boolean,kind:Parameters<typeof useCable>[1]['kind'])=>!ready&&worldCableStatus(s).actions.includes(kind);
export const heavyCableCommandBlocked=(s:State,ready:boolean,kind:Parameters<typeof useCarrelet>[1])=>!ready&&worldCarreletStatus(s)?.haul?.action===kind;
export const cableBuildBlocked=(s:State,ready:boolean,kind:Build,p:P)=>!ready&&constructionFromCable(s,kind,p)>0;
/** Un ancien transit NON freiné près de la ligne doit conserver son instant tant que le modèle manque.
 * Hors écran (autre rive, en mer, excursion ou plus de 30 m de la ligne) les horloges restent natives. */
export function cableTransitBlocked(s:State,ready:boolean,excursion=false,weightReady=true){
 if(excursion||atSea(s)||s.region!=='shoal')return false;
 const c=s.cable,heavy=worldCarreletStatus(s),moving=!!c&&(c.phase==='descente'||c.phase==='retour')&&!c.braked||!!heavy&&(heavy.phase==='descending'||heavy.returning)&&!heavy.braked;
 const weightDescending=!!heavy&&heavy.phase==='descending'&&!heavy.braked;
 if(!moving||ready&&(!weightDescending||weightReady))return false;
 const {source:a,receiver:b}=worldCableRoute(s),dx=b.x-a.x,dz=b.z-a.z;
 const t=Math.max(0,Math.min(1,((s.player.x-a.x)*dx+(s.player.z-a.z)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(s.player.x-a.x-t*dx,s.player.z-a.z-t*dz)<=30;
}
