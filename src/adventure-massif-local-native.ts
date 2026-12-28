/** Pure local Massif action replay and detached revision candidate.
 * No owner/ticket, renderer, repository or write authority is minted here.
 * Only the four native actions may mutate a private, unbound strict clone. */
import {parseIdentityEnvelope,encodeIdentityEnvelope} from './adventure-identity.ts';
import {identityOf,sameIdentity,readIdentifiedMassifChantierSave} from './adventure-codec.ts';
import {readNativeMassifChantierSave,saveExpedition} from './expedition-save.ts';
import {repairNativeChantier,placeNativeMassifCamp} from './expedition-massif-camp.ts';
import {craftNativeChantierCape} from './expedition-massif-craft.ts';
import {nativeMassifChantierForward} from './expedition-massif-store.ts';
import {expeditionCodecOptions,expeditionNeedsJ6,expeditionJ6Forward,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import {readIdentifiedMassifPair,prepareIdentifiedMassifRevision,type PreparedDentRevision} from './adventure-pair-store.ts';
import type {StorageProfile} from './adventure-storage.ts';

type Point=Readonly<{x:number;z:number}>;
export type NativeMassifLocal=
 Readonly<{kind:'repair-chantier'}>|Readonly<{kind:'craft-cape'}>|
 Readonly<{kind:'place-toit';point:Point;angle:number}>|Readonly<{kind:'place-feu';point:Point}>;
function dataRecord(value:unknown,keys:readonly string[]):Record<string,unknown>|null{
 if(!value||typeof value!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(value))||Reflect.ownKeys(value).length!==keys.length)return null;
 const out:Record<string,unknown>=Object.create(null);
 for(const key of keys){const d=Object.getOwnPropertyDescriptor(value,key);if(!d||!('value'in d))return null;out[key]=d.value;}
 return out;
}
/** Capture every primitive before an asynchronous seal/proof or provider callback. */
function localCommand(value:unknown):NativeMassifLocal|null{
 if(!value||typeof value!=='object')return null;
 const kind=Object.getOwnPropertyDescriptor(value,'kind')?.value;
 if(kind==='repair-chantier'||kind==='craft-cape')return dataRecord(value,['kind'])?Object.freeze({kind}):null;
 if(kind!=='place-toit'&&kind!=='place-feu')return null;
 const raw=dataRecord(value,kind==='place-toit'?['kind','point','angle']:['kind','point']);if(!raw||raw.kind!==kind)return null;
 const p=dataRecord(raw.point,['x','z']);if(!p||typeof p.x!=='number'||typeof p.z!=='number'||!Number.isFinite(p.x)||!Number.isFinite(p.z))return null;
 const point=Object.freeze({x:p.x,z:p.z});
 if(kind==='place-feu')return Object.freeze({kind,point});
 if(typeof raw.angle!=='number'||!Number.isFinite(raw.angle))return null;
 return Object.freeze({kind,point,angle:raw.angle});
}
function admission(provider:ExpeditionCodecProvider,raws:readonly string[]){
 const requires=raws.some(expeditionNeedsJ6);let revoked=false;
 const codec:ExpeditionCodecProvider=()=>{const options=expeditionCodecOptions(provider);if(requires&&options.j6LiveLabCodec!==true)revoked=true;return revoked?{}:options;};
 return {codec,current:()=>!requires||codec().j6LiveLabCodec===true&&!revoked};
}
function pairBytes(observed:unknown):string[]{
 if(!observed||typeof observed!=='object')return [];
 return ['primary','backup'].map(k=>Object.getOwnPropertyDescriptor(observed,k)?.value).filter((v):v is string=>typeof v==='string');
}
function replay(raw:string,command:NativeMassifLocal,guard:ReturnType<typeof admission>):string|null{
 const parsed=parseIdentityEnvelope(raw,'massif');if(parsed.kind!=='identified'||!guard.current())return null;
 const source=readNativeMassifChantierSave(parsed.payload,guard.codec);
 if(source.kind!=='composite'||identityOf(source.session)!==null||saveExpedition(source.session,guard.codec)!==parsed.payload||!guard.current())return null;
 const s=source.session,clock=s.cloches.world.t;
 const result=command.kind==='repair-chantier'?repairNativeChantier(s,true):command.kind==='craft-cape'?craftNativeChantierCape(s,true):
  command.kind==='place-toit'?placeNativeMassifCamp(s,'toit',command.point,command.angle):placeNativeMassifCamp(s,'feu',command.point);
 if(!result.ok||s.cloches.world.t!==clock||!guard.current())return null;
 const nextRaw=encodeIdentityEnvelope(parsed.identity,saveExpedition(s,guard.codec));
 if(raw===nextRaw||!guard.current())return null;
 const next=readIdentifiedMassifChantierSave(nextRaw,guard.codec);
 return next.kind==='composite'&&sameIdentity(identityOf(next.session),parsed.identity)&&next.session.cloches.world.t===clock&&guard.current()?nextRaw:null;
}
export function replayIdentifiedMassifLocal(sourceRaw:string,command:NativeMassifLocal,provider:ExpeditionCodecProvider=legacyExpeditionCodec):string|null{
 try{const c=localCommand(command);return c?replay(sourceRaw,c,admission(provider,[sourceRaw])):null;}catch{return null;}
}
/** Detach and strictly qualify the observed pair, live checkpoint and next
 * checkpoint, independently replay the selected action, then reuse the existing
 * pure sealed-candidate builder. The future writer still owes exact two-key CAS,
 * historical source and authentic mounted-owner/asset/current proofs. */
export async function prepareIdentifiedMassifLocalRevision(observed:unknown,sourceRaw:string,nextRaw:string,command:NativeMassifLocal,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<PreparedDentRevision|null>{
 try{
  const c=localCommand(command);if(!c||sourceRaw===nextRaw)return null;
  const source=parseIdentityEnvelope(sourceRaw,'massif'),target=parseIdentityEnvelope(nextRaw,'massif');
  if(source.kind!=='identified'||target.kind!=='identified'||!sameIdentity(source.identity,target.identity))return null;
  const guard=admission(provider,[...pairBytes(observed),sourceRaw,nextRaw]);
  // The existing pair reader synchronously detaches the row before its first
  // provider callback or asynchronous SHA. Never consult the caller row again.
  const old=await readIdentifiedMassifPair(observed,profile,guard.codec);
  if(old.kind!=='stable'||old.row.revision>=Number.MAX_SAFE_INTEGER||old.row.primary===nextRaw||!sameIdentity(old.identity,source.identity)||!guard.current())return null;
  const live=readIdentifiedMassifChantierSave(sourceRaw,guard.codec),next=readIdentifiedMassifChantierSave(nextRaw,guard.codec);
  if(live.kind!=='composite'||next.kind!=='composite'||!sameIdentity(identityOf(live.session),source.identity)||!sameIdentity(identityOf(next.session),source.identity)||next.session.cloches.world.t!==live.session.cloches.world.t||!guard.current())return null;
  if(!nativeMassifChantierForward(old.session,live.session)||!expeditionJ6Forward(old.session,live.session)||!nativeMassifChantierForward(live.session,next.session)||!expeditionJ6Forward(live.session,next.session))return null;
  if(replay(sourceRaw,c,guard)!==nextRaw||!guard.current())return null;
  const prepared=await prepareIdentifiedMassifRevision(old.row,nextRaw,profile,guard.codec);
  return prepared&&!prepared.unchanged&&guard.current()?prepared:null;
 }catch{return null;}
}
