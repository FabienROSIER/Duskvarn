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
type GearUiState={owned:boolean;improved:boolean;actual?:string;status?:string};
export type GearUiContext={pic:GearUiState;cape:GearUiState;inactive:boolean};
/** Le moteur reste seul responsable du blocage et du coût. Les outils et vêtements
 * acquis sont distingués de leur modèle complet effectivement monté. */
export function axeUiRecipeLabel(id:string,why:string,view:ReturnType<typeof axeUiPresentation>,gear?:GearUiContext){
 if(why!=='Équipé')return why;
 if(['axe','lame','axe2'].includes(id))return view.equippedRecipe===id?why:'Acquis';
 if(!gear)return why;
 const kind=id==='pic'||id==='pick2'?'pic':id==='cape'||id==='jacket2'?'cape':null;
 if(!kind)return why;
 const state=gear[kind],tierII=id==='pick2'||id==='jacket2';
 if(!state.owned||tierII!==state.improved||gear.inactive)return 'Acquis';
 const desired=state.improved?(kind==='pic'?'Pic':'Veste'):'base';
 if(state.status==='blender'&&state.actual===desired)return why;
 if(state.improved&&state.status==='blender'&&state.actual==='base')return 'Acquis · I provisoire';
 return state.status==='indisponible'?'Acquis · indisponible':'Acquis · chargement';
}
