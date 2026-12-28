/** DEV LAB canonical renderer capability. No renderer creation or simulation.
 * The actual renderer owns the Scene, hero/carrier, canot/oars and draw hook.
 * Model proof is actual reader-backed geometry/gear, not a dataset/status. */
import * as T from 'three';
import {isCanonicalLabReader,type CanonicalLabReader} from './canonical-lab-assets.ts';
import {isCanonicalLabHero,type HeroFrame,type makeBlenderHero} from './heros-blender.ts';
import {isCanonicalLabBoat,type makeCanot} from './canot-blender.ts';
import {saveClochesSession} from './cloches-session.ts';
import {saveExpedition} from './expedition-save.ts';
import {isCurrentIdentifiedDentTransferBinding,isCurrentIdentifiedDentResumeBinding,type IdentifiedDentModelBinding,type IdentifiedDentResumeBinding,type IdentifiedDentTransferBinding} from './adventure-dent-preparation.ts';
import {isCurrentIdentifiedMassifBinding,type IdentifiedMassifModelBinding} from './adventure-massif-runtime.ts';
import {isCurrentIdentifiedMassifCapeCandidate,type IdentifiedMassifCapeCandidate} from './adventure-massif-cape-preparation.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import type {OrdinaryDentOwner} from './expedition-ordinary-checkpoint.ts';
import {isCurrentDentResumeBinding,type DentResumeBinding} from './expedition-dent-admission.ts';
import {isCurrentMassifTargetBinding,isCurrentMassifCommandCandidate,type MassifTargetBinding,type MassifCommandCandidate} from './expedition-massif-adoption.ts';
import {canPlace,costs} from './world.ts';
import {presentationNativeAlpineOrdinary,presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import {presentationNativeDent} from './expedition-dent.ts';import {presentationNativeMassif} from './expedition-massif.ts';
type Hero=Awaited<ReturnType<typeof makeBlenderHero>>;type Boat=Awaited<ReturnType<typeof makeCanot>>;type GearProof=NonNullable<Awaited<ReturnType<Hero['prepareOwnedGear']>>>;
export type CanonicalAlpineProjection=NonNullable<ReturnType<typeof presentationNativeDent>|ReturnType<typeof presentationNativeMassif>|ReturnType<typeof presentationNativeAlpineBorrowable>>;
export type CanonicalCandidateSubject={owner:object;epoch:object;session:ExpeditionSession};
export type OrdinaryAlpineBinding={kind?:never;source:OrdinaryDentOwner;sourceRaw:string;subject:CanonicalCandidateSubject;raw:string;current:()=>boolean};
type IdentifiedAlpineModelBinding=IdentifiedDentModelBinding|IdentifiedMassifModelBinding;
export type CanonicalAlpineBinding=OrdinaryAlpineBinding|MassifTargetBinding|DentResumeBinding|IdentifiedAlpineModelBinding;
export type CanonicalRuntimeView={session:ExpeditionSession;sync():boolean;frameToken():object|null};
type CampCamera={cameraId:string;projection:number[];inverse:number[];width:number;height:number};
export type CanonicalCampPick=Readonly<{point:Readonly<{x:number;y:number;z:number}>}>;
export type CanonicalOrdinaryHearthQuote=Readonly<{kind:'feu';point:Readonly<{x:number;z:number}>;angle:number;cost:Readonly<{bois:number;pierre:number}>}>;
type OrdinaryHearthPort={camera():string|null;pick(session:ExpeditionSession,x:number,y:number):{x:number;z:number}|null;preview(session:ExpeditionSession,p:{x:number;z:number},a:number,valid:boolean):boolean;current(session:ExpeditionSession,p:{x:number;z:number},a:number):boolean;clear():void};
type OrdinaryHearthQuoteResult={ok:true;why:string;quote:CanonicalOrdinaryHearthQuote}|{ok:false;why:string};
type Ports={ordinaryCiteCurrent?(session:ExpeditionSession):boolean;ordinaryHearth?:OrdinaryHearthPort;campCamera?():CampCamera|null;campHit?(clientX:number,clientY:number):{x:number;y:number;z:number}|null;reader:CanonicalLabReader;scene:T.Scene;actorCarrier:T.Object3D;boatGroup:T.Object3D;boatMeshes:Record<'hull'|'port'|'starboard',T.Mesh>;hero():Hero|undefined;boat():Boat|undefined;requestModels(retry:boolean):void;modelsFailed?():boolean;draw(session:ExpeditionSession,v:CanonicalAlpineProjection,dt:number,group:T.Object3D):HeroFrame|null;disposeDisplay():void};
type Receipt=Readonly<object>;
export type CanonicalAlpineClaim={ordinaryCiteCurrent():boolean;takeOrdinaryHearth(quote:CanonicalOrdinaryHearthQuote):CanonicalOrdinaryHearthQuote|null;pickCamp(clientX:number,clientY:number):CanonicalCampPick|null;campPickCurrent(pick:CanonicalCampPick):boolean;modelCurrent(deep?:boolean):boolean;attachStage(group:()=>T.Object3D|null):boolean;bind(runtime:CanonicalRuntimeView,group:()=>T.Object3D|null):boolean;stepReady():boolean;actionReady(deep?:boolean):boolean;prepareProspectiveGear(ticket:MassifCommandCandidate):Promise<object|null>;prospectiveReady(receipt:object,ticket:MassifCommandCandidate):boolean;prepareIdentifiedCape(ticket:IdentifiedMassifCapeCandidate):Promise<object|null>;identifiedCapeReady(receipt:object,ticket:IdentifiedMassifCapeCandidate,deep?:boolean):boolean;retire():void};
export type CanonicalAlpineHost={readonly scene:T.Scene;quoteOrdinaryHearth(runtime:CanonicalRuntimeView,x:number,y:number,angle?:number):OrdinaryHearthQuoteResult;cancelOrdinaryHearth(runtime:CanonicalRuntimeView):void;prepare(binding:CanonicalAlpineBinding,retry?:boolean):Promise<Receipt|null>;ready(receipt:Receipt,binding:CanonicalAlpineBinding):boolean;claim(receipt:Receipt,binding:CanonicalAlpineBinding):CanonicalAlpineClaim|null;cancel(binding:CanonicalAlpineBinding):void;draw(runtime:CanonicalRuntimeView,dt:number):boolean;dispose():void};
const identifiedPreparedModels=new WeakMap<object,(receipt:Receipt,binding:IdentifiedAlpineModelBinding)=>boolean>();
/** Internal actual offstage model evidence only, without invoking the source
 * or renderer provider callbacks again. It cannot grant an admission. */
export function identifiedDentPreparedModelCurrent(host:CanonicalAlpineHost,receipt:Receipt,binding:IdentifiedAlpineModelBinding){try{return identifiedPreparedModels.get(host)?.(receipt,binding)===true;}catch{return false;}}
const identifiedClaimedModels=new WeakMap<object,(binding:IdentifiedAlpineModelBinding,deep:boolean)=>boolean>();
/** Issued, actually claimed model evidence. The offered proof is consumed by
 * claim(); this observes only its own active model and never a source callback. */
export function identifiedDentClaimedModelCurrent(claim:CanonicalAlpineClaim,binding:IdentifiedAlpineModelBinding,deep=true){try{return identifiedClaimedModels.get(claim)?.(binding,deep)===true;}catch{return false;}}
const issued=new WeakSet<object>();export const isCanonicalAlpineHost=(o:unknown):o is CanonicalAlpineHost=>!!o&&typeof o==='object'&&issued.has(o);
// M1a: a claim may attest only its own already-presented stage and opaque frame.
const presentationClaims=new WeakMap<CanonicalAlpineClaim,(root:T.Object3D,frame:object,subject:CanonicalCandidateSubject)=>object|null>();
export function presentedStageCurrent(claim:CanonicalAlpineClaim,root:T.Object3D,frame:object,subject:CanonicalCandidateSubject){
 try{return presentationClaims.get(claim)?.(root,frame,subject)??null;}catch{return null;}
}
// Movement-only native evidence, scoped to the exact actual identified claim
// and binding. Shallow pose/model is not action/save or admission authority.
const identifiedMovementPresentations=new WeakMap<object,(binding:IdentifiedAlpineModelBinding,root:T.Object3D,frame:object,subject:CanonicalCandidateSubject)=>object|null>();
export function identifiedDentPresentedMovementCurrent(claim:CanonicalAlpineClaim,binding:IdentifiedAlpineModelBinding,root:T.Object3D,frame:object,subject:CanonicalCandidateSubject){try{return identifiedMovementPresentations.get(claim)?.(binding,root,frame,subject)??null;}catch{return null;}}
const gear=(s:ExpeditionSession['cloches']['world'])=>({armed:!!s.axe,lame:!!s.atelier?.lame,axe2:!!s.atelier?.axe2,equippedPic:!!s.atelier?.pic,pick2:!!s.atelier?.pick2,equippedCape:!!s.atelier?.cape,jacket2:!!s.atelier?.jacket2});
const gearKey=(s:ExpeditionSession['cloches']['world'])=>JSON.stringify(gear(s));
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<.00001;
const nearAngle=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.00001;
const identityMatrix=new T.Matrix4().elements;
const under=(o:T.Object3D,p:T.Object3D)=>{for(let n:T.Object3D|null=o;n;n=n.parent)if(n===p)return true;return false;};
export const canonicalAlpineProjection=(s:ExpeditionSession)=>presentationNativeMassif(s)??presentationNativeDent(s)??presentationNativeAlpineBorrowable(s);
const projection=canonicalAlpineProjection;
type ModelProof={binding:CanonicalAlpineBinding;generation:number;hero:Hero;boat:Boat;gear:GearProof;gearCheck:Hero['validGearProof'];gearKey:string;claimed:boolean;live:boolean};
type Active={proof:ModelProof;runtime:CanonicalRuntimeView|null;group:(()=>T.Object3D|null)|null;root:T.Object3D|null;frame:HeroFrame|null;presented:object|null;presentationNonce:object|null;everPresented:boolean;fault:boolean};
export function createCanonicalAlpineHost(ports:Ports,{timeout=12000}:{timeout?:number}={}):CanonicalAlpineHost{
 if(!isCanonicalLabReader(ports.reader)||!(ports.scene instanceof T.Scene))throw Error('Hôte de modèles canonique non émis.');
 const scene=ports.scene,records=new WeakMap<Receipt,ModelProof>();let generation=0,dead=false,pending:CanonicalAlpineBinding|null=null,active:Active|null=null,offered:ModelProof|null=null;
 let hearthQuote:{a:Active;quote:CanonicalOrdinaryHearthQuote;nonce:object;frame:object;camera:string}|null=null;
 const actualScene=()=>{scene.updateWorldMatrix(true,false);return scene.parent===null&&scene.matrixWorld.elements.every((x,i)=>x===identityMatrix[i]);};
 function sourceCurrent(b:CanonicalAlpineBinding){try{if(b.kind==='identified-dent-transfer')return !dead&&isCurrentIdentifiedDentTransferBinding(b,host)&&gearKey(b.source.session.world)===gearKey(b.subject.session.cloches.world)&&actualScene();if(b.kind==='identified-dent-resume')return !dead&&isCurrentIdentifiedDentResumeBinding(b,host)&&actualScene();if(b.kind==='identified-massif-mounted')return !dead&&isCurrentIdentifiedMassifBinding(b,host)&&actualScene();if(b.kind==='massif-target')return !dead&&isCurrentMassifTargetBinding(b)&&actualScene();if(b.kind==='dent-resume')return !dead&&isCurrentDentResumeBinding(b)&&actualScene();return !dead&&b.current()&&saveClochesSession(b.source.session)===b.sourceRaw&&saveExpedition(b.subject.session)===b.raw&&gearKey(b.source.session.world)===gearKey(b.subject.session.cloches.world)&&actualScene();}catch{return false;}}
 function actualBaseContent(hero:Hero,boat:Boat,deep:boolean){
  if(!isCanonicalLabHero(hero,ports.reader)||!isCanonicalLabBoat(boat,ports.reader)||!ports.reader.valid(hero.scene,'hero',deep)||!ports.reader.valid(boat.source,'boat',deep))return false;
  if(ports.actorCarrier.parent!==scene||hero.scene.parent!==ports.actorCarrier||ports.actorCarrier.children.length!==1||ports.actorCarrier.children[0]!==hero.scene||ports.boatGroup.parent!==scene)return false;
  return (['hull','port','starboard'] as const).every(k=>{const target=ports.boatMeshes[k],part=boat.parts[k];return !!target&&!!part&&target.geometry===part.geometry&&target.material===part.material&&under(target,ports.boatGroup);});
 }
 function actualBase(hero:Hero,boat:Boat,deep:boolean){return actualScene()&&ports.hero()===hero&&ports.boat()===boat&&actualBaseContent(hero,boat,deep);}
 function modelCurrent(p:ModelProof,deep=false){try{return !dead&&p.live&&p.generation===generation&&gearKey(p.binding.subject.session.cloches.world)===p.gearKey&&actualBase(p.hero,p.boat,deep)&&p.hero.validGearProof(p.gear,gear(p.binding.subject.session.cloches.world),deep);}catch{return false;}}
 async function prepare(binding:CanonicalAlpineBinding,retry=false):Promise<Receipt|null>{
  if(dead||active||!sourceCurrent(binding))return null;if(offered)offered.live=false;offered=null;const ticket=++generation;pending=binding;
  let hero:Hero|undefined,proof:GearProof|null|undefined;const until=performance.now()+timeout;
  try{ports.requestModels(retry);while(performance.now()<until&&!dead&&generation===ticket&&pending===binding&&sourceCurrent(binding)){
    if(ports.modelsFailed?.())return null;
    const h=ports.hero(),boat=ports.boat();if(hero&&hero!==h)return null;
    if(h&&!hero){if(!isCanonicalLabHero(h,ports.reader))return null;hero=h;void h.prepareOwnedGear(gear(binding.subject.session.cloches.world),retry).then(p=>{if(generation===ticket&&pending===binding)proof=p;},()=>{if(generation===ticket&&pending===binding)proof=null;});}
    if(proof===null)return null;
    if(hero&&boat&&proof){const p:ModelProof={binding,generation:ticket,hero,boat,gear:proof,gearCheck:hero.validGearProof,gearKey:gearKey(binding.subject.session.cloches.world),claimed:false,live:true};if(!modelCurrent(p,true)||!sourceCurrent(binding))return null;const token=Object.freeze({});offered=p;records.set(token,p);return token;}
    await new Promise<void>(r=>setTimeout(r,20));
   }return null;
  }catch{return null;}finally{if(pending===binding&&generation===ticket)pending=null;}
 }
 function ready(receipt:Receipt,binding:CanonicalAlpineBinding){const p=records.get(receipt);return !!p&&p===offered&&!p.claimed&&p.binding===binding&&modelCurrent(p,true)&&sourceCurrent(binding);}
 function identifiedPreparedCurrent(receipt:Receipt,binding:IdentifiedAlpineModelBinding){
  try{const p=records.get(receipt),valid=p&&p===offered&&!p.claimed&&p.binding===binding&&(binding.kind==='identified-dent-transfer'||binding.kind==='identified-dent-resume'||binding.kind==='identified-massif-mounted')&&!dead&&p.live&&p.generation===generation;
   return !!p&&!!valid&&gearKey(binding.subject.session.cloches.world)===p.gearKey&&actualScene()&&actualBaseContent(p.hero,p.boat,true)&&p.hero.validGearProof===p.gearCheck&&p.gearCheck(p.gear,gear(binding.subject.session.cloches.world),true);
  }catch{return false;}
 }
 function retire(a:Active){if(active!==a)return;hearthQuote=null;ports.ordinaryHearth?.clear();a.proof.live=false;active=null;a.frame=null;a.presented=null;a.presentationNonce=null;if(a.root?.parent===scene)a.root.removeFromParent();ports.disposeDisplay();}
 function visibleStage(a:Active){const g=a.group?.();return !!g&&g===a.root&&g.parent===scene&&g.visible;}
 function fault(a:Active){a.fault=true;a.frame=null;a.presented=null;a.presentationNonce=null;return false;}
 function activeModels(a:Active,deep=false){if(active!==a)return false;return modelCurrent(a.proof,deep)||fault(a);}
 function presentedCurrent(a:Active,deep:boolean){try{
  if(active!==a||!a.runtime||!a.frame||!a.presented||a.fault||a.runtime.frameToken()!==a.presented)return false;
  if(!visibleStage(a)||!activeModels(a,deep))return fault(a);
  const v=projection(a.runtime.session),f=a.frame;if(!v)return false;
  const expectedY=v.atSea?ports.boatGroup.position.y+.1:v.height(v.player.x,v.player.z)+.032;
  const actual=near(f.x,v.player.x)&&near(f.z,v.player.z)&&near(f.y,v.height(v.player.x,v.player.z))&&nearAngle(f.heading,v.player.a)&&nearAngle(ports.actorCarrier.rotation.y,v.player.a)&&near(ports.actorCarrier.position.x,v.player.x)&&near(ports.actorCarrier.position.z,v.player.z)&&near(ports.actorCarrier.position.y,expectedY)&&ports.actorCarrier.visible&&ports.boatGroup.visible&&near(ports.boatGroup.position.x,v.boat.x)&&near(ports.boatGroup.position.z,v.boat.z)&&nearAngle(ports.boatGroup.rotation.y,v.boat.heading)&&(!v.atSea||f.seat===ports.boatGroup)&&(!f.seat||v.atSea)&&a.proof.hero.presentedGear(a.proof.gear,f,deep);return actual||fault(a);
 }catch{return fault(a);}}
 function claim(receipt:Receipt,binding:CanonicalAlpineBinding):CanonicalAlpineClaim|null{
  const p=records.get(receipt);if(active||!p||!ready(receipt,binding))return null;p.claimed=true;offered=null;const a:Active={proof:p,runtime:null,group:null,root:null,frame:null,presented:null,presentationNonce:null,everPresented:false,fault:true};active=a;
  const model=a.proof;
  const prospective=new WeakMap<object,{ticket:MassifCommandCandidate;proof:GearProof;nonce:object}>();
  function candidateCurrent(ticket:MassifCommandCandidate,nonce:object){return model.binding.kind==='massif-target'&&active===a&&a.presentationNonce===nonce&&isCurrentMassifCommandCandidate(ticket,model.binding)&&presentedCurrent(a,true)&&active===a&&a.presentationNonce===nonce;}
  async function prepareProspectiveGear(ticket:MassifCommandCandidate){
   const nonce=a.presentationNonce;if(!nonce||!candidateCurrent(ticket,nonce))return null;
   try{const proof=await model.hero.prepareOwnedGear(gear(ticket.subject.session.cloches.world),true); // only an explicit, current purchase ticket requests/retries prospective assets
    if(!proof||!candidateCurrent(ticket,nonce)||!model.hero.validGearProof(proof,gear(ticket.subject.session.cloches.world),true))return null;
    const receipt=Object.freeze({});prospective.set(receipt,{ticket,proof,nonce});return receipt;
   }catch{return null;}
  }
  function prospectiveReady(receipt:object,ticket:MassifCommandCandidate){try{const r=prospective.get(receipt);return !!r&&r.ticket===ticket&&candidateCurrent(ticket,r.nonce)&&model.hero.validGearProof(r.proof,gear(ticket.subject.session.cloches.world),true)&&candidateCurrent(ticket,r.nonce);}catch{return false;}}
  /** Separate identified Cape-only admission. No caller gear descriptions
   * or legacy candidate can reach it. Source remains visibly un-equipped. */
  const identifiedCapeProofs=new WeakMap<object,{ticket:IdentifiedMassifCapeCandidate;proof:GearProof;nonce:object;frame:object}>();
  function capeCurrent(ticket:IdentifiedMassifCapeCandidate,nonce:object,frame:object,deep=true){
   return model.binding.kind==='identified-massif-mounted'&&active===a&&a.presentationNonce===nonce&&a.presented===frame&&model.hero.actualGear.cape==='none'&&!model.hero.capeVisible&&
    isCurrentIdentifiedMassifCapeCandidate(ticket,model.binding,deep)&&presentedCurrent(a,deep)&&active===a&&a.presentationNonce===nonce&&a.presented===frame&&model.hero.actualGear.cape==='none'&&!model.hero.capeVisible;
  }
  function capeAssetCurrent(ticket:IdentifiedMassifCapeCandidate,proof:GearProof,nonce:object,frame:object,deep:boolean){
   // Use the actually captured canonical proof checker. This is intentionally
   // the last host check after source/provider callbacks, so a hidden part
   // changed by the final source callback cannot pass stale prospective proof.
   const exact=()=>active===a&&a.presentationNonce===nonce&&a.presented===frame&&model.hero.actualGear.cape==='none'&&!model.hero.capeVisible&&model.hero.validGearProof===model.gearCheck;
   return exact()&&proof.cape==='base'&&model.gearCheck(proof,gear(ticket.subject.session.cloches.world),deep)&&exact();
  }
  async function prepareIdentifiedCape(ticket:IdentifiedMassifCapeCandidate){
   const nonce=a.presentationNonce,frame=a.presented;if(!nonce||!frame||!capeCurrent(ticket,nonce,frame))return null;
   try{const proof=await model.hero.prepareOwnedGear(gear(ticket.subject.session.cloches.world),true);
    if(!proof||!capeCurrent(ticket,nonce,frame)||!capeAssetCurrent(ticket,proof,nonce,frame,true)||!capeCurrent(ticket,nonce,frame)||!capeAssetCurrent(ticket,proof,nonce,frame,true))return null;
    const receipt=Object.freeze({});identifiedCapeProofs.set(receipt,{ticket,proof,nonce,frame});return receipt;
   }catch{return null;}
  }
  function identifiedCapeReady(receipt:object,ticket:IdentifiedMassifCapeCandidate,deep=true){try{const r=identifiedCapeProofs.get(receipt);return !!r&&r.ticket===ticket&&capeCurrent(ticket,r.nonce,r.frame,deep)&&capeAssetCurrent(ticket,r.proof,r.nonce,r.frame,deep)&&capeCurrent(ticket,r.nonce,r.frame,deep)&&capeAssetCurrent(ticket,r.proof,r.nonce,r.frame,deep);}catch{return false;}}
  const campPicks=new WeakMap<CanonicalCampPick,{nonce:object;frame:object;camera:string}>();
  function campCameraStamp(){const c=ports.campCamera?.();return c&&typeof c.cameraId==='string'&&c.width>0&&c.height>0&&Number.isFinite(c.width+c.height)&&c.projection.length===16&&c.inverse.length===16&&[...c.projection,...c.inverse].every(Number.isFinite)?JSON.stringify(c):null;}
  function campFoot(){const v=a.runtime&&presentationNativeMassif(a.runtime.session);return (model.binding.kind==='massif-target'||model.binding.kind==='identified-massif-mounted')&&!!v&&!v.atSea;}
  function campPickCurrent(pick:CanonicalCampPick){try{const p=campPicks.get(pick);return !!p&&active===a&&campFoot()&&a.presentationNonce===p.nonce&&a.presented===p.frame&&presentedCurrent(a,true)&&campCameraStamp()===p.camera&&active===a&&a.presentationNonce===p.nonce&&a.presented===p.frame;}catch{return false;}}
  function pickCamp(x:number,y:number):CanonicalCampPick|null{
   try{const nonce=a.presentationNonce,frame=a.presented;if(!nonce||!frame||!Number.isFinite(x+y)||!campFoot()||!presentedCurrent(a,true))return null;
    const camera=campCameraStamp();if(!camera)return null;const p=ports.campHit?.(x,y);if(!p||![p.x,p.y,p.z].every(Number.isFinite)||campCameraStamp()!==camera||a.presentationNonce!==nonce||a.presented!==frame||!presentedCurrent(a,true))return null;
    const pick=Object.freeze({point:Object.freeze({x:p.x,y:p.y,z:p.z})});campPicks.set(pick,{nonce,frame,camera});return campPickCurrent(pick)?pick:null;
   }catch{return null;}
  }
  const issuedClaim=Object.freeze({ordinaryCiteCurrent(){try{const rt=a.runtime,v=rt&&presentationNativeAlpineOrdinary(rt.session),nonce=a.presentationNonce;return !!rt&&!!v&&!v.atSea&&!!nonce&&presentedCurrent(a,true)&&!!ports.ordinaryCiteCurrent?.(rt.session)&&a.presentationNonce===nonce&&presentedCurrent(a,true);}catch{return false;}},takeOrdinaryHearth(quote:CanonicalOrdinaryHearthQuote){const entry=hearthQuote;hearthQuote=null;return entry?.a===a&&entry.quote===quote&&ordinaryHearthCurrent(entry)?quote:null;},pickCamp,campPickCurrent,prepareProspectiveGear,prospectiveReady,prepareIdentifiedCape,identifiedCapeReady,modelCurrent:(deep=false)=>activeModels(a,deep),attachStage(group:()=>T.Object3D|null){if(active!==a||a.root||!modelCurrent(p,true))return false;const root=group();if(!root||root.parent!==scene||!root.visible)return false;a.root=root;a.group=group;return true;},bind(runtime:CanonicalRuntimeView,group:()=>T.Object3D|null){if(active!==a||a.runtime||runtime.session!==p.binding.subject.session||!modelCurrent(p,true))return false;const root=group();if(!root||root!==a.root||!visibleStage(a)||!runtime.frameToken())return false;a.runtime=runtime;return true;},stepReady:()=>active===a&&a.everPresented&&!a.fault&&visibleStage(a)&&activeModels(a,false),actionReady:(deep=true)=>presentedCurrent(a,deep),retire:()=>retire(a)});
  if(binding.kind==='identified-dent-transfer'||binding.kind==='identified-dent-resume'||binding.kind==='identified-massif-mounted')identifiedClaimedModels.set(issuedClaim,(candidate,deep)=>{
   try{return active===a&&p.claimed&&p.binding===candidate&&candidate===binding&&!dead&&p.live&&p.generation===generation&&gearKey(binding.subject.session.cloches.world)===p.gearKey&&actualScene()&&actualBaseContent(p.hero,p.boat,deep)&&p.hero.validGearProof===p.gearCheck&&p.gearCheck(p.gear,gear(binding.subject.session.cloches.world),deep);}catch{return false;}
  });
  const {owner,epoch,session}=binding.subject;
  presentationClaims.set(issuedClaim,(root,frame,subject)=>active===a&&a.root===root&&a.presented===frame&&subject.owner===owner&&subject.epoch===epoch&&subject.session===session&&a.presentationNonce&&presentedCurrent(a,true)?a.presentationNonce:null);
  if(binding.kind==='identified-dent-transfer'||binding.kind==='identified-dent-resume'||binding.kind==='identified-massif-mounted')identifiedMovementPresentations.set(issuedClaim,(candidate,root,frame,subject)=>candidate===binding&&subject===binding.subject&&active===a&&a.root===root&&a.presented===frame&&a.presentationNonce&&presentedCurrent(a,false)?a.presentationNonce:null);
  return issuedClaim;
 }
 function draw(runtime:CanonicalRuntimeView,dt:number){const a=active;if(!a||a.runtime!==runtime)return false;
  if(!activeModels(a,false)||!visibleStage(a)||!runtime.sync())return fault(a);
  fault(a);try{const token=runtime.frameToken(),v=projection(runtime.session),g=a.group?.();if(!token||!v||!g)return false;const f=ports.draw(runtime.session,v,dt,g);
   if(!f||active!==a||runtime.frameToken()!==token||!activeModels(a,false))return false;
   a.frame=f;a.presented=token;a.fault=false;if(!presentedCurrent(a,false))return fault(a);a.presentationNonce=Object.freeze({});a.everPresented=true;return true;
  }catch{return fault(a);}}
 function ordinaryHearthCurrent(entry:NonNullable<typeof hearthQuote>){
  try{const a=entry.a,rt=a.runtime,port=ports.ordinaryHearth,v=rt&&presentationNativeAlpineOrdinary(rt.session),w=rt?.session.cloches.world;
   return !!rt&&!!port&&!!v&&!v.atSea&&!!w&&active===a&&a.presentationNonce===entry.nonce&&a.presented===entry.frame&&presentedCurrent(a,true)&&port.camera()===entry.camera&&port.current(rt.session,entry.quote.point,entry.quote.angle)&&a.presentationNonce===entry.nonce&&a.presented===entry.frame&&w.bag.bois>=costs.feu.bois&&w.bag.pierre>=costs.feu.pierre&&canPlace(w,'feu',entry.quote.point,entry.quote.angle).ok;
  }catch{return false;}
 }
 function cancelOrdinaryHearth(runtime:CanonicalRuntimeView){if(active?.runtime!==runtime)return;hearthQuote=null;ports.ordinaryHearth?.clear();}
 function quoteOrdinaryHearth(runtime:CanonicalRuntimeView,x:number,y:number,angle=0):OrdinaryHearthQuoteResult{
  const denied=(why:string):OrdinaryHearthQuoteResult=>({ok:false,why});hearthQuote=null;const a=active,port=ports.ordinaryHearth,v=presentationNativeAlpineOrdinary(runtime.session),w=runtime.session.cloches.world;
  try{
   if(!a||a.runtime!==runtime||!port||!v||v.atSea||!Number.isFinite(x+y+angle)||Math.abs(angle)>2*Math.PI||!presentedCurrent(a,true))return denied('Rejoins une rive ordinaire et vise le sol.');
   const before=a.presentationNonce,camera=port.camera(),p=port.pick(runtime.session,x,y);if(!before||!camera||!p||!Number.isFinite(p.x+p.z)||a.presentationNonce!==before||port.camera()!==camera||!presentedCurrent(a,true))return denied('Visée terrain indisponible.');
   const point=Object.freeze({x:p.x,z:p.z}),cost=Object.freeze({bois:costs.feu.bois,pierre:costs.feu.pierre}),check=canPlace(w,'feu',point,angle),paid=w.bag.bois>=cost.bois&&w.bag.pierre>=cost.pierre,valid=check.ok&&paid;
   const prepared=port.preview(runtime.session,point,angle,valid);if(!draw(runtime,0))return denied('Rendu du foyer indisponible.');
   if(!check.ok)return denied(check.why);if(!paid)return denied('Il faut '+cost.bois+' bois · '+cost.pierre+' pierre.');
   const nonce=a.presentationNonce,frame=a.presented;if(!prepared||!nonce||!frame||port.camera()!==camera)return denied('Modèle du foyer en chargement ou visée modifiée · vise de nouveau.');
   const quote=Object.freeze({kind:'feu' as const,point,angle,cost}),entry={a,quote,nonce,frame,camera};if(!ordinaryHearthCurrent(entry))return denied('Le vrai aperçu Blender doit être affiché.');
   hearthQuote=entry;return {ok:true,why:'Emplacement valide',quote};
  }catch{return denied('Visée terrain indisponible.');}
 }
 const host=Object.freeze({scene,quoteOrdinaryHearth,cancelOrdinaryHearth,prepare,ready,claim,cancel(binding:CanonicalAlpineBinding){if(pending===binding||offered?.binding===binding){generation++;pending=null;if(offered){offered.live=false;offered=null;}}},draw,dispose(){if(dead)return;dead=true;generation++;pending=null;if(offered)offered.live=false;offered=null;if(active)retire(active);}});issued.add(host);identifiedPreparedModels.set(host,identifiedPreparedCurrent);return host;
}
