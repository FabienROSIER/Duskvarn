import {parseIdentityEnvelope,encodeIdentityEnvelope,type Identity} from './adventure-identity.ts';
/** LAB native v11 envelope for the first stable-shaped module. No app, slot writer or migration side effect. */
import {readClochesSession,saveClochesPayload,futureClochesSession,clochesIdentityOf,readIdentifiedClochesSession,saveIdentifiedClochesSession,type ClochesSession} from './cloches-session.ts';
import {expeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {installMoulin,validMoulinMachine} from './moulin.ts';
import {DENT_NATIVE_TOKEN,interactNativeDent,attachNativeDentTrip,encodeNativeDentTrip} from './expedition-dent.ts';
import {MASSIF_NATIVE_TOKEN,interactNativeMassif,attachNativeMassifTrip,encodeNativeMassifTrip} from './expedition-massif.ts';
import {MASSIF_CAMP_TOKEN,encodeNativeMassifCamp,attachNativeMassifCamp,validateNativeChantier} from './expedition-massif-camp.ts';
import {initialMassifProfile} from './massif-terrain.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {type ExpeditionCodecProvider,legacyExpeditionCodec,expeditionCodecFor,bindExpeditionCodec,expeditionCodecOptions,expeditionNeedsJ6,expeditionCodecCurrent} from './expedition-j6-codec.ts';
export const MASSIF_CHANTIER_TOKEN='massif-chantier.v1';
const TOKEN='moulin-relais.v1',MAX=400_000,LEGACY_MAX=170_000;
const utf8=new TextEncoder();
const bounded=(raw:unknown,max:number):raw is string=>typeof raw==='string'&&raw.length<=max&&utf8.encode(raw).length<=max;
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
const exact=(o:unknown,keys:readonly string[]):o is Record<string,unknown>=>record(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const token=(t:unknown):t is string=>typeof t==='string'&&/^[a-z][a-z0-9-]{0,62}\.v[1-9][0-9]{0,3}$/.test(t);
// Preserve the only native serialization, not another world. Raw lexical framing is cached
// solely to avoid rewriting dormant and historical bytes on an unchanged round trip.
const originals=new WeakMap<ExpeditionSession,{raw:string;canonical:string}>();
// A validated byte string is immutable, unlike the owner or its render proof.
// Keep only the last exact J6 composite for that identity. Never cache live
// admission: every save still checks the current provider before serialization
// and again immediately before returning even the byte-identical result.
const validatedJ6Composite=new WeakMap<ExpeditionSession,string>();
function compact(raw:string){let quoted=false,escaped=false,out='';for(const c of raw){if(quoted){out+=c;if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;}else if(c==='"'){quoted=true;out+=c;}else if(c!==' '&&c!=='\n'&&c!=='\r'&&c!=='\t')out+=c;}return out;}
function legacy(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec){
 if(!bounded(raw,LEGACY_MAX))return null;
 const j=JSON.parse(raw);
 if(!record(j)||typeof j.version!=='number'||!Number.isInteger(j.version)||j.version<1||j.version>9)return null;
 const core=readClochesSession(raw,expeditionCodecOptions(provider));if(!core||!expeditionCodecCurrent(provider,raw))return null;
 const s=bindExpeditionCodec(expeditionSession(core),provider);originals.set(s,{raw,canonical:saveClochesPayload(core)});return {s,version:j.version};
}
function pack(prior:string,s:ExpeditionSession){
 const dent=s.dent?{schema:1,data:{seen:s.dent.seen,trip:encodeNativeDentTrip(s)??null}}:undefined,massif=s.massif?{schema:1,data:{profile:s.massif.profile,seen:s.massif.seen,trip:encodeNativeMassifTrip(s)??null}}:undefined,massifCamp=s.massifCamp?{schema:1,data:encodeNativeMassifCamp(s.massifCamp)}:undefined,massifChantier=s.massifChantier?{schema:1,data:s.massifChantier}:undefined,moulin=s.activated?{schema:1,data:s.moulin??null}:undefined;
 return JSON.stringify({version:11,requires:[...(dent?[DENT_NATIVE_TOKEN]:[]),...(massif?[MASSIF_NATIVE_TOKEN]:[]),...(massifCamp?[MASSIF_CAMP_TOKEN]:[]),...(massifChantier?[MASSIF_CHANTIER_TOKEN]:[]),...(moulin?[TOKEN]:[])],prior,modules:{...(dent?{dent}:{}),...(massif?{massif}:{}),...(massifCamp?{massifCamp}:{}),...(massifChantier?{massifChantier}:{}),...(moulin?{moulin}:{})}});
}
export type ExpeditionRead={kind:'invalid'|'future'}|{kind:'legacy'|'composite';session:ExpeditionSession};
function inspect(raw:string,allowDent:boolean,allowMassif=false,allowCamp=false,allowChantier=false,provider:ExpeditionCodecProvider=legacyExpeditionCodec):ExpeditionRead{
 if(!bounded(raw,MAX))return {kind:'invalid'};
 try{
  const j=JSON.parse(raw);
  if(!record(j)||typeof j.version!=='number'||!Number.isInteger(j.version)||j.version<1)return {kind:'invalid'};
  if(j.version<=9){const l=legacy(raw,provider);return l?{kind:'legacy',session:l.s}:{kind:futureClochesSession(raw,expeditionCodecOptions(provider))||expeditionNeedsJ6(raw)?'future':'invalid'};}
  // V10 and all private labs remain incompatible. A separately proven explicit bridge may be added later.
  if(j.version!==11)return {kind:'future'};
  if(!exact(j,['version','requires','prior','modules'])||!Array.isArray(j.requires)||!j.requires.length||j.requires.length>5||!j.requires.every(token)||new Set(j.requires).size!==j.requires.length)return {kind:'invalid'};
  if(j.requires.some(t=>t!==TOKEN&&(!allowDent||t!==DENT_NATIVE_TOKEN)&&(!allowMassif||t!==MASSIF_NATIVE_TOKEN)&&(!allowCamp||t!==MASSIF_CAMP_TOKEN)&&(!allowChantier||t!==MASSIF_CHANTIER_TOKEN)))return {kind:'future'};
  const hasDent=j.requires.includes(DENT_NATIVE_TOKEN),hasMassif=j.requires.includes(MASSIF_NATIVE_TOKEN),hasMoulin=j.requires.includes(TOKEN),hasCamp=j.requires.includes(MASSIF_CAMP_TOKEN),hasChantier=j.requires.includes(MASSIF_CHANTIER_TOKEN);
  if(hasChantier&&!hasCamp||hasCamp&&!hasMassif||hasMassif&&!hasDent)return {kind:'invalid'};
  const names=[...(hasDent?['dent']:[]),...(hasMassif?['massif']:[]),...(hasCamp?['massifCamp']:[]),...(hasChantier?['massifChantier']:[]),...(hasMoulin?['moulin']:[])];
  if(!exact(j.modules,names)||!bounded(j.prior,LEGACY_MAX))return {kind:'invalid'};
  const l=legacy(j.prior,provider);
  if(!l)return {kind:futureClochesSession(j.prior,expeditionCodecOptions(provider))||expeditionNeedsJ6(j.prior)?'future':'invalid'};
  if(l.version<2||compact(j.prior)!==saveClochesPayload(l.s.cloches))return {kind:'invalid'};
  if(hasDent){
   if(!l.s.cloches.world.shoalVisited)return {kind:'invalid'};
   const d=j.modules.dent;
   if(!exact(d,['schema','data'])||d.schema!==1||!exact(d.data,['seen','trip'])||typeof d.data.seen!=='boolean')return {kind:'invalid'};
   l.s.dent={seen:d.data.seen};
   if(d.data.trip!==null&&!attachNativeDentTrip(l.s,d.data.trip))return {kind:'invalid'};
  }
  if(hasMassif){
   if(!l.s.dent?.seen)return {kind:'invalid'};
   const m=j.modules.massif,profile=initialMassifProfile(l.s.cloches.world.seed);
   if(!exact(m,['schema','data'])||m.schema!==1||!exact(m.data,['profile','seen','trip'])||m.data.profile!==profile||typeof m.data.seen!=='boolean')return {kind:'invalid'};
   l.s.massif={profile,seen:m.data.seen};
   if(hasCamp){const c=j.modules.massifCamp;if(!exact(c,['schema','data'])||c.schema!==1||!attachNativeMassifCamp(l.s,c.data))return {kind:'invalid'};}
   if(hasChantier){const c=j.modules.massifChantier;if(!exact(c,['schema','data'])||c.schema!==1||!exact(c.data,['phase'])||(c.data.phase!=='ruine'&&c.data.phase!=='restaure')||c.data.phase==='restaure'&&!l.s.massif.seen)return {kind:'invalid'};l.s.massifChantier={phase:c.data.phase};if(!validateNativeChantier(l.s))return {kind:'invalid'};}
   if(m.data.trip!==null&&!attachNativeMassifTrip(l.s,m.data.trip))return {kind:'invalid'};
  }
  if(hasMoulin){
   const entry=j.modules.moulin;
   if(!exact(entry,['schema','data'])||entry.schema!==1)return {kind:'invalid'};
   const m=entry.data;if(m!==null&&!validMoulinMachine(l.s.cloches.world,m))return {kind:'invalid'};
   l.s.activated=true;if(m!==null)l.s.moulin=m;
  }
  if(pack(j.prior,l.s)!==raw)return {kind:'invalid'};
  if(!expeditionCodecCurrent(provider,raw))return {kind:'future'};
  if(l.s.cloches.world.j6?.version===2)validatedJ6Composite.set(l.s,raw);
  return {kind:'composite',session:l.s};
 }catch{return {kind:'invalid'};}
}
// Existing app/store cannot load invisible Dent excursions. Only the native LAB adapter opts in.
export const readExpeditionSave=(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec)=>inspect(raw,false,false,false,false,provider);
export const readNativeDentSave=(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec)=>inspect(raw,true,false,false,false,provider);
/** Only the isolated Massif route reader may open this capability. */
export const readNativeMassifSave=(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec)=>inspect(raw,true,true,false,false,provider);
export const readNativeMassifCampSave=(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec)=>inspect(raw,true,true,true,false,provider);
export const readNativeMassifChantierSave=(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec)=>inspect(raw,true,true,true,true,provider);
export function saveExpeditionPayload(s:ExpeditionSession,provider:ExpeditionCodecProvider=expeditionCodecFor(s)):string{
 if(s.cloches.world.j6&&(s.cloches.world.j6.version!==2||!expeditionCodecOptions(provider).j6LiveLabCodec))throw Error('Modèles Mezzanine non admis : carnet préservé.');
 const canonical=saveClochesPayload(s.cloches),o=originals.get(s),prior=o?.canonical===canonical?o.raw:canonical;
 if(s.moulin&&!s.activated)throw Error('Moulin non activé.');
 if(s.massifChantier&&!s.massifCamp)throw Error('Ancre Combe requise.');
 if(s.massifCamp&&!s.massif)throw Error('Ancre Massif requise.');
 if(s.massif&&!s.dent?.seen)throw Error('Ancre Dent requise.');
 if(!s.activated&&!s.dent)return prior;
 if(s.moulin&&!validMoulinMachine(s.cloches.world,s.moulin))throw Error('Moulin incohérent.');
 const raw=pack(prior,s),liveJ6=s.cloches.world.j6?.version===2;
 if(liveJ6&&validatedJ6Composite.get(s)===raw){
  if(!expeditionCodecCurrent(provider,raw))throw Error('Modèles Mezzanine non admis : carnet préservé.');
  return raw;
 }
 if((s.massifChantier?readNativeMassifChantierSave(raw,provider):s.massifCamp?readNativeMassifCampSave(raw,provider):s.massif?readNativeMassifSave(raw,provider):readNativeDentSave(raw,provider)).kind!=='composite')throw Error('Carnet composite incohérent.');
 if(liveJ6)validatedJ6Composite.set(s,raw);else validatedJ6Composite.delete(s);
 return raw;
}
/** Prepare a separate copy; the given source string remains byte-for-byte unchanged.
 * No disk access, no implicit activation and no original slot rotation. */
export function deriveMoulinCopy(raw:string,saw:string,box:string,explicit:boolean,provider:ExpeditionCodecProvider=legacyExpeditionCodec):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 try{
  const l=legacy(raw,provider);if(!l||l.version<2||compact(raw)!==saveClochesPayload(l.s.cloches))return {ok:false};
  if(!installMoulin(l.s,saw,box).ok)return {ok:false};
  const verified=readExpeditionSave(saveExpedition(l.s,provider),provider);
  return verified.kind==='composite'?{ok:true,session:verified.session}:{ok:false};
 }catch{return {ok:false};}
}
export function deriveDentCopy(raw:string,explicit:boolean,provider:ExpeditionCodecProvider=legacyExpeditionCodec):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 try{
  const source=readExpeditionSave(raw,provider);
  if(source.kind!=='legacy'&&source.kind!=='composite')return {ok:false};
  if(source.kind==='legacy'&&(!legacy(raw,provider)||compact(raw)!==saveClochesPayload(source.session.cloches)))return {ok:false};
  source.session.dent={seen:false};
  if(!interactNativeDent(source.session).ok)return {ok:false};
  const copy=readNativeDentSave(saveExpedition(source.session,provider),provider);return copy.kind==='composite'?{ok:true,session:copy.session}:{ok:false};
 }catch{return {ok:false};}
}

