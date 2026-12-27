import {expeditionCodecCurrent,expeditionCodecFor,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
/** LAB only: authentic sealed Massif admission and one native repair command.
 * No ordinary-world entry, movement, UI or production activation. */
import {isMassifChantierLabRepository,readMassifChantierLabCopies,type MassifChantierLabRepository} from './expedition-massif-store.ts';
import {samePairRecord,validPairId,type ExpeditionRecord} from './expedition-dent-store.ts';
import {readNativeMassifChantierSave,saveExpedition} from './expedition-save.ts';
import {repairNativeChantier,enableNativeCombe,gatherNativeCombe,previewNativeMassifCamp,placeNativeMassifCamp,type CampKind} from './expedition-massif-camp.ts';
import {stepExpeditionSession} from './expedition-session.ts';
import {interactNativeMassif,nativeMassifDockTarget,nativeMassifPassage} from './expedition-massif.ts';
import {interactNativeDent,nativeDentDockTarget,nativeDentPassage} from './expedition-dent.ts';
import type {Helm,NavPoint} from './navigation.ts';
import {craftNativeChantierCape} from './expedition-massif-craft.ts';
import {createExpeditionStaticStage,type AlpineLiveLease} from './alpine-static-stage.ts';
import {isCanonicalAlpineHost,presentedStageCurrent,type CanonicalAlpineHost,type CanonicalAlpineClaim,type CanonicalCandidateSubject,type CanonicalRuntimeView,type CanonicalCampPick,type CanonicalOrdinaryHearthQuote} from './canonical-alpine-host.ts';
import {costs,act,choosePassage,place,type State} from './world.ts';
import {applyOrdinaryFieldCommand,isOrdinaryFieldCommand,refuseOrdinaryField,type OrdinaryFieldCommand,type OrdinaryFieldReceipt} from './alpine-ordinary-actions.ts';
import {presentationNativeAlpineOrdinary,presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import {acquireOrdinaryCompositeLease,ordinaryBorrowHeld} from './expedition-ordinary-borrow.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
export type MassifTargetBinding=Readonly<{kind:'massif-target';subject:CanonicalCandidateSubject;raw:string}>;
type BindingEvidence=Readonly<{live:()=>boolean;subject:CanonicalCandidateSubject;raw:string}>;
const bindings=new WeakMap<MassifTargetBinding,BindingEvidence>();
const reservations=new WeakMap<MassifChantierLabRepository,object>();
export type MassifCommandCandidate=Readonly<{source:MassifTargetBinding;subject:CanonicalCandidateSubject;raw:string}>;
const candidates=new WeakMap<MassifCommandCandidate,()=>boolean>();
export function isCurrentMassifCommandCandidate(ticket:MassifCommandCandidate,source:MassifTargetBinding):boolean{
 try{return ticket.source===source&&candidates.get(ticket)?.()===true&&saveExpedition(ticket.subject.session)===ticket.raw;}catch{return false;}
}
export function isCurrentMassifTargetBinding(binding:MassifTargetBinding):boolean{
 try{const evidence=bindings.get(binding);return !!evidence&&evidence.subject===binding.subject&&evidence.raw===binding.raw&&evidence.live();}catch{return false;}
}
type Runtime=Readonly<CanonicalRuntimeView&{actionReady():boolean}>;
type Owner=Readonly<{session:CanonicalCandidateSubject['session'];runtime:Runtime;acknowledged():ExpeditionRecord}>;
type Stage=ReturnType<typeof createExpeditionStaticStage>;
type Attempt={token:object;cancelled:boolean;invalid:boolean;dynamic:boolean;mutating:boolean;stamp?:string;mounted?:ExpeditionRecord;exact?:()=>boolean;binding?:MassifTargetBinding;stage?:Stage;claim?:CanonicalAlpineClaim;lease?:AlpineLiveLease};
type Command={old:Attempt;cancelled:boolean};
export type MassifCampQuote=Readonly<{kind:CampKind;point:Readonly<NavPoint>;angle:number;cost:Readonly<{bois:number;pierre:number;fibre:number}>}>;
type CampQuoteRecord={owner:Owner;claim:CanonicalAlpineClaim;pick:CanonicalCampPick;quote:MassifCampQuote};
type CampQuoteResult={ok:true;why:string;quote:MassifCampQuote}|{ok:false;why:string};
const equipment=(w:State)=>JSON.stringify([!!w.axe,!!w.atelier?.lame,!!w.atelier?.axe2,!!w.atelier?.pic,!!w.atelier?.pick2,!!w.atelier?.cape,!!w.atelier?.jacket2]);
type CommandResult=Readonly<{why?:string;status:'refused-no-write'|'uncertain-recovery'|'committed-unmounted'|'committed-owner-awaiting-frame';owner?:Owner;row?:ExpeditionRecord}>;
export function createMassifTargetAdoption(repo:MassifChantierLabRepository,host:CanonicalAlpineHost,options:{codec?:ExpeditionCodecProvider;urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number}={}){
 if(!isMassifChantierLabRepository(repo)||!isCanonicalAlpineHost(host))throw Error('Propriétaire Massif non émis.');
 let pending:Attempt|undefined,active:{attempt:Attempt;owner:Owner}|undefined,busy:Command|undefined,campQuote:CampQuoteRecord|undefined;
 function retire(a:Attempt){
  a.cancelled=true;if(a.binding)bindings.delete(a.binding);
  try{a.lease?.dispose();}catch{}try{a.stage?.dispose();}catch{}try{a.claim?.retire();}catch{}try{if(a.binding)host.cancel(a.binding);}catch{}
 }
 function release(a:Attempt){if(reservations.get(repo)===a.token)reservations.delete(repo);}
 function close(){
  campQuote=undefined;if(busy)busy.cancelled=true;
  if(pending){retire(pending);return;}
  if(active){const a=active.attempt;active=undefined;try{retire(a);}finally{if(!busy)release(a);}}
 }
 function reserve():Attempt{
  const a:Attempt={token:Object.freeze({}),cancelled:false,invalid:false,dynamic:false,mutating:false};pending=a;reservations.set(repo,a.token);return a;
 }
 async function admit(a:Attempt,selected:ExpeditionRecord):Promise<Owner|null>{
  let expected:ExpeditionRecord;
  const installing=()=>pending===a&&!a.cancelled&&reservations.get(repo)===a.token;
  const owns=()=>!a.cancelled&&reservations.get(repo)===a.token&&(installing()||active?.attempt===a);
  let installed=false;
  async function readExact(){
   if(!installing())return null;const observed=await repo.get(expected.id);
   if(!installing()||!observed||!samePairRecord(expected,observed))return null;
   const read=await readMassifChantierLabCopies(observed,options.codec??legacyExpeditionCodec);
   if(!installing()||read.kind!=='stable'||!samePairRecord(read.sealed,expected)||saveExpedition(read.session)!==expected.primary)return null;
   const again=await repo.get(expected.id);return installing()&&again&&samePairRecord(expected,again)?read.session:null;
  }
  try{
   expected=structuredClone(selected);if(!installing()||!validPairId(expected.id))return null;
   const session=await readExact();if(!session||!installing())return null;
   const subject:CanonicalCandidateSubject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session});
   const binding:MassifTargetBinding=Object.freeze({kind:'massif-target',subject,raw:expected.primary});a.binding=binding;
   a.mounted=expected;
   // The first complete native/cryptographic read above admits these exact
   // bytes and this owner. During synchronous model preparation, an unchanged
   // paid J6 owner can be identity-checked by its *entire* enumerable session
   // (as the existing live owner does), plus fresh actual pack admission.
   // This is not a cache across owners or mutations. Full native bytes are
   // checked at both real installation boundaries below, and all three sealed
   // pair readExact checks, stage captures and writer/CAS guards stay intact.
   const j6Initial=session.cloches.world.j6?.version===2?JSON.stringify(session):undefined;
   const exact=()=>{if(!owns()||a.invalid)return false;try{
    const matches=a.dynamic?JSON.stringify(session)===a.stamp:j6Initial!==undefined?expeditionCodecCurrent(expeditionCodecFor(session),expected.primary,expected.backup)&&JSON.stringify(session)===j6Initial:saveExpedition(session)===expected.primary;
    if(matches)return true;
   }catch{}a.invalid=true;return false;};
   const exactNative=()=>{if(!exact())return false;if(j6Initial===undefined)return true;try{if(saveExpedition(session)===expected.primary&&exact())return true;}catch{}a.invalid=true;return false;};
   a.exact=exact;
   bindings.set(binding,Object.freeze({live:exact,subject,raw:expected.primary}));
   const stage=createExpeditionStaticStage(host.scene,()=>exact()?subject:null,options);a.stage=stage;
   const [receipt,proof]=await Promise.all([stage.prepare(),host.prepare(binding)]);
   if(!receipt||!proof||!exact()||!await readExact()||!exactNative()||!stage.valid(receipt)||!host.ready(proof,binding))return null;
   const claim=host.claim(proof,binding);if(!claim)return null;a.claim=claim;
   if(!stage.show(receipt)||!exact()||!claim.attachStage(stage.group)||!stage.valid(receipt)||!claim.modelCurrent(true))return null;
   if(!await readExact()||!exact()||!stage.valid(receipt)||!claim.modelCurrent(true))return null;
   const lease=stage.acquireLive(receipt,()=>a.mounted!.revision);if(!lease)return null;a.lease=lease;
   const runtime:Runtime=Object.freeze({session,sync:()=>exact()&&lease.current()&&claim.modelCurrent(false),frameToken:()=>exact()?lease.frameToken():null,
    actionReady:()=>!busy&&!a.mutating&&active?.attempt===a&&exact()&&lease.current(true)&&claim.actionReady(true)});
   if(!exact()||!claim.bind(runtime,stage.group)||!exact()||!lease.current(true)||!claim.modelCurrent(true)||j6Initial!==undefined&&!exactNative())return null;
   const owner:Owner=Object.freeze({session,runtime,acknowledged:()=>structuredClone(a.mounted!)});
   active={attempt:a,owner};installed=true;return owner;
  }catch{return null;}
  finally{if(pending===a)pending=undefined;if(!installed){try{retire(a);}finally{release(a);}}}
 }
 async function open(selected:ExpeditionRecord,explicit:boolean):Promise<Owner|null>{
  if(explicit!==true||pending||active||busy||reservations.has(repo)||ordinaryBorrowHeld(repo)||!selected)return null;
  return admit(reserve(),selected);
 }
 const refused=():CommandResult=>Object.freeze({status:'refused-no-write'});
 function retireOld(a:Attempt){if(active?.attempt===a)active=undefined;retire(a);}
 async function command(owner:Owner,explicit:boolean,kind:'repair'|'cape'|'travel'|'arrival'|'camp'|'ordinary-act'|'ordinary-chenal'|'ordinary-large',camp?:CampQuoteRecord):Promise<CommandResult>{
  if(explicit!==true||kind==='camp'&&!camp||busy||pending||!active||active.owner!==owner||active.attempt.mutating)return refused();
  // Reserve before any renderer or scene getter can synchronously re-enter.
  const a=active.attempt,cmd:Command={old:a,cancelled:false};busy=cmd;campQuote=undefined;
  let detached:Stage|undefined,ticket:MassifCommandCandidate|undefined,writeAttempted=false,durable:ExpeditionRecord|undefined;
  const identity=()=>!cmd.cancelled&&busy===cmd&&active?.attempt===a&&active.owner===owner&&reservations.get(repo)===a.token&&!a.invalid;
  try{
   const {claim,lease,stage,binding}=a;
   if(!claim||!lease||!stage||!binding||kind==='camp'&&(!camp||camp.owner!==owner||camp.claim!==claim||!claim.campPickCurrent(camp.pick))||!identity()||!isCurrentMassifTargetBinding(binding)||!lease.current(true)||!identity()||!claim.actionReady(true)||!identity())return refused();
   const frame=lease.frameToken(),root=stage.group();if(!frame||!root||!identity())return refused();
   const nonce=presentedStageCurrent(claim,root,frame,binding.subject);if(!nonce||!identity())return refused();
   // Full old geometry proof is required for the explicit debit, not just
   // the shallow existing frame stamp or prospective mesh.
   const current=()=>identity()&&isCurrentMassifTargetBinding(binding)&&(kind!=='camp'||!!camp&&claim.campPickCurrent(camp.pick))&&lease.current(true)&&identity()&&lease.frameToken()===frame&&presentedStageCurrent(claim,root,frame,binding.subject)===nonce&&identity();
   const expected=owner.acknowledged();
   const sourceRaw=saveExpedition(owner.session),read=readNativeMassifChantierSave(sourceRaw,expeditionCodecFor(owner.session));if(read.kind!=='composite'||!current())return refused();
   const next=read.session;
   const ordinary=presentationNativeAlpineOrdinary(next);
   let result:{ok:boolean;why:string}|string;
   if(kind==='travel'){
    if(next.massif?.trip?nativeMassifDockTarget(next)!==null:nativeMassifPassage(next))result=interactNativeMassif(next);
    else if(nativeDentDockTarget(next)==='goulet'||ordinary&&nativeDentPassage(next))result=interactNativeDent(next);
    else return refused();
   }else if(kind==='ordinary-act'||kind==='ordinary-chenal'||kind==='ordinary-large'){
    if(!ordinary)return refused();
    result=kind==='ordinary-act'?act(next.cloches.world):choosePassage(next.cloches.world,kind==='ordinary-chenal'?'chenal':'large');
    if(typeof result==='string'||!presentationNativeAlpineOrdinary(next))return refused();
   }else result=kind==='arrival'?enableNativeCombe(next,true):kind==='repair'?repairNativeChantier(next,true):kind==='cape'?craftNativeChantierCape(next,true):kind==='camp'&&camp?placeNativeMassifCamp(next,camp.quote.kind,camp.pick.point,camp.quote.angle):{ok:false,why:'Action inconnue.'};
   if(typeof result==='string'||!result.ok)return Object.freeze({status:'refused-no-write',why:typeof result==='string'?'Choix explicite requis.':result.why});
   const raw=saveExpedition(next);if(raw===expected.primary)return refused();
   const subject:CanonicalCandidateSubject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session:next});
   const candidateCurrent=()=>{try{return current()&&saveExpedition(next)===raw;}catch{return false;}};
   detached=createExpeditionStaticStage(host.scene,()=>candidateCurrent()?subject:null,options);
   const preview=await detached.prepare();if(!preview||!candidateCurrent()||!detached.valid(preview))return refused();
   let gear:object|null=null;
   const gearChanged=equipment(next.cloches.world)!==equipment(owner.session.cloches.world);
   if(gearChanged){
    // Only the authentic active host may preflight actual prospective gear;
    // preparation does not display it or debit the old owner.
    ticket=Object.freeze({source:binding,subject,raw});candidates.set(ticket,candidateCurrent);
    gear=await claim.prepareProspectiveGear(ticket);
    if(!gear||!candidateCurrent()||!claim.prospectiveReady(gear,ticket))return refused();
   }
   const guard=()=>candidateCurrent()&&detached!.valid(preview)&&(!gearChanged||!!ticket&&!!gear&&claim.prospectiveReady(gear,ticket))&&candidateCurrent();
   if(!guard())return refused();
   const isAck=async(row:ExpeditionRecord|null)=>{
    if(!row||row.id!==expected.id||row.origin!==expected.origin||row.revision!==expected.revision+1||row.primary!==raw||row.backup!==expected.primary||
     JSON.stringify(row.backupSeal)!==JSON.stringify(expected.primarySeal)||row.primarySeal?.parent!==expected.primarySeal?.digest)return false;
    const sealed=await readMassifChantierLabCopies(row,options.codec??legacyExpeditionCodec);return sealed.kind==='stable'&&samePairRecord(row,sealed.sealed)&&saveExpedition(sealed.session)===raw;
   };
   writeAttempted=true;
   try{
    const ack=await repo.save(expected,raw,guard),observed=await repo.get(expected.id);
    if(await isAck(ack)&&observed&&samePairRecord(ack,observed))durable=observed;
   }catch{/* distinguish durable acknowledgement by read-only recovery below */}
   if(!durable){
    let observed:ExpeditionRecord|null=null;try{observed=await repo.get(expected.id);}catch{}
    if(observed&&samePairRecord(expected,observed))return refused();
    if(await isAck(observed)){durable=observed!;retireOld(a);return Object.freeze({status:'committed-unmounted',row:structuredClone(durable)});}
    retireOld(a);
    const trusted=observed&&observed.id===expected.id&&observed.origin===expected.origin?await readMassifChantierLabCopies(observed,options.codec??legacyExpeditionCodec):null;
    return Object.freeze({status:'uncertain-recovery',...(trusted?.kind==='stable'?{row:structuredClone(trusted.sealed)}:{})});
   }
   if(!current()){retireOld(a);return Object.freeze({status:'committed-unmounted',row:structuredClone(durable)});}
   detached.dispose();detached=undefined;
   // Keep the reservation continuous while old Three removal listeners fire.
   const nextAttempt=reserve();active=undefined;retire(a);
   const mounted=await admit(nextAttempt,durable);
   return Object.freeze({status:mounted?'committed-owner-awaiting-frame':'committed-unmounted',why:result.why,...(mounted?{owner:mounted}:{}),row:structuredClone(durable)});
  }catch{
   if(writeAttempted){retireOld(a);return Object.freeze({status:durable?'committed-unmounted':'uncertain-recovery',...(durable?{row:structuredClone(durable)}:{})});}
   return refused();
  }finally{
   if(ticket)candidates.delete(ticket);
   try{detached?.dispose();}catch{}
   if(busy===cmd)busy=undefined;
   if(active?.attempt!==a)release(a);
  }
 }
 function identity(a:Attempt,owner:Owner){return !a.cancelled&&!a.invalid&&active?.attempt===a&&active.owner===owner&&reservations.get(repo)===a.token;}
 function activate(owner:Owner,explicit:boolean){
  if(explicit!==true||busy||pending||!active||active.owner!==owner||active.attempt.dynamic||active.attempt.mutating)return false;
  const a=active.attempt;a.mutating=true;
  try{
   if(!identity(a,owner)||!a.exact?.()||!a.lease?.current(true)||!identity(a,owner)||!a.claim?.actionReady(true)||!identity(a,owner)||!a.exact?.())return false;
   a.stamp=JSON.stringify(owner.session);a.dynamic=true;return true;
  }catch{a.invalid=true;return false;}finally{a.mutating=false;}
 }
 function mutate(owner:Owner,deep:boolean,fn:()=>boolean){
  if(busy||pending||!active||active.owner!==owner||!active.attempt.dynamic||active.attempt.mutating)return false;
  const a=active.attempt;a.mutating=true;
  try{
   if(!identity(a,owner)||!a.exact?.()||!a.lease?.current(deep)||!identity(a,owner)||!(deep?a.claim?.actionReady(true):a.claim?.stepReady())||!identity(a,owner)||!a.exact?.())return false;
   const before=a.stamp,accepted=fn(),next=JSON.stringify(owner.session);
   if(!accepted&&next!==before){a.invalid=true;return false;}a.stamp=next;
   if(!identity(a,owner)||!a.lease.sync()||!identity(a,owner)||!a.exact?.()){a.invalid=true;return false;}return accepted;
  }catch{a.invalid=true;return false;}finally{a.mutating=false;}
 }
 async function borrowOrdinary(owner:Owner,explicit:boolean){
  if(explicit!==true||busy||pending||!active||active.owner!==owner||!active.attempt.dynamic||active.attempt.mutating||ordinaryBorrowHeld(repo)||!presentationNativeAlpineBorrowable(owner.session))return null;
  const a=active.attempt,cmd:Command={old:a,cancelled:false};busy=cmd;
  try{const {claim,lease,stage,binding}=a,expected=a.mounted;if(!claim||!lease||!stage||!binding||!expected||!identity(a,owner)||!a.exact?.()||!lease.current(true)||!claim.actionReady(true)||!identity(a,owner)||saveExpedition(owner.session)!==expected.primary)return null;
   const root=stage.group(),frame=lease.frameToken();if(!root||!frame)return null;
   return await acquireOrdinaryCompositeLease({repo,row:expected,subject:binding.subject,claim,root,frame,current:()=>!cmd.cancelled&&busy===cmd&&identity(a,owner)&&a.exact?.()===true&&a.mounted===expected&&lease.current(true),retire(){retireOld(a);release(a);}},true);
  }finally{if(busy===cmd)busy=undefined;}
 }
 function ordinaryHearth(owner:Owner,quote:CanonicalOrdinaryHearthQuote):OrdinaryFieldReceipt{
  let outcome:OrdinaryFieldReceipt=refuseOrdinaryField('Aperçu périmé · vise de nouveau.');
  if(!presentationNativeAlpineOrdinary(owner.session))return outcome;
  const witnessed=mutate(owner,true,()=>{const claim=active?.attempt.claim,plan=claim?.takeOrdinaryHearth(quote);if(!plan)return false;const result=place(owner.session.cloches.world,'feu',plan.point,plan.angle);outcome=Object.freeze({...result,applied:result.ok});return result.ok;});
  return witnessed||!outcome.applied&&!outcome.ok?outcome:refuseOrdinaryField('Rendu à rétablir avant sauvegarde.');
 }
 function ordinaryField(owner:Owner,command:OrdinaryFieldCommand):OrdinaryFieldReceipt{
  if(!isOrdinaryFieldCommand(command)||!presentationNativeAlpineOrdinary(owner.session))return refuseOrdinaryField();
  let outcome:OrdinaryFieldReceipt=refuseOrdinaryField();
  const witnessed=mutate(owner,true,()=>{if((command.kind==='cite-caisson'||command.kind==='cite-confirm')&&!active?.attempt.claim?.ordinaryCiteCurrent()){outcome=refuseOrdinaryField('Modèles de la Cité en attente.');return false;}const before=JSON.stringify(owner.session),result=applyOrdinaryFieldCommand(owner.session,command),changed=before!==JSON.stringify(owner.session);
   outcome=Object.freeze({...result,applied:changed});return changed||result.ok;});
  // A whiff is a legitimate native state change even when Result.ok is false.
  // No caller-supplied mutation function crosses this boundary.
  return witnessed||!outcome.applied&&!outcome.ok?outcome:refuseOrdinaryField('Rendu à rétablir avant de sauvegarder.');
 }
 function step(owner:Owner,dt:number,helm:Helm,dir:NavPoint={x:0,z:0},sprint=false){
  if(!Number.isFinite(dt)||dt<=0||!helm||![helm.steer,helm.throttle,dir.x,dir.z].every(Number.isFinite))return false;
  return mutate(owner,false,()=>{stepExpeditionSession(owner.session,dt,helm,dir,sprint);return true;});
 }
 function interact(owner:Owner){
  return mutate(owner,true,()=>{const s=owner.session;
   if(s.massif?.trip){if(nativeMassifDockTarget(s)!==null)return false;return interactNativeMassif(s).ok;}
   if(presentationNativeAlpineOrdinary(s)||nativeDentDockTarget(s)==='goulet'||nativeMassifPassage(s))return false;return interactNativeDent(s).ok;
  });
 }
 function quoteCamp(owner:Owner,kind:CampKind,x:number,y:number,angle=0):CampQuoteResult{
  campQuote=undefined;const denied=(why:string)=>({ok:false as const,why});
  if(busy||pending||!active||active.owner!==owner||!active.attempt.dynamic||active.attempt.mutating||!['toit','feu'].includes(kind)||!Number.isFinite(angle))return denied('Visa le chantier à pied.');
  const a=active.attempt;a.mutating=true;
  try{
   const claim=a.claim;if(!claim||!identity(a,owner)||!a.exact?.()||!a.lease?.current(true)||!identity(a,owner)||!claim.actionReady(true))return denied('Rendu du chantier indisponible.');
   const pick=claim.pickCamp(x,y);if(!pick||!claim.campPickCurrent(pick)||!identity(a,owner)||!a.exact?.())return denied('Vise le terrain en vue rapprochée.');
   const result=previewNativeMassifCamp(owner.session,kind,pick.point,angle);if(!result.ok)return denied(result.why);
   if(!claim.campPickCurrent(pick)||!a.exact?.()||!identity(a,owner))return denied('Visée périmée.');
   const p=costs[kind],quote:MassifCampQuote=Object.freeze({kind,point:Object.freeze({x:pick.point.x,z:pick.point.z}),angle,cost:Object.freeze({bois:p.bois,pierre:p.pierre,fibre:p.fibre})});
   campQuote={owner,claim,pick,quote};return {ok:true,why:result.why,quote};
  }catch{return denied('Visée indisponible.');}finally{a.mutating=false;}
 }
 function cancelCamp(){campQuote=undefined;}
 function placeCamp(owner:Owner,quote:MassifCampQuote,explicit:boolean){
  if(explicit!==true||!campQuote||campQuote.quote!==quote||campQuote.owner!==owner)return Promise.resolve(refused());
  const record=campQuote;campQuote=undefined;return command(owner,explicit,'camp',record);
 }
 function enableCombe(owner:Owner,explicit:boolean){return command(owner,explicit,'arrival');}
 function gather(owner:Owner,id?:string){return mutate(owner,true,()=>gatherNativeCombe(owner.session,id).ok);}
 async function save(owner:Owner){
  if(busy||pending||!active||active.owner!==owner||!active.attempt.dynamic||active.attempt.mutating)return false;
  const a=active.attempt,cmd:Command={old:a,cancelled:false};busy=cmd;
  let expected:ExpeditionRecord|undefined,raw:string|undefined,attempted=false;
  try{
   const {claim,lease,stage,binding}=a;
   if(!claim||!lease||!stage||!binding||!identity(a,owner)||!a.exact?.()||!lease.current(true)||!claim.actionReady(true)||!identity(a,owner))return false;
   const frame=lease.frameToken(),root=stage.group();if(!frame||!root)return false;
   const nonce=presentedStageCurrent(claim,root,frame,binding.subject);if(!nonce)return false;
   const guard=()=>!cmd.cancelled&&busy===cmd&&identity(a,owner)&&a.exact?.()===true&&lease.current(true)&&identity(a,owner)&&lease.frameToken()===frame&&presentedStageCurrent(claim,root,frame,binding.subject)===nonce&&identity(a,owner);
   if(!guard())return false;expected=owner.acknowledged();raw=saveExpedition(owner.session);attempted=true;
   const ack=await repo.save(expected,raw,guard),read=await readMassifChantierLabCopies(ack,options.codec??legacyExpeditionCodec),observed=await repo.get(ack.id);
   if(read.kind!=='stable'||ack.id!==expected.id||ack.origin!==expected.origin||ack.primary!==raw||!observed||!samePairRecord(observed,read.sealed)||
    (raw===expected.primary?!samePairRecord(ack,expected):ack.revision!==expected.revision+1||ack.backup!==expected.primary||ack.backupSeal?.digest!==expected.primarySeal?.digest))throw Error('ACK Massif incertain');
   if(!identity(a,owner)||!a.exact?.()){retireOld(a);return false;}
   a.mounted=read.sealed;
   if(!lease.sync()){a.invalid=true;return false;}return true;
  }catch{
   if(attempted&&expected){try{const observed=await repo.get(expected.id);if(observed&&samePairRecord(observed,expected))return false;}catch{}retireOld(a);}
   return false;
  }finally{if(busy===cmd)busy=undefined;if(active?.attempt!==a)release(a);}
 }
 return Object.freeze({open,current:()=>active?.owner??null,close,activate,step,interact,borrowOrdinary,ordinaryHearth,ordinaryField,enableCombe,gather,save,quoteCamp,placeCamp,cancelCamp,repair:(owner:Owner,explicit:boolean)=>command(owner,explicit,'repair'),cape:(owner:Owner,explicit:boolean)=>command(owner,explicit,'cape'),ordinaryAct:(owner:Owner,explicit:boolean)=>command(owner,explicit,'ordinary-act'),ordinaryPassage:(owner:Owner,explicit:boolean,passage:'chenal'|'large')=>passage==='chenal'||passage==='large'?command(owner,explicit,passage==='chenal'?'ordinary-chenal':'ordinary-large'):Promise.resolve(refused()),travel:(owner:Owner,explicit:boolean)=>command(owner,explicit,'travel')});
}
