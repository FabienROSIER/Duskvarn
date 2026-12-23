/** LAB app bridge: a single live native session, and a queue of serialized snapshots, never a second world. */
import {readExpeditionCopies,type ExpeditionRecord} from './expedition-store.ts';
import {saveExpedition} from './expedition-save.ts';
export async function mountExpeditionForApp(row:ExpeditionRecord,current:()=>boolean,ensureModel:()=>Promise<boolean>,
 write:(mounted:ExpeditionRecord,raw:string)=>Promise<ExpeditionRecord>){
 try{
  if(!current())return null;
  const checked=await readExpeditionCopies(row);
  if(checked.kind!=='stable'||!current())return null;
  if(checked.session.moulin&&(!await ensureModel()||!current()))return null;
  if(!current())return null;
  const session=checked.session;let mounted=checked.sealed,blocked=false,closed=false,closing=false;
  let tail=Promise.resolve(true),departing:Promise<boolean>|undefined;
  function enqueue(){
   if(blocked||closed)return Promise.resolve(false);
   let raw:string;
   try{raw=saveExpedition(session);}catch{blocked=true;return Promise.resolve(false);}
   const job=tail.then(async ok=>{
    if(!ok||blocked||closed)return false;
    try{
     const acknowledged=await write(structuredClone(mounted),raw);
     const verified=await readExpeditionCopies(acknowledged);
     if(verified.kind!=='stable'||verified.sealed.id!==mounted.id||verified.sealed.primary!==raw)throw Error('Acquittement incohérent.');
     mounted=verified.sealed;return true;
    }catch{blocked=true;return false;}
   });
   tail=job;return job;
  }
  return {
   session,conflict:()=>blocked,acknowledged:()=>structuredClone(mounted),
   save:()=>closing?Promise.resolve(false):enqueue(),
   leave(){
    if(departing)return departing;if(blocked||closed)return Promise.resolve(false);
    closing=true;departing=enqueue().then(ok=>{closed=ok;closing=false;departing=undefined;return ok;});
    return departing;
   }
  };
 }catch{return null;}
}
export type ExpeditionAppMount=NonNullable<Awaited<ReturnType<typeof mountExpeditionForApp>>>;