/** Explicit route-only copy of the same validated Dent snapshot at the actual alpine pass. */
export function deriveMassifCopy(raw:string,explicit:boolean,provider:ExpeditionCodecProvider=legacyExpeditionCodec):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 try{
  const source=readNativeDentSave(raw,provider);if(source.kind!=='composite'||!source.session.dent?.seen)return {ok:false};
  source.session.massif={profile:initialMassifProfile(source.session.cloches.world.seed),seen:false};
  if(!interactNativeMassif(source.session).ok)return {ok:false};
  const copy=readNativeMassifSave(saveExpedition(source.session,provider),provider);return copy.kind==='composite'&&copy.session.massif?{ok:true,session:copy.session}:{ok:false};
 }catch{return {ok:false};}
}

/** New explicit capability from a Dent source; old route-only Massif is never upgraded. */
export function deriveMassifCampCopy(raw:string,explicit:boolean,provider:ExpeditionCodecProvider=legacyExpeditionCodec):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 const route=deriveMassifCopy(raw,true,provider);if(!route.ok)return {ok:false};
 try{route.session.massifCamp={};const r=readNativeMassifCampSave(saveExpedition(route.session,provider),provider);return r.kind==='composite'&&r.session.massifCamp?{ok:true,session:r.session}:{ok:false};}catch{return {ok:false};}
}

