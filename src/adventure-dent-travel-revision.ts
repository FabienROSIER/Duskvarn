/** Pure qualification of a Dent-only travel revision. These detached candidate
 * bytes never confer a write, lease, renderer, or mounting capability. */
import {parseIdentityEnvelope,encodeIdentityEnvelope} from './adventure-identity.ts';
import {identityOf,sameIdentity,readIdentifiedDentSave} from './adventure-codec.ts';
import {readNativeDentSave,saveExpedition} from './expedition-save.ts';
import {expeditionCodecOptions,expeditionNeedsJ6,expeditionJ6Forward,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import {readIdentifiedDentPair,prepareIdentifiedDentRevision,type PreparedDentRevision} from './adventure-pair-store.ts';
import {applySelectedNativeDentTravel,type NativeDentTravel} from './adventure-dent-travel-native.ts';
import type {StorageProfile} from './adventure-storage.ts';

const validCommand=(c:unknown):c is NativeDentTravel=>c==='return-goulet'||c==='enter-dent';
function admission(provider:ExpeditionCodecProvider,raws:readonly string[]){
 const requires=raws.some(expeditionNeedsJ6);let revoked=false;
 const codec:ExpeditionCodecProvider=()=>{const options=expeditionCodecOptions(provider);if(requires&&options.j6LiveLabCodec!==true)revoked=true;return revoked?{}:options;};
 return {codec,current:()=>!requires||codec().j6LiveLabCodec===true&&!revoked};
}
function pairBytes(observed:unknown):string[]{
 if(!observed||typeof observed!=='object')return [];
 return ['primary','backup'].map(k=>Object.getOwnPropertyDescriptor(observed,k)?.value).filter((v):v is string=>typeof v==='string');
}
function replay(raw:string,command:NativeDentTravel,guard:ReturnType<typeof admission>):string|null{
 const parsed=parseIdentityEnvelope(raw,'dent');if(parsed.kind!=='identified'||!guard.current())return null;
 const source=readNativeDentSave(parsed.payload,guard.codec);
 // The action only ever receives this strict private native v11 clone; the
 // identified live graph (including its original writer) is not touched here.
 if(source.kind!=='composite'||identityOf(source.session)!==null||saveExpedition(source.session,guard.codec)!==parsed.payload||!guard.current())return null;
 const s=source.session,clock=s.cloches.world.t;
 if(!applySelectedNativeDentTravel(s,command).ok||s.cloches.world.t!==clock||!guard.current())return null;
 const nextRaw=encodeIdentityEnvelope(parsed.identity,saveExpedition(s,guard.codec));
 if(raw===nextRaw||!guard.current())return null;
 const next=readIdentifiedDentSave(nextRaw,guard.codec);
 return next.kind==='composite'&&sameIdentity(identityOf(next.session),parsed.identity)&&next.session.cloches.world.t===clock&&guard.current()?nextRaw:null;
}
export function replayIdentifiedDentTravel(sourceRaw:string,command:NativeDentTravel,provider:ExpeditionCodecProvider=legacyExpeditionCodec):string|null{
 try{return validCommand(command)?replay(sourceRaw,command,admission(provider,[sourceRaw])):null;}catch{return null;}
}

/** Preserve unsaved native movement, independently validate the exact source
 * and target as forward revisions of the detached observed Dent pair, and
 * require the target bytes to be the one selected native action's exact replay.
 * The actual writer separately owes live-owner/asset checks and exact CAS. */
export async function prepareIdentifiedDentTravelRevision(observed:unknown,sourceRaw:string,nextRaw:string,command:NativeDentTravel,profile:StorageProfile,provider:ExpeditionCodecProvider=legacyExpeditionCodec):Promise<PreparedDentRevision|null>{
 try{
  if(!validCommand(command)||sourceRaw===nextRaw)return null;
  const source=parseIdentityEnvelope(sourceRaw,'dent'),target=parseIdentityEnvelope(nextRaw,'dent');
  if(source.kind!=='identified'||target.kind!=='identified'||!sameIdentity(source.identity,target.identity))return null;
  const guard=admission(provider,[...pairBytes(observed),sourceRaw,nextRaw]);
  // Pair reader synchronously detaches row and seals before first asynchronous
  // proof. We must never reread the caller's row after that boundary.
  const old=await readIdentifiedDentPair(observed,profile,guard.codec);
  if(old.kind!=='stable'||old.row.revision>=Number.MAX_SAFE_INTEGER||old.row.primary===nextRaw||!sameIdentity(old.identity,source.identity)||!guard.current())return null;
  const live=readIdentifiedDentSave(sourceRaw,guard.codec),next=readIdentifiedDentSave(nextRaw,guard.codec);
  if(live.kind!=='composite'||next.kind!=='composite'||!sameIdentity(identityOf(live.session),source.identity)||!sameIdentity(identityOf(next.session),source.identity)||next.session.cloches.world.t!==live.session.cloches.world.t||!guard.current())return null;
  if(!expeditionJ6Forward(live.session,next.session)||replay(sourceRaw,command,guard)!==nextRaw||!guard.current())return null;
  // Reuse the native Dent/monotone/J6 validator on both checkpoints. The
  // intermediate candidate is discarded; only one successor seal advances
  // relative to the original row, not relative to an unsaved source revision.
  if(!await prepareIdentifiedDentRevision(old.row,sourceRaw,profile,guard.codec)||!guard.current())return null;
  const prepared=await prepareIdentifiedDentRevision(old.row,nextRaw,profile,guard.codec);
  return prepared&&!prepared.unchanged&&guard.current()?prepared:null;
 }catch{return null;}
}
