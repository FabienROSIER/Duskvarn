import {bindExpeditionCodec,expeditionCodecOptions,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
/** P0 candidate only: adapt one acknowledged ordinary slot, without mounting a host or writing it. */
import {ids,readCarnet,saveKey,type WindowEntry} from './carnets-accueil.ts';
import {slotBytes,type SlotBytes} from './carnet-ecriture.ts';
import type {ClochesSession} from './cloches-session.ts';
import {expeditionSession} from './expedition-session.ts';
import {readExpeditionSave,saveExpedition} from './expedition-save.ts';
import {openDentSelection} from './dent-app-selection.ts';
import {handoffDent} from './expedition-dent-handoff.ts';

type Host={
 active:()=>{id:string;session:ClochesSession}|null;
 /** The ordinary scheduler and writer are paused from confirmation through installation. */
 locked:()=>boolean;
 /** Release the ordinary owner without writing or invalidating the selected identity yet. */
 leave:()=>Promise<boolean>;
};
type Repo=Parameters<typeof handoffDent>[1];
const same=(a:SlotBytes,b:SlotBytes)=>a.raw===b.raw&&a.backup===b.backup;
export function openOrdinaryDentSource(id:string,session:ClochesSession,acknowledged:SlotBytes,host:Host,codec:ExpeditionCodecProvider=legacyExpeditionCodec,entryOptions:()=>WindowEntry=()=>({})){
 try{
  if(!ids.includes(id))return null;
  const {active,locked,leave}=host,storage=localStorage,key=saveKey(id),observed={...acknowledged};
  const source={getItem:(k:string)=>storage.getItem(k)};
  const identity=()=>{const a=active();return a?.id===id&&a.session===session;};
  const exact=()=>same(slotBytes(storage,key),observed);
  if(!identity()||!exact()||observed.raw===null)return null;
  // readCarnet is read-only: honor the ordinary selection and every preservation guard.
  // In particular a protected, divergent or future backup cannot be silently bypassed.
  const entry=readCarnet(id,true,{...entryOptions(),...expeditionCodecOptions(codec)});
  if(entry.future||entry.divergent||!entry.session||!same(entry.bytes,observed)||
    entry.selectedRaw!==observed.raw||!entry.canRotate(observed.raw)||
    [observed.raw,observed.backup].some(raw=>raw!==null&&readExpeditionSave(raw,codec).kind!=='legacy'))return null;
  // This is the actual Cloches reference, never a second scheduler or a restored shadow world.
  const mounted={session:bindExpeditionCodec(expeditionSession(session),codec)};
  if(saveExpedition(mounted.session)!==observed.raw)return null;
  const ticket=openDentSelection(mounted,()=>identity()?mounted:null,exact);
  if(!ticket)return null;
  let attempted=false;
  const guard=()=>ticket.current()&&locked();
  return {
   confirm(explicit:boolean){try{return !attempted&&locked()&&ticket.confirm(explicit);}catch{return false;}},
   cancel(){ticket.invalidate();},
   async handoff(repo:Repo,targetId:string,ensureModels:()=>Promise<boolean>){
    let began=false;
    try{
     if(attempted||!ticket.locked()||!guard())return {kind:'refused' as const};
     attempted=began=true;
     return await handoffDent({kind:'legacy',session:mounted.session,origin:id,source,observed,selected:'primary',
      leave:async()=>guard()&&await leave()},repo,{id:targetId,explicit:true,current:guard,locked:()=>ticket.locked()&&locked(),ensureModels});
    }catch{return {kind:'refused' as const};}
    finally{if(began)ticket.invalidate();}
   }
  };
 }catch{return null;}
}
