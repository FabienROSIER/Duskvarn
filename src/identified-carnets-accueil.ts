/** Identified title catalogue UI, distinct from legacy setupCarnets. All
 * mutations and ownership are delegated to the actual ordinary admission. */
import type {createOrdinaryAdmission,OrdinaryArchiveObservation,OrdinaryAdmissionResult,OrdinaryAdmissionTicket} from './adventure-ordinary-admission.ts';
import {parseIdentityEnvelope,type Selected} from './adventure-identity.ts';
import {ARCHIVE_ORDINARY_MAX_BYTES,ARCHIVE_ORDINARY_IDENTIFIED_MAX_BYTES,type StorageNamespace} from './adventure-storage.ts';
import {encodeOrdinaryPreservation,inspectPreservation,MAX_PRESERVATION_BYTES} from './adventure-preservation.ts';
import {download,gameTime,readCarnetBytes,readIdentifiedCarnetBytes,type WindowEntry} from './carnets-accueil.ts';
import {nomsExcursion} from './cloches-session.ts';
import {ordinaryResumeDestination,resumeLabels,destinationNames,type ResumeDestination} from './verified-resume-destination.ts';
import {isOwnerLease,isStageClaim,claimBelongsToLease} from './adventure-ownership.ts';
import {isIdentifiedSlotWriter} from './identified-ordinary-writer.ts';
import {identityOf,sameIdentity} from './adventure-codec.ts';
import type {IdentifiedTitleUiGate,TitleUiReservation,AlpineTitleAdapter} from './identified-title-ui.ts';
import type {IdentifiedAlpineEntry} from './identified-alpine-controller.ts';
import {atSea} from './world.ts';
import {desiredAxeUpgrade} from './hero-upgrade-native.ts';

type Admission=ReturnType<typeof createOrdinaryAdmission>;
type Observation=ReturnType<Admission['observe']>;
type Observed=Extract<Observation,{kind:'observed'}>;
type Slot='1'|'2'|'3';
type TitleHints=Readonly<{windowModelBlocked:boolean;shuttersModelBlocked:boolean;j6ModelBlocked:boolean;hasWorld:boolean;needsAxe:boolean;axeUpgrade:ReturnType<typeof desiredAxeUpgrade>}>;
/** Presentation-only memo: never retains a session, writer, observation or
 * playable authority. Every display read obtains the physical pair anew.
 * Exact bytes and all model guards must match; failed reads evict the hint.
 * Resume / admission / menu qualification continue to read and validate anew. */
export function createIdentifiedTitleHints(observe:(slot:string)=>Observation){
 const slots=new Map<string,{raw:string|null;backup:string|null;flags:string;hint:TitleHints}>();
 return (slot:string,entry:WindowEntry,j6:boolean):TitleHints|null=>{
  try{
   const observation=observe(slot);if(observation.kind!=='observed'){slots.delete(slot);return null;}
   const {raw,backup}=observation.pair,flags=[entry.guardedEntry,entry.modelReady,entry.shuttersReady,entry.j6LiveLabCodec,j6].map(Boolean).join(':');
   const old=slots.get(slot);if(old&&old.raw===raw&&old.backup===backup&&old.flags===flags)return old.hint;
   const q=readIdentifiedCarnetBytes(observation.pair,entry,j6),w=q.state;
   const hint=Object.freeze({windowModelBlocked:q.windowModelBlocked,shuttersModelBlocked:q.shuttersModelBlocked,j6ModelBlocked:q.j6ModelBlocked,hasWorld:!!w,needsAxe:!!w?.axe&&!q.session?.excursion&&!atSea(w),axeUpgrade:w?desiredAxeUpgrade(w.axe,w.atelier?.lame,w.atelier?.axe2):null});
   slots.set(slot,{raw,backup,flags,hint});return hint;
  }catch{slots.delete(slot);return null;}
 };
}

const slots=['1','2','3'] as const;
const namespaceList=['identified','legacy'] as const;
type LockView={kind:'known';names:Set<string>}|{kind:'unknown'};
type RouteView='absent'|'stable'|'unknown';
type CopyChoice=Readonly<{selected:Selected;seed:number;label:string}>;
type Probe=Readonly<{namespace:StorageNamespace;slot:Slot;observation:Observation;empty:boolean;identities:readonly string[];nativeId:string|null;destination:ResumeDestination|null;seed:number|null;stable:boolean;copyChoices:readonly CopyChoice[];detail:string;model:string|null}>;
export type OrdinaryMenuStatus='free'|'ready'|'locked'|'unavailable'|'historical'|'historical-preserve'|'preserve'|'duplicate'|'successor'|'successor-unknown';
export type OrdinaryMenuRow=Probe&Readonly<{status:OrdinaryMenuStatus;canFresh:boolean;canResume:boolean;canDelete:boolean;canCopy:boolean;canPreserve:boolean}>;
export type OrdinaryMenu=Readonly<{kind:'rows';rows:readonly OrdinaryMenuRow[];freeTargets:readonly OrdinaryMenuRow[]}>|Readonly<{kind:'stale'}>;
const samePair=(a:Observed,b:Observed)=>a.address.namespace===b.address.namespace&&a.address.profile===b.address.profile&&a.address.slot===b.address.slot&&a.address.primary===b.address.primary&&a.address.backup===b.address.backup&&a.pair.raw===b.pair.raw&&a.pair.backup===b.pair.backup;
function sameObservation(a:Observation,b:Observation){return a.kind==='observed'?b.kind==='observed'&&samePair(a,b):b.kind==='unknown'&&a.reason===b.reason;}
export function isCurrentOrdinaryMenuObservation(admission:Admission,observation:Observation):observation is Observed{
 if(observation.kind!=='observed')return false;return sameObservation(observation,admission.observe(observation.address.namespace,observation.address.slot));
}
async function readLocks():Promise<LockView>{
 try{
  const manager=globalThis.navigator?.locks;if(!manager||typeof manager.query!=='function')return {kind:'unknown'};
  const q=await manager.query();if(!Array.isArray(q.held)||!Array.isArray(q.pending))return {kind:'unknown'};
  const names=new Set<string>();for(const lock of [...q.held,...q.pending]){if(typeof lock.name!=='string')return {kind:'unknown'};names.add(lock.name);}
  return {kind:'known',names};
 }catch{return {kind:'unknown'};}
}
function oneCopy(raw:string|null,namespace:StorageNamespace,entry:WindowEntry,j6:boolean):number|null{
 if(raw===null)return null;
 const parsed=parseIdentityEnvelope(raw,'ordinary');if(parsed.kind!==(namespace==='identified'?'identified':'legacy'))return null;
 const pair={raw,backup:null};const q=namespace==='identified'?readIdentifiedCarnetBytes(pair,entry,j6):readCarnetBytes(pair,true,entry,j6);
 return q.session&&!q.future&&!q.divergent&&q.selectedRaw===raw&&q.canRotate(raw)?q.session.world.seed:null;
}
/** Explicit selected-snapshot transport, not the preservation-only pair file.
 * Both physical copies must currently be native-qualified with one identity;
 * the selected canonical v12 envelope alone is exported unchanged. */
