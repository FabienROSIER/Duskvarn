import type {footInteraction,State} from './world.ts';
/** Presentation only; native interaction is the sole authority. */
export function doorActionIcon(foot:ReturnType<typeof footInteraction>|null){
 if(foot?.kind!=='porte')return '#act-hand';
 return foot.building.doorOpen===true
  ?foot.label==='Fermer'?'#act-door-close':'#act-hand'
  :foot.label==='Ouvrir'?'#act-door-open':'#act-hand';
}
export function doorCampIdentity(b:State['buildings'][number]){
 return b.doorOpen===true?{icon:'porte-ouverte',label:'Porte ouverte'}:{icon:'porte-fermee',label:'Porte fermée'};
}
