/** Advice is read-only and optional. It cannot change a helm, action availability or destination. */
import {advisory,type AdviceContext} from '../experiments/aide-accostage-110-lab/advice.mjs';
import type {NavigationState} from './navigation.ts';
export type ApproachOptions={enabled:boolean;active:boolean;touch:boolean;cold:boolean;rock:boolean;nativeReady:boolean};
export type ApproachHint={kind:'prepare'|'brake'|'blocked'|'pivot'|'away'|'creep';text:string;bearing:boolean};
export function approachHint(context:AdviceContext|null,state:NavigationState,o:ApproachOptions):ApproachHint|null{
 if(!o.enabled||!o.active||o.cold||o.rock||o.nativeReady||!context||state.mode!=='sailing')return null;
 const a=advisory(context,state,true),release=o.touch?'relâche le manche':'relâche les touches';
 if(a.status==='blocked')return {kind:'blocked',text:'Passage direct obstrué · contourne',bearing:false};
 if(a.status!=='approach')return null;
 if(a.brake==='now')return {kind:'brake',text:'Ralentis · '+release,bearing:true};
 if(a.brake==='prepare')return {kind:'prepare',text:'Quai proche · '+release+' bientôt',bearing:true};
 if(a.gap>10)return null;
 if(a.movingAway)return {kind:'away',text:'Tu t’éloignes · '+release,bearing:true};
 // The native controls always send steer=-horizontal, regardless of camera azimuth.
 if(Math.abs(state.speed)<=.9&&Math.abs(a.relative.bearing)>.32&&a.entry===null){const turn=a.relative.bowTurn;
  if(turn==='either')return {kind:'pivot',text:'Pivote en demi-tour',bearing:true};
  if(turn==='right')return {kind:'pivot',text:'Pivote · '+(o.touch?'manche à gauche':'Q ou ←'),bearing:true};
  if(turn==='left')return {kind:'pivot',text:'Pivote · '+(o.touch?'manche à droite':'D ou →'),bearing:true};
 }
 if(a.movement==='stopped'&&a.gap<=6&&Math.abs(a.relative.bearing)<=.32)return {kind:'creep',text:o.touch?'Rame doucement · petit appui':'Rame par petites pressions',bearing:true};
 return null;
}
