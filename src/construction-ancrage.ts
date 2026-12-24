import type {JointAnchor} from './jonctions.ts';
/** Report the result of the native winner, never infer from mode or coordinate delta. */
export function anchorFeedback(linked:boolean,anchor:JointAnchor|undefined,valid:boolean){
 if(!linked)return {state:'libre',label:''};
 if(!anchor)return {state:'aucun',label:'Lié — aucun ancrage'};
 const label=anchor.ids.map(id=>'n° '+id.slice(5)).join(' + ');
 return {state:valid?'confirme':'refuse',label:(valid?'Ancrage confirmé':'Ancrage détecté · pose refusée')+' · '+anchor.kind+' '+label};
}