export function exportVerifiedOrdinarySnapshot(admission:Admission,observation:Observation,selected:Selected,entry:WindowEntry,j6:boolean):string|null{
 try{
  if(selected!=='primary'&&selected!=='backup'||!isCurrentOrdinaryMenuObservation(admission,observation)||observation.address.namespace!=='identified')return null;
  const pair=observation.pair;if(pair.raw===null||pair.backup===null)return null;
  const first=parseIdentityEnvelope(pair.raw,'ordinary'),second=parseIdentityEnvelope(pair.backup,'ordinary');if(first.kind!=='identified'||second.kind!=='identified'||!sameIdentity(first.identity,second.identity))return null;
  const both=readIdentifiedCarnetBytes(pair,entry,j6);if(both.preserve||both.future||both.divergent||!both.session||both.selectedRaw!==pair.raw||!both.canRotate(pair.raw))return null;
  const chosen=selected==='primary'?pair.raw:pair.backup;
  if(oneCopy(chosen,'identified',entry,j6)===null||!isCurrentOrdinaryMenuObservation(admission,observation))return null;
  return chosen;
 }catch{return null;}
}
function probe(namespace:StorageNamespace,slot:Slot,observation:Observation,entry:WindowEntry|null,j6:boolean):Probe{
 const base={namespace,slot,observation,empty:false,identities:[] as string[],nativeId:null,destination:null as ResumeDestination|null,seed:null as number|null,stable:false,copyChoices:[] as CopyChoice[],detail:'',model:null};
 if(observation.kind==='unknown')return {...base,detail:'Lecture du stockage impossible.'};
 const {raw,backup}=observation.pair;if(raw===null&&backup===null)return {...base,empty:true};
 const identities=new Set<string>();if(namespace==='identified'){for(const v of [raw,backup]){const p=parseIdentityEnvelope(v,'ordinary');if(p.kind==='identified')identities.add(p.identity.adventureId);}}
 if(!entry)return {...base,identities:[...identities],detail:'État des modèles non vérifié.'};
 const choices:CopyChoice[]=[];let detail='',model:string|null=null,nativeId:string|null=null,destination:ResumeDestination|null=null,seed:number|null=null,stable=false;
 const qualify=()=>{
  if(namespace==='identified'){
   const q=readIdentifiedCarnetBytes(observation.pair,entry,j6);
   stable=!!q.session&&!q.preserve&&!q.future&&!q.divergent&&q.selectedRaw===raw&&raw!==null&&q.canRotate(raw);
   if(stable&&q.session&&q.identity){const s=q.session,w=s.world;nativeId=q.identity.adventureId;destination=ordinaryResumeDestination(s);seed=w.seed;const count=w.buildings.length;detail='Graine '+w.seed+' · Jour '+(Math.floor(w.t/900)+1)+' à '+gameTime(w.t)+' · '+(nomsExcursion(s)?.marker??(w.region==='shoal'?'Goulet noir':'Rivage'))+' · '+count+(count>1?' constructions':' construction');}
   if(q.j6ModelBlocked)model='Mezzanine';else if(q.shuttersModelBlocked)model='Mur à fenêtre II';else if(q.windowModelBlocked)model='Mur à fenêtre I';
   if(stable&&q.session)choices.push({selected:'primary',seed:q.session.world.seed,label:'Version principale · graine '+q.session.world.seed});
  }else{
   const q=readCarnetBytes(observation.pair,true,entry,j6);if(q.j6ModelBlocked)model='Mezzanine';else if(q.shuttersModelBlocked)model='Mur à fenêtre II';else if(q.windowModelBlocked)model='Mur à fenêtre I';
  }
  for(const [selected,value] of [['primary',raw],['backup',backup]] as const){
   if(value===null||selected==='backup'&&value===raw||choices.some(c=>c.selected===selected))continue;
   const seed=oneCopy(value,namespace,entry,j6);if(seed!==null)choices.push({selected,seed,label:(selected==='primary'?'Version principale':'Copie de secours')+' · graine '+seed});
  }
 };
 try{qualify();}catch{return {...base,identities:[...identities],detail:'Carnet non qualifié ; copies conservées.'};}
 return {...base,identities:[...identities],stable,nativeId,destination,seed,copyChoices:choices,detail,model};
}
/** Read-only snapshot for presentation, never a permission or a new identity.
 * Real owner/lease/claim and exact bytes will be checked AGAIN by admission. */
