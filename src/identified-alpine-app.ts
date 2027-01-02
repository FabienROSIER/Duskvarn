/** Explicit identified alpine UI on the existing alpine shell. Main provides
 * the sole RAF and the actual per-adventure ordinary admission ports. */
import {createIdentifiedAlpineController,type IdentifiedAlpinePorts,type IdentifiedAlpineEntry,type AlpineSelection} from './identified-alpine-controller.ts';
import {resumeLabels,destinationNames} from './verified-resume-destination.ts';
import {createAlpineShell,alpineButton,alpineReadout,alpineMovement,drawAlpineJournal,alpineNativeCommandDefault,alpineHudScrollDefault,alpineTabDefault,resetAlpineJournal,alpineJournalSelection,selectAlpineJournalMark} from './alpine-app.ts';
import {nativeDentPassage} from './expedition-dent.ts';
import {costs} from './world.ts';
import {nativeCombeResourceHint,type CampKind} from './expedition-massif-camp.ts';
import type {MountedMassifCampQuote} from './adventure-massif-runtime.ts';
import {ARCHIVE_SEALED_MAX_BYTES} from './adventure-storage.ts';
import {download} from './carnets-accueil.ts';
import {createTouchMovement,touchMode,toggleTouchMode} from './touch-stick.ts';
import type {IdentifiedTitleUiGate,TitleUiReservation,TitleUiScope,AlpineTitleAdapter} from './identified-title-ui.ts';
type ManagedTitlePorts=Readonly<{dialog:HTMLDialogElement;host:HTMLElement;gate:IdentifiedTitleUiGate;changed():void;mounted():void;refused(scope:TitleUiScope):boolean}>;


/** The row token and exact technical identity stay with the controller; only the
 * player-facing title is formatted here. */