/** Separate experimental copy; old Camp pairs are never upgraded and no application mounts this yet. */
export function deriveMassifChantierCopy(raw:string,explicit:boolean,provider:ExpeditionCodecProvider=legacyExpeditionCodec):{ok:false}|{ok:true;session:ExpeditionSession}{
 if(explicit!==true)return {ok:false};
 const camp=deriveMassifCampCopy(raw,true,provider);if(!camp.ok)return {ok:false};
 try{camp.session.massifChantier={phase:'ruine'};const r=readNativeMassifChantierSave(saveExpedition(camp.session,provider),provider);return r.kind==='composite'&&r.session.massifChantier?{ok:true,session:r.session}:{ok:false};}catch{return {ok:false};}
}

const identifiedExpeditions=new WeakMap<ExpeditionSession,{identity:Identity;raw:string;payload:string;core:ClochesSession;world:ClochesSession['world'];seed:number;activated:boolean;hasMoulin:boolean}>();
export function identityOf(s:ClochesSession|ExpeditionSession):Identity|null{
 return 'cloches'in s?identifiedExpeditions.get(s)?.identity??clochesIdentityOf(s.cloches):clochesIdentityOf(s);
}
export function sameIdentity(a:Identity|null,b:Identity|null):boolean{
 if(a===null||b===null)return a===b;
 const p=a.parent,q=b.parent;
 return a.adventureId===b.adventureId&&a.stage===b.stage&&a.stageId===b.stageId&&
  (p===null||q===null?p===q:p.relation===q.relation&&p.adventureId===q.adventureId&&p.stageId===q.stageId&&
   p.evidence.kind===q.evidence.kind&&p.evidence.digest===q.evidence.digest&&p.evidence.selected===q.evidence.selected&&p.evidence.revision===q.evidence.revision);
}
export function saveExpedition(s:ExpeditionSession,provider:ExpeditionCodecProvider=expeditionCodecFor(s)):string{
 if(identityOf(s))throw Error('Carnet identifié : codec de sauvegarde requis.');
 return saveExpeditionPayload(s,provider);
}
export function readIdentifiedExpeditionSave(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec):ExpeditionRead{
 const p=parseIdentityEnvelope(raw,'ordinary');if(p.kind!=='identified')return {kind:p.kind==='future'?'future':'invalid'};
 const core=readIdentifiedClochesSession(raw,expeditionCodecOptions(provider));
 if(!core)return {kind:futureClochesSession(p.payload,expeditionCodecOptions(provider))||expeditionNeedsJ6(p.payload)?'future':'invalid'};
 if(!expeditionCodecCurrent(provider,raw))return {kind:'future'};
 return {kind:'legacy',session:bindExpeditionCodec(expeditionSession(core),provider)};
}
export function readIdentifiedDentSave(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec):ExpeditionRead{
 const p=parseIdentityEnvelope(raw,'dent');if(p.kind!=='identified')return {kind:p.kind==='future'?'future':'invalid'};
 const result=readNativeDentSave(p.payload,provider);
 if(result.kind!=='composite')return {kind:result.kind==='future'?'future':'invalid'};
 if(!result.session.dent||result.session.massif||!expeditionCodecCurrent(provider,raw))return {kind:'invalid'};
 identifiedExpeditions.set(result.session,{identity:p.identity,raw,payload:p.payload,core:result.session.cloches,world:result.session.cloches.world,seed:result.session.cloches.world.seed,activated:result.session.activated===true,hasMoulin:!!result.session.moulin});
 return result;
}
/** Opt-in identified chantier only: a valid route or camp is not the
 * chantier capability. No transition or ownership is implied by decoding. */
