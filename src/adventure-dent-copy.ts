/** Explicit title-only Dent copy issuer. Neither an archive/file nor a row,
 * seed, old origin, or unkeyed seal is an admission to write or play. */
import {readLegacyCatalogue,lookupLegacyArchive,type StorageProfile} from './adventure-storage.ts';
import {readDentLabCopies,samePairRecord,type ExpeditionRecord} from './expedition-dent-store.ts';
import {readIdentifiedDentPair,identifiedDentCopyCatalogueMatches,sameIdentifiedPair,type IdentifiedDentRepository,type IdentifiedMassifRepository,type DentGenesisResult,type SealedPair} from './adventure-pair-store.ts';
import {parseIdentityEnvelope,proofOfSealed,stageIdFor,encodeIdentityEnvelope,type Selected,type Identity} from './adventure-identity.ts';
import {readNativeDentSave,saveExpeditionPayload,readIdentifiedDentSave,identityOf,sameIdentity,saveIdentifiedExpedition} from './expedition-save.ts';
import {presentationNativeDent} from './expedition-dent.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {expeditionCodecCurrent,expeditionCodecOptions,expeditionNeedsJ6,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import {createAdventureOwnership,claimBelongsToLease,type OwnerLease,type StageClaim} from './adventure-ownership.ts';
import type {ExpeditionSession} from './expedition-session.ts';

type Source={kind:'legacy';row:SealedPair}|{kind:'identified';row:SealedPair}|{kind:'archive';id:string};
type Qualified={source:Source;row:SealedPair;sourceIdentity:Identity|null;archiveBytes?:Uint8Array};
declare const selectionBrand:unique symbol;
export type DentCopySelection=Readonly<{[selectionBrand]:true;selected:Selected}>;
export type DentCopyInspection=Readonly<{repo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;identity:Identity;raw:string;session:ExpeditionSession;lease:OwnerLease;claim:StageClaim;writerRef:object;current():boolean;verifySource(codec:ExpeditionCodecProvider):Promise<boolean>}>;
type Issued={view:DentCopyInspection;begun:boolean;checking:boolean};
const tickets=new WeakMap<object,Issued>();
const ref=(v:unknown):v is object=>!!v&&typeof v==='object';
function access(ticket:unknown,repo:unknown,begin:boolean){if(!ref(ticket))return null;const t=tickets.get(ticket);if(!t||t.begun||t.checking||t.view.repo!==repo)return null;t.checking=true;try{if(!t.view.current())return null;if(begin)t.begun=true;return t.view;}catch{return null;}finally{t.checking=false;}}
export const inspectDentCopy=(ticket:unknown,repo:unknown)=>access(ticket,repo,false);
export const beginDentCopy=(ticket:unknown,repo:unknown)=>access(ticket,repo,true);
const refused=(reason:Extract<DentGenesisResult,{kind:'refused'|'recovery'}>['reason']):DentGenesisResult=>Object.freeze({kind:'refused',reason});
const recovery=(reason:Extract<DentGenesisResult,{kind:'refused'|'recovery'}>['reason']):DentGenesisResult=>Object.freeze({kind:'recovery',reason});
const equalBytes=(a:Uint8Array,b:Uint8Array)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function exactRecord(a:unknown,b:SealedPair){try{return !!a&&typeof a==='object'&&samePairRecord(a as ExpeditionRecord,b);}catch{return false;}}
function identifiedFormat(profile:StorageProfile){return 'duskvarn-'+(profile==='j6-lab'?'j6-lab-':'')+'dent-identity-pair.v1';}
function unpack(bytes:Uint8Array,profile:StorageProfile){try{const raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes),j=JSON.parse(raw);if(!j||typeof j!=='object'||Array.isArray(j)||Object.keys(j).length!==2||!Object.hasOwn(j,'record'))return null;return j.format==='duskvarn-dent-pair.v1'?{legacy:true,row:j.record as SealedPair}:j.format===identifiedFormat(profile)?{legacy:false,row:j.record as SealedPair}:null;}catch{return null;}}