export async function readIdentifiedMenu(admission:Admission,entry:WindowEntry|null,j6:boolean):Promise<OrdinaryMenu>{
 const probes:Probe[]=[];for(const ns of namespaceList)for(const slot of slots)probes.push(probe(ns,slot,admission.observe(ns,slot),entry,j6));
 const initialLocks=await readLocks();const routes=new Map<string,RouteView>();
 // Actual empty physical slots do not prove availability of either catalogue.
 // The genuine read-only list API aborts a missing-database upgrade and does
 // not create a store. A denied/missing/changed environment is not vacancy.
 let catalogueAvailable=false;
 try{if(typeof globalThis.indexedDB?.open==='function'){
  const [dent,massif]=await Promise.all([admission.dentRepo.list(),admission.massifRepo.list()]);
  catalogueAvailable=dent.kind!=='unknown'&&massif.kind!=='unknown'&&typeof globalThis.indexedDB?.open==='function';
 }}catch{}

 const duplicate=new Set<string>(),seen=new Map<string,Slot>();
 for(const row of probes){if(row.namespace!=='identified')continue;for(const id of row.identities){const prior=seen.get(id);if(prior&&prior!==row.slot)duplicate.add(id);else seen.set(id,row.slot);}}
 const knownStorage=!probes.some(p=>p.namespace==='identified'&&p.observation.kind==='unknown');
 const locked=(p:Probe,locks:LockView)=>locks.kind==='known'&&(locks.names.has('duskvarn-identity:slot:'+p.slot)||p.identities.some(id=>locks.names.has('duskvarn-identity:adventure:'+id)));
 if(initialLocks.kind==='known'&&knownStorage&&catalogueAvailable)await Promise.all(probes.filter(p=>p.namespace==='identified'&&p.stable&&p.nativeId&&!p.identities.some(id=>duplicate.has(id))&&!locked(p,initialLocks)).map(async p=>{
  const id=p.nativeId!;try{const [dent,massif]=await Promise.all([admission.dentRepo.lookup(id),admission.massifRepo.lookup(id)]);const stable=(x:typeof dent)=>x.kind==='absent'||x.kind==='stable';routes.set(id,!stable(dent)||!stable(massif)?'unknown':dent.kind==='stable'||massif.kind==='stable'?'stable':'absent');}catch{routes.set(id,'unknown');}
 }));
 const finalLocks=await readLocks();const locks:LockView=initialLocks.kind==='known'&&finalLocks.kind==='known'?{kind:'known',names:new Set([...initialLocks.names,...finalLocks.names])}:{kind:'unknown'};
 // A vanished or re-read error at any represented key invalidates the displayed
 // snapshot. Do not silently substitute a new row under a stale user action.
 if(probes.some(p=>!sameObservation(p.observation,admission.observe(p.namespace,p.slot))))return {kind:'stale'};
 const lockAvailable=knownStorage&&locks.kind==='known',available=lockAvailable&&catalogueAvailable;
 const rows=probes.filter(p=>p.namespace==='identified'||!p.empty).map((p):OrdinaryMenuRow=>{
  const lock=locked(p,locks),dup=p.identities.some(id=>duplicate.has(id)),route=p.nativeId?routes.get(p.nativeId)??'unknown':'unknown';
  let status:OrdinaryMenuStatus;
  if(p.observation.kind==='unknown')status='unavailable';
  else if(p.namespace==='legacy')status=p.copyChoices.length?'historical':'historical-preserve';
  else if(!lockAvailable)status='unavailable';else if(lock)status='locked';else if(p.empty)status=catalogueAvailable?'free':'unavailable';else if(dup)status='duplicate';else if(!p.stable||!p.destination)status='preserve';else if(route==='unknown'||!catalogueAvailable)status='successor-unknown';else if(route==='stable')status='successor';else status='ready';
  return Object.freeze({...p,status,canFresh:status==='free',canResume:status==='ready'&&p.destination!==null,canDelete:status==='ready'||status==='successor',canPreserve:p.observation.kind==='observed'&&!p.empty,canCopy:available&&p.copyChoices.length>0&&(p.namespace==='legacy'||!lock)});
 });
 const freeTargets=rows.filter(r=>r.canFresh);return {kind:'rows',rows,freeTargets};
}
export type OrdinaryFileClass='preservation'|'legacy'|'identified'|'opaque'|'oversized';
/** A preservation-only wrapper is never forwarded to native copy/admission.
 * Original file bytes remain the archive input, not a decoded/re-encoded copy. */
