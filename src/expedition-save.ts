/** LAB native v11 envelope for the first stable-shaped module. No app, slot writer or migration side effect. */
import {readClochesSession,saveClochesSession,futureClochesSession} from './cloches-session.ts';
import {expeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {installMoulin,validMoulinMachine} from './moulin.ts';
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
function pack(prior:string,data:unknown){return JSON.stringify({version:11,requires:[TOKEN],prior,modules:{moulin:{schema:1,data}}});}
export type ExpeditionRead={kind:'invalid'|'future'}|{kind:'legacy'|'composite';session:ExpeditionSession};
export function readExpeditionSave(raw:string):ExpeditionRead{
 if(!bounded(raw,MAX))return {kind:'invalid'};
 try{
  const j=JSON.parse(raw);
  if(!record(j)||typeof j.version!=='number'||!Number.isInteger(j.version)||j.version<1)return {kind:'invalid'};
  if(j.version<=9){const l=legacy(raw);return l?{kind:'legacy',session:l.s}:{kind:futureClochesSession(raw)?'future':'invalid'};}
  // V10 and all private labs remain incompatible. A separately proven explicit bridge may be added later.
  if(j.version!==11)return {kind:'future'};
  if(!exact(j,['version','requires','prior','modules'])||!Array.isArray(j.requires)||!j.requires.length||j.requires.length>3||!j.requires.every(token)||new Set(j.requires).size!==j.requires.length)return {kind:'invalid'};
  if(j.requires.some(t=>t!==TOKEN))return {kind:'future'};
  if(j.requires.length!==1||!exact(j.modules,['moulin'])||!exact(j.modules.moulin,['schema','data'])||j.modules.moulin.schema!==1||!bounded(j.prior,LEGACY_MAX))return {kind:'invalid'};
  const l=legacy(j.prior);
  if(!l||l.version<2||compact(j.prior)!==saveClochesSession(l.s.cloches))return {kind:'invalid'};
  const m=j.modules.moulin.data;
  if(m!==null&&!validMoulinMachine(l.s.cloches.world,m))return {kind:'invalid'};
  if(pack(j.prior,m)!==raw)return {kind:'invalid'};
  l.s.activated=true;if(m!==null)l.s.moulin=m;
  return {kind:'composite',session:l.s};
 }catch{return {kind:'invalid'};}
}
export function saveExpedition(s:ExpeditionSession):string{
 const canonical=saveClochesSession(s.cloches),o=originals.get(s),prior=o?.canonical===canonical?o.raw:canonical;
 if(!s.activated){
  if(s.moulin)throw Error('Moulin non activé.');
  return prior;
 }
 if(s.moulin&&!validMoulinMachine(s.cloches.world,s.moulin))throw Error('Moulin incohérent.');
 const raw=pack(prior,s.moulin??null);
 if(readExpeditionSave(raw).kind!=='composite')throw Error('Carnet composite incohérent.');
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
