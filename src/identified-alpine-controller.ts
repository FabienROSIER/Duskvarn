/** Identified alpine UI coordination only. Actual native owner owns simulation,
 * rendering, persistence and Web Locks. No legacy repo and no own RAF. */
import {createIdentifiedDentPreparation,createIdentifiedDentResume,mountPreparedIdentifiedDent,createIdentifiedDentReturn,createIdentifiedDentOrdinaryBorrow,createBorrowedIdentifiedDentReturn,inspectBorrowedIdentifiedDent,invalidateMountedIdentifiedDentPage,type MountedIdentifiedDentOwner,type BorrowedIdentifiedDentOwner} from './adventure-dent-preparation.ts';
import {selectedNativeDentTravel} from './adventure-dent-travel-native.ts';
import {createIdentifiedDentCopyAdmission,type DentCopySelection} from './adventure-dent-copy.ts';
import {createIdentifiedMassifPreparation} from './adventure-massif-preparation.ts';
import {createIdentifiedMassifResume,mountPreparedIdentifiedMassif,mountCommittedMassifTravel,mountCommittedBorrowedMassifReturn,createIdentifiedMassifOrdinaryBorrow,inspectBorrowedIdentifiedMassif,mountCommittedMassifRepair,mountCommittedMassifCamp,mountCommittedMassifCape,quoteMountedMassifCape,quoteMountedMassifCamp,inspectMountedMassifCampQuote,cancelMountedMassifCampQuote,refreshMountedMassifPresentation,invalidateMountedIdentifiedMassifPage,type MountedIdentifiedMassifOwner,type MountedMassifCampQuote,type BorrowedIdentifiedMassifOwner} from './adventure-massif-runtime.ts';
import {createIdentifiedMassifTravelPreparation,createBorrowedIdentifiedMassifReturnPreparation} from './adventure-massif-commands.ts';
import {selectedNativeMassifTravel} from './adventure-massif-travel-native.ts';
import {reachNativeCombe,previewNativeChantierRepair,nativeChantierGeometry,type CampKind} from './expedition-massif-camp.ts';
import {createIdentifiedMassifRepairPreparation} from './adventure-massif-repair-preparation.ts';
import {chantierMayUseBench} from './ancien-chantier-geometry.ts';
import {createIdentifiedMassifCapePreparation} from './adventure-massif-cape-preparation.ts';
import {createIdentifiedMassifCampPreparation} from './adventure-massif-camp-preparation.ts';
import {isIdentifiedOrdinaryGate,type createIdentifiedOrdinaryGate,type IdentifiedOrdinaryOwner} from './identified-ordinary-writer.ts';
import {isIdentifiedDentRepository,isIdentifiedMassifRepository,identifiedReposShareCatalogue,sameIdentifiedPair,type IdentifiedDentRepository,type IdentifiedMassifRepository,type SealedPair} from './adventure-pair-store.ts';
import {readLegacyCatalogue,archiveLegacyFile,lookupLegacyArchive,listLegacyAlpineArchives,ARCHIVE_SEALED_MAX_BYTES,type StorageNamespace} from './adventure-storage.ts';
import {encodeAlpinePreservation} from './adventure-preservation.ts';
import {parseIdentityEnvelope,proofOfSealed} from './adventure-identity.ts';
import {sameIdentity} from './adventure-codec.ts';
import {claimBelongsToLease} from './adventure-ownership.ts';
import {isCanonicalAlpineHost,type CanonicalAlpineHost,canonicalAlpineProjection} from './canonical-alpine-host.ts';
import {expeditionSession,type ExpeditionSession} from './expedition-session.ts';
import {nativeDentPassage,nativeDentDockTarget,presentationNativeDent} from './expedition-dent.ts';
import {nativeMassifPassage,presentationNativeMassif} from './expedition-massif.ts';
import {alpineResumeDestination,type ResumeDestination} from './verified-resume-destination.ts';
import {presentationNativeAlpineOrdinary,presentationNativeAlpineBorrowable} from './alpine-ordinary-projection.ts';
import type {IdentifiedOrdinaryRenderCheckpoint} from './render.ts';
import {expeditionCodecOptions,expeditionNeedsJ6,legacyExpeditionCodec,type ExpeditionCodecProvider} from './expedition-j6-codec.ts';
import type {WindowEntry} from './carnets-accueil.ts';
import type {AlpineAssetKey} from './alpine-assets.ts';
import type {Helm} from './navigation.ts';
import {stock,type P} from './world.ts';

type Gate=ReturnType<typeof createIdentifiedOrdinaryGate>;
export type IdentifiedAlpineOrdinary=Readonly<{gate:Gate;owner:IdentifiedOrdinaryOwner}>;
export type IdentifiedAlpinePorts={
 ordinary():IdentifiedAlpineOrdinary|null;
 dentRepo:IdentifiedDentRepository;massifRepo:IdentifiedMassifRepository;
 host():Promise<CanonicalAlpineHost|null>;title():boolean;
 beginTitleLock():boolean;endTitleLock():void;
 /** Called only after actual close/abandon of detached adventure. Main handles title. */
 returnToTitle():void;
 /** Optional actual normal game port; absent historical isolated controller keeps its native projection. */
 ordinaryCheckpoint?():IdentifiedOrdinaryRenderCheckpoint|undefined;
 mountBorrowedOrdinary?(owner:BorrowedIdentifiedOrdinaryOwner):boolean;
 leaveBorrowedOrdinary?(owner:BorrowedIdentifiedOrdinaryOwner):boolean;
 j6Enabled:boolean;codec?:ExpeditionCodecProvider;ordinaryEntryOptions?:()=>WindowEntry;
 j6Status?():string|undefined;requestJ6?():Promise<boolean>;
 viewAngle():number;turn(delta:number):void;zoom(delta:number):void;
 urls?:Partial<Record<AlpineAssetKey,string|null>>;timeout?:number;
 /** Read-only historical catalogue and separate immutable archive transport. */
 historicalFactory?:IDBFactory;
};
type Phase='idle'|'entering'|'resuming'|'borrowed'|'active'|'saving'|'closing'|'abandoning'|'recovery'|'disposed';
declare const selectionBrand:unique symbol;
export type AlpineSelection=Readonly<{[selectionBrand]:true}>;
export type IdentifiedAlpineEntry=Readonly<{kind:'dent'|'massif'|'catalogue';namespace?:StorageNamespace;label:string;adventureId?:string;destination?:ResumeDestination;seed?:number;detail?:string;status:'ready'|'preserve'|'linked'|'unavailable';resume?:AlpineSelection;export?:AlpineSelection;preserve?:AlpineSelection;archive?:AlpineSelection;copies?:readonly {token:AlpineSelection;selected:'primary'|'backup'}[];needsJ6?:boolean}>;
type Stage='dent'|'massif';
type Owner=MountedIdentifiedDentOwner|MountedIdentifiedMassifOwner;
export type BorrowedIdentifiedOrdinaryOwner=BorrowedIdentifiedDentOwner|BorrowedIdentifiedMassifOwner;
const isBorrowedDent=(b:BorrowedIdentifiedOrdinaryOwner):b is BorrowedIdentifiedDentOwner=>'stage' in b&&b.stage==='dent';
const inspectBorrowedOrdinary=(b:unknown)=>inspectBorrowedIdentifiedDent(b)??inspectBorrowedIdentifiedMassif(b);
const isMassif=(m:Owner):m is MountedIdentifiedMassifOwner=>'interact' in m;
const nativeResumeDetail=(s:ExpeditionSession)=>{const w=s.cloches.world;return 'Jour '+(Math.floor(w.t/900)+1)+' · Sac : '+w.bag.bois+' bois, '+w.bag.pierre+' '+(w.bag.pierre===1?'pierre':'pierres')+' · '+w.buildings.length+' '+(w.buildings.length===1?'construction':'constructions');};
type Selection={kind:'stable';stage:Stage;generation:object;row:SealedPair;playable:boolean}|{kind:'preservation';generation:object;namespace:StorageNamespace;stage:'dent'|'massif';raw:string;complete:boolean}|{kind:'archive';generation:object;stage:Stage;id:string;byteLength:number}|{kind:'copy';generation:object;selected:DentCopySelection};
type Offer={cancel():Promise<void>;invalidatePage?():Promise<boolean>};
type Resume=ReturnType<typeof createIdentifiedDentResume>|ReturnType<typeof createIdentifiedMassifResume>;
const sameOrdinary=(a:IdentifiedOrdinaryOwner|null|undefined,b:IdentifiedOrdinaryOwner)=>!!a&&a.epoch===b.epoch&&a.session===b.session&&a.identity===b.identity&&a.claim===b.claim&&a.lease===b.lease&&a.writer===b.writer&&a.slotId===b.slotId&&a.address.primary===b.address.primary&&a.address.backup===b.address.backup;

