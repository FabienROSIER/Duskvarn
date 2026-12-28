/** Typed native travel selection and action only. No owner, codec binding,
 * storage, asset, identity, callback or persistence authority lives here. */
import type {ExpeditionSession} from './expedition-session.ts';
import {interactNativeMassif,nativeMassifDockTarget,nativeMassifPassage} from './expedition-massif.ts';
import {interactNativeDent,nativeDentDockTarget,nativeDentPassage} from './expedition-dent.ts';
import {presentationNativeAlpineOrdinary} from './alpine-ordinary-projection.ts';
export type NativeMassifTravel='dock-massif'|'dock-dent'|'enter-massif'|'return-goulet'|'enter-dent';
export function selectedNativeMassifTravel(s:ExpeditionSession):NativeMassifTravel|null{
 if(!s.massif||!s.dent)return null;
 if(s.massif.trip){const target=nativeMassifDockTarget(s);return target==='massif'?'dock-massif':target==='dent'?'dock-dent':null;}
 if(nativeMassifPassage(s))return 'enter-massif';
 if(nativeDentDockTarget(s)==='goulet')return 'return-goulet';
 if(presentationNativeAlpineOrdinary(s)&&nativeDentPassage(s))return 'enter-dent';
 return null;
}
export function applySelectedNativeMassifTravel(s:ExpeditionSession,command:NativeMassifTravel):{ok:boolean;why:string}{
 if(selectedNativeMassifTravel(s)!==command)return {ok:false,why:'Passage ou mouillage indisponible.'};
 switch(command){
  case 'dock-massif':case 'dock-dent':case 'enter-massif':return interactNativeMassif(s);
  case 'return-goulet':case 'enter-dent':return interactNativeDent(s);
  default:return {ok:false,why:'Passage ou mouillage indisponible.'};
 }
}