export function readIdentifiedMassifChantierSave(raw:string,provider:ExpeditionCodecProvider=legacyExpeditionCodec):ExpeditionRead{
 const p=parseIdentityEnvelope(raw,'massif');if(p.kind!=='identified')return {kind:p.kind==='future'?'future':'invalid'};
 const result=readNativeMassifChantierSave(p.payload,provider);
 if(result.kind!=='composite')return {kind:result.kind==='future'?'future':'invalid'};
 const s=result.session;
 if(!s.dent?.seen||!s.massif||!s.massifCamp||!s.massifChantier||clochesIdentityOf(s.cloches))return {kind:'invalid'};
 const facts=captureFrozenNativeFacts(s);
 if(!facts||!expeditionCodecCurrent(provider,raw)||!facts())return {kind:'invalid'};
 identifiedExpeditions.set(s,{identity:p.identity,raw,payload:p.payload,core:s.cloches,world:s.cloches.world,seed:s.cloches.world.seed,activated:s.activated===true,hasMoulin:!!s.moulin});
 return result;
}
/** Native core serialization never includes an identity inside v11 prior.
 * An ordinary adapter may only use the exact ordinary core, not add modules. */
export function saveIdentifiedExpedition(s:ExpeditionSession,provider:ExpeditionCodecProvider=expeditionCodecFor(s)):string{
 const bound=identifiedExpeditions.get(s);
 if(!bound){
  const core=s.cloches,identity=clochesIdentityOf(core);
  const check=()=>{
   if(identity?.stage!=='ordinary'||s.cloches!==core||clochesIdentityOf(core)!==identity||s.activated||s.moulin||s.dent||s.massif||s.massifCamp||s.massifChantier)throw Error('Carnet identifié incohérent.');
  };
  check();const raw=saveIdentifiedClochesSession(core,()=>{check();const options=expeditionCodecOptions(provider);check();return options;});
  check();return raw;
 }
 const massif=bound.identity.stage==='massif';
 // Only the actual paid native module (or its already qualified original
 // bytes) selects the stricter witness for Dent. Reading descriptor values
 // avoids evaluating a module accessor; the original hint grants no codec
 // capability and may only demand the stronger proof.
 const j6Field=bound.identity.stage==='dent'?Object.getOwnPropertyDescriptor(bound.world,'j6'):undefined;
 if(j6Field&&!Object.hasOwn(j6Field,'value'))throw Error('État natif identifié non qualifié.');
 const j6=j6Field?.value,versionField=j6&&typeof j6==='object'?Object.getOwnPropertyDescriptor(j6,'version'):undefined;
 if(versionField&&!Object.hasOwn(versionField,'value'))throw Error('État natif identifié non qualifié.');
 const paidDent=bound.identity.stage==='dent'&&(versionField?.value===2||expeditionNeedsJ6(bound.raw));
 const fullFacts=massif||paidDent;
 // A complete graph is scoped to this one qualified save, never a cache or
 // lifetime freeze. Legitimate native actions may replace modules BEFORE it.
 const facts=fullFacts?captureFrozenNativeFacts(s):null;
 if(fullFacts&&!facts)throw Error('État natif identifié non qualifié.');
 const shape=()=>identifiedExpeditions.get(s)===bound&&bound.core===s.cloches&&bound.world===s.cloches.world&&bound.seed===s.cloches.world.seed&&
  (massif?!!s.dent?.seen&&!!s.massif&&!!s.massifCamp&&!!s.massifChantier:bound.identity.stage==='dent'&&!!s.dent&&!s.massif&&!s.massifCamp&&!s.massifChantier)&&!clochesIdentityOf(s.cloches)&&
  (s.activated===true)===bound.activated&&!!s.moulin===bound.hasMoulin;
 if(!shape())throw Error('Étape identifiée incohérente.');
 // Snapshot exactly the same lexical prior and native pack as the serializer,
 // before the first live provider invocation. Machine changes within existing
 // historical capability are native; adding/removing the capability is not.
 const snapshot=()=>{
  const canonical=saveClochesPayload(s.cloches),o=originals.get(s);
  return pack(o?.canonical===canonical?o.raw:canonical,s);
 };
 const frozen=snapshot(),dent=s.dent,machine=s.moulin;let stale=false;
 const check=()=>{
  try{if(!stale&&(!fullFacts||facts!())&&shape()&&s.dent===dent&&s.moulin===machine&&(fullFacts||snapshot()===frozen))return;}
  catch{/* A malformed transient state cannot become a durable snapshot. */}
  stale=true;throw Error('Carnet identifié modifié pendant la sauvegarde.');
 };
 // Native codec intentionally catches provider failures. Keep a sticky guard:
 // a rejected callback can never be laundered into an otherwise valid no-J6 read.
 const guarded=()=>{check();try{return expeditionCodecOptions(provider);}finally{check();}};
 const payload=saveExpeditionPayload(s,guarded);check();
 if(payload!==frozen)throw Error('Carnet identifié modifié pendant la sauvegarde.');
 const raw=payload===bound.payload?bound.raw:encodeIdentityEnvelope(bound.identity,payload);
 if(!expeditionCodecCurrent(guarded,raw))throw Error('Modèles Mezzanine non admis : carnet préservé.');
 // No provider callback after the final exact native observation. Paid
 // Dent and chantier use the complete graph rather than reserializing at
 // every nested callback, but still require the exact native payload here.
 check();if(fullFacts&&snapshot()!==frozen)throw Error('Carnet identifié modifié pendant la sauvegarde.');
 if(fullFacts)check();return raw;
}
