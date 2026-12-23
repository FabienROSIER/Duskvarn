import {nativeMassifPassage} from './expedition-massif.ts';
import {saveExpedition} from './expedition-save.ts';
import type {ExpeditionSession} from './expedition-session.ts';
type Source={session:ExpeditionSession};
/** Only an exact, real native passage of the one active source can be consented. */
export function openMassifSelection<T extends Source>(source:T,active:()=>T|null,ready:()=>boolean){
 try{
  if(active()!==source||!ready()||source.session.massif||!nativeMassifPassage(source.session))return null;
  const raw=saveExpedition(source.session);let phase:'offered'|'working'|'invalid'='offered';
  const current=()=>{try{return phase!=='invalid'&&active()===source&&ready()&&nativeMassifPassage(source.session)&&saveExpedition(source.session)===raw;}catch{return false;}};
  return {source,raw,current,locked:()=>phase==='working',confirm(explicit:boolean){if(explicit!==true||phase!=='offered'||!current())return false;phase='working';return true;},invalidate(){phase='invalid';}};
 }catch{return null;}
}
