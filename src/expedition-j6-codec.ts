import {parseIdentityEnvelope,OUTER_COMPOSITE_MAX} from './adventure-identity.ts';
/** Owner-scoped J6 admission for canonical expedition reads and pair CAS.
 * Defaults preserve opaque V2 and never admit historical V1. A live provider
 * comes from the authenticated renderer; this layer does not load or draw. */
import type {ExpeditionSession} from './expedition-session.ts';
import {CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY,type J6CodecOptions} from './world.ts';
export type ExpeditionCodecProvider=()=>Readonly<J6CodecOptions>;
export const legacyExpeditionCodec:ExpeditionCodecProvider=()=>({});
const owners=new WeakMap<ExpeditionSession,ExpeditionCodecProvider>();
export const expeditionCodecFor=(s:ExpeditionSession):ExpeditionCodecProvider=>owners.get(s)??legacyExpeditionCodec;
export function bindExpeditionCodec(s:ExpeditionSession,provider:ExpeditionCodecProvider){owners.set(s,provider);return s;}
export function expeditionCodecOptions(provider:ExpeditionCodecProvider=legacyExpeditionCodec):J6CodecOptions{
 try{return provider().j6LiveLabCodec===true?{j6LiveLabCodec:true}:{};}catch{return {};}
}
const MAX=400_000,LEGACY_MAX=170_000;
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const claim=(j:unknown)=>obj(j)&&(obj(j.j6)&&j.j6.version===2||Array.isArray(j.requires)&&j.requires.includes(CONSTRUCTION_MEZZANINE_LIVE_CAPABILITY));
/** Load/preserve hint only: bounded parsing, one nested prior, never decoding or
 * accepting a claimed J6. Old V10 or arbitrary recursively nested JSON is not
 * interpreted as the v11 envelope. */
export function expeditionNeedsJ6(raw:string|null):boolean{
 if(typeof raw!=='string')return false;
 // Legacy hint semantics unchanged. Only a strictly parsed outer wrapper
 // can enter the new path; no recursive reinterpretation of payload fields.
 if(raw.startsWith('{"version":12,')){
  if(raw.length>OUTER_COMPOSITE_MAX||new TextEncoder().encode(raw).length>OUTER_COMPOSITE_MAX)return false;
  const outer=parseIdentityEnvelope(raw);if(outer.kind!=='identified')return false;raw=outer.payload;
 }
 if(raw.length>MAX)return false;
 try{const j:unknown=JSON.parse(raw);if(claim(j))return true;
  return obj(j)&&j.version===11&&typeof j.prior==='string'&&j.prior.length<=LEGACY_MAX&&claim(JSON.parse(j.prior));
 }catch{return false;}
}
export function expeditionCodecCurrent(provider:ExpeditionCodecProvider,...raws:(string|null)[]){return !raws.some(expeditionNeedsJ6)||expeditionCodecOptions(provider).j6LiveLabCodec===true;}
/** A route/dormant-copy transition cannot make a new payment or remove paid
 * parts offshore. Native home edits remain reversible and are validated by
 * the world codec; old no-J6 routes retain precisely their old policy. */
export function expeditionJ6Forward(old:ExpeditionSession,next:ExpeditionSession){
 const a=old.cloches.world,b=next.cloches.world,aa=a.j6?.version===2?a.j6:undefined,bb=b.j6?.version===2?b.j6:undefined;
 if(!aa&&!bb)return true;if(b.serial<a.serial)return false;
 const away=(s:ExpeditionSession)=>s.cloches.world.region!=='home'||s.cloches.world.nav.mode==='sailing'||!!s.cloches.excursion||!!s.dent?.trip||!!s.massif?.trip;
 const fromAway=away(old),toAway=away(next);
 return !fromAway&&!toAway||((!fromAway||!aa?.on)&&(!toAway||!bb?.on)&&JSON.stringify(aa?.references)===JSON.stringify(bb?.references));
}