export function identifiedAlpineRowTitle(item:IdentifiedAlpineEntry){
 if(item.kind==='catalogue')return item.label;
 return (item.kind==='dent'?'Dent Blanche':'Carnet Massif')+' · '+(item.status==='ready'&&item.destination?destinationNames[item.destination]:item.status==='linked'?'Étape précédente':item.archive?'Fichier original préservé':item.namespace==='legacy'?'Aventure historique séparée · À préserver':'À préserver');
}
export function createIdentifiedAlpineApp(ports:IdentifiedAlpinePorts&{managedTitle?:ManagedTitlePorts}){
 if(document.getElementById('alpine-overlay')||document.getElementById('alpine-entry')||document.getElementById('alpine-resume'))throw Error('Interface alpine déjà installée.');
 const app=createIdentifiedAlpineController(ports),shell=createAlpineShell({publicRelease:true,borrowEnabled:false});
 const {entry,entryButton,resume,fold,rows,refresh,retryJ6,filePanel,fileInput,fileConfirm,fileStatus,overlay,readout,move,cameras,commands,act,goMassif,goDent,repair,cape,campRoof,campFire,campPlace,campCancel,campRotate,reticle,save,pause,quit,fieldJournal,journalPanel,journalClose,journalCopy,journalMaps}=shell;
 const managed=ports.managedTitle;if(managed){managed.host.hidden=false;managed.host.append(resume);resume.classList.add('managed-alpine-title');shell.resumeTitle.textContent='Importer ou préserver un carnet alpin';refresh.textContent='Actualiser les sauvegardes';}
 // Files are preserved in a distinct immutable archive only. No file name,
 // stage selector or original bytes constitute gameplay admission.
 resume.append(fileStatus);fileInput.setAttribute('aria-label','Fichier alpin original à préserver');fileInput.removeAttribute('accept');fileConfirm.textContent='Préserver le fichier original';
 const archiveStage=document.createElement('select');archiveStage.setAttribute('aria-label','Catalogue historique du fichier');archiveStage.style.minHeight='44px';for(const [value,title] of [['','Choisir le catalogue du fichier'],['dent','Dent Blanche'],['massif','Massif enneigé']]){const o=document.createElement('option');o.value=value;o.textContent=title;archiveStage.append(o);}filePanel.insertBefore(archiveStage,fileConfirm);
 const archiveHelp=document.createElement('p');archiveHelp.textContent='Préservation seule. Aucun carnet jouable ne sera créé.';filePanel.insertBefore(archiveHelp,fileInput);let pendingFile:File|null=null;
 const recoveryExport=alpineButton('Exporter le dernier carnet','recovery-export');commands.append(recoveryExport);
 let expanded=false,touched=false,listed:readonly IdentifiedAlpineEntry[]|null=null,titleWas=false,lastOrdinary=0,journalOpen=false,confirmAbandon=false,uiNotice='',launching=false,refreshing=false,rendered:readonly IdentifiedAlpineEntry[]|undefined;
 const keys=new Set<string>(),pointers=new Map<number,string>();
 const stick=document.createElement('div'),knob=document.createElement('i');stick.className='alpine-stick';stick.setAttribute('role','group');stick.setAttribute('aria-label','Manche de déplacement tactile');knob.className='alpine-knob';stick.append(knob);move.prepend(stick);
 const directionButtons=[...move.querySelectorAll<HTMLButtonElement>('button')];for(const b of directionButtons)b.dataset.direction=b.dataset.alpineAction;
 const touch=createTouchMovement(move,stick,knob,directionButtons);
 const touchPreference=alpineButton('Déplacement : manche','touch-preference');commands.append(touchPreference);
 type CapeQuote=Extract<ReturnType<typeof app.capeQuote>,{ok:true}>;
 let capeDraft:CapeQuote|null=null;
 const capePrice=(q:CapeQuote)=>q.parts.map(p=>p.need+(p.key==='corde'?' cordes':' fibres')).join(' + ');
 let repairConfirm=false,campMode:CampKind|null=null,campAngle=0,campDraft:MountedMassifCampQuote|null=null,campPress:{id:number;x:number;y:number}|null=null,campNotice='',lastQuoteCheck=0;
 let fieldSession:ReturnType<typeof app.snapshot>['session']=null,fieldRow:ReturnType<typeof app.snapshot>['row']=null;
 const campPrice=(cost:Readonly<{bois:number;pierre:number;fibre:number}>)=>[cost.bois?cost.bois+' bois':'',cost.pierre?cost.pierre+(cost.pierre===1?' pierre':' pierres'):'',cost.fibre?cost.fibre+(cost.fibre===1?' fibre':' fibres'):''].filter(Boolean).join(' + ');
 function invalidateAim(){app.cancelCamp();campDraft=null;campPress=null;reticle.hidden=true;lastQuoteCheck=0;}
 function clearField(cancel=true){if(cancel){invalidateAim();app.cancelCape();}else{campDraft=null;campPress=null;reticle.hidden=true;}repairConfirm=false;capeDraft=null;campMode=null;campAngle=0;campNotice='';fieldSession=null;fieldRow=null;}
 function beginField(kind:'repair'|'cape'|CampKind){const state=app.snapshot(),a=app.actionState();if(state.phase!=='active'||state.paused||!state.session||!state.row)return;
  if(kind==='repair'?!a.repair?.ok:kind==='cape'?!a.cape:!a.camp?.[kind])return;
  clearControls();clearField();fieldSession=state.session;fieldRow=state.row;
  if(kind==='repair'){repairConfirm=true;campNotice=(a.repair?.why??'Réparation')+' · '+a.repair!.cost+' bois. Confirme seulement si tu veux les utiliser.';}
  else if(kind==='cape'){const q=app.capeQuote();if(q.ok){capeDraft=q;campNotice=q.why+' · '+capePrice(q)+' · '+q.parts.map(p=>p.have+'/'+p.need+(p.key==='corde'?' cordes':' fibres')).join(', ')+' en stock.';}else{fieldSession=null;fieldRow=null;}}
  else{campMode=kind;campNotice=(kind==='toit'?'Toit':'Foyer')+' · vise le sol en vue rapprochée, puis confirme. '+campPrice(costs[kind])+'.';}
  render();
 }
 function aimCamp(x:number,y:number){if(!campMode||launching)return;invalidateAim();const r=app.quoteCamp(campMode,x,y,campAngle);reticle.style.left=x+'px';reticle.style.top=y+'px';reticle.dataset.valid=String(r.ok);reticle.hidden=false;
  if(r.ok){campDraft=r.quote;campNotice=r.why+' · '+campPrice(r.quote.cost)+' · confirme Poser ici.';lastQuoteCheck=performance.now();}else campNotice=r.why;render();
 }
 function cancelField(){clearField();clearControls();render();}

 const rowActions=new WeakMap<HTMLButtonElement,{kind:'resume'|'export'|'preserve'|'archive'|'copy';token:AlpineSelection;selected?:'primary'|'backup';sourceLabel?:string;sourceTitle?:string}>();
 let managerReading=false;
 let pendingCopy:{token:AlpineSelection;selected:'primary'|'backup';sourceLabel:string}|null=null,copyReservation:TitleUiReservation|null=null,readJob:Promise<readonly IdentifiedAlpineEntry[]|null>|null=null,titleReadEpoch=0;
 const managedButtons=new Set<HTMLButtonElement>();
 const endCopyReservation=()=>{if(copyReservation)managed?.gate.release(copyReservation);copyReservation=null;};
 const confirmCopy=alpineButton('Confirmer la copie indépendante','confirm-dent-copy'),cancelCopy=alpineButton('Annuler la copie','cancel-dent-copy');resume.insertBefore(confirmCopy,filePanel);resume.insertBefore(cancelCopy,filePanel);
 const copyDetail=document.createElement('details'),copyDetailSummary=document.createElement('summary'),copyDetailText=document.createElement('p');copyDetail.id='identified-copy-detail';copyDetail.className='copy-source-detail';copyDetail.hidden=true;copyDetailSummary.textContent='Détails du carnet à copier';copyDetail.append(copyDetailSummary,copyDetailText);resume.insertBefore(copyDetail,filePanel);
 function clearControls(){keys.clear();pointers.clear();touch.clear();}
 function entryRow(item:IdentifiedAlpineEntry,allowResume=true){
   const line=document.createElement('div');line.className='alpine-row';
   if(item.adventureId)line.dataset.adventureId=item.adventureId;
   const label=document.createElement('span');
   if(item.kind!=='catalogue'){label.textContent=identifiedAlpineRowTitle(item);const d=document.createElement('details'),h=document.createElement('summary');h.textContent='Détails du carnet';d.append(h,document.createTextNode(item.label));line.append(label);if(item.detail){const detail=document.createElement('small');detail.textContent=item.detail;line.append(detail);}line.append(d);}else{label.textContent=item.label;line.append(label);}
   if(item.kind!=='catalogue'){
    const b=alpineButton(allowResume&&item.resume&&item.destination?resumeLabels[item.destination]:'Reprise indisponible','identified-resume');b.disabled=!allowResume||!item.resume||!item.destination;if(allowResume&&item.resume&&item.destination)rowActions.set(b,{kind:'resume',token:item.resume});line.append(b);
    if(item.export){const x=alpineButton('Exporter','identified-export');rowActions.set(x,{kind:'export',token:item.export});line.append(x);}
    if(item.archive){const x=alpineButton('Télécharger le fichier original','identified-archive');rowActions.set(x,{kind:'archive',token:item.archive});line.append(x);}
    for(const c of item.copies??[]){const x=alpineButton(c.selected==='primary'?'Copier la version principale':'Copier la copie de secours','identified-copy');rowActions.set(x,{kind:'copy',token:c.token,selected:c.selected,sourceLabel:item.label,sourceTitle:identifiedAlpineRowTitle(item)});line.append(x);}
    if(item.preserve){const x=alpineButton('Exporter l’observation à préserver','identified-preserve');rowActions.set(x,{kind:'preserve',token:item.preserve});line.append(x);}
   }
   if(managed)for(const button of line.querySelectorAll<HTMLButtonElement>('button'))managedButtons.add(button);
   return line;
 }
 function rowList(entries:readonly IdentifiedAlpineEntry[]){
  if(rendered===entries)return;rendered=entries;pendingCopy=null;const children:HTMLElement[]=entries.map(item=>entryRow(item));
  if(!children.length){const p=document.createElement('p');p.textContent=listed===entries?'Aucun carnet alpin identifié enregistré.':'Catalogue à actualiser…';children.push(p);}
  rows.replaceChildren(...children);
 }
 function label(b:HTMLButtonElement,text:string){if(b.textContent!==text)b.textContent=text;}
 function render(){
  const state=app.snapshot(),idle=state.phase==='idle',active=state.phase==='active',recovery=state.phase==='recovery',show=!idle&&state.phase!=='borrowed'&&state.phase!=='disposed',s=state.session;
  entry.hidden=!idle||!app.entryAvailable();entryButton.disabled=!idle;entryButton.textContent=idle&&state.notice&&!ports.title()?state.notice:'Vers la Dent Blanche';
  resume.hidden=!idle||!ports.title()||!!managed&&!managed.dialog.open;
  if(managed){
   const foreign=!managed.gate.permits('alpine'),busy=launching||refreshing||managerReading||foreign;for(const b of managedButtons){if(!b.isConnected){managedButtons.delete(b);continue;}b.disabled=busy||!!pendingCopy||!rowActions.has(b);}
   if(!resume.hidden){shell.reflectPanel(true,!!ports.requestJ6&&app.needsJ6());fold.hidden=true;rows.hidden=true;filePanel.hidden=false;fileStatus.hidden=false;fileStatus.textContent=uiNotice||state.notice;fileInput.disabled=archiveStage.disabled=busy||!!pendingCopy;fileConfirm.disabled=busy||!!pendingCopy||!pendingFile||archiveStage.value!=='dent'&&archiveStage.value!=='massif';refresh.disabled=retryJ6.disabled=busy||!!pendingCopy;confirmCopy.hidden=cancelCopy.hidden=!pendingCopy;confirmCopy.disabled=cancelCopy.disabled=busy||!pendingCopy;}
  }else if(!resume.hidden){rowList(state.entries);if(!touched&&state.entries.length)expanded=true;shell.reflectPanel(expanded,!!ports.requestJ6&&app.needsJ6());filePanel.hidden=!expanded;confirmCopy.hidden=cancelCopy.hidden=!expanded||!pendingCopy;confirmCopy.disabled=cancelCopy.disabled=launching||refreshing||!pendingCopy;fileInput.disabled=archiveStage.disabled=launching||refreshing;fileConfirm.disabled=launching||refreshing||!pendingFile||archiveStage.value!=='dent'&&archiveStage.value!=='massif';fileStatus.hidden=!expanded;fileStatus.textContent=uiNotice||state.notice;refresh.disabled=launching||refreshing;for(const b of rows.querySelectorAll<HTMLButtonElement>('button')){const a=rowActions.get(b);b.disabled=launching||refreshing||!a;}retryJ6.disabled=launching||refreshing;}
  const copySource=pendingCopy?.sourceLabel??'';copyDetail.hidden=resume.hidden||confirmCopy.hidden||!copySource;if(copyDetailText.textContent!==copySource){copyDetail.open=false;copyDetailText.textContent=copySource;}if(copyDetail.hidden)copyDetail.open=false;
  overlay.hidden=!show;document.body.classList.toggle('alpine-active',show);
  if(!active)journalOpen=false;
  if((repairConfirm||capeDraft||campMode)&&(!active||state.paused||state.session!==fieldSession||state.row!==fieldRow))clearField();
  if(campDraft&&performance.now()-lastQuoteCheck>=300){lastQuoteCheck=performance.now();if(!app.campQuoteCurrent(campDraft)){invalidateAim();campNotice='Visée périmée · vise de nouveau.';}}
  const actions=active&&s&&!repairConfirm&&!capeDraft&&!campMode?app.actionState():null;
  const resourceHint=s&&actions?.massifOwner&&!actions.travel&&!actions.ordinary&&!actions.atSea&&!state.paused&&!launching&&!journalOpen?nativeCombeResourceHint(s,actions.gather?.id??null):'';
  const message=[campNotice||state.notice,uiNotice].filter(Boolean).join('\n');const summary=s?alpineReadout(s,message,undefined,undefined,resourceHint):message;if(readout.textContent!==summary)readout.textContent=summary;
  overlay.classList.toggle('crafting',journalOpen);overlay.classList.toggle('camp-aiming',!!campMode||repairConfirm||!!capeDraft);journalPanel.hidden=!journalOpen;shell.craftPanel.hidden=shell.citePanel.hidden=true;if(!campMode)reticle.hidden=true;
  const fieldMode=!!campMode||repairConfirm||!!capeDraft,playable=active&&!state.paused&&!journalOpen&&!fieldMode&&!launching;
  touch.reflect(playable);label(touchPreference,touchMode()==='buttons'?'Déplacement : quatre touches':'Déplacement : manche');touchPreference.setAttribute('aria-pressed',String(touchMode()==='buttons'));
  // Do not hide then re-show visible controls on every RAF. That would
  // churn DOM/layout and could interrupt a pointer gesture.
  const visible=new Map<HTMLButtonElement,boolean>(),visibleButton=(b:HTMLButtonElement,enabled=true)=>visible.set(b,enabled);
  for(const b of move.querySelectorAll<HTMLButtonElement>('button'))if(b.disabled===playable)b.disabled=!playable;
  const cameraPlayable=playable||active&&!!campMode&&!state.paused&&!launching;for(const b of cameras.querySelectorAll<HTMLButtonElement>('button'))if(b.disabled===cameraPlayable)b.disabled=!cameraPlayable;
  move.hidden=!active||fieldMode;cameras.hidden=!active||repairConfirm||!!capeDraft;
  if(active&&s&&repairConfirm){const q=app.actionState().repair;label(repair,'Confirmer la réparation · '+(q?.cost??3)+' bois');visibleButton(repair,!!q?.ok);label(campCancel,'Annuler la réparation');visibleButton(campCancel);}
  else if(active&&s&&capeDraft){label(cape,'Confirmer la cape · '+capePrice(capeDraft));visibleButton(cape);label(campCancel,'Annuler la fabrication');visibleButton(campCancel);}
  else if(active&&s&&campMode){label(campPlace,campDraft?'Poser ici · '+campPrice(campDraft.cost):'Poser ici');visibleButton(campPlace,!!campDraft);label(campCancel,'Annuler la pose');visibleButton(campCancel);if(campMode==='toit'){label(campRotate,'Pivoter · '+Math.round(campAngle*180/Math.PI)+'°');visibleButton(campRotate);}}
  else if(active&&s&&actions){
   const travel=actions.travel,passage=travel==='enter-massif'||travel==='enter-dent';
   const resource=actions.gather?.kind==='bois'?'bois':actions.gather?.kind==='pierre'?'pierre':'fibres';
   label(act,travel==='dock-massif'?'Accoster au Massif':travel==='dock-dent'?'Accoster à la Dent':travel==='return-goulet'?'Retour au Goulet':actions.gather?'Récolter '+resource:actions.goulet?'Retour au Goulet · non raccordé':actions.ordinary?'Action du rivage · non raccordée':actions.atSea?'Accoster':'Embarquer');
   if(!passage)visibleButton(act,playable&&actions.allowed);
   if(actions.massif){label(goMassif,'Vers le Massif enneigé');visibleButton(goMassif,playable&&(!actions.massifOwner||travel==='enter-massif'));}
   if(actions.ordinary&&nativeDentPassage(s)){label(goDent,travel==='enter-dent'?'Passe vers Dent Blanche':'Passe Dent · reprise non raccordée');visibleButton(goDent,playable&&travel==='enter-dent');}
   if(actions.repair){label(repair,actions.repair.ok?'Réparer · '+actions.repair.cost+' bois':'Réparation · '+actions.repair.cost+' bois requis');visibleButton(repair,playable&&actions.repair.ok);}
   if(actions.cape){label(cape,'Fabriquer cape · 2 cordes + 2 fibres');visibleButton(cape,playable);}
   if(actions.camp?.toit){label(campRoof,'Construire toit · '+campPrice(costs.toit));visibleButton(campRoof,playable);}
   if(actions.camp?.feu){label(campFire,'Construire foyer · '+campPrice(costs.feu));visibleButton(campFire,playable);}
   visibleButton(fieldJournal,playable);if(state.paused)visibleButton(touchPreference);visibleButton(save,!journalOpen);label(pause,state.paused?'Reprendre':'Pause');visibleButton(pause,!journalOpen);if(quit.dataset.alpineAction!=='quit')quit.dataset.alpineAction='quit';label(quit,'Sauver et quitter');visibleButton(quit,!journalOpen);confirmAbandon=false;
  }else if(recovery){
   if(quit.dataset.alpineAction!=='abandon')quit.dataset.alpineAction='abandon';label(quit,state.exitReleased?'Retour au titre':confirmAbandon?'Confirmer l’abandon sans nouvelle sauvegarde':'Abandonner la session · sans nouvelle sauvegarde');visibleButton(quit);if(state.row)visibleButton(recoveryExport);
  }
  for(const b of commands.querySelectorAll<HTMLButtonElement>('button')){const hidden=!visible.has(b),disabled=!visible.get(b);if(b.hidden!==hidden)b.hidden=hidden;if(b.disabled!==disabled)b.disabled=disabled;}
  if(journalOpen&&s){drawAlpineJournal(s,journalCopy,journalMaps);journalClose.disabled=false;}else resetAlpineJournal(journalMaps);
 }
 function launch(work:()=>Promise<unknown>,settled?:()=>void){
  if(launching)return;launching=true;pendingCopy=null;clearControls();journalOpen=false;uiNotice='';let pending:Promise<unknown>;
  try{pending=work();}catch{launching=false;uiNotice='Action indisponible.';render();settled?.();return;}
  render();void pending.catch(()=>{uiNotice='Action indisponible · carnet conservé.';}).finally(()=>{launching=false;if(!app.blocksOrdinary()&&ports.title()&&app.snapshot().entries!==listed)titleWas=false;render();settled?.();});
 }
 function refreshRows(){
  if(managed){managed.changed();return;}
  if(refreshing||launching)return;refreshing=true;listed=null;render();void app.refreshRows().then(value=>{if(!app.blocksOrdinary()&&ports.title())listed=value;}).catch(()=>{uiNotice='Carnets indisponibles.';}).finally(()=>{refreshing=false;render();});
 }
 function launchTitle(work:()=>Promise<unknown>,scope:TitleUiScope='manager',existing?:TitleUiReservation|null,settled?:(current:boolean)=>boolean){
  if(!managed){launch(work);return true;}
  if(launching||refreshing||managerReading||!ports.title()||scope==='manager'&&!managed.dialog.open)return false;
  const token=existing??managed.gate.reserve('alpine',scope);if(!token||!managed.gate.current(token))return false;
  if(copyReservation===token)copyReservation=null;
  let current=false;
  launch(async()=>{try{if(managed.gate.current(token))await work();}finally{current=managed.gate.current(token);managed.gate.release(token);}},()=>{if(!settled?.(current))managed.changed();});
  return true;
 }
 function resumeTitleToken(token:AlpineSelection,scope:TitleUiScope){
  let refused=false;
  return launchTitle(async()=>{const ok=await app.resume(token);if(ok&&managed)managed.mounted();else refused=!ok;},scope,undefined,current=>!!managed&&refused&&current&&ports.title()&&managed.refused(scope));
 }
 function readTitle():Promise<readonly IdentifiedAlpineEntry[]|null>{
  if(readJob)return readJob;if(launching||pendingCopy||!ports.title())return Promise.resolve(null);
  refreshing=true;const e=++titleReadEpoch;render();const job=app.refreshRows().then(value=>{if(e===titleReadEpoch&&!app.blocksOrdinary()&&ports.title()){listed=value;return value;}return null;}).catch(()=>null).finally(()=>{if(readJob===job){readJob=null;refreshing=false;render();}});readJob=job;return job;
 }
 function resetTitleView(){pendingCopy=null;endCopyReservation();pendingFile=null;fileInput.value='';uiNotice='';managedButtons.clear();titleReadEpoch++;readJob=null;refreshing=false;app.invalidateTitleCatalogue();render();}
 const titleCatalogue:AlpineTitleAdapter=Object.freeze({read:readTitle,row:entryRow,reset:resetTitleView,resume:resumeTitleToken,setManagerReading(reading:boolean){managerReading=reading;render();}});
 function dispatch(action:string){
  const state=app.snapshot();if(action==='field-journal-close'&&journalOpen){journalOpen=false;clearControls();render();fieldJournal.focus({preventScroll:true});return;}
  if(journalOpen)return;
  if(state.phase==='recovery'){
   if(action==='abandon'){if(state.exitReleased){launch(()=>app.abandon());return;}if(!confirmAbandon){confirmAbandon=true;render();return;}launch(()=>app.abandon());}
   else if(action==='recovery-export'){launch(async()=>{const raw=await app.exportRecovery();if(raw&&app.snapshot().phase==='recovery')download(raw,'duskvarn-carnet-alpin-a-preserver');else uiNotice='Export exact indisponible · carnet à réobserver au titre.';});}
   return;
  }
  if(state.phase!=='active')return;
  if(repairConfirm){if(action==='camp-cancel'){cancelField();return;}if(action==='repair'&&app.actionState().repair?.ok){clearField();launch(()=>app.repair(true));}return;}
  if(capeDraft){if(action==='camp-cancel'){cancelField();return;}if(action==='cape'){const q=capeDraft;clearField(false);launch(()=>app.craftCape(q,true));}return;}
  if(campMode){if(action==='camp-cancel'){cancelField();return;}if(action==='camp-rotate'&&campMode==='toit'){invalidateAim();campAngle=(campAngle+Math.PI/4)%(2*Math.PI);campNotice='Vise de nouveau, puis confirme.';render();return;}
   if(action==='cam-left'||action==='cam-right'||action==='cam-in'||action==='cam-out'){invalidateAim();const ok=app.refreshCampCamera(action);campNotice=ok?'Vise de nouveau, puis confirme.':'Caméra indisponible · annule la pose et réessaie.';render();return;}
   if(action==='camp-place'&&campDraft){const q=campDraft;if(!app.campQuoteCurrent(q)){invalidateAim();campNotice='Visée périmée · vise de nouveau.';render();return;}clearField(false);launch(()=>app.placeCamp(q,true));}return;}
  if(action==='pause'){app.pause();clearControls();render();return;}
  if(action==='touch-preference'&&state.paused){clearControls();toggleTouchMode();render();return;}
  if(action==='save'){launch(()=>app.save());return;}if(action==='quit'){launch(()=>app.close());return;}
  if(state.paused)return;
  if(action==='repair'){beginField('repair');return;}if(action==='cape'){beginField('cape');return;}if(action==='camp-roof'){beginField('toit');return;}if(action==='camp-fire'){beginField('feu');return;}
  if(action==='act'){const a=app.actionState();if(a.travel)launch(()=>app.travel());else if(a.massif&&!a.massifOwner)launch(()=>app.enterMassif());else{app.act();render();}}
  else if(action==='massif'){const a=app.actionState();if(!a.massif)return;if(a.massifOwner){if(a.travel==='enter-massif')launch(()=>app.travel());}else launch(()=>app.enterMassif());}
  else if(action==='dent'&&app.actionState().travel==='enter-dent')launch(()=>app.travel());
  else if(action==='field-journal'){journalOpen=true;resetAlpineJournal(journalMaps);clearControls();render();journalClose.focus({preventScroll:true});}
  else if(action==='cam-left'||action==='cam-right')ports.turn(action==='cam-left'?-Math.PI/4:Math.PI/4);
  else if(action==='cam-in'||action==='cam-out')ports.zoom(action==='cam-in'?-1:1);
 }
 entryButton.addEventListener('click',()=>{if(!entryButton.disabled)launch(()=>app.enterDent());});
 (managed?.dialog??resume).addEventListener('click',e=>{
  const b=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button[data-alpine-action]'):null;if(!b||b.disabled||launching||refreshing||managerReading||app.snapshot().phase!=='idle'||managed&&(!managed.dialog.open||!managed.gate.permits('alpine')))return;
  const selected=rowActions.get(b);if(managed&&!selected&&!resume.contains(b))return;
  if(selected?.kind==='copy'&&selected.selected&&selected.sourceLabel&&selected.sourceTitle){if(managed){copyReservation=managed.gate.reserve('alpine','manager');if(!copyReservation)return;}pendingCopy={token:selected.token,selected:selected.selected,sourceLabel:selected.sourceLabel};uiNotice='Créer une aventure indépendante depuis '+(selected.selected==='primary'?'la version principale':'la copie de secours')+' de « '+selected.sourceTitle+' » ? L’original et ses suites resteront intacts. Reprise distincte depuis le titre.';render();confirmCopy.focus({preventScroll:false});return;}
  if(b===cancelCopy){pendingCopy=null;endCopyReservation();uiNotice='Copie annulée.';render();return;}
  if(b===confirmCopy){const c=pendingCopy;if(!c)return;launchTitle(async()=>{const r=await app.copyDent(c.token,true);listed=app.snapshot().entries;uiNotice=r?.kind==='committed'?'Copie indépendante enregistrée. Choisis Reprendre pour la jouer.':r?.kind==='recovery'?'Écriture non confirmée. Vérifie les carnets avant toute nouvelle copie ; aucun essai automatique.':'Copie refusée · carnet original conservé. Actualise les carnets.';},'manager',copyReservation);return;}
  if(selected?.kind==='resume'){resumeTitleToken(selected.token,'manager');return;}
  if(selected?.kind==='export'){launchTitle(async()=>{const raw=await app.exportSelection(selected.token);if(raw&&ports.title())download(raw,'duskvarn-carnet-alpin-identifie');else uiNotice='Export exact indisponible · actualise les carnets.';});return;}
  if(selected?.kind==='archive'){launchTitle(async()=>{const a=await app.exportArchive(selected.token);if(a&&ports.title()){const url=URL.createObjectURL(new Blob([Uint8Array.from(a.bytes).buffer],{type:'application/octet-stream'})),link=document.createElement('a');link.href=url;link.download='duskvarn-original-'+a.stage+'-'+a.id.slice(0,12)+'.bin';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);uiNotice='Fichier original téléchargé, octets vérifiés.';}else uiNotice='Archive indisponible · actualise les carnets.';});return;}
  if(selected?.kind==='preserve'){launchTitle(async()=>{const p=await app.exportPreservation(selected.token);if(p&&ports.title()){download(p.raw,'duskvarn-observation-alpine-a-preserver');uiNotice=(p.captured?'Observation affichée exportée · état actuel non confirmé.':'Octets observés exportés · préservation uniquement.')+(!p.complete?' Métadonnées incomplètes.':'');}else uiNotice='Observation indisponible · actualise les carnets.';});return;}
  if(b===fileConfirm){const file=pendingFile,stage=archiveStage.value;if(!file||stage!=='dent'&&stage!=='massif')return;pendingFile=null;fileInput.value='';launchTitle(async()=>{if(!file.size||file.size>ARCHIVE_SEALED_MAX_BYTES){uiNotice='Fichier vide ou trop volumineux. Conserve l’original.';return;}const bytes=new Uint8Array(await file.arrayBuffer());if(bytes.byteLength!==file.size||!ports.title()){uiNotice='Lecture incomplète · conserve l’original.';return;}const r=await app.archiveFile(bytes,stage,true);listed=app.snapshot().entries;uiNotice=r?'Fichier original préservé · '+r.byteLength+' octets. Aucun carnet jouable créé.':'Préservation non confirmée · conserve l’original.';});return;}
  const action=b.dataset.alpineAction;
  if(action==='toggle-resume'){touched=true;expanded=!expanded;render();}else if(action==='refresh')refreshRows();else if(action==='retry-j6')launchTitle(async()=>{const ok=await app.retryJ6();listed=app.snapshot().entries;uiNotice=ok?'Modèles Mezzanine disponibles.':'Modèles Mezzanine indisponibles · carnets conservés.';});
 });
 fileInput.addEventListener('change',()=>{if(managerReading){fileInput.value='';return;}pendingFile=fileInput.files?.[0]??null;uiNotice='';render();});archiveStage.addEventListener('change',render);
 function namedButton(event:Event){return event.target instanceof Element?event.target.closest<HTMLButtonElement>('button[data-alpine-action]'):null;}
 function nativeCommandDefault(event:Event){
  if(alpineTabDefault(event,overlay)||alpineHudScrollDefault(event,overlay))return true;
  if(journalOpen&&event.target instanceof Node&&journalPanel.contains(event.target)&&['touchmove','pointermove','wheel','touchstart','touchend'].includes(event.type))return true;
  const b=namedButton(event);if(journalOpen&&event instanceof KeyboardEvent&&event.key==='Tab'&&event.target instanceof Node&&journalPanel.contains(event.target))return true;
  if(journalOpen&&alpineJournalSelection(journalMaps,b))return alpineNativeCommandDefault({type:event.type,...(event instanceof KeyboardEvent?{key:event.key,repeat:event.repeat}:{})},'field-journal-close');
  return !!b&&!b.hidden&&!b.disabled&&!overlay.hidden&&overlay.contains(b)&&alpineNativeCommandDefault({type:event.type,...(event instanceof KeyboardEvent?{key:event.key,repeat:event.repeat}:{})},b.dataset.alpineAction);
 }
 function input(event:Event){
  if(overlay.hidden)return;const b=namedButton(event),action=b?.dataset.alpineAction,state=app.snapshot();
  if(journalOpen){if(event instanceof KeyboardEvent&&event.type==='keydown'&&!event.repeat&&event.key==='Escape')dispatch('field-journal-close');else if(event.type==='click'&&!b?.disabled){if(action==='field-journal-close')dispatch(action);else if(action==='field-journal-select')selectAlpineJournalMark(journalMaps,b);}return;}
  if(repairConfirm||capeDraft||campMode){
   if(event instanceof KeyboardEvent&&event.type==='keydown'&&!event.repeat){const k=event.key.toLowerCase();if(k==='escape'){cancelField();return;}if(['z','q','s','d','w','a','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){cancelField();return;}}
   if(campMode&&event instanceof PointerEvent){const canvas=event.target instanceof HTMLCanvasElement&&event.target.id==='scene';
    if(event.type==='pointerdown'){if(canvas&&event.isPrimary&&event.button===0&&!launching){invalidateAim();campPress={id:event.pointerId,x:event.clientX,y:event.clientY};render();}else campPress=null;}
    else if(event.type==='pointermove'&&campPress&&(campPress.id!==event.pointerId||Math.hypot(event.clientX-campPress.x,event.clientY-campPress.y)>=8))campPress=null;
    else if(event.type==='pointerup'){const press=campPress;campPress=null;if(!launching&&canvas&&press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)<8)aimCamp(event.clientX,event.clientY);}
    else if(event.type==='pointercancel'||event.type==='lostpointercapture')campPress=null;
   }
   if(event.type==='click'&&action&&b&&!b.hidden&&!b.disabled&&overlay.contains(b))dispatch(action);return;
  }
  if(event instanceof KeyboardEvent){
   const k=event.key.toLowerCase();if(event.type==='keyup')keys.delete(k);
   else if(event.type==='keydown'&&state.phase==='active'){
    if(!event.repeat&&!state.paused&&['z','q','s','d','w','a','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k))keys.add(k);
    if(!event.repeat&&k==='e')dispatch('act');if(!event.repeat&&k==='escape')dispatch('pause');
   }
  }else if(event instanceof PointerEvent){
   touch.handle(event);
  }
  if(event.type==='click'&&action&&b&&!b.disabled&&!b.hidden&&overlay.contains(b)&&!['up','down','left','right'].includes(action))dispatch(action);
 }
 function ordinaryFrame(){
  if(app.blocksOrdinary())return;const now=performance.now();if(now-lastOrdinary<200)return;lastOrdinary=now;
  const title=ports.title();if(!managed&&title&&!titleWas)refreshRows();titleWas=title;render();
 }
 function frame(dt:number){
  titleWas=false;const state=app.snapshot();
  if(state.phase==='active'&&!launching&&!state.paused&&!journalOpen&&!campMode&&!repairConfirm&&!capeDraft&&!document.hidden){const {helm,dir,sprint}=alpineMovement(keys,pointers,ports.viewAngle(),touch.vector());if(!app.step(dt,helm,dir,sprint)&&app.snapshot().phase==='recovery')clearControls();}
  render();
 }
 function suspend(){journalOpen=false;clearField();clearControls();app.suspend();render();}
 function pagehide(){pendingCopy=null;endCopyReservation();pendingFile=null;fileInput.value='';clearField();clearControls();journalOpen=false;app.pagehide();render();}
 function invalidateViewport(){clearControls();if(campMode||repairConfirm||capeDraft)clearField();render();}
 window.addEventListener('resize',invalidateViewport);
 function dispose(){window.removeEventListener('resize',invalidateViewport);pagehide();shell.dispose();}
 render();
 return Object.freeze({titleCatalogue,ordinaryFrame,frame,input,suspend,nativeCommandDefault,pagehide,dispose,finishBorrowed:app.finishBorrowed,returnBorrowed:async (owner:Parameters<typeof app.returnBorrowed>[0])=>{if(launching)return false;launching=true;clearControls();try{const result=await app.returnBorrowed(owner);return result;}finally{launching=false;render();}},blocksOrdinary:app.blocksOrdinary,ownsFrame:app.ownsFrame});
}
