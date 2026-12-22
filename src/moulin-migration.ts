import {futureClochesSession,readClochesSession,saveClochesSession,type ClochesSession} from './cloches-session.ts';
import {installMoulin,moulinInstallBlocker,moulinSession,validMoulinMachine,MOULIN_SAVE_VERSION,MOULIN_TOKEN,type MoulinSession} from './lab-moulin-relais.ts';

export const STABLE_MOULIN_VERSION=10,STABLE_MOULIN_TOKEN='moulin-relais.v1';
export const STABLE_MOULIN_BYTES=340_000;
const LEGACY_BYTES=170_000;
const bytes=new TextEncoder();
const bounded=(raw:unknown,max:number):raw is string=>typeof raw==='string'&&raw.length<=max&&bytes.encode(raw).length<=max;
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=['version','requires','prior','moulin'];
const isToken=(v:unknown):v is string=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,62}\.v[1-9][0-9]{0,3}$/.test(v);
type Refused={ok:false;why:string};
type Inspection={kind:'legacy'|'lab120'|'invalid'|'future'}|{kind:'stable';session:MoulinSession};
const refused=(why:string):Refused=>({ok:false,why});

export function inspectStableMoulin(raw:string):Inspection{
 if(!bounded(raw,STABLE_MOULIN_BYTES))return {kind:'invalid'};
 try{
  const v:unknown=JSON.parse(raw);
  if(!record(v)||typeof v.version!=='number'||!Number.isSafeInteger(v.version))return {kind:'invalid'};
  if(v.version===MOULIN_SAVE_VERSION&&Array.isArray(v.requires)&&v.requires.length===1&&v.requires[0]===MOULIN_TOKEN)return {kind:'lab120'};
  if(v.version!==STABLE_MOULIN_VERSION){
   if(futureClochesSession(raw))return {kind:'future'};
   return bounded(raw,LEGACY_BYTES)&&readClochesSession(raw)?{kind:'legacy'}:{kind:'invalid'};
  }
  if(!Array.isArray(v.requires)||!v.requires.length||v.requires.length>12||!v.requires.every(isToken)||new Set(v.requires).size!==v.requires.length)return {kind:'invalid'};
  if(v.requires.some(t=>t!==STABLE_MOULIN_TOKEN))return {kind:'future'};
  if(Object.keys(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k))||!record(v.prior)||
    typeof v.prior.version!=='number'||!Number.isSafeInteger(v.prior.version)||v.prior.version<2||v.prior.version>9)return {kind:'invalid'};
  const prior=JSON.stringify(v.prior),cloches=bounded(prior,LEGACY_BYTES)?readClochesSession(prior):null;
  if(!cloches)return {kind:'invalid'};
  if(v.moulin===null)return {kind:'stable',session:{cloches,activated:true}};
  if(!validMoulinMachine(cloches.world,v.moulin))return {kind:'invalid'};
  return {kind:'stable',session:{cloches,activated:true,moulin:v.moulin}};
 }catch{return {kind:'invalid'};}
}

export function saveStableMoulin(s:MoulinSession):string{
 if(!s.activated||s.moulin&&!validMoulinMachine(s.cloches.world,s.moulin))throw Error('État du moulin incohérent.');
 const prior=saveClochesSession(s.cloches);
 if(!bounded(prior,LEGACY_BYTES))throw Error('Carnet du monde trop volumineux.');
 const raw=JSON.stringify({version:STABLE_MOULIN_VERSION,requires:[STABLE_MOULIN_TOKEN],prior:JSON.parse(prior),moulin:s.moulin??null});
 if(!bounded(raw,STABLE_MOULIN_BYTES))throw Error('Carnet du moulin trop volumineux.');
 return raw;
}

export function prepareMoulinDerivation(source:ClochesSession,sawId:string,crateId:string,modelReady:boolean):
 Refused|{ok:true;raw:string;session:MoulinSession}{
 if(!modelReady)return refused('Le vrai modèle doit être prêt. Aucun matériau dépensé.');
 try{
  const rawSource=saveClochesSession(source);
  const loaded=bounded(rawSource,LEGACY_BYTES)?readClochesSession(rawSource):null;
  if(!loaded)return refused('Ce carnet ancien ne peut pas être recopié sans perte.');
  const copy=moulinSession(loaded);
  const blocked=moulinInstallBlocker(copy,sawId,crateId,true);
  if(blocked)return refused(blocked);
  const outcome=installMoulin(copy,sawId,crateId);
  if(!outcome.ok)return refused(outcome.why);
  const raw=saveStableMoulin(copy);
  const checked=inspectStableMoulin(raw);
  // Reprendre uniquement le clone effectivement décodable dans le futur emplacement.
  if(checked.kind!=='stable'||saveStableMoulin(checked.session)!==raw)return refused('La copie payée ne peut pas être relue. Aucun débit.');
  return {ok:true,raw,session:checked.session};
 }catch{return refused('Copie du carnet impossible. L’original n’a pas été modifié.');}
}

export function createMoulinActivation(){
 let pending=false;
 return {async run<T>(source:ClochesSession,sawId:string,crateId:string,ready:boolean,persist:(raw:string)=>Promise<T>):
  Promise<Refused|{ok:true;saved:T;session:MoulinSession}>{
   if(pending)return refused('Copie du moulin déjà en cours.');
   const c=prepareMoulinDerivation(source,sawId,crateId,ready);if(!c.ok)return c;
   pending=true;
   try{return {ok:true,saved:await persist(c.raw),session:c.session};}
   catch{return refused('Copie non enregistrée. Le carnet original et ses matériaux restent intacts.');}
   finally{pending=false;}
 }};
}
/** Ticket tied to both request order and the actual dialog/session. */
export function createMoulinResumeGate(){
 let epoch=0;
 return {
  issue(isCurrent:()=>boolean){
   const issued=++epoch;
   return ()=>epoch===issued&&isCurrent();
  },
  invalidate(){epoch++;}
 };
}