export function createIdentifiedDentCopyAdmission(dentRepo:IdentifiedDentRepository,massifRepo:IdentifiedMassifRepository,factory:IDBFactory|undefined,provider:ExpeditionCodecProvider,timeout?:number){
 if(!identifiedDentCopyCatalogueMatches(dentRepo,massifRepo,factory))return null;
 const ownership=createAdventureOwnership(),profile=dentRepo.profile,selections=new WeakMap<object,{q:Qualified;selected:Selected}>();let disposed=false,pending=false;
 async function qualify(source:Source,codec:ExpeditionCodecProvider):Promise<Qualified|null>{
  try{
   if(source.kind==='identified'){
    const parsed=parseIdentityEnvelope(source.row.primary,'dent');if(parsed.kind!=='identified')return null;
    const old=await dentRepo.lookup(parsed.identity.adventureId);if(old.kind!=='stable'||!sameIdentifiedPair(old.row,source.row)||!sameIdentity(old.identity,parsed.identity))return null;
    const proved=await readIdentifiedDentPair(old.row,profile,codec);if(proved.kind!=='stable'||!sameIdentifiedPair(proved.row,source.row))return null;
    return {source,row:proved.row,sourceIdentity:proved.identity};
   }
   if(source.kind==='legacy'){
    const read=await readLegacyCatalogue(factory,'dent',timeout);if(read.kind!=='present')return null;
    const hits=read.rows.filter(x=>{const r=x.record as Partial<SealedPair>|undefined;return r?.id===source.row.id||r?.origin===source.row.origin;});
    if(hits.length!==1||hits[0].kind!=='shape'||!exactRecord(hits[0].record,source.row))return null;
    const proved=await readDentLabCopies(hits[0].record as ExpeditionRecord,codec);if(proved.kind!=='stable'||!exactRecord(proved.sealed,source.row))return null;
    return {source,row:proved.sealed,sourceIdentity:null};
   }
   const a=await lookupLegacyArchive(factory,profile,'dent',source.id,timeout);if(a.kind!=='preserved')return null;
   const p=unpack(a.bytes,profile);if(!p)return null;
   if(p.legacy){const r=await readDentLabCopies(p.row,codec);return r.kind==='stable'?{source,row:r.sealed,sourceIdentity:null,archiveBytes:Uint8Array.from(a.bytes)}:null;}
   const r=await readIdentifiedDentPair(p.row,profile,codec);return r.kind==='stable'?{source,row:r.row,sourceIdentity:r.identity,archiveBytes:Uint8Array.from(a.bytes)}:null;
  }catch{return null;}
 }
 function selectedPayload(q:Qualified,selected:Selected,codec:ExpeditionCodecProvider){try{
  const raw=q.row[selected],parsed=q.sourceIdentity?parseIdentityEnvelope(raw,'dent'):null;
  if(q.sourceIdentity&&(parsed?.kind!=='identified'||!sameIdentity(parsed.identity,q.sourceIdentity)))return null;
  const payload=parsed?.kind==='identified'?parsed.payload:raw,native=readNativeDentSave(payload,codec);
  // The destination is a Dent playable from this catalogue, not a way to
  // force a new activation or discard dormant capability from an older copy.
  if(native.kind!=='composite'||!presentationNativeDent(native.session)||saveExpeditionPayload(native.session,codec)!==payload)return null;
  return payload;
 }catch{return null;}}
 async function offer(source:Source):Promise<readonly DentCopySelection[]>{
  if(disposed||pending)return [];
  try{const exactSource=source.kind==='archive'?Object.freeze({kind:'archive' as const,id:source.id}):Object.freeze({kind:source.kind,row:structuredClone(source.row)}),q=await qualify(exactSource,provider);if(!q||disposed||pending)return [];
   const choices:DentCopySelection[]=[];for(const selected of ['primary','backup'] as const){if(selected==='backup'&&q.row.backup===q.row.primary||!selectedPayload(q,selected,provider))continue;await proofOfSealed(q.row,selected);if(disposed||pending)return [];const token=Object.freeze({selected}) as DentCopySelection;selections.set(token,{q,selected});choices.push(token);}return Object.freeze(choices);
  }catch{return [];}
 }
 async function copy(token:unknown,explicit:boolean,titleCurrent:()=>boolean):Promise<DentGenesisResult>{
  if(disposed||pending||explicit!==true||!ref(token)||typeof titleCurrent!=='function')return refused('authority');const selected=selections.get(token);if(!selected)return refused('authority');selections.delete(token);pending=true;let oldLease:OwnerLease|undefined,lease:OwnerLease|undefined,claim:StageClaim|undefined,ticket:object|undefined,issued:Issued|undefined,result:DentGenesisResult=refused('authority');
  let revoked=false;const requires=expeditionNeedsJ6(selected.q.row.primary)||expeditionNeedsJ6(selected.q.row.backup),currentBase=()=>{try{if(revoked||disposed||!pending||!titleCurrent()||oldLease&&!oldLease.current()||lease&&!lease.current()||claim&&!claim.current()){revoked=true;return false;}return true;}catch{revoked=true;return false;}};
  const codec:ExpeditionCodecProvider=()=>{if(!currentBase())return {};const options=expeditionCodecOptions(provider);if(!currentBase()||requires&&options.j6LiveLabCodec!==true){revoked=true;return {};}return options;};
  const current=()=>currentBase()&&(!requires||codec().j6LiveLabCodec===true)&&!revoked;
  const q=selected.q;
  const verify=async (admitted:ExpeditionCodecProvider)=>{if(!current())return false;const latest=await qualify(q.source,admitted);return current()&&!!latest&&exactRecord(latest.row,q.row)&&(q.sourceIdentity===null?latest.sourceIdentity===null:sameIdentity(latest.sourceIdentity,q.sourceIdentity))&&(!q.archiveBytes||!!latest.archiveBytes&&equalBytes(latest.archiveBytes,q.archiveBytes));};
  try{
   if(!current())return refused('authority');
   if(q.sourceIdentity){const old=await ownership.acquire(q.sourceIdentity.adventureId);if(!old)return refused('authority');oldLease=old;if(!current())return refused('authority');}
   if(!await verify(codec))return refused('authority');const payload=selectedPayload(q,selected.selected,codec);if(!payload||!current())return refused('codec');
   const evidence=await proofOfSealed(q.row,selected.selected);if(!current())return refused('authority');
   const id=crypto.randomUUID();if(id===q.sourceIdentity?.adventureId)return refused('occupied');
   const identity:Identity={adventureId:id,stage:'dent',stageId:stageIdFor(id,'dent'),parent:{relation:'copy',adventureId:q.sourceIdentity?.adventureId??null,stageId:q.sourceIdentity?.stageId??null,evidence}};
   const raw=encodeIdentityEnvelope(identity,payload),r=readIdentifiedDentSave(raw,codec);if(r.kind!=='composite'||!current()||saveIdentifiedExpedition(r.session,codec)!==raw||!sameIdentity(identityOf(r.session),identity))return refused('codec');
   const facts=captureFrozenNativeFacts(r.session);if(!facts)return refused('codec');
   const acquired=await ownership.acquire(id);if(!acquired)return refused('authority');lease=acquired;if(!current())return refused('authority');
   const writerRef=Object.freeze({}),target=lease.claim(identity.stageId,r.session,writerRef);if(!target)return refused('authority');claim=target;
   const view=DentCopyInspectionValue(dentRepo,massifRepo,identity,raw,r.session,lease,claim,writerRef,()=>current()&&facts(),verify);
   ticket=Object.freeze({});issued={view,begun:false,checking:false};tickets.set(ticket,issued);
   result=await dentRepo.copyDent(ticket);if(result.kind==='committed'&&!current())result=recovery('authority');
  }catch{result=issued?.begun?recovery('error'):refused('error');}
  finally{if(ticket)tickets.delete(ticket);let released=true;for(const owner of [lease,oldLease])if(owner)try{owner.retire();if(!await owner.releaseAfterRetire())released=false;}catch{released=false;}if(result.kind==='committed'&&(!released||disposed))result=recovery('authority');pending=false;}
  return result;
 }
 function invalidatePage(){disposed=true;ownership.invalidatePage();}
 return Object.freeze({offer,copy,invalidatePage});
}
function DentCopyInspectionValue(repo:IdentifiedDentRepository,massifRepo:IdentifiedMassifRepository,identity:Identity,raw:string,session:ExpeditionSession,lease:OwnerLease,claim:StageClaim,writerRef:object,current:()=>boolean,verifySource:(codec:ExpeditionCodecProvider)=>Promise<boolean>):DentCopyInspection{
 return Object.freeze({repo,massifRepo,identity,raw,session,lease,claim,writerRef,current:()=>current()&&claimBelongsToLease(claim,lease)&&claim.matches(identity.stageId,session,writerRef)&&lease.slot()===null,verifySource});
}
