/** Pure LAB candidate gate, never imported by native State, save, UI or renderer.
 * Trusted ports are still abstract: no native payment or GLB readiness proven. */
import {previewAuthority,commitAuthority,type AuthorityState,type AuthorityContext,type AuthorityIntent,type AuthorityTicket,type AuthorityReceipt,type Cost} from './construction-mezzanine-authority.ts';
type Result<T>={ok:true}&T|{ok:false;why:string};
type Requirement={id:string;artifact:string;sha256:string};
type ModelReceipt=Requirement&{loaded:true};
type Read={bytes:string;facts:string;authority:AuthorityState;context:AuthorityContext};
export type CasPorts<Owner extends object>={
 read(owner:Owner,epoch:number):Read|undefined;
 requirements(owner:Owner,ticket:AuthorityTicket):readonly Requirement[]|undefined;
 registry(owner:Owner,required:readonly Requirement[]):{generation:number;entries:readonly ModelReceipt[]}|undefined;
};
type Snapshot={key:string;authority:AuthorityState;context:AuthorityContext};
type Quote={cost:Cost;memberId:string;refId:string};
type Held<Owner extends object>={owner:Owner;epoch:number;key:string;ticket:AuthorityTicket;models:string};
const fail=(why:string)=>({ok:false as const,why});
const validInt=(n:number)=>Number.isSafeInteger(n)&&n>=0;
const validRequirement=(r:Requirement)=>!!r&&typeof r.id==='string'&&r.id.length>0&&typeof r.artifact==='string'&&r.artifact.length>0&&/^[0-9a-f]{64}$/.test(r.sha256);
export function createJ6CasLab<Owner extends object>(ports:CasPorts<Owner>){
 let active:Owner|undefined,epoch=0;
 const tokens=new WeakMap<object,Held<Owner>>(),retired=new WeakSet<Owner>();
 function bump(){if(epoch===Number.MAX_SAFE_INTEGER){active=undefined;return false;}epoch++;return true;}
 function current(owner:Owner,e:number){return active===owner&&!retired.has(owner)&&e===epoch;}
 function bind(owner:Owner){if(!owner||typeof owner!=='object'||!bump())return false;active=retired.has(owner)?undefined:owner;return active===owner;}
 function invalidate(owner:Owner){return active===owner&&bump();}
 function snapshot(owner:Owner,e:number):Snapshot|undefined{
  const r=ports.read(owner,e);
  if(!r||typeof r.bytes!=='string'||!r.bytes.length||typeof r.facts!=='string'||!r.facts.length||r.authority.epoch!==e||!validInt(r.context.revision))return;
  const authority=structuredClone(r.authority);
  return {key:JSON.stringify([r.bytes,r.facts,authority,r.context.revision]),authority,context:r.context};
 }
 function modelEvidence(owner:Owner,ticket:AuthorityTicket):string|undefined{
  // No caller-supplied ready boolean. A trusted (future) model manifest maps
  // every derived unit to an exact digest; a separate registry proves receipt.
  const input=ports.requirements(owner,ticket);
  if(!input||!input.length||input.some(r=>!validRequirement(r)))return;
  const required=input.map(r=>({id:r.id,artifact:r.artifact,sha256:r.sha256})).sort((a,b)=>a.id.localeCompare(b.id));
  const ids=new Set(ticket.preview.units.map(u=>u.id));
  if(required.length!==ids.size||new Set(required.map(r=>r.id)).size!==ids.size||required.some(r=>!ids.has(r.id)))return;
  const got=ports.registry(owner,required.map(r=>Object.freeze({...r})));
  if(!got||!validInt(got.generation)||!Array.isArray(got.entries)||got.entries.length!==required.length||got.entries.some(r=>!validRequirement(r)||r.loaded!==true))return;
  const actual=got.entries.map(r=>({id:r.id,artifact:r.artifact,sha256:r.sha256})).sort((a,b)=>a.id.localeCompare(b.id));
  if(JSON.stringify(actual)!==JSON.stringify(required))return;
  return JSON.stringify([got.generation,required]);
 }
 function preview(owner:Owner,intent:AuthorityIntent):Result<{token:object;quote:Quote}>{
  if(active!==owner||retired.has(owner)||!bump())return fail('propriétaire indisponible');
  // Purchase-only D/L experiment; no removal or B/H model claim.
  if(!intent||intent.action==='remove'||!['D','L'].includes(intent.kind))return fail('intention LAB non qualifiée');
  const e=epoch;
  try{
   const initial=snapshot(owner,e);if(!initial||!current(owner,e))return fail('snapshot indisponible');
   const p=previewAuthority(initial.authority,structuredClone(intent),initial.context);if(!p.ok)return p;
   const models=modelEvidence(owner,p.ticket),after=snapshot(owner,e);
   if(!models||!after||after.key!==initial.key||!current(owner,e))return fail('modèle ou snapshot périmé');
   const token=Object.freeze({});tokens.set(token,{owner,epoch:e,key:initial.key,ticket:p.ticket,models});
   return {ok:true,token,quote:Object.freeze({cost:Object.freeze({...p.ticket.cost}),memberId:p.ticket.memberId,refId:p.ticket.refId})};
  }catch{return fail('aperçu indisponible');}
 }
 function confirm(owner:Owner,token:object):Result<{candidate:AuthorityState;receipt:AuthorityReceipt}>{
  if(!token||typeof token!=='object')return fail('confirmation inconnue');
  const held=tokens.get(token);if(!held||held.owner!==owner||!current(owner,held.epoch))return fail('aperçu périmé');
  // Consume first, never make a failed confirmation reusable; reentrant
  // calls cannot revive this ticket. Final check detects explicit events.
  tokens.delete(token);const e=held.epoch;
  try{
   const before=snapshot(owner,e);if(!before||before.key!==held.key||!current(owner,e))return fail('snapshot périmé');
   const models=modelEvidence(owner,held.ticket);
   if(!models||models!==held.models||!current(owner,e))return fail('modèle périmé');
   const result=commitAuthority(before.authority,held.ticket,before.context);if(!result.ok)return result;
   const lastModels=modelEvidence(owner,held.ticket),after=snapshot(owner,e);
   if(!after||after.key!==held.key||lastModels!==models||!current(owner,e))return fail('confirmation périmée');
   // Candidate only. Retire this exact owner so an unapplied result cannot
   // be used to issue another candidate from the same old native head.
   retired.add(owner);return {ok:true,candidate:result.state,receipt:result.receipt};
  }catch{return fail('confirmation indisponible');}
  finally{if(current(owner,e)||active===owner&&epoch===e)bump();}
 }
 return Object.freeze({bind,invalidate,cancel:invalidate,preview,confirm});
}
