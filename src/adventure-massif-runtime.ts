/** Actual post-durable Massif installation only; no public gameplay yet. */
import {cutCommittedMassif} from './adventure-massif-preparation.ts';
import {sameIdentifiedPair,type SealedPair,type IdentifiedDentRepository,type IdentifiedMassifRepository} from './adventure-pair-store.ts';
import {identityOf,sameIdentity,saveIdentifiedExpedition} from './adventure-codec.ts';
import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {claimBelongsToLease,type StageClaim,type OwnerLease} from './adventure-ownership.ts';
import {createIdentifiedMassifStaticStage,identifiedMassifStaticReceiptCurrent,identifiedDentLiveFrameCurrent,type AlpineLiveLease} from './alpine-static-stage.ts';
import {identifiedDentPreparedModelCurrent,identifiedDentClaimedModelCurrent,presentedStageCurrent,type CanonicalAlpineHost,type CanonicalAlpineClaim,type CanonicalCandidateSubject,type CanonicalRuntimeView} from './canonical-alpine-host.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import type {Identity} from './adventure-identity.ts';
import type {ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
export type IdentifiedMassifModelBinding=Readonly<{kind:'identified-massif-mounted';subject:CanonicalCandidateSubject;raw:string}>;
export type MountedIdentifiedMassifOwner=Readonly<{identity:Identity;row:SealedPair;session:ExpeditionSession;lease:OwnerLease;claim:StageClaim;writerRef:object;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;runtime:CanonicalRuntimeView;current():boolean;abandon():Promise<boolean>}>;
type Outcome=Readonly<{kind:'mounted';owner:MountedIdentifiedMassifOwner}>|Readonly<{kind:'refused'|'recovery';reason:string}>;
type Options={urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number};
type Stage=ReturnType<typeof createIdentifiedMassifStaticStage>;
type Candidate={host:CanonicalAlpineHost;lease:OwnerLease;claim:StageClaim;writerRef:object;identity:Identity;subject:CanonicalCandidateSubject;binding:IdentifiedMassifModelBinding;facts:()=>boolean;codec:ExpeditionCodecProvider;row:SealedPair;dentSourceRow:SealedPair;repo:IdentifiedMassifRepository;dentRepo:IdentifiedDentRepository;model?:CanonicalAlpineClaim;stage?:Stage;live?:AlpineLiveLease;runtime?:CanonicalRuntimeView;frame?:object;nonce?:object;phase:'preparing'|'installing'|'active'|'retired';pendingCurrent:()=>boolean;invalid:boolean};
const bindings=new WeakMap<object,Candidate>(),owners=new WeakMap<object,Candidate>();
function refs(a:Candidate){return !a.invalid&&a.phase!=='retired'&&a.pendingCurrent()&&bindings.get(a.binding)===a&&a.lease.current()&&a.lease.slot()===null&&claimBelongsToLease(a.claim,a.lease)&&a.claim.matches(a.identity.stageId,a.subject.session,a.writerRef)&&sameIdentity(identityOf(a.subject.session),a.identity)&&a.facts();}
function codec(a:Candidate){if(!refs(a))throw Error('Massif changé');const e=a.codec();if(!refs(a)||a.subject.session.cloches.world.j6?.version===2&&e.j6LiveLabCodec!==true)throw Error('Massif codec');return e;}
function current(a:Candidate){try{if(refs(a)&&!!codec(a)&&(a.phase==='preparing'||!!a.model&&a.model.modelCurrent(true)&&identifiedDentClaimedModelCurrent(a.model,a.binding,true))&&refs(a))return true;}catch{}a.invalid=true;return false;}
export function isCurrentIdentifiedMassifBinding(b:IdentifiedMassifModelBinding,host:CanonicalAlpineHost){const a=bindings.get(b);return !!a&&a.host===host&&a.binding===b&&a.phase==='preparing'&&current(a);}
function presented(a:Candidate){try{const root=a.stage?.group();return !!root&&!!a.live&&!!a.model&&!!a.frame&&!!a.nonce&&current(a)&&presentedStageCurrent(a.model,root,a.frame,a.subject)===a.nonce&&current(a)&&identifiedDentLiveFrameCurrent(a.stage,a.live,a.frame)&&identifiedDentClaimedModelCurrent(a.model,a.binding,true)&&refs(a);}catch{return false;}}
export function inspectMountedIdentifiedMassif(owner:unknown):MountedIdentifiedMassifOwner|null{const a=typeof owner==='object'&&owner&&owners.get(owner);return a&&a.phase==='active'&&presented(a)?owner as MountedIdentifiedMassifOwner:null;}
export async function mountPreparedIdentifiedMassif(result:unknown,ticket:unknown,prepared:unknown,options:Options={}):Promise<Outcome>{
 const cut=await cutCommittedMassif(result,ticket,prepared);
 if(cut.kind!=='cut')return {kind:cut.kind,reason:'source-cut'};
 const {host,lease,codec:provider}=cut.context,{identity,row,sourceRow,dentRepo,massifRepo}=cut;let a:Candidate|undefined,reason='target-routes',retirement:Promise<boolean>|undefined;
 const release=():Promise<boolean>=>{
  if(retirement)return retirement;
  cut.context.finish();if(a){a.phase='retired';bindings.delete(a.binding);}
  // Reserve the same promise before invoking real renderer teardown callbacks.
  // A visual cleanup failure is not a successful abandon; always release the
  // actual adventure independently, after the tracked claim has drained.
  retirement=Promise.resolve().then(async()=>{
   let done=true,released=false;
   if(a){
    try{a.model?.retire();}catch{done=false;}
    try{if(a.model?.modelCurrent())done=false;}catch{done=false;}
    try{a.stage?.dispose();if(a.stage?.group())done=false;}catch{done=false;}
    try{host.cancel(a.binding);}catch{done=false;}
    try{a.claim.retire();if(!await a.claim.drain())done=false;}catch{done=false;}
   }
   try{lease.retire();released=await lease.releaseAfterRetire();}catch{done=false;}
   return done&&released;
  });return retirement;
 };
 const leaseCurrent=()=>cut.context.current()&&lease.current()&&lease.slot()===null;
 async function readExact(guard:()=>boolean){if(!guard())return null;const m=await massifRepo.lookup(identity.adventureId);if(m.kind!=='stable'||!sameIdentifiedPair(m.row,row)||!sameIdentity(m.identity,identity)||!guard())return null;const d=await dentRepo.lookup(identity.adventureId);if(d.kind!=='stable'||!sameIdentifiedPair(d.row,sourceRow)||!guard())return null;const final=await massifRepo.lookup(identity.adventureId);return final.kind==='stable'&&sameIdentifiedPair(final.row,row)&&guard()?m:null;}
 try{
  const exact=await readExact(leaseCurrent);if(!exact)throw Error(reason);const session=exact.session,facts=captureFrozenNativeFacts(session);if(!facts)throw Error('native facts');
  const subject=Object.freeze({owner:Object.freeze({}),epoch:Object.freeze({}),session}),binding:IdentifiedMassifModelBinding=Object.freeze({kind:'identified-massif-mounted',subject,raw:row.primary}),writerRef=Object.freeze({});
  const claim=lease.claim(identity.stageId,session,writerRef);if(!claim)throw Error('claim');
  const candidate:Candidate={host,lease,claim,writerRef,identity,subject,binding,facts,codec:provider,row,dentSourceRow:sourceRow,repo:massifRepo,dentRepo,phase:'preparing',pendingCurrent:cut.context.current,invalid:false};a=candidate;bindings.set(binding,a);
  const mounted=await claim.run(async live=>{
   const guard=()=>live()&&current(candidate);
   if(!guard()||saveIdentifiedExpedition(session,()=>codec(candidate))!==row.primary) return false;
   reason='model-preparation';const stage=createIdentifiedMassifStaticStage(host.scene,()=>current(candidate)?subject:null,()=>codec(candidate),options);candidate.stage=stage;
   const [receipt,proof]=await Promise.all([stage.prepare(),host.prepare(binding)]);
   if(!receipt||!proof||!await readExact(guard)||!stage.valid(receipt)||!host.ready(proof,binding)||!guard()||!identifiedMassifStaticReceiptCurrent(stage,receipt)||!identifiedDentPreparedModelCurrent(host,proof,binding))return false;
   const model=host.claim(proof,binding);if(!model)return false;candidate.model=model;candidate.phase='installing';
   reason='target-stage';if(!guard()||!stage.show(receipt)||!guard()||!model.attachStage(stage.group))return false;
   const liveStage=stage.acquireLive(receipt,()=>row.revision);if(!liveStage||!guard())return false;candidate.live=liveStage;
   const runtime=Object.freeze({session,sync:()=>current(candidate)&&liveStage.sync(),frameToken:()=>current(candidate)?liveStage.frameToken():null});candidate.runtime=runtime;
   if(!model.bind(runtime,stage.group)||!guard())return false;
   reason='first-draw';if(!host.draw(runtime,0)||!guard())return false;const frame=runtime.frameToken(),root=stage.group();if(!frame||!root)return false;const nonce=presentedStageCurrent(model,root,frame,subject);if(!nonce)return false;candidate.frame=frame;candidate.nonce=nonce;
   reason='post-draw-routes';return !!await readExact(()=>live()&&presented(candidate));
  });
  if(mounted!==true||!candidate.runtime||!presented(candidate))throw Error(reason);
  candidate.phase='active';if(!presented(candidate))throw Error('final authority');
  const owner:MountedIdentifiedMassifOwner=Object.freeze({identity,row,session,lease,claim,writerRef,repo:massifRepo,dentRepo,runtime:candidate.runtime,current:()=>candidate.phase==='active'&&presented(candidate),abandon:release});owners.set(owner,candidate);cut.context.finish();return Object.freeze({kind:'mounted',owner});
 }catch{await release();return Object.freeze({kind:'recovery',reason});}
}
