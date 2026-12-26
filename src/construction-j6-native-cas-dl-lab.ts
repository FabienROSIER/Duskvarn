/** Explicit LAB Three stage only. Authentic first D/L presentation gates a
 * pure CAS candidate; no native debit, save write, renderer or gameplay binding. */
import type {Group,Object3D} from 'three';
import {loadJ6DLBytes,createJ6DLProjection,mountedJ6DLProjection} from './construction-j6-dl-loader.ts';
import {createJ6DLContentSeal} from './construction-j6-dl-content-lab.ts';
import {previewAuthority,type AuthorityIntent,type AuthorityTicket} from './construction-mezzanine-authority.ts';
import type {AssemblyPlan} from './construction-mezzanine-assembly.ts';
import type {CasPorts} from './construction-mezzanine-cas-lab.ts';
import {createJ6NativeReadOnlyCasLab} from './construction-mezzanine-native-cas-lab.ts';
import {readJ6NativeLabEpoch,readJ6NativeLabSnapshot,type State} from './world.ts';

const ARTIFACT='src/assets/construction-j6-dl.glb',SHA='e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67';
type Loaded=Awaited<ReturnType<typeof loadJ6DLBytes>>;
type Assets=Pick<CasPorts<State>,'requirements'|'registry'>;
type Requirement=NonNullable<ReturnType<Assets['requirements']>>[number];
type Selection={owner:State;epoch:object;bytes:string;facts:string;plan:AssemblyPlan;geometry:string;intent:string;cost:string;refId:string;
 root:Group;pack:Loaded;generation:number;required:Requirement;invalid:boolean;invalidate:()=>void};
const key=(i:AuthorityIntent)=>i?.action==='new'&&(i.kind==='D'||i.kind==='L')&&i.pose?JSON.stringify([i.kind,i.pose.x,i.pose.z,i.pose.a,i.mode,i.perimeter??null]):undefined;
const sameRequirement=(a:Requirement,b:Requirement)=>a.id===b.id&&a.artifact===b.artifact&&a.sha256===b.sha256;

