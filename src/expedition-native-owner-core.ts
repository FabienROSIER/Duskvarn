/** Shared sealed-pair owner machinery, LAB only. One native session; no clock here. */
import {samePairRecord,type ExpeditionRecord,readDentLabCopies} from './expedition-dent-store.ts';
import {saveExpedition} from './expedition-save.ts';
import type {ExpeditionSession} from './expedition-session.ts';
type Repo={get(id:string):Promise<ExpeditionRecord|null>;save(row:ExpeditionRecord,raw:string):Promise<ExpeditionRecord>};
type Read=(row:ExpeditionRecord)=>ReturnType<typeof readDentLabCopies>;
export function makeNativeLabOwnerCore(session:ExpeditionSession,row:ExpeditionRecord,repo:Repo,read:Read){
 let acknowledged=structuredClone(row),blocked=false,closing=false,closed=false;
 let transfer:symbol|undefined;
 let tail=Promise.resolve(true),departing:Promise<boolean>|undefined;
 const active=()=>!blocked&&!closing&&!closed&&!transfer;
 function enqueue(){
  if(blocked||closed||transfer)return Promise.resolve(false);
  let raw:string;try{raw=saveExpedition(session);}catch{blocked=true;return Promise.resolve(false);}
  const job=tail.then(async ok=>{
   if(!ok||blocked||closed)return false; // A queued snapshot must drain before a transfer may capture its ACK.
   try{
    const next=await repo.save(structuredClone(acknowledged),raw),verified=await read(next);
    if(verified.kind!=='stable'||verified.sealed.id!==acknowledged.id||verified.sealed.origin!==acknowledged.origin||verified.sealed.primary!==raw)throw Error('Acquittement incohérent.');
    acknowledged=verified.sealed;return true;
   }catch{blocked=true;return false;}
  });
  tail=job;return job;
 }
 /** Lock before any await. The captured snapshot must already be acknowledged, not implicitly saved. */
 async function holdExact(){
  if(!active())return null;
  const token=Symbol('native transfer');transfer=token;
  const cancel=()=>{if(transfer===token)transfer=undefined;};
  try{
   if(!await tail||blocked||closed||transfer!==token){cancel();return null;}
   const expected=structuredClone(acknowledged),raw=expected.primary;
   const valid=()=>{try{return !blocked&&!closed&&transfer===token&&samePairRecord(expected,acknowledged)&&saveExpedition(session)===raw;}catch{return false;}};
   if(!valid()){cancel();return null;} // Unacknowledged local progress is not consented; normal owner may save then retry.
   const sourceGet=async(id:string)=>{
    if(id!==expected.id||!valid())return null;
    try{const actual=await repo.get(id);if(!actual||!samePairRecord(expected,actual)){blocked=true;return null;}return valid()?actual:null;}
    catch{blocked=true;return null;}
   };
   if(!await sourceGet(expected.id)||!valid()){cancel();return null;}
   return {row:structuredClone(expected),valid,sourceGet,
    /** Close only after target and source were verified by the handoff. No final save/rotation here. */
    release(){if(!valid())return false;closed=true;cancel();return true;},cancel};
  }catch{cancel();return null;}
 }
 return {session,active,holdExact,conflict:()=>blocked,acknowledged:()=>structuredClone(acknowledged),
  save:()=>active()?enqueue():Promise.resolve(false),
  leave(){if(departing)return departing;if(blocked||closed||transfer)return Promise.resolve(false);closing=true;
   departing=enqueue().then(ok=>{closed=ok;closing=false;departing=undefined;return ok;});return departing;}
 };
}