export function classifyOrdinaryFile(bytes:Uint8Array):{kind:OrdinaryFileClass}{
 if(!bytes.length||bytes.length>MAX_PRESERVATION_BYTES)return {kind:'oversized'};
 let raw:string|null=null;try{raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{}
 if(raw!==null&&inspectPreservation(raw))return {kind:'preservation'};
 const kind=raw===null?'opaque':parseIdentityEnvelope(raw,'ordinary').kind;
 if(kind==='identified')return {kind:bytes.length<=ARCHIVE_ORDINARY_IDENTIFIED_MAX_BYTES?'identified':'oversized'};
 if(bytes.length>ARCHIVE_ORDINARY_MAX_BYTES)return {kind:'oversized'};
 return {kind:kind==='legacy'?'legacy':'opaque'};
}

type Qualified=Extract<OrdinaryAdmissionResult,{kind:'qualified'}>;
export type IdentifiedCarnetsPorts=Readonly<{
 admission:Admission;entryOptions:()=>WindowEntry;j6Enabled:boolean;canManage:()=>boolean;resumeReady:()=>boolean;
 /** Main must verify actual model/gate/epoch before synchronous take(), then
  * immediately install the subject without another await. From take() onwards
  * MAIN owns every release, even if its later callback throws or returns false.
  * An async true boolean is NOT a handoff and never authorizes gameplay. */
 onQualified:(result:Qualified,stillCurrent:()=>boolean,take:()=>boolean)=>boolean|Promise<boolean>;
 onChanged?:(slot:Slot)=>void;startSeed?:()=>number|null;retryWindow?:(v:'I'|'II')=>void;retryJ6?:()=>void;
 titleUi?:IdentifiedTitleUiGate;alpine?:()=>AlpineTitleAdapter|undefined;onViewOpened?:()=>void;onViewClosed?:()=>void;
}>;
const statusLabel:Record<OrdinaryMenuStatus,string>={free:'Libre',ready:'Aventure enregistrée',locked:'Occupé dans un autre onglet',unavailable:'Disponibilité non vérifiée',historical:'Copie indépendante','historical-preserve':'À préserver',preserve:'À préserver',duplicate:'Identité répétée · à préserver',successor:'Suite de l’aventure disponible','successor-unknown':'Suite de l’aventure à vérifier'};
const refuseText=(r:OrdinaryAdmissionResult):string=>{
 if(r.kind==='recovery')return 'Enregistrement incertain ou incomplet. Les copies observées sont préservées ; vérifie le carnet avant toute reprise. Aucun nouvel essai automatique.';
 if(r.kind==='saved-not-mounted')return 'Carnet enregistré mais non monté. Vérifie les modèles puis reprends depuis le titre.';
 if(r.kind==='qualified'||r.kind==='deleted')return '';
 switch(r.reason){case 'changed':case 'occupied':case 'duplicate':return 'Ce carnet a changé ou n’est plus disponible. Vérifie les copies.';case 'lock':case 'busy':return 'Carnet occupé. Ferme l’autre onglet ou attends la fin de l’opération.';case 'successor':return 'Une suite de cette aventure existe ou reste à vérifier. Le carnet ordinaire est préservé.';case 'codec':return 'Le carnet ou ses modèles ne sont pas qualifiés. Les copies sont préservées.';case 'unknown':return 'Stockage non vérifié. Aucun carnet n’est considéré libre.';case 'cancelled':return 'Opération annulée.';default:return 'Opération refusée. Vérifie le carnet et recommence explicitement.';}
};
async function releaseQualified(r:Qualified){try{r.subject.lease.retire();return await r.subject.lease.releaseAfterRetire();}catch{return false;}}
function subjectCurrent(r:Qualified){try{const s=r.subject;return isOwnerLease(s.lease)&&isStageClaim(s.claim)&&claimBelongsToLease(s.claim,s.lease)&&isIdentifiedSlotWriter(s.writer)&&identityOf(s.session)===s.identity&&s.lease.current()&&s.lease.slot()===s.slotId&&s.claim.matches(s.identity.stageId,s.session,s.writer);}catch{return false;}}
/** Exact result handoff only. The menu may retire an outstanding subject, but
 * never one synchronously taken by its consumer. The actual main gate/model
 * proof is required by the consumer before take, not supplied by this helper. */
export function createOrdinaryMenuHandoff(){
 let pending:Qualified|null=null;
 function stage(result:Qualified){if(pending||result.kind!=='qualified')return false;pending=result;return true;}
 function take(result:Qualified,current:()=>boolean){try{if(pending!==result||!subjectCurrent(result)||!current()||pending!==result||!subjectCurrent(result))return false;pending=null;return true;}catch{return false;}}
 function cancel(){pending?.subject.lease.retire();}
 async function releasePending(){const r=pending;pending=null;return !r||await releaseQualified(r);}
 return Object.freeze({stage,take,cancel,releasePending});
}
/** Installs the existing title dialog, not a second UI and not a game activation.
 * This function is not called by legacy main. The coordinator installs it only
 * once together with the identified runtime/model ports. */
export function setupIdentifiedCarnets(ports:IdentifiedCarnetsPorts){
 const {admission}=ports;
 const dialog=document.querySelector<HTMLDialogElement>('#carnets')!,list=document.getElementById('carnet-list')!,message=document.getElementById('carnet-message')!,manage=document.getElementById('manage-saves')!,input=document.querySelector<HTMLInputElement>('#carnet-import')!,closeButton=document.getElementById('close-carnets')!,fileButton=input.closest('label')!;
 if(ports.alpine){dialog.classList.add('identified-managed-title');if(fileButton.firstChild?.nodeType===Node.TEXT_NODE)fileButton.firstChild.textContent='Importer un carnet ordinaire';}
 const handoff=createOrdinaryMenuHandoff();let version=0,busy=false,closed=true,catalogueReading:number|null=null,display:Extract<OrdinaryMenu,{kind:'rows'}>|null=null,operation:TitleUiReservation|null=null,viewNotice:string|null=null;
 const ensureOperation=()=>!ports.titleUi||(operation?ports.titleUi.current(operation):!!(operation=ports.titleUi.reserve('ordinary','manager')));
 const releaseOperation=()=>{if(operation)ports.titleUi?.release(operation);operation=null;};
 const refreshCancelled=(text:string)=>{releaseOperation();void refresh(text);};
 const live=(v:number)=>dialog.open&&!closed&&version===v;
 const manageable=()=>{try{return ports.canManage();}catch{return false;}};
 const ready=()=>{try{return ports.resumeReady();}catch{return false;}};
 const options=()=>{try{return ports.entryOptions();}catch{return null;}};
 const mayAct=(v:number)=>live(v)&&!busy&&manageable()&&(!operation||ports.titleUi?.current(operation)===true);
 // Joint ordinary + alpine catalogue publication. A completed half-read is
 // not an interactive catalogue; only the current view generation may clear it.
 function reflectBusy(){if(dialog.open)dialog.setAttribute('aria-busy',String(catalogueReading!==null||busy||!!ports.titleUi&&!ports.titleUi.permits('ordinary')));}
 function setCatalogueReading(v:number|null){catalogueReading=v;reflectBusy();ports.alpine?.()?.setManagerReading?.(v!==null);}
 const foreignControls=new Map<HTMLInputElement|HTMLButtonElement,boolean>();
 function syncForeign(){const foreign=!!ports.titleUi&&!ports.titleUi.permits('ordinary');
  if(foreign){for(const b of [...list.querySelectorAll<HTMLButtonElement>('[data-title-ordinary-action]'),input]){if(!foreignControls.has(b))foreignControls.set(b,b.disabled);b.disabled=true;}}
  else{for(const [b,was]of foreignControls)b.disabled=was;foreignControls.clear();}
  if(catalogueReading!==null)input.disabled=true;reflectBusy();
 }
 ports.titleUi?.subscribe(syncForeign);
 function busyState(value:boolean){busy=value;reflectBusy();input.disabled=value||catalogueReading!==null;for(const b of list.querySelectorAll<HTMLButtonElement>('button'))if(value)b.disabled=true;}
 function cancel(){if(closed)return;closed=true;version++;display=null;viewNotice=null;setCatalogueReading(null);admission.cancel();handoff.cancel();ports.titleUi?.cancelView('manager');if(!busy)releaseOperation();ports.alpine?.()?.reset();ports.onViewClosed?.();}
 function close(){cancel();if(dialog.open)dialog.close();}
 function button(label:string,fn:()=>void,v:number,disabled=false){const b=document.createElement('button');b.type='button';b.dataset.titleOrdinaryAction='true';b.textContent=label;b.style.minHeight='44px';b.style.minWidth='44px';b.disabled=disabled;b.onclick=()=>{if(catalogueReading===null&&mayAct(v)){viewNotice=null;fn();}};return b;}
 function heading(label:string){const h=document.createElement('h3');h.textContent=label;h.style.gridColumn='1 / -1';list.append(h);}
 function note(parent:HTMLElement,text:string){if(text){const n=document.createElement('p');n.textContent=text;parent.append(n);}}
 function focusFirst(){list.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();}
 function preserve(row:OrdinaryMenuRow,v:number){
  if(!mayAct(v))return;
  if(!isCurrentOrdinaryMenuObservation(admission,row.observation)){void refresh('Ce carnet a changé. Vérifie ses copies.');return;}
  const o=row.observation,p=o.address;const out=encodeOrdinaryPreservation(o.pair,{namespace:p.namespace,profile:p.profile,stage:'ordinary',slot:p.slot});
  if(out.kind==='encoded'&&out.complete){download(out.raw,'duskvarn-'+p.namespace+'-carnet-'+p.slot+'-preservation');message.textContent='Export de préservation non jouable : les deux copies exactes sont incluses.';}else message.textContent='Export de préservation impossible. Aucun original n’a été modifié.';
 }
 function exportSnapshot(row:OrdinaryMenuRow,selected:Selected,v:number){
  if(!mayAct(v))return;const entry=options(),snapshot=entry?exportVerifiedOrdinarySnapshot(admission,row.observation,selected,entry,ports.j6Enabled):null;
  if(snapshot===null){void refresh('Version exportable non confirmée. Les deux originaux restent à préserver.');return;}
  // Recheck the live admission options before offering a playable selected
  // snapshot. A preservation pair remains a separate nonplayable export.
  const fresh=options();if(!fresh||snapshot!==exportVerifiedOrdinarySnapshot(admission,row.observation,selected,fresh,ports.j6Enabled)){void refresh('Version exportable non confirmée. Les deux originaux restent à préserver.');return;}
  download(snapshot,'duskvarn-carnet-'+row.slot+'-'+selected+'-copie-independante');message.textContent='Version '+(selected==='primary'?'principale':'de secours')+' exportée pour une copie indépendante. L’autre version reste dans le carnet original ; exporte les deux copies séparément pour les préserver.';
 }
 function updateMain(slot:Slot){try{ports.onChanged?.(slot);}catch{/* observations on next render still use actual storage */}}
 function selectView(text:string){if(!display||!ensureOperation())return null;version++;const v=version;message.textContent=text;list.replaceChildren();fileButton.hidden=true;return v;}
 function finishAndRefresh(v:number,text:string){releaseOperation();busyState(false);if(dialog.open&&!closed)void refresh(live(v)?text:'Vérifie les carnets : une opération précédente a été interrompue.');else ports.onViewClosed?.();}
 async function execute(v:number,kind:'fresh'|'resume'|'copy'|'delete',target:OrdinaryMenuRow,prepare:()=>OrdinaryAdmissionTicket|null,source?:OrdinaryMenuRow){
  if(!mayAct(v)||!ensureOperation())return;
  if(!isCurrentOrdinaryMenuObservation(admission,target.observation)||source&&!isCurrentOrdinaryMenuObservation(admission,source.observation)){refreshCancelled('Ce carnet a changé. Vérifie les copies.');return;}
  if((kind==='fresh'||kind==='resume')&&!ready()){refreshCancelled('Attends les modèles du Naufragé avant de reprendre. Les carnets restent intacts.');return;}
  let ticket:OrdinaryAdmissionTicket|null=null;try{ticket=prepare();}catch{}if(!ticket){refreshCancelled('Opération refusée. Vérifie les carnets ou choisis une copie indépendante.');return;}
  busyState(true);message.textContent='Vérification du carnet et de ses verrous…';let result:OrdinaryAdmissionResult|null=null,text='Opération interrompue ; vérifie le carnet.';
  try{
   result=await admission.confirm(ticket,true);
   if(result.kind==='qualified'&&!handoff.stage(result)){await releaseQualified(result);throw Error('pending subject');}
   if(!live(v)||!manageable())return;
   if(result.kind==='deleted'){updateMain(target.slot);text='Adresse du carnet '+target.slot+' supprimée. Les éventuelles suites sont conservées.';return;}
   if(result.kind!=='qualified'){text=refuseText(result);return;}
   const r=result;
   if(kind==='copy'){
    const released=await handoff.releasePending();
    if(!live(v))return;
    if(released){updateMain(target.slot);text='Copie indépendante enregistrée dans le carnet '+target.slot+'. Reprends-la explicitement ; les originaux restent intacts.';}
    else text='Copie à vérifier. Aucun montage ni nouvel essai automatique.';
    return;
   }
   // This is only a non-mounted qualified result. The actual main gate/model
   // checks must still run at consumption, even after a synchronous provider
   // sample during admission. Main may set started (canManage becomes false)
   // as it accepts; use title epoch/live claim rather than canManage after it.
   const stillCurrent=()=>live(v)&&(!operation||ports.titleUi?.current(operation)===true)&&subjectCurrent(r);let taken=false;
   const take=()=>{if(taken||!handoff.take(r,stillCurrent))return false;taken=true;return true;};
   if(!stillCurrent()||!ready()){text='Carnet présent mais non monté. Vérifie les modèles et reprends depuis le titre.';return;}
   const accepted=await ports.onQualified(r,stillCurrent,take);
   if(accepted===true&&taken){busyState(false);close();return;}
   // If taken, main owns release and handles any failure after its actual
   // installation. Without take, even a true boolean cannot escape cleanup.
   text='Carnet présent mais montage non confirmé. Vérifie les modèles et reprends depuis le titre.';
  }catch{text='Opération interrompue. Vérifie le carnet ; aucun nouvel essai automatique.';}
  finally{
   if(!await handoff.releasePending())text='Libération incertaine. Vérifie le carnet avant toute reprise.';
   if(busy)finishAndRefresh(v,text);
  }
 }
 function chooseCopy(source:OrdinaryMenuRow|OrdinaryArchiveObservation,selected:Selected,which:string,v:number){
  if(!mayAct(v)||!display)return;
  const row='observation' in source?source:null;
  if(row&&!isCurrentOrdinaryMenuObservation(admission,row.observation)){void refresh('Ce carnet a changé. Vérifie ses copies.');return;}
  const targets=display.freeTargets;const step=selectView(which+' · Choisis un carnet libre. La copie sera une nouvelle aventure indépendante ; aucun original ne sera écrasé.');if(step===null)return;
  if(!targets.length)note(list,'Aucun carnet libre et disponible. Conserve les originaux et réessaie après avoir libéré une place.');
  for(const target of targets){const b=button('Créer la copie dans le carnet '+target.slot,()=>void execute(step,'copy',target,()=>admission.prepareCopy(row?row.observation:source,selected,target.observation),row??undefined),step);list.append(b);}
  list.append(button('Annuler',()=>refreshCancelled('Aucune copie créée.'),step));focusFirst();
 }
 function confirmDelete(row:OrdinaryMenuRow,v:number){
  if(!mayAct(v)||!isCurrentOrdinaryMenuObservation(admission,row.observation)){void refresh('Ce carnet a changé. Vérifie les copies.');return;}
  const step=selectView('Supprimer uniquement le carnet identifié '+row.slot+' et sa copie de secours sur cet appareil ? Les éventuelles suites et les carnets historiques seront conservés.');if(step===null)return;
  const cancel=button('Annuler',()=>refreshCancelled('Aucun carnet supprimé.'),step),yes=button('Confirmer la suppression',()=>void execute(step,'delete',row,()=>admission.prepareDelete(row.observation)),step);yes.className='delete-save';list.append(cancel,yes);cancel.focus();
 }
 function ordinaryRow(parent:HTMLElement,row:OrdinaryMenuRow,v:number,menu:Extract<OrdinaryMenu,{kind:'rows'}>,allowResume=true){
   const section=document.createElement('section');section.dataset.namespace=row.namespace;section.dataset.slot=row.slot;section.dataset.status=row.status;parent.append(section);
   const title=document.createElement('strong');title.textContent=(row.namespace==='legacy'?'Historique ':'Carnet ')+row.slot+' · '+statusLabel[row.status];section.append(title);note(section,row.detail);
   if(row.namespace==='legacy')note(section,'Original historique en lecture seule. La copie créera une nouvelle aventure.');
   else if(row.status==='successor')note(section,'Reprends la suite de l’aventure depuis les expéditions. Le carnet ordinaire ne sera pas rouvert.');
   else if(row.status==='successor-unknown')note(section,'La suite ne peut pas être vérifiée. Aucune reprise ni suppression.');
   else if(row.status==='duplicate')note(section,'Plusieurs adresses portent la même identité. Préserve-les ou crée une copie indépendante.');
   else if(row.status==='preserve')note(section,'Versions à préserver. Pas de reprise ni de suppression sans qualification.');
   else if(row.status==='unavailable')note(section,'Le stockage ou les verrous ne sont pas vérifiés. Aucune place libre supposée.');
   if(row.model){note(section,row.model+' : modèles requis. Les copies restent intactes.');const retry=row.model==='Mezzanine'?ports.retryJ6:ports.retryWindow?()=>ports.retryWindow!(row.model==='Mur à fenêtre II'?'II':'I'):null;if(retry)section.append(button('Réessayer '+row.model,retry,v));}
   const actions=document.createElement('div');section.append(actions);
   if(row.canFresh&&ports.startSeed){const start=button('Nouvelle partie',()=>{let seed:number|null=null;try{seed=ports.startSeed!();}catch{}if(seed===null){message.textContent='Choisis une graine valide.';return;}void execute(v,'fresh',row,()=>admission.prepareFresh(row.observation,seed!));},v,!ready());actions.append(start);}
   if(allowResume&&row.canResume&&row.destination){const resume=button(resumeLabels[row.destination!],()=>void execute(v,'resume',row,()=>admission.prepareResume(row.observation)),v,!ready());resume.dataset.heroResume='true';actions.append(resume);}
   if(row.canPreserve)actions.append(button('Exporter les deux copies',()=>preserve(row,v),v));
   if(row.namespace==='identified'&&row.stable&&row.observation.kind==='observed'&&row.observation.pair.raw!==null&&row.observation.pair.backup!==null)for(const choice of row.copyChoices)actions.append(button(choice.selected==='primary'?'Exporter la version principale pour copie indépendante':'Exporter la copie de secours pour copie indépendante',()=>exportSnapshot(row,choice.selected,v),v));
   if(row.canCopy)for(const choice of row.copyChoices){note(section,choice.label);actions.append(button(choice.selected==='primary'?'Copier la version principale':'Copier la copie de secours',()=>chooseCopy(row,choice.selected,choice.label,v),v,!menu.freeTargets.length));}
   if(row.canDelete){const del=button('Supprimer',()=>confirmDelete(row,v),v);del.className='delete-save';actions.append(del);}
 }
 function renderRows(menu:Extract<OrdinaryMenu,{kind:'rows'}>,text:string,v:number,alpineEntries:readonly IdentifiedAlpineEntry[]|null=null){
  display=menu;list.replaceChildren();list.dataset.identifiedCarnets='true';fileButton.hidden=false;input.disabled=false;message.textContent=viewNotice??text;
  // The legacy isolated controller tests and callers retain the same list.
  if(!ports.alpine){heading('Carnets d’aventure');let history=false;for(const row of menu.rows){if(row.namespace==='legacy'&&!history){history=true;heading('Historique · originaux conservés');}ordinaryRow(list,row,v,menu);}return;}
  const adapter=ports.alpine();
  type Item={kind:'ordinary';row:OrdinaryMenuRow}|{kind:'alpine';entry:IdentifiedAlpineEntry};
  const groups=new Map<string,Item[]>(),free:Item[]=[],preserveItems:Item[]=[],history:Item[]=[];
  const add=(id:string,item:Item)=>{const a=groups.get(id)??[];a.push(item);groups.set(id,a);};
  for(const row of menu.rows){const item={kind:'ordinary' as const,row};
   if(row.namespace==='legacy')history.push(item);else if(row.canFresh)free.push(item);
   else if(row.stable&&row.nativeId)add(row.nativeId,item);else preserveItems.push(item);
  }
  for(const entry of alpineEntries??[]){const item={kind:'alpine' as const,entry};if(entry.namespace==='legacy')history.push(item);else if(entry.adventureId)add(entry.adventureId,item);else preserveItems.push(item);}
  const destination=(i:Item)=>i.kind==='ordinary'?i.row.destination:i.entry.destination??null;
  const playable=(i:Item)=>!!destination(i)&&(i.kind==='ordinary'?i.row.canResume:!!i.entry.resume);
  const seed=(i:Item)=>i.kind==='ordinary'?i.row.seed:i.entry.seed;
  const renderItem=(parent:HTMLElement,item:Item,allowResume=true)=>{if(item.kind==='ordinary')ordinaryRow(parent,item.row,v,menu,allowResume);else if(adapter)parent.append(adapter.row(item.entry,allowResume));};
  if(groups.size)heading('Tes aventures');
  for(const [id,items] of groups){
   const cards=items.filter(playable),selected=cards.length===1?cards[0]:null,where=selected?destination(selected):null;
   const card=document.createElement('article');card.className='adventure-card';card.dataset.adventureId=id;
   const title=document.createElement('h3'),world=seed(selected??items[0]);title.textContent=(world!==null&&world!==undefined?'Monde '+world:'Aventure')+(where?' · '+destinationNames[where]:' · reprise à vérifier');card.append(title);list.append(card);
   if(selected)renderItem(card,selected);else note(card,'Cette suite ne peut pas être ouverte. Voir les états à préserver.');
   if(world!==null&&world!==undefined&&[...groups.values()].filter(g=>g.some(x=>seed(x)===world)).length>1)note(card,'Aventure '+id.slice(0,8));
   const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Voir les autres étapes';details.append(summary);note(details,'Identité : '+id);
   for(const item of items)if(item!==selected)renderItem(details,item,!!selected);card.append(details);
  }
  if(free.length){heading('Emplacements disponibles');for(const item of free)renderItem(list,item);}
  if(preserveItems.length||alpineEntries===null){heading('États à préserver');if(alpineEntries===null)note(list,'Catalogue alpin non vérifié. Réactualise avant de choisir une suite.');for(const item of preserveItems)renderItem(list,item,false);}
  if(history.length){heading('Historique et fichiers originaux');if(history.some(item=>item.kind==='alpine'&&item.entry.kind==='massif'&&item.entry.namespace==='legacy'&&!item.entry.archive))note(list,'Pour continuer une ancienne expédition Massif, ferme ce menu et choisis « Jouer les anciens carnets » au titre.');for(const item of history)renderItem(list,item,false);}
 }
 async function refresh(text='Reprends un carnet identifié ou crée une copie indépendante. Rien n’est écrasé.'){if(!dialog.open||closed||busy||operation||!manageable())return;
  const v=++version;display=null;list.replaceChildren();fileButton.hidden=true;input.disabled=true;setCatalogueReading(v);message.textContent='Lecture des carnets et des verrous…';
  try{const [menu,alpineEntries]=await Promise.all([readIdentifiedMenu(admission,options(),ports.j6Enabled),ports.alpine?.()?.read()??Promise.resolve(null)]);if(!mayAct(v))return;
   if(menu.kind==='stale'){message.textContent='Les carnets ont changé pendant la lecture. Actualise avant toute action.';list.append(button('Actualiser',()=>void refresh(text),v));return;}
   renderRows(menu,text,v,alpineEntries);
  }catch{if(live(v)){message.textContent='Stockage non vérifié. Aucune place libre supposée.';list.append(button('Actualiser',()=>void refresh(text),v));}}
  finally{if(catalogueReading===v)setCatalogueReading(null);}
 }
 function open(full=false,notice?:string){if(!manageable())return;if(notice)viewNotice=notice;if(!dialog.open){closed=false;ports.onViewOpened?.();dialog.showModal();}if(busy){message.textContent='Une opération est encore en cours. Attends sa vérification.';return;}void refresh(viewNotice??(full?'Choisis un emplacement vérifié ; les carnets historiques ne sont jamais écrasés.':undefined));}
 input.addEventListener('change',async()=>{
  const file=input.files?.[0];input.value='';const v=version;if(!file||catalogueReading!==null||!mayAct(v)||fileButton.hidden)return;
  if(file.size===0||file.size>MAX_PRESERVATION_BYTES){message.textContent='Fichier vide ou trop volumineux. Aucun original n’a été modifié.';return;}
  if(!ensureOperation())return;busyState(true);message.textContent='Lecture et préservation du fichier original…';let text='Import interrompu. Le fichier original reste intact.';
  try{
   const bytes=new Uint8Array(await file.arrayBuffer());if(!live(v)||!manageable())return;
   if(bytes.byteLength!==file.size){text='Lecture du fichier incomplète. Aucun carnet créé.';return;}
   const type=classifyOrdinaryFile(bytes).kind;
   if(type==='preservation'){text='Fichier de préservation non jouable : conserve-le. Aucun carnet ne sera créé.';return;}
   if(type==='oversized'){text='Fichier trop volumineux ou incompatible. Aucun carnet créé.';return;}
   const archived=await admission.archiveFile(bytes,true);if(!live(v)||!manageable())return;
   if(archived.kind!=='archived'){text='Préservation du fichier non confirmée. Conserve l’original ; aucun carnet créé.';return;}
   text=archived.repeated?'Fichier déjà préservé.':'Fichier original préservé.';
   const freshOptions=options(),namespace=type==='identified'?'identified':type==='legacy'?'legacy':null;if(!namespace||!freshOptions||oneCopy(archived.raw,namespace,freshOptions,ports.j6Enabled)===null){text+=' Le contenu n’est pas qualifié pour une copie jouable.';return;}
   if(namespace==='identified')text+=' Version identifiée reconnue ; seule une nouvelle copie indépendante sera créée.';
   const menu=await readIdentifiedMenu(admission,freshOptions,ports.j6Enabled);if(!live(v)||!manageable())return;
   if(menu.kind==='stale'){text+=' Les carnets ont changé. Vérifie-les avant de choisir une copie.';return;}
   busyState(false);display=menu;chooseCopy(archived,'primary',text,v);return;
  }catch{text='Import interrompu. Vérifie le fichier ; aucun nouvel essai automatique.';}
  finally{if(busy)finishAndRefresh(v,text);}
 });
 manage.onclick=()=>open();closeButton.onclick=()=>close();dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',()=>cancel());
 for(const event of ['fenetre-model-status','j6-lab-status'])dialog.addEventListener(event,()=>{if(dialog.open&&!busy&&!fileButton.hidden)void refresh('État des modèles actualisé ; les copies restent intactes.');});
 window.addEventListener('storage',e=>{if(!dialog.open||closed)return;if(e.key!==null&&!/^duskvarn-(?:identity-|v1-|j6-lab-v2-)/.test(e.key))return;version++;admission.cancel();handoff.cancel();ports.titleUi?.cancelView('manager');ports.alpine?.()?.reset();if(!busy){releaseOperation();void refresh('Un carnet a changé dans un autre onglet. Vérifie les copies.');}});
 window.addEventListener('pagehide',()=>{cancel();admission.invalidatePage();});
 return Object.assign(open,{close,refresh,openNotice:(text:string)=>open(false,text)});
}