export function createJ6NativeDLReadOnlyLab(stage:Object3D){
 let bound:State|undefined,pack:Loaded|undefined,contentSeal:ReturnType<typeof createJ6DLContentSeal>|undefined,pending:object|undefined,selection:Selection|undefined,generation=0,closed=false;
 function bump(){if(generation===Number.MAX_SAFE_INTEGER)return false;generation++;return true;}
 function current(owner:State){
  const s=selection;
  if(closed||!s||s.invalid||owner!==bound||s.owner!==owner||s.pack!==pack||s.generation!==generation||readJ6NativeLabEpoch(owner)!==s.epoch)return;
  if(!contentSeal?.verify()||!mountedJ6DLProjection(stage,s.root,s.pack.model,owner,s.plan))return;
  const input=readJ6NativeLabSnapshot(owner,0,0);
  if(!input||input.bytes!==s.bytes||input.facts!==s.facts||readJ6NativeLabEpoch(owner)!==s.epoch)return;
  return s;
 }
 const assets:Assets={
  requirements(owner,ticket){const s=current(owner);if(!s||key(ticket.intent)!==s.intent||ticket.memberId!==s.required.id||ticket.refId!==s.refId||JSON.stringify(ticket.cost)!==s.cost||JSON.stringify(ticket.preview)!==s.geometry)return;return [s.required];},
  registry(owner,required){const s=current(owner);if(!s||required.length!==1||!sameRequirement(required[0],s.required))return;return {generation:s.generation,entries:[{...s.required,loaded:true}]};}
 };
 const cas=createJ6NativeReadOnlyCasLab(assets);
 function clear(){
  // Revoke before dispatching synchronous scene removal events. A reentrant
  // selection may legitimately supersede this operation, never be overwritten.
  const available=bump(),stamp=generation;
  if(bound)cas.cancel(bound);
  const previous=selection;selection=undefined;
  if(previous){for(const event of ['removed','childremoved','childadded'] as const)previous.root.removeEventListener(event,previous.invalidate);previous.root.removeFromParent();}
  return available&&generation===stamp;
 }
 function bind(owner:State){if(closed||!clear())return false;const ok=cas.bind(owner);bound=ok?owner:undefined;return ok;}
 async function load(raw:ArrayBuffer){
  if(closed)return false;
  const mine={};pending=mine;
  const available=clear();
  if(!available||pending!==mine||closed){if(pending===mine)pending=undefined;return false;}
  const old=pack;pack=undefined;contentSeal=undefined;old?.dispose();
  if(closed||pending!==mine)return false;
  try{
   if(!(raw instanceof ArrayBuffer))throw Error('J6 D/L : données invalides.');
   // Own our bytes before any await, including the loader's hash/parse.
   const loaded=await loadJ6DLBytes(raw.slice(0));
   if(closed||pending!==mine){loaded.dispose();return false;}
   pending=undefined;const seal=createJ6DLContentSeal(loaded.model);
   if(!seal||!bump()){loaded.dispose();return false;}pack=loaded;contentSeal=seal;return true;
  }catch{if(pending===mine)pending=undefined;return false;}
 }
 function present(owner:State,intent:AuthorityIntent){
  if(closed||bound!==owner)return null;
  if(!clear()||!pack||!contentSeal?.verify()||!key(intent))return null;
  const started=generation,actualSeal=contentSeal;
  let root:Group|null=null;
  try{
   const epoch=readJ6NativeLabEpoch(owner),input=readJ6NativeLabSnapshot(owner,0,0);if(!input)return null;
   const q=previewAuthority(input.authority,structuredClone(intent),input.context);if(!q.ok)return null;
   const ticket:AuthorityTicket=q.ticket,geometry=ticket.preview;
   if(geometry.plans.length!==1||geometry.units.length!==1)return null;
   const {plan}=geometry.plans[0],unit=geometry.units[0];
   if(plan.members.length!==1||!['D','L'].includes(plan.members[0])||unit.kind!==plan.members[0]||unit.id!==ticket.memberId||unit.refId!==ticket.refId)return null;
   const options={...input.context.options(plan.reference),...(plan.perimeter?{perimeter:plan.perimeter}:{})};
   const actualPack=pack;root=createJ6DLProjection(actualPack.model,owner,plan,input.context.terrain,options);if(!root)return null;
   stage.add(root);
   const after=readJ6NativeLabSnapshot(owner,0,0);
   if(closed||generation!==started||bound!==owner||pack!==actualPack||contentSeal!==actualSeal||!actualSeal.verify()||!after||after.bytes!==input.bytes||after.facts!==input.facts||readJ6NativeLabEpoch(owner)!==epoch||!mountedJ6DLProjection(stage,root,actualPack.model,owner,plan)){root.removeFromParent();return null;}
   const record:Selection={owner,epoch,bytes:input.bytes,facts:input.facts,plan,geometry:JSON.stringify(geometry),intent:key(ticket.intent)!,cost:JSON.stringify(ticket.cost),refId:ticket.refId,root,pack:actualPack,generation,required:Object.freeze({id:unit.id,artifact:ARTIFACT,sha256:SHA}),invalid:false,
    invalidate(){if(selection===record&&!record.invalid){record.invalid=true;bump();cas.cancel(owner);}}};
   selection=record;for(const event of ['removed','childremoved','childadded'] as const)root.addEventListener(event,record.invalidate);
   return root;
  }catch{root?.removeFromParent();return null;}
 }
 /** Observe fresh native geometry/stock of the actually mounted root. This is
  * not a CAS refresh: the selection epoch, held token and State remain untouched. */
 function observe(owner:State,intent:AuthorityIntent){
  const s=selection,refuse=(why:string)=>({ok:false as const,why});
  if(closed||!s||s.invalid||owner!==bound||s.owner!==owner||s.pack!==pack||s.generation!==generation||key(intent)!==s.intent||!contentSeal?.verify()||!mountedJ6DLProjection(stage,s.root,s.pack.model,owner,s.plan))return refuse('Aperçu Blender LAB non monté.');
  try{
   const epoch=readJ6NativeLabEpoch(owner),input=readJ6NativeLabSnapshot(owner,0,0);
   if(!input)return refuse('Position native indisponible.');
   const q=previewAuthority(input.authority,structuredClone(intent),input.context);if(!q.ok)return refuse(q.why);
   const t=q.ticket;if(selection!==s||generation!==s.generation||readJ6NativeLabEpoch(owner)!==epoch||JSON.stringify(t.preview)!==s.geometry||JSON.stringify(t.cost)!==s.cost||t.memberId!==s.required.id||t.refId!==s.refId)return refuse('Aperçu natif à renouveler.');
   return {ok:true as const,why:'Aperçu LAB · pose indisponible.',root:s.root,plan:s.plan,quote:{cost:{...t.cost},refId:t.refId,memberId:t.memberId,datum:s.plan.datum},stock:input.authority.stock};
  }catch{return refuse('Aperçu natif indisponible.');}
 }
 function confirm(owner:State,token:object){const result=cas.confirm(owner,token);if(bound===owner)clear();return result;}
 function dispose(){if(closed)return;closed=true;pending=undefined;clear();pack?.dispose();pack=undefined;contentSeal=undefined;bound=undefined;}
 return Object.freeze({load,bind,present,observe,preview:cas.preview,confirm,clear,dispose});
}
