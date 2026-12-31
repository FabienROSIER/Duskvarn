/** Typed native Dent-only travel selection and action, without any persistence
 * permission, owner or renderer. A Massif adventure has its own travel cut. */
import type {ExpeditionSession} from './expedition-session.ts';
import {interactNativeDent,nativeDentDockTarget,nativeDentPassage} from './expedition-dent.ts';
import {presentationNativeAlpineOrdinary} from './alpine-ordinary-projection.ts';

export type NativeDentTravel='return-goulet'|'enter-dent';
export function selectedNativeDentTravel(s:ExpeditionSession):NativeDentTravel|null{
 if(!s.dent||s.massif||s.massifCamp||s.massifChantier)return null;
 if(nativeDentDockTarget(s)==='goulet')return 'return-goulet';
 if(presentationNativeAlpineOrdinary(s)&&nativeDentPassage(s))return 'enter-dent';
 return null;
}
export function applySelectedNativeDentTravel(s:ExpeditionSession,command:NativeDentTravel):{ok:boolean;why:string}{
 if((command!=='return-goulet'&&command!=='enter-dent')||selectedNativeDentTravel(s)!==command)return {ok:false,why:'Passage ou mouillage indisponible.'};
 return interactNativeDent(s);
}