export function createIdentifiedAlpineController(ports:IdentifiedAlpinePorts){
 if(!isIdentifiedDentRepository(ports.dentRepo)||!isIdentifiedMassifRepository(ports.massifRepo)||!identifiedReposShareCatalogue(ports.dentRepo,ports.massifRepo))throw Error('Catalogue alpin identifié non émis.');
 // Captured genuine repos; a later UI observation cannot switch the catalogue.
 const dentRepo=ports.dentRepo,massifRepo=ports.massifRepo,codec=ports.codec??legacyExpeditionCodec,options={codec,j6Enabled:ports.j6Enabled===true,ordinaryEntryOptions:ports.ordinaryEntryOptions,urls:ports.urls,timeout:ports.timeout};
 const historicalFactory=(()=>{try{return ports.historicalFactory??globalThis.indexedDB;}catch{return undefined;}})();
 const legacyRead=(stage:Stage)=>readLegacyCatalogue(historicalFactory,stage,ports.timeout);
 const copyAdmission=createIdentifiedDentCopyAdmission(dentRepo,massifRepo,historicalFactory,codec,ports.timeout);
 let phase:Phase='idle',archiving=false,copying=false,epoch=0,paused=false,notice='',source:IdentifiedAlpineOrdinary|undefined,owner:Owner|undefined,offer:Offer|undefined,resumer:Resume|undefined,titleLocked=false,exitReleased=false,recoveryRow:SealedPair|undefined,recoveryStage:Stage|undefined;
 // Local field quote is owned by the exact real Massif owner; no UI point
 // or copied quote can acquire an independent payment capability.
 let campSelection:{owner:MountedIdentifiedMassifOwner;quote:MountedMassifCampQuote}|undefined;
 type CapeQuote=Extract<ReturnType<typeof quoteMountedMassifCape>,{ok:true}>;
 let capeSelection:{owner:MountedIdentifiedMassifOwner;quote:CapeQuote;clock:number}|undefined;
 function cancelCape(){capeSelection=undefined;}
 function cancelFieldQuotes(){cancelCamp();cancelCape();}
 function cancelCamp(){const c=campSelection;campSelection=undefined;if(c)cancelMountedMassifCampQuote(c.owner,c.quote);}
 let borrowed:BorrowedIdentifiedOrdinaryOwner|undefined,borrowOffer:NonNullable<ReturnType<typeof createIdentifiedMassifOrdinaryBorrow>|ReturnType<typeof createIdentifiedDentOrdinaryBorrow>>|undefined;
 let catalogueGeneration=Object.freeze({}),entries:readonly IdentifiedAlpineEntry[]=Object.freeze([]);const selections=new WeakMap<object,Selection>();
 function invalidateCatalogue(){catalogueGeneration=Object.freeze({});entries=Object.freeze([]);}
 function alive(e:number){return epoch===e&&phase!=='disposed';}
 function invalidateTitleCatalogue(){if(phase==='idle'&&!archiving&&!copying)invalidateCatalogue();}
 function snapshot(){return Object.freeze({phase,paused,notice,session:owner?.session??null,row:phase==='recovery'?(recoveryRow??owner?.row??null):(owner?.row??recoveryRow??null),exitReleased,entries});}
 function blocksOrdinary(){return phase!=='idle'&&phase!=='borrowed'||copying;}
 function exactOrdinary(selected:IdentifiedAlpineOrdinary){try{const current=ports.ordinary();return !!current&&current.gate===selected.gate&&sameOrdinary(current.owner,selected.owner)&&isIdentifiedOrdinaryGate(selected.gate)&&claimBelongsToLease(selected.owner.claim,selected.owner.lease)&&selected.owner.claim.current()&&sameOrdinary(selected.gate.host.current(),selected.owner);}catch{return false;}}
 function selectOrdinary(){try{const selected=ports.ordinary();return selected&&isIdentifiedOrdinaryGate(selected.gate)&&!selected.gate.locked()&&nativeDentPassage(expeditionSession(selected.owner.session))&&exactOrdinary(selected)?Object.freeze({gate:selected.gate,owner:selected.owner}):null;}catch{return null;}}
 function entryAvailable(){return phase==='idle'&&!ports.title()&&!!selectOrdinary()&&phase==='idle';}
 function recover(message:string){cancelFieldQuotes();phase='recovery';paused=true;notice=message;}
 function unlockTitle(){if(titleLocked){titleLocked=false;ports.endTitleLock();}}
 function finished(){const e=epoch;cancelFieldQuotes();owner=undefined;borrowed=undefined;borrowOffer=undefined;source=undefined;offer=undefined;resumer=undefined;recoveryRow=undefined;recoveryStage=undefined;exitReleased=true;paused=false;invalidateCatalogue();
  try{unlockTitle();if(!alive(e))return false;ports.returnToTitle();if(!alive(e))return false;phase='idle';exitReleased=false;notice='';return true;}
  catch{if(alive(e))recover('Expédition libérée · retour au titre indisponible.');return false;}
 }
 /** Dent-only travel may return to normal gameplay only if the real host
  * provides the complete mount and return ports. An isolated alpine panel
  * must not advertise a playable ordinary Dent it cannot hand off. */
 function dentOrdinaryCapable(){try{return !!ports.mountBorrowedOrdinary&&!!ports.leaveBorrowedOrdinary&&!!ports.ordinaryCheckpoint?.();}catch{return false;}}
 /** The already committed and actually mounted ordinary alpine row is handed
  * to the same game's HUD before any alpine simulation can advance it. */
 async function handoffOrdinary(m:Owner,e:number){
  const stage=isMassif(m)?'massif':'dent';
  if(!presentationNativeAlpineBorrowable(m.session)||!ports.mountBorrowedOrdinary||!ports.ordinaryCheckpoint||!isMassif(m)&&!dentOrdinaryCapable()){
   if(stage==='dent'&&alive(e)&&owner===m){recoveryRow=m.row;recoveryStage=stage;recover('Retour ordinaire non confirmé · carnet Dent conservé.');}
   return false;
  }
  phase='entering';paused=true;notice='Retour sur la rive…';recoveryRow=m.row;recoveryStage=stage;
  try{
   if(!alive(e)||owner!==m||!m.current())throw Error('owner');
   const checkpoint=ports.ordinaryCheckpoint();const pending=isMassif(m)?createIdentifiedMassifOrdinaryBorrow(m,checkpoint):createIdentifiedDentOrdinaryBorrow(m,checkpoint);if(!pending)throw Error('offer');borrowOffer=pending;
   const out=await pending.confirm(true);
   if(borrowOffer===pending)borrowOffer=undefined;
   if(out.kind!=='borrowed'){await pending.cancel();throw Error(out.reason);}
   const b=out.owner;
   if(!alive(e)||owner!==m||inspectBorrowedOrdinary(b)!==b||b.session!==m.session||b.lease!==m.lease||!sameIdentity(b.identity,m.identity)){await b.invalidatePage();throw Error('borrow');}
   // Only the newly issued actual handle can be published to the normal HUD.
   borrowed=b;owner=undefined;source=undefined;resumer=undefined;offer=undefined;phase='borrowed';paused=false;unlockTitle();
   let accepted=false;try{accepted=alive(e)&&borrowed===b&&ports.mountBorrowedOrdinary(b);}catch{}
   if(!accepted){exitReleased=await b.invalidatePage();borrowed=undefined;throw Error('main');}
   recoveryRow=undefined;recoveryStage=undefined;notice='';return true;
  }catch{if(alive(e)){if(!m.lease.current())exitReleased=true;recover('Retour ordinaire non confirmé · carnet '+(stage==='dent'?'Dent':'Massif')+' conservé.');}return false;}
 }
 /** The native Goulet passage uses a new typed revision; the existing borrowed
  * session remains the sole source until the real target owner has been installed. */
 async function returnBorrowedMassif(b:BorrowedIdentifiedMassifOwner){
  if(phase!=='borrowed'||borrowed!==b||b.busy()||inspectBorrowedIdentifiedMassif(b)!==b||selectedNativeMassifTravel(b.session)!=='enter-dent'||!ports.leaveBorrowedOrdinary)return false;
  const e=++epoch;phase='entering';paused=true;notice='Passage vers Dent Blanche…';let local:Offer|undefined,committedCut=false;recoveryRow=b.row;recoveryStage='massif';
  try{
   const pending=createBorrowedIdentifiedMassifReturnPreparation(b,options).offer();if(!pending)throw Error('offer');local=offer=pending;
   const prepared=await pending.confirm(true);if(!alive(e)||prepared.kind!=='prepared')throw Error('prepare');
   notice='Enregistrement du passage…';const committed=await b.repo.reviseMounted(prepared.ticket);
   if(committed.kind==='committed'){committedCut=true;recoveryRow=committed.row;}
   if(!alive(e)||committed.kind!=='committed')throw Error('commit');
   const mounted=await mountCommittedBorrowedMassifReturn(committed,prepared.ticket,prepared.prepared,options);
   if(mounted.kind!=='mounted')throw Error('mount');
   const m=mounted.owner;if(!alive(e)||!m.current()||m.lease!==b.lease||!sameIdentity(m.identity,b.identity)||m.identity.stageId!==b.identity.stageId){await invalidateMountedIdentifiedMassifPage(m);throw Error('authority');}
   owner=m;borrowed=undefined;offer=undefined;
   let detached=false;try{detached=ports.leaveBorrowedOrdinary(b);}catch{}
   if(!detached){exitReleased=await invalidateMountedIdentifiedMassifPage(m);throw Error('main');}
   recoveryRow=undefined;recoveryStage=undefined;phase='active';paused=false;notice=prepared.why;return true;
  }catch{
   await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;
   if(!committedCut&&borrowed===b&&b.current()&&!b.busy()){recoveryRow=undefined;recoveryStage=undefined;phase='borrowed';paused=false;notice='Passage indisponible · Réessayer.';return false;}
   if(!b.lease.current())exitReleased=true;
   recover('Passage interrompu · carnet Massif conservé.');return false;
  }
 }
 async function returnBorrowedDent(b:BorrowedIdentifiedDentOwner){
  if(phase!=='borrowed'||borrowed!==b||b.busy()||inspectBorrowedIdentifiedDent(b)!==b||selectedNativeDentTravel(b.session)!=='enter-dent'||!dentOrdinaryCapable())return false;
  const e=++epoch;phase='entering';paused=true;notice='Passage vers Dent Blanche…';let local:Offer|undefined,committedCut=false;recoveryRow=b.row;recoveryStage='dent';
  try{
   const pending=createBorrowedIdentifiedDentReturn(b,options);if(!pending)throw Error('offer');local=offer=pending;
   const mounted=await pending.confirm(true);
   if(mounted.kind!=='mounted'){if(mounted.row){committedCut=true;recoveryRow=mounted.row;}if(mounted.kind==='recovery')committedCut=true;throw Error('mount');}
   const m=mounted.owner;committedCut=true;recoveryRow=m.row;
   if(!alive(e)||!m.current()||m.lease!==b.lease||!sameIdentity(m.identity,b.identity)||m.identity.stageId!==b.identity.stageId||!presentationNativeDent(m.session)){await invalidateMountedIdentifiedDentPage(m);throw Error('authority');}
   owner=m;borrowed=undefined;offer=undefined;
   let detached=false;try{detached=ports.leaveBorrowedOrdinary!(b);}catch{}
   if(!detached){exitReleased=await invalidateMountedIdentifiedDentPage(m);throw Error('main');}
   recoveryRow=undefined;recoveryStage=undefined;phase='active';paused=false;notice='Passage vers Dent Blanche.';return true;
  }catch{
   await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;
   if(!committedCut&&borrowed===b&&b.current()&&!b.busy()){recoveryRow=undefined;recoveryStage=undefined;phase='borrowed';paused=false;notice='Passage indisponible · Réessayer.';return false;}
   if(!b.lease.current())exitReleased=true;
   recover('Passage interrompu · carnet Dent conservé.');return false;
  }
 }
 function returnBorrowed(b:BorrowedIdentifiedOrdinaryOwner){return isBorrowedDent(b)?returnBorrowedDent(b):returnBorrowedMassif(b);}
 function finishBorrowed(b:BorrowedIdentifiedOrdinaryOwner){if(phase!=='borrowed'||borrowed!==b||b.lease.current()||b.claim.current())return false;return finished();}
 async function cleanupOffer(o:Offer|undefined){try{await o?.cancel();}catch{}}
 async function enterDent(){
  if(phase!=='idle'||archiving||copying)return false;
  // Reserve before any UI/subject callback can reenter the same entry.
  phase='entering';paused=false;notice='Préparation de la Dent Blanche…';const e=++epoch;invalidateCatalogue();
  let selected:IdentifiedAlpineOrdinary|null=null;
  try{if(!ports.title()&&alive(e))selected=selectOrdinary();}catch{}
  if(!alive(e)){if(selected){selected.owner.lease.retire();void selected.owner.lease.releaseAfterRetire().catch(()=>{});}return false;}
  if(!selected){phase='idle';notice='Passe indisponible · Réessayer.';return false;}
  source=selected;let local:NonNullable<ReturnType<ReturnType<typeof createIdentifiedDentPreparation>['offer']>>|undefined;
  try{
   const host=await ports.host();if(!alive(e)||!isCanonicalAlpineHost(host)||!exactOrdinary(selected))throw Error('source');
   const coordinator=createIdentifiedDentPreparation(selected.gate,dentRepo,massifRepo,host,options);local=coordinator.offer()??undefined;offer=local;
   if(!local)throw Error('offer');const prepared=await local.confirm(true);
   if(!alive(e)||prepared.kind!=='prepared')throw Error('preparation');
   notice='Enregistrement du carnet Dent…';const committed=await dentRepo.deriveOrdinary(prepared.ticket,prepared.prepared);
   if(committed.kind==='committed'){recoveryRow=committed.row;recoveryStage='dent';}
   if(!alive(e)||committed.kind!=='committed')throw Error('commit');
   notice='Installation de la Dent Blanche…';const mounted=await mountPreparedIdentifiedDent(committed,prepared.ticket,prepared.prepared);
   if(mounted.kind!=='mounted')throw Error('mount');if(!alive(e)||!mounted.owner.current()){await mounted.owner.abandon();throw Error('current');}
   owner=mounted.owner;source=undefined;offer=undefined;recoveryRow=undefined;recoveryStage=undefined;phase='active';notice='Dent Blanche · carnet alpin enregistré.';return true;
  }catch{
   await cleanupOffer(local);if(offer===local)offer=undefined;
   if(!alive(e))return false;
   if(selected.gate.locked()||!selected.owner.claim.current())recover('Expédition interrompue. Carnets conservés ; aucune reprise automatique.');else{source=undefined;recoveryRow=undefined;recoveryStage=undefined;phase='idle';notice='Passe indisponible · Réessayer.';}
   return false;
  }
 }
 /** Explicit native D2/D3 cut. The old owner cannot be revived after commit. */
 async function enterMassif(){
  const m=owner;if(phase!=='active'||paused||!m||isMassif(m)||!nativeMassifPassage(m.session))return false;
  phase='entering';const e=++epoch;notice='Préparation du passage vers le Massif…';let local:Offer|undefined;
  try{
   const pending=createIdentifiedMassifPreparation(m,options).offer();if(!pending)throw Error('offer');local=offer=pending;
   const prepared=await pending.confirm(true);if(!alive(e)||prepared.kind!=='prepared')throw Error('preparation');
   notice='Enregistrement du carnet Massif…';const committed=await massifRepo.deriveDent(prepared.ticket,prepared.prepared);
   if(committed.kind==='committed'){recoveryRow=committed.row;recoveryStage='massif';}
   if(!alive(e)||committed.kind!=='committed')throw Error('commit');
   notice='Installation du Massif enneigé…';const mounted=await mountPreparedIdentifiedMassif(committed,prepared.ticket,prepared.prepared,options);
   if(mounted.kind!=='mounted')throw Error('mount');if(!alive(e)||!mounted.owner.current()){await invalidateMountedIdentifiedMassifPage(mounted.owner);throw Error('current');}
   owner=mounted.owner;offer=undefined;resumer=undefined;recoveryRow=undefined;recoveryStage=undefined;phase='active';notice='Massif enneigé · carnet alpin enregistré.';return true;
  }catch{await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;if(!recoveryRow&&m.current()){phase='active';notice='Passage indisponible · Réessayer.';}else recover('Expédition interrompue · carnets conservés. Si la libération échoue, recharge la page.');return false;}
 }
 /** A real Dent-only return advances the same Dent pair by one typed native
  * command, then hands the dormant mounted owner to the ordinary renderer. */
 async function travelDent(m:MountedIdentifiedDentOwner){
  if(phase!=='active'||paused||owner!==m||selectedNativeDentTravel(m.session)!=='return-goulet'||!dentOrdinaryCapable())return false;
  cancelFieldQuotes();phase='entering';const e=++epoch;notice='Préparation du retour au Goulet…';let local:Offer|undefined,committedCut=false;recoveryRow=m.row;recoveryStage='dent';
  try{
   const pending=createIdentifiedDentReturn(m,options);if(!pending)throw Error('offer');local=offer=pending;
   const mounted=await pending.confirm(true);
   if(mounted.kind!=='mounted'){if(mounted.row){committedCut=true;recoveryRow=mounted.row;}if(mounted.kind==='recovery')committedCut=true;throw Error('mount');}
   const next=mounted.owner;committedCut=true;recoveryRow=next.row;
   if(!alive(e)||owner!==m||!next.current()||next.lease!==m.lease||!sameIdentity(next.identity,m.identity)||!presentationNativeAlpineBorrowable(next.session)){await invalidateMountedIdentifiedDentPage(next);throw Error('authority');}
   owner=next;offer=undefined;resumer=undefined;
   return await handoffOrdinary(next,e);
  }catch{
   await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;
   if(!committedCut&&owner===m&&m.current()){recoveryRow=undefined;recoveryStage=undefined;phase='active';notice='Retour indisponible · Réessayer.';return false;}
   if(!m.lease.current())exitReleased=true;
   recover('Retour interrompu · carnet Dent conservé.');return false;
  }
 }
 /** Structural travel uses the real native selected command, never local UI mutation. */
 async function travel(){
  const m=owner;if(phase!=='active'||paused||!m)return false;
  if(!isMassif(m))return travelDent(m);
  if(!selectedNativeMassifTravel(m.session))return false;
  cancelFieldQuotes();phase='entering';const e=++epoch;notice='Préparation du passage…';let local:Offer|undefined;
  try{
   const pending=createIdentifiedMassifTravelPreparation(m,options).offer();if(!pending)throw Error('offer');offer=local=pending;
   const prepared=await pending.confirm(true);if(!alive(e)||prepared.kind!=='prepared')throw Error('preparation');
   notice='Enregistrement du passage…';const committed=await massifRepo.reviseMounted(prepared.ticket);
   if(committed.kind==='committed'){recoveryRow=committed.row;recoveryStage='massif';}
   if(!alive(e)||committed.kind!=='committed')throw Error('commit');
   const mounted=await mountCommittedMassifTravel(committed,prepared.ticket,prepared.prepared,options);
   if(mounted.kind!=='mounted')throw Error('mount');if(!alive(e)||!mounted.owner.current()){await invalidateMountedIdentifiedMassifPage(mounted.owner);throw Error('current');}
   owner=mounted.owner;offer=undefined;recoveryRow=undefined;recoveryStage=undefined;
   if(presentationNativeAlpineBorrowable(mounted.owner.session)&&ports.mountBorrowedOrdinary&&ports.ordinaryCheckpoint)return await handoffOrdinary(mounted.owner,e);
   phase='active';notice=prepared.why;return true;
  }catch{await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;if(!recoveryRow&&m.current()){phase='active';notice='Passage indisponible · Réessayer.';}else recover('Passage interrompu · carnets conservés. Si la libération échoue, recharge la page.');return false;}
 }
 /** Local field actions have the same strict durable boundary as a travel.
  * Each branch consumes only its own actual private issuer/ACK, never an
  * arbitrary native action or a coordinate supplied by a caller. */
 async function repair(explicit=false){
  const m=owner;if(explicit!==true||phase!=='active'||paused||!m||!isMassif(m)||!previewNativeChantierRepair(m.session).ok)return false;
  cancelFieldQuotes();phase='entering';const e=++epoch;notice='Préparation de la réparation…';let local:Offer|undefined;
  try{
   const pending=createIdentifiedMassifRepairPreparation(m,options).offer();if(!pending)throw Error('offer');local=offer=pending;
   const p=await pending.confirm(true);if(!alive(e)||p.kind!=='prepared')throw Error('preparation');
   notice='Enregistrement de la réparation…';const committed=await m.repo.reviseMounted(p.ticket);
   if(committed.kind==='committed'){recoveryRow=committed.row;recoveryStage='massif';}
   if(!alive(e)||committed.kind!=='committed')throw Error('commit');
   const mounted=await mountCommittedMassifRepair(committed,p.ticket,p.prepared,options);
   if(mounted.kind!=='mounted')throw Error('mount');if(!alive(e)||!mounted.owner.current()){await invalidateMountedIdentifiedMassifPage(mounted.owner);throw Error('current');}
   owner=mounted.owner;offer=undefined;recoveryRow=undefined;recoveryStage=undefined;phase='active';notice=p.why;return true;
  }catch{await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;if(!recoveryRow&&m.current()){phase='active';notice='Réparation indisponible · Réessayer.';}else recover('Réparation interrompue · carnet conservé. Si la libération échoue, recharge la page.');return false;}
 }
 function quoteCamp(kind:CampKind,x:number,y:number,angle=0){
  const m=owner;cancelFieldQuotes();if(phase!=='active'||paused||!m||!isMassif(m))return Object.freeze({ok:false as const,why:'Approche le chantier à pied.'});
  const q=quoteMountedMassifCamp(m,kind,x,y,angle);if(q.ok){if(owner!==m||phase!=='active'||paused){cancelMountedMassifCampQuote(m,q.quote);return Object.freeze({ok:false as const,why:'Visée périmée.'});}campSelection={owner:m,quote:q.quote};}notice=q.why;return q;
 }
 function campQuoteCurrent(q:unknown){
  const c=campSelection;if(!c||q!==c.quote||phase!=='active'||paused||owner!==c.owner)return false;
  if(inspectMountedMassifCampQuote(c.owner,c.quote)&&campSelection===c&&owner===c.owner&&phase==='active'&&!paused)return true;
  if(campSelection===c)cancelFieldQuotes();return false;
 }
 /** Existing view controls issue a real presentation-only refresh. The
  * preceding exact quote is cancelled before any renderer callback. */
 function refreshCampCamera(action:'cam-left'|'cam-right'|'cam-in'|'cam-out'){
  const m=owner;if(phase!=='active'||paused||!m||!isMassif(m)||!actionState().camp||!['cam-left','cam-right','cam-in','cam-out'].includes(action))return false;
  cancelFieldQuotes();try{if(action==='cam-left'||action==='cam-right')ports.turn(action==='cam-left'?-Math.PI/4:Math.PI/4);else ports.zoom(action==='cam-in'?-1:1);
   if(phase==='active'&&!paused&&owner===m&&refreshMountedMassifPresentation(m)&&phase==='active'&&!paused&&owner===m){notice='Vise de nouveau, puis confirme.';return true;}
  }catch{}
  if(phase==='active'&&owner===m&&!m.current())recover('Présentation ou propriété perdue · carnet à préserver.');else if(phase==='active')notice='Caméra indisponible · annule la pose et réessaie.';return false;
 }
 async function placeCamp(q:unknown,explicit=false){
  const c=campSelection;if(explicit!==true||!c||q!==c.quote||!campQuoteCurrent(q))return false;
  const m=c.owner,quote=c.quote;cancelCape();campSelection=undefined;phase='entering';const e=++epoch;notice='Préparation de la pose…';let local:Offer|undefined;
  try{
   const pending=createIdentifiedMassifCampPreparation(m,quote,options).offer();if(!pending)throw Error('offer');local=offer=pending;
   const p=await pending.confirm(true);if(!alive(e)||p.kind!=='prepared')throw Error('preparation');
   notice='Enregistrement de la pose…';const committed=await m.repo.reviseMounted(p.ticket);
   if(committed.kind==='committed'){recoveryRow=committed.row;recoveryStage='massif';}
   if(!alive(e)||committed.kind!=='committed')throw Error('commit');
   const mounted=await mountCommittedMassifCamp(committed,p.ticket,p.prepared,options);
   if(mounted.kind!=='mounted')throw Error('mount');if(!alive(e)||!mounted.owner.current()){await invalidateMountedIdentifiedMassifPage(mounted.owner);throw Error('current');}
   owner=mounted.owner;offer=undefined;recoveryRow=undefined;recoveryStage=undefined;phase='active';notice=p.why;return true;
  }catch{cancelMountedMassifCampQuote(m,quote);await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;if(!recoveryRow&&m.current()){phase='active';notice='Pose indisponible · Vise de nouveau.';}else recover('Pose interrompue · carnet conservé. Si la libération échoue, recharge la page.');return false;}
 }
 function capeQuote(){
  const m=owner;cancelFieldQuotes();if(phase!=='active'||paused||!m||!isMassif(m)||!actionState().cape)return Object.freeze({ok:false as const,why:'Approche l’établi restauré.'});
  const q=quoteMountedMassifCape(m);notice=q.why;if(q.ok){if(owner!==m||phase!=='active'||paused)return Object.freeze({ok:false as const,why:'Devis périmé.'});capeSelection={owner:m,quote:q,clock:m.session.cloches.world.t};}return q;
 }
 async function craftCape(q:unknown,explicit=false){
  const c=capeSelection;if(explicit!==true||!c||q!==c.quote||phase!=='active'||paused||owner!==c.owner||c.clock!==c.owner.session.cloches.world.t)return false;
  const m=c.owner,fresh=quoteMountedMassifCape(m);if(!fresh.ok||capeSelection!==c||owner!==m||phase!=='active'||paused||c.clock!==m.session.cloches.world.t||JSON.stringify(fresh.parts)!==JSON.stringify(c.quote.parts)){cancelCape();notice='Devis périmé · réessaie à l’établi.';return false;}
  cancelFieldQuotes();phase='entering';const e=++epoch;notice='Préparation de la cape…';let local:Offer|undefined;
  try{
   const pending=createIdentifiedMassifCapePreparation(m,options).offer();if(!pending)throw Error('offer');local=offer=pending;
   const p=await pending.confirm(true);if(!alive(e)||p.kind!=='prepared')throw Error('preparation');
   notice='Enregistrement de la cape…';const committed=await m.repo.reviseMounted(p.ticket);
   if(committed.kind==='committed'){recoveryRow=committed.row;recoveryStage='massif';}
   if(!alive(e)||committed.kind!=='committed')throw Error('commit');
   const mounted=await mountCommittedMassifCape(committed,p.ticket,p.prepared,options);
   if(mounted.kind!=='mounted')throw Error('mount');if(!alive(e)||!mounted.owner.current()){await invalidateMountedIdentifiedMassifPage(mounted.owner);throw Error('current');}
   owner=mounted.owner;offer=undefined;recoveryRow=undefined;recoveryStage=undefined;phase='active';notice=p.why;return true;
  }catch{await cleanupOffer(local);if(offer===local)offer=undefined;if(!alive(e))return false;if(!recoveryRow&&m.current()){phase='active';notice='Cape indisponible · Réessayer.';}else recover('Fabrication interrompue · carnet conservé. Si la libération échoue, recharge la page.');return false;}
 }
 function issued(stage:Stage,row:SealedPair,playable:boolean,generation:object){const token=Object.freeze({}) as AlpineSelection;selections.set(token,{kind:'stable',stage,row,playable,generation});return token;}
 async function copyChoices(source:Parameters<NonNullable<typeof copyAdmission>['offer']>[0],generation:object){if(!copyAdmission)return undefined;const choices=await copyAdmission.offer(source);if(!choices.length||catalogueGeneration!==generation||phase!=='idle')return undefined;return Object.freeze(choices.map(selected=>{const token=Object.freeze({}) as AlpineSelection;selections.set(token,{kind:'copy',generation,selected});return Object.freeze({token,selected:selected.selected});}));}
 function selection(token:AlpineSelection){return token&&typeof token==='object'?selections.get(token):undefined;}
 function preservation(row:unknown,stage:'dent'|'massif',generation:object,namespace:StorageNamespace='identified'){
  const encoded=encodeAlpinePreservation(row,{namespace,profile:namespace==='legacy'?null:dentRepo.profile,stage});if(encoded.kind!=='encoded')return null;
  const token=Object.freeze({}) as AlpineSelection;selections.set(token,{kind:'preservation',generation,namespace,stage,raw:encoded.raw,complete:encoded.complete});return {token,complete:encoded.complete};
 }
 async function refreshRows():Promise<readonly IdentifiedAlpineEntry[]>{
  if(phase!=='idle'||archiving||copying||!ports.title())return entries;if(phase!=='idle')return entries;
  const g=Object.freeze({});catalogueGeneration=g;entries=Object.freeze([]);const result:IdentifiedAlpineEntry[]=[];
  const current=()=>phase==='idle'&&ports.title()&&catalogueGeneration===g;
  const unavailable=(label:string)=>Object.freeze({kind:'catalogue' as const,label,status:'unavailable' as const});
  try{
   const [ds,ms,oldDent,oldMassif,archives]=await Promise.all([dentRepo.list(),massifRepo.list(),legacyRead('dent'),legacyRead('massif'),listLegacyAlpineArchives(historicalFactory,dentRepo.profile,ports.timeout)]);console.debug('ACTIVE_ALPINE_LISTS '+JSON.stringify({now:performance.now(),dent:ds.kind==='unknown'?ds.reason:ds.kind,massif:ms.kind==='unknown'?ms.reason:ms.kind,oldDent:oldDent.kind,oldMassif:oldMassif.kind,archives:archives.kind,current:current()}));if(!current())return entries;
   if(ds.kind==='unknown')result.push(unavailable('Carnets Dent indisponibles · aucun octet modifié.'));
   if(ms.kind==='unknown')result.push(unavailable('Catalogue Massif indisponible · reprises Dent suspendues.'));
   for(const row of ds.kind==='present'?ds.observations:[]){
    if(!current())return entries;let label='Dent Blanche · carnet à préserver',needsJ6=false,entry:IdentifiedAlpineEntry=Object.freeze({kind:'dent',label,status:'preserve'});
    try{
     if(sameIdentifiedPair(row,row)){
      const selected=row as SealedPair,parsed=parseIdentityEnvelope(selected.primary,'dent');needsJ6=expeditionNeedsJ6(selected.primary)||expeditionNeedsJ6(selected.backup);
      if(parsed.kind==='identified'){
       label='Dent Blanche · '+selected.id+' · rév. '+selected.revision;
       const native=await dentRepo.lookup(parsed.identity.adventureId);if(!current())return entries;
       if(native.kind==='stable'&&sameIdentity(native.identity,parsed.identity)&&sameIdentifiedPair(native.row,selected)){
        const sister=await massifRepo.lookup(native.identity.adventureId);if(!current())return entries;
        const destination=alpineResumeDestination(native.session);
        const playable=ms.kind!=='unknown'&&sister.kind==='absent'&&(!!presentationNativeDent(native.session)||dentOrdinaryCapable()&&!!presentationNativeAlpineBorrowable(native.session))&&destination!==null;
        const status=playable?'ready':sister.kind!=='absent'&&sister.kind!=='unknown'?'linked':'preserve';
        const token=issued('dent',native.row,playable,g),copies=await copyChoices({kind:'identified',row:native.row},g);if(!current())return entries;entry=Object.freeze({kind:'dent',adventureId:native.identity.adventureId,seed:native.session.cloches.world.seed,detail:nativeResumeDetail(native.session),...(destination?{destination}:{}),label:label+(status==='linked'?(sister.kind==='stable'?' · Suite au Massif':' · Suite au Massif à préserver'):status==='preserve'?' · Reprise indisponible':''),status,export:token,...(playable?{resume:token}:{}),...(copies?{copies}:{}),needsJ6});
       }else entry=Object.freeze({kind:'dent',label:label+' · À préserver',status:'preserve',needsJ6});
      }
     }
    }catch{entry=Object.freeze({kind:'dent',label:label+' · À préserver',status:'preserve',needsJ6});}
    if(!entry.export){const p=preservation(row,'dent',g);if(p)entry=Object.freeze({...entry,label:entry.label+(!p.complete?' · Métadonnées incomplètes':''),preserve:p.token});}
    result.push(entry);
   }
   for(const row of ms.kind==='present'?ms.observations:[]){
    if(!current())return entries;let label='Massif enneigé · carnet à préserver',needsJ6=false,entry:IdentifiedAlpineEntry=Object.freeze({kind:'massif',label,status:'preserve'});
    try{if(sameIdentifiedPair(row,row)){
     const selected=row as SealedPair,parsed=parseIdentityEnvelope(selected.primary,'massif');label='Massif enneigé · '+selected.id+' · rév. '+selected.revision;needsJ6=expeditionNeedsJ6(selected.primary)||expeditionNeedsJ6(selected.backup);
     if(parsed.kind==='identified'){
      const native=await massifRepo.lookup(parsed.identity.adventureId);if(!current())return entries;
      if(native.kind==='stable'&&sameIdentity(native.identity,parsed.identity)&&sameIdentifiedPair(native.row,selected)){
       const parent=await dentRepo.lookup(native.identity.adventureId);if(!current())return entries;
       let playable=false,parentAttested=false;const destination=alpineResumeDestination(native.session);
       if(ds.kind!=='unknown'&&parent.kind==='stable'&&parent.identity.stage==='dent'&&parent.identity.adventureId===native.identity.adventureId&&native.identity.parent?.relation==='massif'){
        const evidence=await proofOfSealed(parent.row,'primary');if(!current())return entries;
        parentAttested=sameIdentity(native.identity,{...native.identity,parent:{relation:'massif',adventureId:parent.identity.adventureId,stageId:parent.identity.stageId,evidence}});
        playable=parentAttested&&!!canonicalAlpineProjection(native.session)&&destination!==null;
       }
       const token=issued('massif',native.row,playable,g);entry=Object.freeze({kind:'massif',...(parentAttested?{adventureId:native.identity.adventureId,seed:native.session.cloches.world.seed,...(destination?{destination}:{})}:{}),label:label+(playable?'':' · Reprise indisponible'),status:playable?'ready':'preserve',export:token,...(playable?{resume:token}:{}),needsJ6});
      }else entry=Object.freeze({kind:'massif',label:label+' · À préserver',status:'preserve',needsJ6});
     }
    }}catch{entry=Object.freeze({kind:'massif',label:label+' · À préserver',status:'preserve',needsJ6});}
    if(!entry.export){const p=preservation(row,'massif',g);if(p)entry=Object.freeze({...entry,label:entry.label+(!p.complete?' · Métadonnées incomplètes':''),preserve:p.token});}
    result.push(entry);
   }
   // Historical rows are a separate read-only catalogue; neither their origin,
   // seed nor time is used as the new adventure's identity or resume token.
   for(const [stage,old] of [['dent',oldDent],['massif',oldMassif]] as const){
    const place=stage==='dent'?'Dent Blanche':'Massif enneigé';
    if(old.kind==='unknown'){result.push(Object.freeze({kind:'catalogue',namespace:'legacy',label:'Historique '+place+' indisponible · aucun octet modifié.',status:'unavailable'}));continue;}
    for(const [position,observed] of (old.kind==='present'?old.rows:[]).entries()){
     if(!current())return entries;
     const p=preservation(observed.record,stage,g,'legacy'),copies=stage==='dent'&&observed.kind==='shape'?await copyChoices({kind:'legacy',row:observed.record as SealedPair},g):undefined;if(!current())return entries;
     const label=observed.kind==='shape'?(observed.record as SealedPair).id+' · rév. '+(observed.record as SealedPair).revision:'Observation '+(position+1);
     result.push(Object.freeze({kind:stage,namespace:'legacy',label:place+' · Aventure historique séparée · '+label+' · À préserver'+(p&&!p.complete?' · Métadonnées incomplètes':''),status:'preserve',...(p?{preserve:p.token}:{}),...(copies?{copies}:{})}));
    }
   }
   if(archives.kind==='unknown')result.push(Object.freeze({kind:'catalogue',namespace:'legacy',label:'Archives de fichiers indisponibles · aucun octet modifié.',status:'unavailable'}));
   if(archives.kind==='present'){
    for(const a of archives.entries){const token=Object.freeze({}) as AlpineSelection;selections.set(token,{kind:'archive',generation:g,stage:a.format,id:a.id,byteLength:a.byteLength});const copies=a.format==='dent'?await copyChoices({kind:'archive',id:a.id},g):undefined;if(!current())return entries;result.push(Object.freeze({kind:a.format,namespace:'legacy',label:(a.format==='dent'?'Dent Blanche':'Massif enneigé')+' · Fichier original préservé · '+a.id.slice(0,12)+' · '+a.byteLength+' octets',status:'preserve',archive:token,...(copies?{copies}:{})}));}
    if(archives.unreadable)result.push(Object.freeze({kind:'catalogue',namespace:'legacy',label:archives.unreadable+' archive(s) illisible(s) à préserver · aucun octet modifié.',status:'unavailable'}));
   }
  }catch{if(current())result.push(unavailable('Carnets alpins indisponibles · aucun octet modifié.'));}
  if(current())entries=Object.freeze(result);return entries;
 }
 async function resume(token:AlpineSelection){
  const selected=selection(token);if(phase!=='idle'||archiving||copying||selected?.kind!=='stable'||!selected.playable||selected.generation!==catalogueGeneration)return false;
  phase='resuming';const e=++epoch;notice='Reprise du carnet alpin…';invalidateCatalogue();let openedOwner:Owner|undefined;
  try{
   if(!ports.title()||!alive(e)||!ports.beginTitleLock())throw Error('title');titleLocked=true;if(!alive(e)){unlockTitle();return false;}
   const host=await ports.host();if(!alive(e)||!ports.title()||!isCanonicalAlpineHost(host))throw Error('renderer');
   const r=selected.stage==='massif'?createIdentifiedMassifResume(dentRepo,massifRepo,host,options):createIdentifiedDentResume(dentRepo,massifRepo,host,options);resumer=r;
   const opened=await r.open(selected.row,true);if(opened.kind!=='mounted')throw Error('resume');openedOwner=opened.owner;
   // The native resume may finish after the actual title has changed. Check
   // UI epoch/title around the genuine final owner proof before publishing.
   const titleCurrent=()=>alive(e)&&ports.title()&&alive(e);
   if(!titleCurrent()||!opened.owner.current()||!titleCurrent()||!opened.owner.claim.current()||!opened.owner.lease.current()||!alive(e))throw Error('current');
   owner=opened.owner;openedOwner=undefined;
   if(presentationNativeAlpineBorrowable(owner.session)&&ports.mountBorrowedOrdinary&&ports.ordinaryCheckpoint&&(isMassif(owner)||dentOrdinaryCapable()))return await handoffOrdinary(owner,e);
   if(!isMassif(owner)&&!presentationNativeDent(owner.session)){recoveryRow=owner.row;recoveryStage='dent';recover('Reprise ordinaire non confirmée · carnet Dent conservé.');return false;}
   phase='active';paused=false;notice='Carnet alpin repris.';return true;
  }catch{
   if(openedOwner)try{if(isMassif(openedOwner))await invalidateMountedIdentifiedMassifPage(openedOwner);else await invalidateMountedIdentifiedDentPage(openedOwner);}catch{}
   if(!alive(e))return false;resumer?.cancel();resumer=undefined;unlockTitle();if(!alive(e))return false;phase='idle';notice='Reprise refusée · carnet conservé. Actualise les carnets.';return false;
  }
 }
 async function exportSelection(token:AlpineSelection){const s=selection(token);if(phase!=='idle'||!ports.title()||s?.kind!=='stable'||s.generation!==catalogueGeneration)return null;const e=epoch,g=catalogueGeneration,raw=await (s.stage==='massif'?massifRepo:dentRepo).exportExact(s.row);return alive(e)&&phase==='idle'&&ports.title()&&g===catalogueGeneration?raw:null;}
 /** A preservation download is never resume authority. Re-observe the
  * actual catalogue at the click; if it is unavailable or changed, only
  * the explicitly selected captured observation is returned and labelled. */
 async function exportPreservation(token:AlpineSelection){
  const s=selection(token);if(phase!=='idle'||!ports.title()||s?.kind!=='preservation'||s.generation!==catalogueGeneration)return null;
  const e=epoch,g=catalogueGeneration;let captured=true;
  try{
   const fresh=s.namespace==='legacy'?await legacyRead(s.stage):await (s.stage==='dent'?dentRepo:massifRepo).list();
   if(s.complete&&fresh.kind==='present'){
    const observations='rows' in fresh?fresh.rows.map(row=>row.record):fresh.observations;
    captured=!observations.some(row=>{const p=encodeAlpinePreservation(row,{namespace:s.namespace,profile:s.namespace==='legacy'?null:dentRepo.profile,stage:s.stage});return p.kind==='encoded'&&p.complete&&p.raw===s.raw;});
   }
  }catch{/* only explicitly captured bytes, not a fictional current row */}
  return alive(e)&&phase==='idle'&&ports.title()&&g===catalogueGeneration?Object.freeze({raw:s.raw,complete:s.complete,captured}):null;
 }
 async function exportRecovery(){const row=recoveryRow??owner?.row,stage=recoveryStage??owner?.identity.stage;if(phase!=='recovery'||!row||stage!=='dent'&&stage!=='massif')return null;const e=epoch,raw=await (stage==='massif'?massifRepo:dentRepo).exportExact(row);return alive(e)&&phase==='recovery'?raw:null;}
 /** File preservation is independent of every gameplay ticket. The archive
  * writer verifies the exact committed bytes; a file cannot activate a row. */
 async function archiveFile(bytes:Uint8Array,stage:Stage,explicit:boolean){
  if(phase!=='idle'||archiving||copying||!ports.title()||explicit!==true||stage!=='dent'&&stage!=='massif'||!(bytes instanceof Uint8Array)||!bytes.byteLength||bytes.byteLength>ARCHIVE_SEALED_MAX_BYTES)return null;
  archiving=true;const e=++epoch;invalidateCatalogue();let preserved:null|{id:string;byteLength:number}=null;
  try{const source=Uint8Array.from(bytes),r=await archiveLegacyFile(historicalFactory,dentRepo.profile,stage,source,true,ports.timeout);if(alive(e)&&ports.title()&&r.kind==='preserved'&&r.format===stage&&r.bytes.length===source.length&&source.every((v,i)=>v===r.bytes[i]))preserved={id:r.id,byteLength:r.bytes.length};}catch{}finally{archiving=false;}
  if(alive(e)&&ports.title())await refreshRows();return alive(e)&&ports.title()?preserved:null;
 }
 async function exportArchive(token:AlpineSelection){const s=selection(token);if(phase!=='idle'||!ports.title()||s?.kind!=='archive'||s.generation!==catalogueGeneration)return null;const e=epoch,g=catalogueGeneration;
  try{const a=await lookupLegacyArchive(historicalFactory,dentRepo.profile,s.stage,s.id,ports.timeout);return alive(e)&&phase==='idle'&&ports.title()&&g===catalogueGeneration&&a.kind==='preserved'&&a.bytes.length===s.byteLength?Object.freeze({id:a.id,stage:s.stage,bytes:a.bytes}):null;}catch{return null;}
 }
 async function copyDent(token:AlpineSelection,explicit:boolean){const s=selection(token);if(!copyAdmission||phase!=='idle'||archiving||copying||!ports.title()||explicit!==true||s?.kind!=='copy'||s.generation!==catalogueGeneration)return null;
  copying=true;const e=++epoch;invalidateCatalogue();let result:Awaited<ReturnType<typeof copyAdmission.copy>>|null=null;
  try{result=await copyAdmission.copy(s.selected,true,()=>alive(e)&&ports.title());}catch{}finally{copying=false;}
  if(alive(e)&&ports.title())await refreshRows();return alive(e)&&ports.title()?result:null;
 }
 async function retryJ6(){if(phase!=='idle'||!ports.title()||!ports.requestJ6)return false;const e=epoch;try{const ok=await ports.requestJ6();if(!alive(e)||phase!=='idle')return false;await refreshRows();return ok;}catch{return false;}}
 function needsJ6(){return entries.some(x=>x.needsJ6)&&!expeditionCodecOptions(codec).j6LiveLabCodec&&ports.j6Status?.()!=='disabled';}
 function step(dt:number,helm:Helm,dir?:P,sprint=false){
  if(phase!=='active'||paused||!owner||!Number.isFinite(dt)||dt<=0||dt>.25)return false;
  if(!isMassif(owner)&&!presentationNativeDent(owner.session)){paused=true;notice='Reprise ordinaire non raccordée · carnet conservé.';return false;}
  // The shared legacy gesture helper can rotate a diagonal into x/z > 1.
  // Normalize only this identified input, preserving native capped speed.
  const m=owner;let direction=dir;
  if(dir){const x=dir.x,z=dir.z;if(!Number.isFinite(x)||!Number.isFinite(z))return false;const length=Math.hypot(x,z);if(!Number.isFinite(length))return false;direction=length>1?{x:x/length,z:z/length}:{x,z};}
  if(phase!=='active'||paused||owner!==m)return false;
  cancelFieldQuotes();if(!m.step(dt,helm,direction,sprint)){recover('Présentation ou propriété perdue · carnet à préserver.');return false;}return true;
 }
 function actionState(){const m=owner,s=m?.session,v=s&&canonicalAlpineProjection(s),massifOwner=!!m&&isMassif(m),travel=s?(massifOwner?selectedNativeMassifTravel(s):selectedNativeDentTravel(s)==='return-goulet'&&dentOrdinaryCapable()?'return-goulet' as const:null):null,ordinary=!!s&&!!presentationNativeAlpineOrdinary(s),resource=massifOwner&&s&&presentationNativeMassif(s)&&!travel?reachNativeCombe(s):undefined;
  const local=!!s&&!!v&&!travel&&!ordinary&&(massifOwner?!!resource||!!v.action:!!v.action&&!!presentationNativeDent(s)&&nativeDentDockTarget(s)!=='goulet');
  const foot=massifOwner&&s&&!!presentationNativeMassif(s)&&!v?.atSea&&!travel&&!ordinary&&s.massifCamp?.nodes;
  const rq=foot&&s.massifChantier?.phase==='ruine'?previewNativeChantierRepair(s):null;
  const repair=rq?.ok?Object.freeze({ok:true,cost:rq.cost,why:rq.why}):rq?.code==='materials'?Object.freeze({ok:false,cost:3,why:rq.why}):null;
  const camp=foot?Object.freeze({toit:!s.massifCamp?.roof,feu:!s.massifCamp?.fire}):null;
  const mv=foot?presentationNativeMassif(s):null,g=foot&&s.massifChantier?.phase==='restaure'?nativeChantierGeometry(s):null;
  const cape=!!(g&&mv&&!stock(s!.cloches.world).cape&&chantierMayUseBench(mv.site,g,mv.player));
  return Object.freeze({atSea:!!v?.atSea,allowed:phase==='active'&&!paused&&(!!travel||local),travel,gather:resource?Object.freeze({id:resource.id,kind:resource.kind}):null,goulet:!!s&&nativeDentDockTarget(s)==='goulet',massif:!!s&&nativeMassifPassage(s),ordinary,massifOwner,repair,camp,cape});}
 function act(){const a=actionState(),m=owner;if(!m||!a.allowed||a.travel){if(!a.travel&&(a.goulet||a.ordinary))notice='Action du rivage non raccordée · carnet conservé.';return false;}cancelFieldQuotes();const r=isMassif(m)?a.gather?m.gather(a.gather.id):m.interact():m.interactDent();notice=r.why;if(!m.current())recover('Présentation ou propriété perdue · carnet à préserver.');return r.ok;}
 function pause(){if(phase!=='active')return;cancelFieldQuotes();paused=!paused;notice=paused?'Expédition en pause.':'';}
 function suspend(){if(phase==='active'){cancelFieldQuotes();paused=true;notice='Expédition en pause.';}}
 async function save(){
  if(phase!=='active'||!owner)return false;cancelFieldQuotes();const m=owner,e=++epoch;phase='saving';notice='Sauvegarde en cours…';
  try{const r=await m.save();if(!alive(e)||owner!==m)return false;if((r.kind==='saved'||r.kind==='unchanged')&&m.current()){phase='active';notice='Carnet alpin sauvegardé.';return true;}}
  catch{}
  if(alive(e))recover('Sauvegarde non confirmée · carnet à préserver.');return false;
 }
 async function close(){
  if(phase!=='active'||!owner)return false;cancelFieldQuotes();const m=owner,e=++epoch;phase='closing';notice='Sauvegarde finale et fermeture…';
  try{const r=await m.close();if(!alive(e)||owner!==m)return false;if(r.kind==='closed')return finished();}catch{}
  if(alive(e))recover('Fermeture non confirmée · carnet à préserver.');return false;
 }
 async function abandon(){
  if(phase!=='recovery'&&phase!=='active')return false;cancelFieldQuotes();if(exitReleased)return finished();const m=owner,s=source,e=++epoch;phase='abandoning';notice='Libération de l’expédition sans nouvelle sauvegarde…';
  try{let ok=false;if(m)ok=await m.abandon();else if(borrowed)ok=await borrowed.abandon();else if(s){s.owner.claim.retire();await s.owner.claim.drain();s.owner.lease.retire();ok=await s.owner.lease.releaseAfterRetire();}
   if(!alive(e))return false;if(ok)return finished();}catch{}
  if(alive(e))recover('Libération non confirmée · carnet à préserver.');return false;
 }
 function pagehide(){
  if(phase==='disposed')return;cancelFieldQuotes();++epoch;phase='disposed';paused=true;invalidateCatalogue();copyAdmission?.invalidatePage();
  // Pending retain cuts can already have retired the old canonical owner.
  // Only the actual pending offer / true latest borrowed owner can revoke them.
  if(borrowOffer){void borrowOffer.invalidatePage().catch(()=>{});borrowOffer=undefined;}
  if(borrowed){void borrowed.invalidatePage().catch(()=>{});borrowed=undefined;}
  // Retire actual exact leases immediately; no page-exit durable-save promise.
  const captured=source,m=owner;captured?.owner.lease.retire();
  // A Dent retained cut can already have made the captured old owner
  // terminal. Only its actual pending offer or latest mounted private owner
  // may invalidate that lease. Do not blanket-retire through a stale handle.
  if(offer?.invalidatePage)void offer.invalidatePage().catch(()=>{});
  if(m){if(isMassif(m)){void invalidateMountedIdentifiedMassifPage(m).catch(()=>{});m.lease.retire();}else void invalidateMountedIdentifiedDentPage(m).catch(()=>{});}
  resumer?.invalidatePage();
  if(offer)void cleanupOffer(offer);
  if(captured)void captured.owner.lease.releaseAfterRetire().catch(()=>{});
  if(m&&isMassif(m)){void m.abandon().catch(()=>{});void m.lease.releaseAfterRetire().catch(()=>{});}
 }
 return Object.freeze({snapshot,invalidateTitleCatalogue,finishBorrowed,returnBorrowed,blocksOrdinary,ownsFrame:blocksOrdinary,entryAvailable,enterDent,enterMassif,travel,refreshRows,resume,exportSelection,exportPreservation,exportRecovery,archiveFile,exportArchive,copyDent,retryJ6,needsJ6,step,actionState,act,repair,capeQuote,craftCape,cancelCape,quoteCamp,campQuoteCurrent,cancelCamp,refreshCampCamera,placeCamp,pause,suspend,save,close,abandon,pagehide});
}
