/** Pure one-shot consent ticket. Only a real native passage and frozen source can be selected. */
import {nativeDentPassage} from './expedition-dent.ts';
import {saveExpedition} from './expedition-save.ts';
import type {ExpeditionSession} from './expedition-session.ts';
type Source={session:ExpeditionSession};
export function openDentSelection<T extends Source>(source:T,active:()=>T|null,ready:()=>boolean){
 try{
  if(active()!==source||!ready()||source.session.dent||!nativeDentPassage(source.session))return null;
  const raw=saveExpedition(source.session);let phase:'offered'|'working'|'invalid'='offered';
  const current=()=>{try{return phase!=='invalid'&&active()===source&&ready()&&nativeDentPassage(source.session)&&saveExpedition(source.session)===raw;}catch{return false;}};
  return {source,current,locked:()=>phase==='working',
   confirm(explicit:boolean){if(explicit!==true||phase!=='offered'||!current())return false;phase='working';return true;},
   invalidate(){phase='invalid';}};
 }catch{return null;}
}
