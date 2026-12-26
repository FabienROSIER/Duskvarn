import {preserveAlpinePairFile} from './alpine-pair-files.ts';
import {expeditionCodecFor} from './expedition-j6-codec.ts';
/** Exclusive ordinary-time lease of a sealed expedition, issued only from
 * a current native alpine owner and its actual presented stage. The ordinary
 * UI can retain the same State object; only this serialized CAS queue writes
 * the existing Dent/Massif pair. No localStorage slot is opened or rewritten. */
import type {Object3D} from 'three';
import type {ExpeditionSession} from './expedition-session.ts';
import {saveExpedition} from './expedition-save.ts';
import {presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import {presentedStageCurrent,type CanonicalAlpineClaim,type CanonicalCandidateSubject} from './canonical-alpine-host.ts';
import {isDentLabRepository,readDentLabCopies,samePairRecord,type DentLabRepository,type ExpeditionRecord} from './expedition-dent-store.ts';
import {isMassifChantierLabRepository,readMassifChantierLabCopies,type MassifChantierLabRepository} from './expedition-massif-store.ts';
type Repo=DentLabRepository|MassifChantierLabRepository;
export type OrdinaryCompositeLease=Readonly<{session:ExpeditionSession;kind:'dent'|'massif';active():boolean;conflict():boolean;acknowledged():ExpeditionRecord;save():Promise<boolean>;close():Promise<ExpeditionRecord|null>;abandon(explicit:boolean):Promise<boolean>;exportCopy():Promise<string|null>}>;
type Request={repo:Repo;row:ExpeditionRecord;subject:CanonicalCandidateSubject;claim:CanonicalAlpineClaim;root:Object3D;frame:object;current():boolean;retire():void};
// One native proprietor at a time for the same issued repo in this realm.
// A different tab cannot acquire our JS lease, but still loses exact row CAS
// if its snapshot is stale; a conflict retires the ordinary input authority.
const borrowed=new WeakMap<object,object>();
export const ordinaryBorrowHeld=(repo:object)=>borrowed.has(repo);
const issued=new WeakSet<object>();
export const isOrdinaryCompositeLease=(v:unknown):v is OrdinaryCompositeLease=>!!v&&typeof v==='object'&&issued.has(v);
export async function acquireOrdinaryCompositeLease(input:Request,explicit:boolean):Promise<OrdinaryCompositeLease|null>{
 const {repo,subject,claim,root,frame}=input,session=subject.session;
 const kind=isDentLabRepository(repo)?'dent':isMassifChantierLabRepository(repo)?'massif':null;
 if(explicit!==true||!kind||ordinaryBorrowHeld(repo)||!presentationNativeAlpineBorrowable(session))return null;
 const token=Object.freeze({});borrowed.set(repo,token);let installed=false,open=false,closing=false,failed=false;
 let mounted=structuredClone(input.row),tail=Promise.resolve(true),pending:{raw:string;job:Promise<boolean>}|null=null,closeJob:Promise<ExpeditionRecord|null>|null=null;
 const owns=()=>borrowed.get(repo)===token;
 const cleanup=()=>{open=false;if(owns())borrowed.delete(repo);};
 const read=(row:ExpeditionRecord)=>kind==='dent'?readDentLabCopies(row,expeditionCodecFor(session)):readMassifChantierLabCopies(row,expeditionCodecFor(session));
 const live=()=>owns()&&open&&!failed;
 const fail=()=>{failed=true;return false;};
 const active=()=>live()&&!closing;
 function snapshot(){try{return saveExpedition(session);}catch{return null;}}
 async function exactAck(row:ExpeditionRecord|null,expected:ExpeditionRecord,raw:string){
  if(!row||row.id!==expected.id||row.origin!==expected.origin||row.primary!==raw)return null;
  if(raw===expected.primary){if(!samePairRecord(row,expected))return null;}
  else if(row.revision!==expected.revision+1||row.backup!==expected.primary||row.backupSeal?.digest!==expected.primarySeal?.digest||row.primarySeal?.parent!==expected.primarySeal?.digest)return null;
  const checked=await read(row);return checked.kind==='stable'&&samePairRecord(checked.sealed,row)&&saveExpedition(checked.session)===raw?checked.sealed:null;
 }
 function enqueue(raw:string):Promise<boolean>{
  if(!live())return Promise.resolve(false);if(pending?.raw===raw)return pending.job;
  const job=tail.then(async()=>{
   if(!live())return false;const expectedRef=mounted,expected=structuredClone(mounted),guard=()=>live()&&mounted===expectedRef;
   try{
    let durable:ExpeditionRecord|null=null;
    try{const ack=await repo.save(expected,raw,guard),observed=await repo.get(expected.id);if(await exactAck(ack,expected,raw)&&observed&&samePairRecord(ack,observed))durable=observed;}catch{}
    if(!durable){const observed=await repo.get(expected.id);if(observed&&samePairRecord(observed,expected))return false;durable=await exactAck(observed,expected,raw);if(!durable)return fail();}
    if(!guard())return fail();mounted=structuredClone(durable);return true;
   }catch{return fail();}
  });tail=job;pending={raw,job};void job.then(()=>{if(pending?.job===job)pending=null;});return job;
 }
 function save(){if(!active())return Promise.resolve(false);const raw=snapshot();return raw===null?Promise.resolve(fail()):enqueue(raw);}
 function close(){
  if(closeJob)return closeJob;if(!active())return Promise.resolve(null);const raw=snapshot();if(raw===null){fail();return Promise.resolve(null);}closing=true;
  closeJob=enqueue(raw).then(async ok=>{if(!ok||!live())return null;try{const expected=mounted,observed=await repo.get(expected.id);if(!live()||!observed||!samePairRecord(expected,observed)||snapshot()!==raw||expected.primary!==raw||!await exactAck(observed,expected,raw)||!live()||snapshot()!==raw){fail();return null;}const again=await repo.get(expected.id);if(!live()||!again||!samePairRecord(again,expected)||snapshot()!==raw){fail();return null;}const result=structuredClone(expected);cleanup();return result;}catch{fail();return null;}}).finally(()=>{closing=false;closeJob=null;});return closeJob;
 }
 async function abandon(consent:boolean){if(consent!==true||!open||closing||!owns())return false;closing=true;try{await tail;if(!owns()||!open)return false;cleanup();return true;}finally{closing=false;}}
 async function exportCopy(){const observed=structuredClone(mounted);try{return await repo.exportCopy(observed);}catch{return preserveAlpinePairFile(kind!,observed);}}
 try{
  const expectedRaw=saveExpedition(session),nonce=presentedStageCurrent(claim,root,frame,subject);
  const current=()=>{try{return owns()&&!!nonce&&input.current()&&saveExpedition(session)===expectedRaw&&presentedStageCurrent(claim,root,frame,subject)===nonce;}catch{return false;}};
  if(!current()||mounted.primary!==expectedRaw)return null;
  const observed=await repo.get(mounted.id);if(!observed||!samePairRecord(observed,mounted)||!current())return null;
  const verified=await read(observed);if(verified.kind!=='stable'||!samePairRecord(verified.sealed,mounted)||saveExpedition(verified.session)!==expectedRaw||!current())return null;
  const again=await repo.get(mounted.id);if(!again||!samePairRecord(again,mounted)||!current())return null;
  // Retire actual stage and scheduler before publishing the borrowed authority.
  input.retire();if(presentedStageCurrent(claim,root,frame,subject)||!owns()||saveExpedition(session)!==expectedRaw)return null;
  mounted=verified.sealed;open=installed=true;const lease=Object.freeze({session,kind,active,conflict:()=>failed,acknowledged:()=>structuredClone(mounted),save,close,abandon,exportCopy});issued.add(lease);return lease;
 }catch{return null;}finally{if(!installed)cleanup();}
}
