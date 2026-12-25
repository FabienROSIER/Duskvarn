import {desiredAxeUpgrade,effectiveAxeStatus} from './hero-upgrade-native.ts';

type AxeLevel='base'|'Hache1'|'Hache2';
export type AxeUiInput={armed:boolean;lame?:boolean;axe2?:boolean;actual?:string;baseStatus?:string;packStatus?:string;inactive?:boolean};
const labels={base:'Hache de base',Hache1:'Hache I',Hache2:'Hache II'} as const;
const recipes={base:'axe',Hache1:'lame',Hache2:'axe2'} as const;
const ranks={base:0,Hache1:1,Hache2:2} as const;
const isLevel=(actual?:string):actual is AxeLevel=>actual==='base'||actual==='Hache1'||actual==='Hache2';
/** Presentation seulement : propriété native et montage constaté sont distincts.
 * Ne jamais afficher un palier supérieur ou celui d'un ancien carnet. */
export function axeUiPresentation(input:AxeUiInput){
 const {armed,lame,axe2,actual,baseStatus,packStatus,inactive}=input;
 const desired=desiredAxeUpgrade(armed,lame,axe2);
 const owned=armed?desired??'base':'none';
 if(owned==='none')return {owned,mounted:'none' as const,badge:'',equippedRecipe:null,actionLabel:'Frapper',pauseText:!inactive&&baseStatus==='indisponible'?' — Hache · indisponible (à recharger)':''};
 const mounted=!inactive&&isLevel(actual)&&ranks[actual]<=ranks[owned]?actual:'none';
 const title=labels[owned];
 const equipped=mounted===owned;
 const badge=equipped&&owned!=='base'?(owned==='Hache1'?'I':'II'):'';
 let state:string,action:string;
 if(inactive){state='hors usage ici';action='Frapper';}
 else if(equipped){state='Blender, équipée';action='Frapper — '+title+' équipée';}
 else if(mounted!=='none'){
  const condition=packStatus==='indisponible'?'modèle amélioré indisponible (à recharger)':packStatus==='blender'?'montage en cours':'chargement du modèle amélioré';
  state=labels[mounted]+' Blender provisoire · '+condition;
  action='Frapper — '+title+' acquise, '+(mounted==='base'?'modèle de base provisoire':labels[mounted]+' provisoire');
 }else{
  const status=effectiveAxeStatus(baseStatus,packStatus,desired);
  state=status==='indisponible'?'modèle indisponible (à recharger)':status==='blender'?'montage en cours':'modèle en chargement';
  action='Frapper — '+title+' acquise, '+state;
 }
 return {owned,mounted,badge,equippedRecipe:equipped?recipes[owned]:null,actionLabel:action,pauseText:' — '+title+' · acquise · '+state};
}
/** Le moteur reste seul responsable du blocage et du coût. Seulement le libellé
 * historique de propriété des trois recettes de hache est précisé. */
export function axeUiRecipeLabel(id:string,why:string,view:ReturnType<typeof axeUiPresentation>){
 return why==='Équipé'&&['axe','lame','axe2'].includes(id)&&view.equippedRecipe!==id?'Acquis':why;
}
