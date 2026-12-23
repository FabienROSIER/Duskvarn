/** LAB native v11 envelope for the first stable-shaped module. No app, slot writer or migration side effect. */
import {readClochesSession,saveClochesSession,futureClochesSession} from './cloches-session.ts';
import {expeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {installMoulin,validMoulinMachine} from './moulin.ts';
import {DENT_NATIVE_TOKEN,interactNativeDent,attachNativeDentTrip,encodeNativeDentTrip} from './expedition-dent.ts';
import {DENT_VOLET_TOKEN,validVoletOrientation,voletReach,voletReady,type DentVoletStatus} from './dent-volet.ts';
const TOKEN='moulin-relais.v1',MAX=400_000,LEGACY_MAX=170_000;
const utf8=new TextEncoder();
const bounded=(raw:unknown,max:number):raw is string=>typeof raw==='string'&&raw.length<=max&&utf8.encode(raw).length<=max;
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
const exact=(o:unknown,keys:readonly string[]):o is Record<string,unknown>=>record(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const token=(t:unknown):t is string=>typeof t==='string'&&/^[a-z][a-z0-9-]{0,62}\.v[1-9][0-9]{0,3}$/.test(t);
// Preserve the only native serialization, not another world. Raw lexical framing is cached
// solely to avoid rewriting dormant and historical bytes on an unchanged round trip.
const originals=new WeakMap<ExpeditionSession,{raw:string;canonical:string}>();
function compact(raw:string){let quoted=false,escaped=false,out='';for(const c of raw){if(quoted){out+=c;if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;}else if(c==='"'){quoted=true;out+=c;}else if(c!==' '&&c!=='\n'&&c!=='\r'&&c!=='\t')out+=c;}return out;}
function legacy(raw:string){
 if(!bounded(raw,LEGACY_MAX))return null;
 const j=JSON.parse(raw);
 if(!record(j)||typeof j.version!=='number'||!Number.isInteger(j.version)||j.version<1||j.version>9)return null;
 const core=readClochesSession(raw);if(!core)return null;
 const s=expeditionSession(core);originals.set(s,{raw,canonical:saveClochesSession(core)});return {s,version:j.version};
}
function pack(prior:string,s:ExpeditionSession){
 const dent=s.dent?{schema:1,data:{seen:s.dent.seen,trip:encodeNativeDentTrip(s)??null}}:undefined,moulin=s.activated?{schema:1,data:s.moulin??null}:undefined,volet=s.dentVolet?{schema:1,data:{orientation:s.dentVolet.orientation}}:undefined;
 return JSON.stringify({version:11,requires:[...(dent?[DENT_NATIVE_TOKEN]:[]),...(volet?[DENT_VOLET_TOKEN]:[]),...(moulin?[TOKEN]:[])],prior,modules:{...(dent?{dent}:{}),...(volet?{volet}:{}),...(moulin?{moulin}:{})}});
}
export type ExpeditionRead={kind:'invalid'|'future'}|{kind:'legacy'|'composite';session:ExpeditionSession};
function inspect(raw:string,allowDent:boolean,allowVolet=false):ExpeditionRead{
 if(!bounded(raw,MAX))return {kind:'invalid'};
 try{
  const j=JSON.parse(raw);
  if(!record(j)||typeof j.version!=='number'||!Number.isInteger(j.version)||j.version<1)return {kind:'invalid'};
  if(j.version<=9){const l=legacy(raw);return l?{kind:'legacy',session:l.s}:{kind:futureClochesSession(raw)?'future':'invalid'};}
  // V10 and all private labs remain incompatible. A separately proven explicit bridge may be added later.
  if(j.version!==11)return {kind:'future'};
  if(!exact(j,['version','requires','prior','modules'])||!Array.isArray(j.requires)||!j.requires.length||j.requires.length>3||!j.requires.every(token)||new Set(j.requires).size!==j.requires.length)return {kind:'invalid'};
  if(j.requires.some(t=>t!==TOKEN&&(!allowDent||t!==DENT_NATIVE_TOKEN)&&(!allowVolet||t!==DENT_VOLET_TOKEN)))return {kind:'future'};
  const hasDent=j.requires.includes(DENT_NATIVE_TOKEN),hasMoulin=j.requires.includes(TOKEN),hasVolet=j.requires.includes(DENT_VOLET_TOKEN);
  if(hasVolet&&!hasDent)return {kind:'invalid'};
  const names=[...(hasDent?['dent']:[]),...(hasVolet?['volet']:[]),...(hasMoulin?['moulin']:[])];
  if(!exact(j.modules,names)||!bounded(j.prior,LEGACY_MAX))return {kind:'invalid'};
  const l=legacy(j.prior);
  if(!l||l.version<2||compact(j.prior)!==saveClochesSession(l.s.cloches))return {kind:'invalid'};
  if(hasDent){
   if(!l.s.cloches.world.shoalVisited)return {kind:'invalid'};
   const d=j.modules.dent;
   if(!exact(d,['schema','data'])||d.schema!==1||!exact(d.data,['seen','trip'])||typeof d.data.seen!=='boolean')return {kind:'invalid'};
   l.s.dent={seen:d.data.seen};
   if(d.data.trip!==null&&!attachNativeDentTrip(l.s,d.data.trip))return {kind:'invalid'};
  }
  if(hasVolet){const entry=j.modules.volet;if(!l.s.dent?.seen||!exact(entry,['schema','data'])||entry.schema!==1||!exact(entry.data,['orientation'])||!validVoletOrientation(entry.data.orientation))return {kind:'invalid'};l.s.dentVolet={orientation:entry.data.orientation};}
  if(hasMoulin){
   const entry=j.modules.moulin;
   if(!exact(entry,['schema','data'])||entry.schema!==1)return {kind:'invalid'};
   const m=entry.data;if(m!==null&&!validMoulinMachine(l.s.cloches.world,m))return {kind:'invalid'};
   l.s.activated=true;if(m!==null)l.s.moulin=m;
  }
  if(pack(j.prior,l.s)!==raw)return {kind:'invalid'};
  return {kind:'composite',session:l.s};
 }catch{return {kind:'invalid'};}
}
// Existing app/store cannot load invisible Dent excursions. Only the native LAB adapter opts in.
export const readExpeditionSave=(raw:string)=>inspect(raw,false);
export const readNativeDentSave=(raw:string)=>inspect(raw,true);
/** Separate explicit reader; existing readers continue fail-closed on new token. */
export const readNativeDentVoletSave=(raw:string)=>inspect(raw,true,true);
export function saveExpedition(s:ExpeditionSession):string{
 const canonical=saveClochesSession(s.cloches),o=originals.get(s),prior=o?.canonical===canonical?o.raw:canonical;
 if(s.moulin&&!s.activated)throw Error('Moulin non activé.');
 if(s.dentVolet&&(!s.dent?.seen||!exact(s.dentVolet,['orientation'])||!validVoletOrientation(s.dentVolet.orientation)))throw Error('Volet Dent incohérent.');
 if(!s.activated&&!s.dent)return prior;
 if(s.moulin&&!validMoulinMachine(s.cloches.world,s.moulin))throw Error('Moulin incohérent.');
 const raw=pack(prior,s);
 if((s.dentVolet?readNativeDentVoletSave(raw):readNativeDentSave(raw)).kind!=='composite')throw Error('Carnet composite incohérent.');
 return raw;
}
/** Prepare a separate copy; the given source string remains byte-for-byte unchanged.
 * No disk access, no implicit activation and no original slot rotation. */
export function deriveMoulinCopy(raw:string,saw:string,box:string,explicit:boolean):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 try{
  const l=legacy(raw);if(!l||l.version<2||compact(raw)!==saveClochesSession(l.s.cloches))return {ok:false};
  if(!installMoulin(l.s,saw,box).ok)return {ok:false};
  const verified=readExpeditionSave(saveExpedition(l.s));
  return verified.kind==='composite'?{ok:true,session:verified.session}:{ok:false};
 }catch{return {ok:false};}
}
export function deriveDentCopy(raw:string,explicit:boolean):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 try{
  const source=readExpeditionSave(raw);
  if(source.kind!=='legacy'&&source.kind!=='composite')return {ok:false};
  if(source.kind==='legacy'&&(!legacy(raw)||compact(raw)!==saveClochesSession(source.session.cloches)))return {ok:false};
  source.session.dent={seen:false};
  if(!interactNativeDent(source.session).ok)return {ok:false};
  const copy=readNativeDentSave(saveExpedition(source.session));return copy.kind==='composite'?{ok:true,session:copy.session}:{ok:false};
 }catch{return {ok:false};}
}

/** Explicit local copy only; callers own consent ticket/CAS, no slot write. */
export function deriveDentVoletCopy(raw:string,explicit:boolean,status?:DentVoletStatus):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 try{const r=readNativeDentSave(raw);if(r.kind!=='composite'||!r.session.dent?.seen||!voletReach(r.session)||!voletReady(r.session,status))return {ok:false};
 r.session.dentVolet={orientation:'replie'};const v=readNativeDentVoletSave(saveExpedition(r.session));return v.kind==='composite'?{ok:true,session:v.session}:{ok:false};
 }catch{return {ok:false};}
}
