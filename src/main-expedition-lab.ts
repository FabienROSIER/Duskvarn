import {massifThermalReading,type MassifColdBand} from './massif-thermal-reading.ts';
import type {MassifOwner,MassifModelGate} from './expedition-massif-owner.ts';
import {chantierView} from './massif-chantier-app.ts';
import {massifFieldControls,massifCampDraft,massifDraftKey} from './massif-app-camp.ts';
import './massif-app-hud.css';
import {nativeMassifPassage,presentationNativeMassif} from './expedition-massif.ts';
import {saveExpedition as saveMassifSource} from './expedition-save.ts';
import type {DentOwner} from './expedition-dent-owner.ts';
import {createExpeditionStage,openExpeditionStage,activateStageMoulin,type ExpeditionStage} from './expedition-staging.ts';
import {mountExpeditionForApp,type ExpeditionAppMount} from './expedition-app-mount.ts';
import {createExpeditionIndexedDriver,makeExpeditionRepository,readExpeditionCopies} from './expedition-store.ts';
import {stepExpeditionSession} from './expedition-session.ts';
import {saveExpedition} from './expedition-save.ts';
import {moulinView,moulinInstallBlocker,chargeMoulin,setMoulinEnabled,takeMoulinPlanks} from './moulin.ts';
import {clochesQuayStatusHint} from './quai-cloches-blender.ts';
import {canotAssetBarrier,canotEmbarkBarrier,canotRestorePolicy} from './canot-display.ts';
import {cableCommandBlocked,heavyCableCommandBlocked,cableBuildBlocked,cableTransitBlocked} from './cable-model-guard.ts';
import {atelierAssetBarrier} from './ateliers-display.ts';
import {constructionAssetBarrier,productionAssetBarrier,roofAssetBarrier} from './construction-display.ts';
import {feedbackDuration,rememberFeedback,type FeedbackEntry} from './feedback-window.ts';
import {clochesSession,readClochesSession,saveClochesSession,stepClochesSession,interactClochesSession,presentationCloches,clochesBarHint,nomsExcursion,clochesPassageDisponible,type ClochesSession} from './cloches-session.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {bindTouchAction} from './action-tactile.ts';
import {emptySlot,slotWriter,type SlotBytes} from './carnet-ecriture.ts';
import {reefBlocksDirectRoute,reefShelter} from './navigation.ts';
import {download,gameTime,ids,newerCarnetMessage,readCarnet,saveKey,setupCarnets,type CarnetImport} from './carnets-accueil.ts';
import './style.css';
import './marine.css';
import './hud.css';
import './atelier.css';
import {sampleMotion,type MotionPose} from './presentation.ts';
import {shapeTouchStick} from './touch-stick.ts';
import {RAIN_WATCH_LABEL,WATCH_MULTIPLIER,watchAvailability,watchSnapshot,watchStop,type WatchMode} from './veille.ts';
import {firstChoiceShelterId} from './toit-modele.ts';
import {buildHelp} from './construction-aide.ts';
import {impactLabel,makeCombatImpact} from './combat-impact.ts';
import {bindOrbitDrag} from './camera-glisse.ts';
import {bindBuildTap} from './construction-tap.ts';
import {bearing,screenOctant,steleBehindRefuge,createHudFrameStamp} from './hud-directions.ts';
import {DEFAULT_MIX,readMix,saveMix,type Mix} from './settings.ts';
import {mapSheet} from './carnet.ts';
import {setupChart} from './carte-ui.ts';
import {makeRenderer} from './render-expedition-lab.ts';
import {lisiereAssetBarrier,patelleAssetBarrier,fendAssetBarrier,vestigesAssetBarrier,refugeAssetBarrier} from './lisiere-display.ts';
import {createSoundscape,swingCue,worldCue,type SoundId} from './audio.ts';
import {harvestGesture} from "./hero-action.ts";
import {axeUnavailable,type AxeUse} from './axe-display.ts';
import type {HeroStatus} from './hero-strict-slot.ts';
import {carreletAssetBlocked,carreletHeldBarrier,type CarreletAction} from './carrelet-display.ts';
import {quayRivageBlocked,nearReturnQuay as nearNativeReturnQuay} from './quai-rivage-display.ts';
import {detailFixationCaisson,siteCite} from './cite.ts';
import {aiguillesService} from './aiguilles.ts';
import {aideOuvrageGoulet,annulerFixation,fixerCaisson,islandToWorld,islandToLocal,surLeChantierCite,bifurcationHalle} from './world.ts';
import {WINCH_HAUL,WINCH_SECONDS,WALL_CHARGE_CONFIRMED,CRATE_LIMIT,crateResources,crateTotal,transferCrate,withdrawCrate,manage,pontonModelBlocker,wallBraceBlocker,scierieCrateWood,jobs,production,salvageText,buildingNames,stock,recipes,assemble,recipeState,workshopNear,joinWall,costs,costText,toolsCost,act,reach,attack,nearbyCharge,chargeWallCover,atSea,boatPose,choosePassage,passagePreview,navigationUnlocked,morningSteleNearby,sailclothNearby,voyageStatus,quayShelterAdvice,useCable,worldCableGuidance,worldCableStatus,worldCableRoute,worldCarreletStatus,useCarrelet,canLiftQuayCounterweight,counterweightCarryTip,eatCarreletFish,releaseCarreletFish,carreletFishBlocker,CARRELET_FISH_HEAL,REFUGE_COVER_RADIUS,firstStormCold,firstNightPreparation,thermalCare,homeColdRefuge,shoalColdHalt,worldHeight,worldPatelleSite,patelleNear,constructionFromCable,constructionCrateText,canPlace,choose,sailRoofPreparation,settledCampContext,context,footInteraction,footActionReady,craft,dist,eat,heightAt,isDarkening,isNight,isWet,newWorld,objective,OPEN_QUAY_CAP,readyPlanksNearby,place,futureCarnet,restore,serialize,step,underLee,shoalWindShelter,warmth,type Build,type P,type State} from './world.ts';

import {chalkSite,chalkAvailable,chalkVisible,canDrawChalk,canEraseChalk,drawChalk,eraseChalk,alignChalk} from './arpenteur.ts';
import {constructionGround} from './world.ts';
import {ferrureAssetBarrier,foursAssetBarrier,forgeSites,forgeView,forgeAction,useForge,forgeWarmth,ferrureStock,ferrureWallIds,forgeLearned,ferrureSupports,canPlaceFerrure,placeFerrure,manageClochesSession} from './fours.ts';
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.getElementById(s) as T;
const massifLab=import.meta.env.MODE==='expedition-massif-lab';
const chantierLab=massifLab&&new URLSearchParams(location.search).get('chantier-lab')==='1';
const dentLab=import.meta.env.MODE==='expedition-dent-lab'||massifLab;
const expeditionLab=import.meta.env.MODE==='expedition-v11-lab'||dentLab;
const expeditionRepo=expeditionLab?makeExpeditionRepository(createExpeditionIndexedDriver()):null;
let expeditionMount:ExpeditionAppMount|null=null,expeditionStage:ExpeditionStage|null=null,expeditionEpoch=0,expeditionLeaving=false;
let dentOwner:DentOwner|null=null,dentScene:Awaited<ReturnType<NonNullable<ReturnType<typeof makeRenderer>['prepareDent']>>>|null=null;
type DentRuntime=ReturnType<typeof import('./dent-app-runtime.ts').makeDentRuntime>;
let dentApi:Promise<DentRuntime>|undefined,dentRuntime:DentRuntime|undefined;
function loadDent(){
 if(!dentLab)throw Error('Dent réservé au laboratoire.');
 return dentApi??=import('./dent-app-runtime.ts').then(({makeDentRuntime})=>dentRuntime=makeDentRuntime()).catch(error=>{dentApi=undefined;throw error;});
}
let massifOwner:MassifOwner|null=null,massifScene:Awaited<ReturnType<NonNullable<ReturnType<typeof makeRenderer>['prepareMassif']>>>|null=null;
type MassifRuntime=ReturnType<typeof import('./massif-app-runtime.ts').makeMassifRuntime>;
let massifApi:Promise<MassifRuntime>|undefined;
function loadMassif(){if(!massifLab)throw Error('Massif réservé au laboratoire.');return massifApi??=import('./massif-app-runtime.ts').then(({makeMassifRuntime})=>makeMassifRuntime(chantierLab)).catch(e=>{massifApi=undefined;throw e;});}
const activeNativeOwner=()=>massifOwner??dentOwner;
const activeDentSource=()=>expeditionMount??expeditionStage;
const massifTrip=()=>massifLab&&massifOwner?presentationNativeMassif(massifOwner.session):null;
const dentTrip=()=>dentLab&&activeNativeOwner()&&dentRuntime&&!massifTrip()?dentRuntime.presentation(activeNativeOwner()!.session):null;
const alpineTrip=()=>massifTrip()??dentTrip();
const atDentPass=()=>dentLab&&!!(activeNativeOwner()??activeDentSource())&&!!dentRuntime?.passage((activeNativeOwner()??activeDentSource())!.session);
const atMassifPass=()=>massifLab&&!!activeNativeOwner()&&nativeMassifPassage(activeNativeOwner()!.session);
function releaseMassifScene(){massifScene=null;scene.releaseMassif?.();}
function massifBlocked(){return !!massifTrip()&&(!massifScene?.ready()||!heroReady());}
function massifGate(prepared:NonNullable<typeof massifScene>,copy:import('./expedition-session.ts').ExpeditionSession):MassifModelGate{
 return {status:()=>prepared.status(),request:()=>prepared.prepareSession(copy,true),dent:{status:()=>dentScene?.status()??{seed:copy.cloches.world.seed,model:'indisponible'}},ordinaryReady:()=>heroReady()&&!canotBlocked()&&!carreletHeldBlocked()&&!lisiereBlocked()&&!constructionBlocked()&&!cableTransitBarrier(),pontonReady:dentPontonReady};
}

function releaseDentScene(){dentScene=null;scene.releaseDent?.();}

const canvas=$<HTMLCanvasElement>('scene');
const combatImpact=makeCombatImpact($('combat-impact'),canvas);
const seedBox=$<HTMLInputElement>('seed');
const slots=$<HTMLSelectElement>('slots');
const book=$<HTMLDialogElement>('workshop');
let chantierDialog:HTMLDialogElement|null=null;
const intro=$('intro'), openingView=$('opening-view'), menu=$('pause-panel'),choices=$('choice-panel'),construction=$('build-panel');
const surveyPanel=$('survey-panel'),surveyOpen=$<HTMLButtonElement>('survey-open'),surveyAlign=$<HTMLButtonElement>('survey-align'),chalkDraw=$<HTMLButtonElement>('chalk-draw'),chalkErase=$<HTMLButtonElement>('chalk-erase'),buildTool=$<HTMLButtonElement>('build');
let surveying=false,explicitAlignment=false,useMetalFeet=false,ferrurePreviewValid=false,lastFerrureKey="";
const ferrureButton=$<HTMLButtonElement>('ferrure-toggle');
$('choice-haul').textContent=`Dans ${WINCH_SECONDS} s : ${WINCH_HAUL.bois} bois, ${WINCH_HAUL.pierre} pierres et ${WINCH_HAUL.fibre} fibres`;
const map=$('map-panel'), mapButton=$<HTMLButtonElement>('map-open'), mapClose=$('map-close');
const cableMap=$<HTMLButtonElement>('cable-map');
let mapReturn:HTMLButtonElement|null=null;
const watchButton=$<HTMLButtonElement>('watch'),quayLift=$<HTMLButtonElement>('quay-lift'),quaySail=$<HTMLButtonElement>('quay-sail');
let watching:WatchMode|null=null;
const drawMap=setupChart(map);
const voyageBar=$('voyage-bar'), voyageInfo=$('voyage-info'), voyageExpand=$('voyage-expand');
const routePicks=$('route-picks'),voyageEstimate=$('voyage-estimate'),voyageCargo=$('voyage-cargo');
let routeExpanded=false;
voyageExpand.addEventListener('click',()=>{if(!blocked()&&!mode&&!voyageExpand.hidden){routeExpanded=true;hud();$('sail-wide').focus({preventScroll:true});}});
const cablePanel=$('cable-panel'),cableStatusLabel=$('cable-status');
const cableButtons=[...cablePanel.querySelectorAll<HTMLButtonElement>('[data-cable]')];
const cableAll=$<HTMLButtonElement>('cable-all');
const heavyAction=document.createElement('button');
heavyAction.id='cable-heavy';heavyAction.type='button';heavyAction.hidden=true;
cablePanel.querySelector('.cable-actions')!.append(heavyAction);
type CarreletStatus=ReturnType<typeof worldCarreletStatus>;
let heavyKind:Parameters<typeof useCarrelet>[1]|null=null;
heavyAction.addEventListener('click',()=>{
  if(heavyAction.hidden||heavyAction.disabled||!heavyKind||blocked()||mode)return;
  performCarrelet(heavyKind);
});
function cableAssetsReady(){const d=canvas.dataset;return d.cableSeed===String(s.seed)&&d.stationsCable==='blender'&&d.bacCable==='blender'&&d.tetherCable==='blender';}
function cableAssetsFailed(){return canvas.dataset.stationsCable==='indisponible'||canvas.dataset.bacCable==='indisponible'||canvas.dataset.tetherCable==='indisponible';}
function cableModelMessage(){return cableAssetsFailed()?'Câble, stations ou bac indisponibles · Pause → Recharger les modèles 3D.':'Câble, stations et bac Blender en chargement · attends avant la manœuvre.';}
function cableWeightTransit(){return cableTransitBlocked(s,true,!!session.excursion||!!alpineTrip(),carreletAssets().weight);}
function cableTransitBarrier(){return started&&cableTransitBlocked(s,cableAssetsReady(),!!session.excursion||!!alpineTrip(),carreletAssets().weight);}
function cableTransitFailed(){return cableAssetsFailed()||cableWeightTransit()&&canvas.dataset.contrepoidsModele==='indisponible';}
function cableTransitMessage(){return cableWeightTransit()?(canvas.dataset.contrepoidsModele==='indisponible'?'Contrepoids Blender indisponible · Pause → Recharger les modèles 3D.':'Contrepoids Blender en chargement avant de reprendre la descente.') : cableModelMessage();}
function performCarrelet(action:Parameters<typeof useCarrelet>[1]){
  if(alpineTrip())return;
  if(!allowCarrelet(action))return;
  if(heavyCableCommandBlocked(s,cableAssetsReady(),action)){feedback(cableModelMessage(),false);return;}
  const r=useCarrelet(s,action);
  if(r.ok)scene.gesture(s,action==='lift'?'pickup':'use');
  outcome(r,action==='dispatch'?'cable-depart':action==='brake'?'cable-frein':'outil');
}
type CableControl=Parameters<typeof useCable>[1]['kind'];
function idleCableReceiver(controls:ReturnType<typeof worldCableStatus>|null){
  return controls?.station==='receiver'&&!controls.installed&&!controls.actions.length;
}
function untouchedCableReceiver(controls:ReturnType<typeof worldCableStatus>|null){
  return idleCableReceiver(controls)&&!s.shoalReserveSeen&&controls?.reserve===s.shoal.reserve.max;
}
function drawCablePanel(carrelet:CarreletStatus,atEmbarkation:boolean){
  const controls=!blocked()&&!mode?worldCableStatus(s):null;
  const haul=controls?.station?carrelet?.haul:null;
  const pointlessRepair=!!controls&&!controls.installed&&controls.reserve===0&&!controls.actions.includes('rig');
  // Un récepteur inerte ne suggère pas la réserve tant qu’elle n’a été ni repérée ni entamée.
  const idleReceiver=idleCableReceiver(controls)&&(!atEmbarkation||untouchedCableReceiver(controls));
  // Un bac entièrement revenu n'a plus de panneau utile lorsque le dernier lot est pris,
  // sauf s'il sert encore au contrepoids (action haute ou trajet en cours).
  const idleExhaustedCable=controls?.phase==='pret'&&controls.reserve===0&&!controls.actions.length&&!carrelet?.ownsCable;
  heavyKind=haul?.action??null;
  heavyAction.hidden=!haul;const modelReason=haul?carreletReason(haul.action):'';heavyAction.disabled=!!haul?.disabled||!!modelReason||!!haul&&heavyCableCommandBlocked(s,cableAssetsReady(),haul.action);
  if(haul&&heavyAction.textContent!==haul.label)heavyAction.textContent=haul.label;
  cablePanel.hidden=!controls?.station||(!haul&&(pointlessRepair||idleReceiver||idleExhaustedCable));
  if(!controls?.station||cablePanel.hidden)return controls;
  const unavailable=!cableAssetsReady()&&(!!haul||controls.actions.length>0);
  const message=haul?.disabled?'Il manque une corde tressée. Tu peux aussi porter le bloc.':modelReason?modelReason:unavailable?cableModelMessage():
    haul?.action==='dispatch'?'Le bloc peut descendre sans les pierres.':
    carrelet?.phase==='received'?'Le contrepoids t’attend dans le bac.':
    carrelet?.phase==='descending'?(carrelet.braked?'Contrepoids au frein.':'Le contrepoids descend.'):
    carrelet?.returning?'Le bac remonte à vide.':controls.message;
  if(cableStatusLabel.textContent!==message)cableStatusLabel.textContent=message;
  const fromSource=controls.station==='source';
  const allText=fromSource?'Descendre '+controls.maxDispatch+' pierres':'Envoyer tout ('+controls.maxDispatch+')';
  if(cableAll.textContent!==allText)cableAll.textContent=allText;
  const oneText=fromSource?'Descendre 1 pierre':controls.maxDispatch>1?
    'Envoyer 1 · laisser '+(controls.maxDispatch-1)+' en haut':'Envoyer 1 pierre';
  const one=$('cable-one');
  if(one.textContent!==oneText)one.textContent=oneText;
  for(const button of cableButtons){
    const kind=button.dataset.cable as CableControl;
    button.disabled=cableCommandBlocked(s,cableAssetsReady(),kind);
    button.hidden=!controls.actions.includes(kind)||(button===cableAll&&controls.maxDispatch<2)||(!!haul&&kind==='dispatch');
  }
  if(document.activeElement instanceof HTMLButtonElement&&cableButtons.includes(document.activeElement)&&document.activeElement.hidden){
    const replacement=[heavyAction,...cableButtons].find(b=>!b.hidden&&!b.disabled);
    if(replacement)replacement.focus({preventScroll:true});
  }
  return controls;
}
cablePanel.addEventListener('click',event=>{
  const button=(event.target as HTMLElement|null)?.closest<HTMLButtonElement>('[data-cable]');
  if(!button||button.hidden||blocked()||mode)return;
  const kind=button.dataset.cable as CableControl;
  if(cableCommandBlocked(s,cableAssetsReady(),kind)){feedback(cableModelMessage(),false);return;}
  const r=useCable(s,kind==='dispatch'?{kind,amount:button===cableAll?worldCableStatus(s).maxDispatch:1}:{kind});
  if(r.ok)scene.gesture(s,kind==='collect'?'pickup':'use');
  outcome(r,kind==='collect'?'caisse':kind==='brake'?'cable-frein':kind==='dispatch'||kind==='resume'?'cable-depart':'outil');
});
const note=$('notice'), hint=$('hint'), combatCover=$('combat-cover'), introNote=$('intro-feedback'),pauseNote=$('pause-feedback');
// Keep the same live feedback element and reading timer. Only its local
// portrait slot follows the real HUD, including wrapped inventory/safe areas.
const halleNoticeMedia=matchMedia('(orientation:portrait) and (max-width:589px) and (min-height:451px) and (max-height:680px)');
const halleHud=$('hud'),halleCameras=document.querySelector<HTMLElement>('.cameras')!;
function measureHalleNotice(){
  if(!document.body.classList.contains('halle-notice')||!halleNoticeMedia.matches){note.removeAttribute('tabindex');return;}
  const top=Math.ceil(halleHud.getBoundingClientRect().bottom)+5;
  const camera=halleCameras.getBoundingClientRect(),canvas=$('scene').getBoundingClientRect();
  const avatar=Math.floor(canvas.top+canvas.height*.5-36);
  // Start with full safe width. If a tight inset leaves too little room above
  // camera controls, use their free left rail but never cover the avatar band.
  const wide=Math.min(avatar,camera.top-5)-top,narrow=avatar-top;
  const rail=wide<40&&narrow>wide+12;
  note.style.setProperty('--halle-notice-top',top+'px');
  note.style.setProperty('--halle-notice-space',Math.max(14,Math.floor(rail?narrow:wide))+'px');
  note.style.setProperty('--halle-notice-right',rail?Math.ceil(window.innerWidth-camera.left+5)+'px':'var(--edge-right)');
  if(!note.hidden&&note.scrollHeight>note.clientHeight+1)note.setAttribute('tabindex','0');else note.removeAttribute('tabindex');
}
const halleNoticeObserver=new ResizeObserver(measureHalleNotice);
halleNoticeObserver.observe(halleHud);halleNoticeObserver.observe(halleCameras);halleNoticeObserver.observe(note);
halleNoticeMedia.addEventListener('change',measureHalleNotice);
window.addEventListener('resize',measureHalleNotice);
function setHalleNotice(active:boolean){
  if(document.body.classList.contains('halle-notice')===active)return;
  document.body.classList.toggle('halle-notice',active);
  if(active)measureHalleNotice();
  else{
    note.removeAttribute('tabindex');
    for(const key of ['--halle-notice-top','--halle-notice-right','--halle-notice-space'])note.style.removeProperty(key);
  }
}
const marker=document.createElement('span');
marker.className='world-marker';marker.textContent='◆';marker.setAttribute('aria-hidden','true');marker.hidden=true;document.body.append(marker);
let objectivePoint:P|null=null, localCargo=false, localSchool=false;
const openCargoLabel='Ouvrir la caisse du quai';
const seedDefault=29039;
function chosenSeed():number|null{
  const seed=seedBox.value.trim()===''?seedDefault:Number(seedBox.value);
  return Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff?seed:null;
}
let postcard=newWorld(chosenSeed()??seedDefault), previewTimer=0;
let s=postcard, session=clochesSession(s), started=false, massifBuilding=false, massifColdBand:MassifColdBand='none', massifHadThermal=false, mode:Build|null=null, placement:P|null=null, angle=0, azimuth=0;
function setOutline(){
  const sheet=mapSheet(postcard,new Set());
  document.getElementById('opening-coast')?.setAttribute('d',sheet.coast);
  document.getElementById('opening-relief')?.setAttribute('d',sheet.contours.join(''));
  delete openingView.dataset.presented;
}
function redrawSeed(){
  window.clearTimeout(previewTimer);
  const seed=chosenSeed();
  if(!intro.hidden&&seed!==null&&seed!==postcard.seed){postcard=newWorld(seed);setOutline();}
}
const sounds=createSoundscape();
const hintStamp=createHudFrameStamp();
let slot='1',tick=0, hudTime=0, saveTime=0, noteTime=0, soundMuted=false;
let scene:ReturnType<typeof makeRenderer>;
const keys=new Set<string>();
let joy={x:0,z:0},joystickID=-1,lag=0;
const SIM_DT=1/60;
let previousMotion:MotionPose|undefined;
const motionPose=():MotionPose=>{
  if(massifLab){const v=massifTrip();if(v)return {x:v.player.x,z:v.player.z,a:v.player.a,zone:v.atSea?'massif-sea':'massif'};}
  if(dentLab){const v=dentTrip();if(v)return {x:v.player.x,z:v.player.z,a:v.player.a,zone:v.atSea?'dent-sea':'dent'};}
  const v=presentationCloches(session),p=v?.player??s.player;
  return {x:p.x,z:p.z,a:p.a,zone:v?(v.atSea?'cloches-sea':'cloches'):atSea(s)?'sea':s.region};
};
const storageKey=(n=slot)=>expeditionLab?'duskvarn-expedition-f1-unused-'+n:saveKey(n);

function getEntry(id=slot){
  if(expeditionLab)return null;
  try{return readCarnet(id,true);}catch{return null;}
}
const getSave=(id=slot)=>getEntry(id)?.state??null;
let writer=slotWriter(storageKey(),emptySlot());
const saveConflict=$('save-conflict');
function noteConflict(){
  if(saveConflict.hidden){
    saveConflict.hidden=false;
    if(menu.hidden)feedback('Ce carnet a changé ailleurs. Ta partie reste ici : ouvre Pause pour la conserver.',false);
  }
}
const validSnapshot=(raw:string)=>!!readClochesSession(raw);
let rotateSnapshot=validSnapshot;
function trackSlot(bytes:SlotBytes,canRotate=validSnapshot){
  writer=slotWriter(storageKey(),bytes);rotateSnapshot=canRotate;saveConflict.hidden=true;
}
let recentFeedback:FeedbackEntry[]=[];
const recentPanel=$<HTMLDetailsElement>('recent-feedback'),recentList=$('recent-feedback-list');
function drawRecentFeedback(){
  recentPanel.hidden=recentFeedback.length===0;
  recentList.replaceChildren(...recentFeedback.map(entry=>{
    const row=document.createElement('li');row.textContent=entry.text;
    row.dataset.tone=entry.ok?'ok':'warn';return row;
  }));
}
function feedback(why:string,ok=true){
  note.textContent=why;note.hidden=false;note.dataset.tone=ok?'ok':'warn';noteTime=performance.now()+feedbackDuration(why);
  if(started&&intro.hidden){
    recentFeedback=rememberFeedback(recentFeedback,why,ok);
    drawRecentFeedback();
  }
  const dialog=!intro.hidden?introNote:!menu.hidden?pauseNote:null;
  for(const n of [introNote,pauseNote])if(n){n.hidden=n!==dialog;n.textContent=n===dialog?why:'';n.dataset.tone=ok?'ok':'warn';}
}
let cablePreserveEntry=false;
function save(visible=false){
  if(!started)return false;
  if(canotBlocked()||boatResumeOwed){if(visible)feedback('Canot indisponible : carnet original conservé.',false);return false;}
  if(carreletHeldBlocked()){if(visible)feedback('Contrepoids en attente : le carnet original reste intact.',false);return false;}
  if(cablePreserveEntry&&cableTransitBarrier()){if(visible)feedback('Carnet original conservé · attends le modèle avant la sauvegarde.',false);return false;}
  cablePreserveEntry=false;
  if(expeditionLab){
    if(expeditionStage&&!expeditionLeaving){const ok=expeditionStage.save();if(visible||!ok)feedback(ok?'Copie de travail enregistrée.':'Copie de travail changée ailleurs.',ok);return ok;}
    const mounted=activeNativeOwner()||expeditionMount;if(!mounted||expeditionLeaving)return false;
    void mounted.save().then(ok=>{
      if(mounted!==(activeNativeOwner()||expeditionMount)||expeditionLeaving)return;
      if(ok){saveConflict.hidden=true;if(visible)feedback('Copie v11 enregistrée.');}
      else{noteConflict();feedback('Copie v11 non enregistrée. Exporte la progression ouverte.',false);}
    });
    return true; // enqueued only; visible success waits for actual commit
  }
  try {
    if(!writer.write(localStorage,saveClochesSession(session),rotateSnapshot)){noteConflict();return false;}
    rotateSnapshot=validSnapshot;
    if(visible)feedback('Partie enregistrée dans l’emplacement '+slot+'.');
    return true;
  }catch{if(visible)feedback('Sauvegarde locale impossible. Exporte la partie pour la conserver.',false);return false;}
}
function canLeaveSlot(){
  if(canotBlocked()||boatResumeOwed)return true; // reprise gelée : aucun changement de simulation à enregistrer
  // Ce gel ne peut survenir qu’à la reprise d’une charge déjà portée : aucun geste ni pas du monde n'a eu lieu.
  if(carreletHeldBlocked())return true;
  if(cablePreserveEntry&&cableTransitBarrier())return true;
  if(!expeditionLab&&save())return true;
  feedback('Ta partie reste ouverte. Exporte-la ou copie-la dans un carnet libre avant de quitter cet emplacement.',false);
  return false;
}
function stopMovement(){keys.clear();joy={x:0,z:0};joystickID=-1;knob.style.transform='';}
function lockControls(){combatImpact.clear();stopOrbit();stopBuildTap();stopMovement();tick=0;hintStamp.reset();lag=0;previousMotion=undefined;}
let followingColdHalt=false,boatResumeOwed=false,boatSavePending=false;
function heroReady(){return canvas.dataset.hero==='blender';}
function axeStatus():HeroStatus{
  const value=canvas.dataset.axeModel;
  return value==='blender'||value==='indisponible'||value==='chargement'?value:'attente';
}
function axeReason(use:AxeUse){return axeUnavailable(s,use,axeStatus())?(axeStatus()==='indisponible'?'Hache 3D indisponible · Pause pour recharger.':'Hache 3D en chargement.'):'';}
function allowAxe(use:AxeUse){const why=axeReason(use);if(!why)return true;feedback(why,false);hud();return false;}
function axeWarning(){
  const el=$('axe-model-warning'),visible=started&&!session.excursion&&!atSea(s)&&s.axe&&axeStatus()!=='blender';
  const message=axeStatus()==='indisponible'?'Hache indisponible · Pause pour recharger.':'Hache en chargement · coupe et frappe suspendues.';
  if(visible&&el.textContent!==message)el.textContent=message;
  el.hidden=!visible;
}
function refreshAxeBook(){
  if(!book.open)return;
  for(const item of recipes){const button=book.querySelector<HTMLButtonElement>('[data-recipe="'+item.id+'"]');if(!button)continue;
    if(!['axe','planche','lame','axe2'].includes(item.id))continue;
    const why=recipeState(s,item).why||axeReason({kind:'recipe',id:item.id});button.disabled=!!why;button.textContent=why||'Fabriquer';
  }
}

function heroEntry(){
  const ready=heroReady(),failed=canvas.dataset.hero==='indisponible';
  const old=getEntry(),needsAxe=ready&&!!old?.state?.axe&&!old.session?.excursion&&!atSea(old.state);
  const waitAxe=needsAxe&&['attente','chargement'].includes(axeStatus()),failedAxe=needsAxe&&axeStatus()==='indisponible';
  ($<HTMLButtonElement>('start')).disabled=!ready;($<HTMLButtonElement>('continue')).disabled=!ready||waitAxe;
  const status=$('hero-entry-status');status.hidden=ready&&!waitAxe&&!failedAxe;
  const message=waitAxe?'Hache : chargement du modèle avant la reprise.':failedAxe?'Hache indisponible : réessaie ou reprends sans coupe ni frappe.':failed?'Naufragé : modèle indisponible. Réessaie le chargement ; les carnets restent intacts.':'Naufragé : chargement du modèle avant de jouer.';
  if(status.textContent!==message)status.textContent=message;
  const retry=$('hero-entry-retry');retry.hidden=!failed&&!failedAxe;retry.textContent=failedAxe?'Réessayer la hache':'Réessayer le Naufragé';
  for(const button of document.querySelectorAll<HTMLButtonElement>('[data-hero-resume]'))button.disabled=!ready;
}
$('hero-entry-retry').onclick=()=>scene.retryModels();
canvas.addEventListener('hero-model-status',heroEntry);
canvas.addEventListener('axe-model-status',()=>{if(!intro.hidden)heroEntry();else if(started){axeWarning();refreshAxeBook();hud();if(!menu.hidden)modelStatus();}});
function finishBoatRestore(){if(boatSavePending&&!canotBlocked()&&!boatResumeOwed&&menu.hidden&&!(cablePreserveEntry&&cableTransitBarrier())){boatSavePending=false;save();}}
function begin(w:State,bytes:SlotBytes=emptySlot(),qualified?:ClochesSession|null,canRotate=validSnapshot){
  if(!heroReady()){feedback('Attends le vrai modèle du Naufragé avant de reprendre.',false);return false;}
  trackSlot(bytes,canRotate);
  recentFeedback=[];recentPanel.open=false;drawRecentFeedback();
  watching=null;routeExpanded=false;followingColdHalt=false;
  s=w;session=qualified??clochesSession(w);lastFerrureKey="";started=true;scene.invalidateCableSnapshot(s);cablePreserveEntry=cableTransitBarrier();intro.hidden=true;menu.hidden=true;choices.hidden=true;map.hidden=true;closeSurvey();cancelBuild();
  boatResumeOwed=false;boatSavePending=canotAssetBarrier(session,canotReady());
  document.body.classList.add('in-game');lockControls();hud();if(!expeditionLab)save();return true;
}
function creatureBlocked(){
  if(!started||alpineTrip())return null;
  return lisiereAssetBarrier(s,canvas.dataset.lisiere==='blender',!!session.excursion)?'lisiere':fendAssetBarrier(s,canvas.dataset.fendSel==='blender',!!session.excursion)?'fend':vestigesAssetBarrier(s,canvas.dataset.vestiges==='blender',!!session.excursion)?'ruines':refugeAssetBarrier(s,canvas.dataset.refugeRoche==='blender',!!session.excursion)?'refuge':patelleAssetBarrier(s,canvas.dataset.patelleModele==='blender',canvas.dataset.creteVestige==='blender',!!session.excursion);
}
function lisiereBlocked(){return !!creatureBlocked();}
function boisBlocked(){
  return started&&constructionAssetBarrier(s,canvas.dataset.constructionBois==='blender',!!session.excursion,(canvas.dataset.mur==='blender'||canvas.dataset.mur==='rivage'));
}
function ateliersBlocked(onlyFailure=false){
  const valid=(status:string|undefined)=>onlyFailure?status!=='indisponible':status==='blender';
  return started&&atelierAssetBarrier(s,{bench:valid(canvas.dataset.bench),pack:valid(canvas.dataset.ateliers),casier:valid(canvas.dataset.casier)},!!session.excursion);
}
function productionBlocked(onlyFailure=false){
  const valid=(status:string|undefined)=>onlyFailure?status!=='indisponible':status==='blender';
  return started&&productionAssetBarrier(s,{jardin:valid(canvas.dataset.potager),scierie:valid(canvas.dataset.scierie),feu:canvas.dataset.foyer==='rivage'||valid(canvas.dataset.foyer)},!!session.excursion);
}
function canotReady(){return canvas.dataset.canot==='blender';}
function canotBlocked(){return !!massifTrip()?massifBlocked():started&&canotAssetBarrier(session,canotReady());}
function roofsBlocked(onlyFailure=false){
  const valid=(status:string|undefined)=>onlyFailure?status!=='indisponible':status==='blender'||status==='rivage';
  return started&&roofAssetBarrier(s,{toit:valid(canvas.dataset.toit),voile:valid(canvas.dataset.voileRefuge)||canvas.dataset.rivage==='blender'},!!session.excursion);
}
function carreletAssets(){return {rack:canvas.dataset.carreletStructure==='blender',weight:canvas.dataset.contrepoidsModele==='blender'};}
function carreletHeldBlocked(){if(alpineTrip())return false;return started&&carreletHeldBarrier(s,carreletAssets().weight,!!session.excursion);}
function carreletReason(action:CarreletAction){
  if(!carreletAssetBlocked(s,action,carreletAssets()))return '';
  const rackFailure=canvas.dataset.carreletStructure==='indisponible'&&carreletAssetBlocked(s,action,{rack:false,weight:true});
  const blockFailure=canvas.dataset.contrepoidsModele==='indisponible'&&carreletAssetBlocked(s,action,{rack:true,weight:false});
  return rackFailure||blockFailure?'Modèle du carrelet ou du bloc indisponible · Pause pour recharger.':'Modèle du carrelet ou du bloc en chargement.';
}
function allowCarrelet(action:CarreletAction){const why=carreletReason(action);if(!why)return true;feedback(why,false);hud();return false;}
function refreshCarreletFish(){const button=document.getElementById('carrelet-release') as HTMLButtonElement|null;if(!button)return;
  const near=!!worldCarreletStatus(s)?.atLever,why=near?carreletReason('release-fish'):'';
  button.disabled=!near||!!why;button.textContent=why||(near?'Relâcher au carrelet':'Relâche au levier');
}
canvas.addEventListener('carrelet-model-status',()=>{if(started){refreshCarreletFish();hintStamp.reset();guardLisiere();finishBoatRestore();hud();if(!menu.hidden)modelStatus();}});
function forgeModelBlocked(){return started&&foursAssetBarrier(session,canvas.dataset.foursModele==='blender');}
function metalBlocked(){return started&&ferrureAssetBarrier(session,canvas.dataset.ferrureModele==='blender');}
function quayReady(){return canvas.dataset.quaiRivage==='blender'&&canvas.dataset.quaiRivageSeed===String(s.seed);}
function quayReason(gesture:string){
  if(!quayRivageBlocked(s,gesture,quayReady(),!!session.excursion))return '';
  return canvas.dataset.quaiRivage==='indisponible'?'Quai 3D indisponible · Pause pour recharger.':'Quai 3D en chargement.';
}
function allowQuay(gesture:string){const why=quayReason(gesture);if(!why)return true;feedback(why,false);hud();return false;}
function nearReturnQuay(v=voyageStatus(s)){return !session.excursion&&nearNativeReturnQuay(s,v);}
canvas.addEventListener('quay-model-status',()=>{if(started){hud();if(!menu.hidden)modelStatus();}});
function constructionBlocked(){if(alpineTrip())return false;return boisBlocked()||ateliersBlocked()||productionBlocked()||roofsBlocked()||forgeModelBlocked()||metalBlocked();}
function buildModelStatus(kind:Build){
  const d=canvas.dataset;
  if(kind==='porte')return d.constructionBois;
  if(kind==='mur'){const wall=d.mur==='rivage'?'blender':d.mur;return wall==='blender'&&useMetalFeet?d.ferrureModele:wall;}
  if(kind==='jardin')return d.potager;
  if(kind==='scierie')return d.scierie;
  if(kind==='feu')return d.foyer==='rivage'?'blender':d.foyer;
  if(kind==='toit')return d.toit==='rivage'?'blender':d.toit;
  if(kind==='casier')return d.casier;
  if(kind==='etabli')return s.atelier?.bench2?d.ateliers:d.bench;
  if(kind==='caillebotis')return d.ateliers;
  return 'blender';
}
const buildModelMessage=(kind:Build)=>buildModelStatus(kind)==='indisponible'?
  'Modèle 3D indisponible · réessaie depuis Pause.':'Modèle 3D en chargement · attends avant de construire.';
function constructionUnavailable(){
  return canvas.dataset.constructionBois==='indisponible'?'Modèle 3D indisponible · réessaie depuis Pause.':'Modèle 3D en chargement · attends avant de construire.';
}
function guardLisiere(){
  if(massifTrip()){
    const denied=massifBlocked();for(const id of ['lisiere-model-warning','construction-model-warning','carrelet-model-warning','cable-model-warning','canot-loading-notice','retry-construction','retry-canot','retry-lisiere'])$(id).hidden=true;
    const warning=$('canot-model-warning');warning.hidden=!denied;if(denied)warning.textContent='Massif : vrai modèle indisponible. Réessaie dans Pause ou retourne à l’accueil.';
    ($<HTMLButtonElement>('resume')).disabled=denied;boatResumeOwed=false;boatSavePending=false;
    if(denied&&menu.hidden){menu.hidden=false;lockControls();$('return-title').focus({preventScroll:true});}return denied;
  }

  const blocked=lisiereBlocked(),warning=$('lisiere-model-warning');
  const resume=$<HTMLButtonElement>('resume');
  const reason=creatureBlocked(),name=reason==='refuge'?'Refuge sous roche':reason==='ruines'?'Vestiges du Rivage':reason==='fend'?'Fend-Sel':reason==='patelle'?'Patelle':reason==='vestige'?'Pare-vent de la crête':'Bête de lisière';
  const unavailable=(reason==='refuge'?canvas.dataset.refugeRoche:reason==='ruines'?canvas.dataset.vestiges:reason==='fend'?canvas.dataset.fendSel:reason==='patelle'?canvas.dataset.patelleModele:reason==='vestige'?canvas.dataset.creteVestige:canvas.dataset.lisiere)==='indisponible';
  const msg=name+(unavailable?' : modèle indisponible. Partie en pause pour ta sécurité. Réessaie le chargement ou retourne à l’accueil.':' : chargement du modèle. Partie en pause. Reprends quand le modèle est prêt.');
  if(warning.hidden===blocked)warning.hidden=!blocked;
  if(blocked&&warning.textContent!==msg)warning.textContent=msg;
  const constructionBarrier=constructionBlocked(),constructionWarning=$('construction-model-warning');
  constructionWarning.hidden=!constructionBarrier;
  const failed=boisBlocked()&&(canvas.dataset.constructionBois==='indisponible'||canvas.dataset.mur==='indisponible')||ateliersBlocked(true)||productionBlocked(true)||roofsBlocked(true)||(forgeModelBlocked()&&canvas.dataset.foursModele==='indisponible')||(metalBlocked()&&canvas.dataset.ferrureModele==='indisponible');
    if(constructionBarrier)constructionWarning.textContent=forgeModelBlocked()?(failed?'Fours : modèle indisponible. Partie en pause pour éviter un obstacle invisible. Réessaie ou retourne à l’accueil.':'Fours : chargement du modèle. Partie en pause. Reprends quand le modèle est prêt.'):failed
    ?'Construction : modèle indisponible. Partie en pause pour éviter un obstacle invisible. Réessaie ou retourne à l’accueil.'
    :'Construction : chargement du modèle. Partie en pause. Reprends quand le modèle est prêt.';
  $('retry-construction').hidden=!failed;
  const boatBarrier=canotBlocked(),boatPolicy=canotRestorePolicy(boatBarrier,canvas.dataset.canot,!menu.hidden,boatResumeOwed);boatResumeOwed=boatPolicy.owed;
  const boatLoading=$('canot-loading-notice');boatLoading.hidden=!boatBarrier||boatPolicy.owed||!menu.hidden;
  const boatWarning=$('canot-model-warning');boatWarning.hidden=!boatBarrier;
  if(boatBarrier)boatWarning.textContent=canvas.dataset.canot==='indisponible'?'Canot : modèle indisponible. Partie en pause pour protéger le carnet. Réessaie ou retourne à l’accueil.':'Canot : chargement du modèle. Partie en pause ; reprends quand il est prêt.';
  $('retry-canot').hidden=!boatBarrier||canvas.dataset.canot!=='indisponible';
  const held=carreletHeldBlocked(),heldFailed=held&&canvas.dataset.contrepoidsModele==='indisponible',heldWarning=$('carrelet-model-warning');
  heldWarning.hidden=!held;
  if(held)heldWarning.textContent=heldFailed?'Contrepoids indisponible : portage en pause. Réessaie les modèles 3D ou retourne à l’accueil sans réécrire le carnet.':'Contrepoids : chargement du bloc avant de reprendre le portage.';
  const cableBarrier=cableTransitBarrier(),cableFailed=cableBarrier&&cableTransitFailed(),cableWarning=$('cable-model-warning');cableWarning.hidden=!cableBarrier;
  if(cableBarrier)cableWarning.textContent='Transit conservé · '+cableTransitMessage();
  resume.disabled=blocked||constructionBarrier||boatBarrier||held||cableBarrier;
  $('retry-lisiere').hidden=!blocked||!unavailable;
  if(!blocked&&!constructionBarrier&&!boatBarrier&&!held&&!boatPolicy.openPause&&!cableBarrier)return false;
  // Transient atelier loads still freeze simulation, but do not steal the menu on every successful restore.
  if(!blocked&&!boisBlocked()&&!failed&&!heldFailed&&!boatPolicy.openPause&&!cableFailed)return true;
  // Fusion des gardes : une panne ou Pause requise par une autre famille ne doit jamais être masquée.
  if(reason==='refuge'&&!unavailable&&!boisBlocked()&&!failed&&!boatBarrier&&!held&&!boatPolicy.openPause&&!cableBarrier){lag=0;previousMotion=undefined;return true;}
  // Respecter les autres dialogues ouverts ; la simulation et les actions restent bloquées.
  if(menu.hidden&&choices.hidden&&map.hidden&&!book.open&&!forgeDialog.open&&!finaleDialog.open){
    watching=null;closeSurvey();menu.hidden=false;lockControls();
    $('return-title').focus({preventScroll:true});
  }
  return true;
}
canvas.addEventListener('canot-model-status',()=>{if(started&&intro.hidden){guardLisiere();finishBoatRestore();hud();if(!menu.hidden)modelStatus();}});
function pause(){
  if(expeditionLeaving)return;
  if(!started||!choices.hidden||!map.hidden)return;
  if(!menu.hidden&&guardLisiere())return;
  if(!menu.hidden)boatResumeOwed=false;
  else if(canotBlocked())boatResumeOwed=true;
  watching=null;
  closeSurvey();menu.hidden=!menu.hidden;lockControls();
  if(!menu.hidden){modelStatus();save();$('resume').focus();}
  else {finishBoatRestore();$('pause').focus();}
}
function trapDialog(el:HTMLElement){
  el.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    const items=[...el.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')]
      .filter(x=>x.getClientRects().length>0&&!x.closest('[hidden]'));
    if(!items.length)return;
    const from=items.indexOf(document.activeElement as HTMLElement);
    if(from<0||(!e.shiftKey&&from===items.length-1)||(e.shiftKey&&from===0)){
      e.preventDefault();items[e.shiftKey?items.length-1:0].focus();
    }
  });
}
trapDialog(menu);trapDialog(choices);trapDialog(map);
function cancelBuild(){
  $<HTMLButtonElement>('place').disabled=false;
  const restoreFocus=construction.contains(document.activeElement);
  stopBuildTap();allowCrate=false;useMetalFeet=false;explicitAlignment=false;mode=null;placement=null;construction.hidden=true;
  if(massifBuilding){massifBuilding=false;scene.setMassifDraft?.(null);$('build-title').textContent='Bâtir au sol';document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>{b.hidden=b.id==='build-deck'&&!s.atelier?.bench2;});}else if(!alpineTrip())s.cameraMode='joueur';
  renderGhost();
  if(restoreFocus)$('build').focus({preventScroll:true});
}
function occupied(id:string){
  if(expeditionLab)return false;
  try{return localStorage.getItem(saveKey(id))!==null||localStorage.getItem(saveKey(id)+'-backup')!==null;}
  catch{return false;}
}
const expeditionList=document.createElement('section');
if(expeditionLab){
  expeditionList.id='expedition-v11-copies';expeditionList.style.cssText='display:grid;gap:.45rem;margin:.5rem 0';expeditionList.setAttribute('aria-label','Copies v11 du laboratoire');
  $('manage-saves').after(expeditionList);
  $('start').hidden=$('continue').hidden=$('manage-saves').hidden=true;
  $('slots').closest('div')!.setAttribute('hidden','');
  $('import').closest('label')!.setAttribute('hidden','');
  $('export').textContent='Exporter progression ouverte (v11)';
  saveConflict.textContent='Copie v11 non enregistrée. Exporte la progression ouverte avant de quitter ; la paire durable est conservée.';
  const exp=document.createElement('button');exp.id='expedition-pair-export';exp.type='button';exp.textContent='Exporter paire durable';
  $('export').after(exp);
  exp.onclick=async()=>{if(massifOwner){const snapshot=massifOwner.acknowledged();try{download(await (await loadMassif()).repo.exportCopy(snapshot),'duskvarn-massif-paire');}catch{feedback('Paire Massif non exportable.',false);}return;}if(dentLab&&dentOwner){const snapshot=dentOwner.acknowledged();try{download(await (await loadDent()).repo.exportCopy(snapshot),'duskvarn-dent-paire');}catch{feedback('Paire Dent non exportable.',false);}return;}const m=expeditionMount;if(!m||!expeditionRepo)return;try{download(await expeditionRepo.exportCopy(m.acknowledged()),'duskvarn-v11-paire');}catch{feedback('Paire non exportable.',false);}};
}
async function refreshExpeditionCopies(){
  if(!expeditionRepo||intro.hidden)return;
  const ticket=++expeditionEpoch,current=()=>ticket===expeditionEpoch&&!started&&!intro.hidden;
  expeditionList.textContent='Recherche des copies v11 du laboratoire…';
  try{
    const rows=await expeditionRepo.list();if(!current())return;
    expeditionList.replaceChildren();
    const label=document.createElement('p');label.textContent='Laboratoire v11 · reprends une copie durable ou crée une copie de travail séparée. Les originaux ne sont jamais modifiés.';expeditionList.append(label);
    const stageChoice=document.createElement('button');stageChoice.type='button';stageChoice.id='expedition-stage';stageChoice.dataset.heroResume='true';stageChoice.disabled=!heroReady();
    stageChoice.textContent='Ouvrir une copie de travail du principal 1 (origine conservée)';
    stageChoice.onclick=()=>{
      if(!current()||!heroReady()){feedback('Attends le modèle du Naufragé.',false);return;}
      const stage=openExpeditionStage(localStorage,'1')??createExpeditionStage(localStorage,'1','primary',true);
      if(!stage){feedback('Copie de travail indisponible : crée une source historique dans E2.',false);return;}
      expeditionEpoch++;expeditionStage=stage;expeditionMount=null;sounds.unlock();
      if(!begin(stage.session.cloches.world,emptySlot(),stage.session.cloches)){expeditionStage=null;void refreshExpeditionCopies();return;}feedback('Copie de travail du laboratoire. Originaux conservés.');
    };
    expeditionList.append(stageChoice);
    if(massifLab){try{await appendMassifCopies(current);}catch{if(current())expeditionList.append('Dépôt Massif indisponible.');}}
    if(dentLab){try{await appendDentCopies(current);}catch{if(current())expeditionList.append('Dépôt Dent indisponible. Les copies Moulin restent séparées.');}}if(!current())return;
    if(!rows.length){expeditionList.append('Aucune copie moulin montée.');return;}
    for(const row of rows){
      const checked=await readExpeditionCopies(row);if(!current())return;
      const button=document.createElement('button');button.type='button';button.dataset.expeditionResume=row.id;
      button.textContent=checked.kind==='stable'?'Reprendre copie v11 · graine '+checked.session.cloches.world.seed:'Paire à préserver';button.disabled=checked.kind!=='stable'||!heroReady();if(checked.kind==='stable')button.dataset.heroResume='true';expeditionList.append(button);
      button.onclick=async()=>{
        if(!current()||!heroReady()){feedback('Attends le modèle du Naufragé.',false);return;}
        const request=++expeditionEpoch,valid=()=>request===expeditionEpoch&&!started&&!intro.hidden&&heroReady();
        for(const b of expeditionList.querySelectorAll('button'))b.disabled=true;
        try{
          const latest=await expeditionRepo.get(row.id);if(!valid())return;if(!latest){void refreshExpeditionCopies();return;}
          const mount=await mountExpeditionForApp(latest,valid,async()=>{
            return scene.prepareExpeditionParts();
          },expeditionRepo.save);
          if(!mount){if(valid()){feedback('Copie non ouverte : modèle 3D ou paire indisponible. Réessaie.',false);void refreshExpeditionCopies();}return;}
          if(!valid())return;
          expeditionMount=mount;expeditionStage=null;expeditionEpoch++;sounds.unlock();if(!begin(mount.session.cloches.world,emptySlot(),mount.session.cloches)){expeditionMount=null;void refreshExpeditionCopies();return;}feedback('Copie v11 reprise. Originaux séparés.');
        }catch{if(valid()){feedback('Copie indisponible.',false);void refreshExpeditionCopies();}}
      };
    }
  }catch{if(current())expeditionList.textContent='Stockage v11 indisponible. Aucun carnet ordinaire touché.';}
}
async function appendMassifCopies(current:()=>boolean){
 const api=await loadMassif(),rows=await api.repo.list();if(!current())return;const label=document.createElement('p');label.textContent='Massif · copies indépendantes du laboratoire';expeditionList.append(label);
 for(const row of rows){const checked=await api.read(row);if(!current())return;const button=document.createElement('button');button.type='button';button.dataset.massifResume=row.id;button.textContent=checked.kind==='stable'?'Reprendre Massif · graine '+checked.session.cloches.world.seed:'Paire Massif à préserver';button.disabled=checked.kind!=='stable'||!heroReady();if(checked.kind==='stable')button.dataset.heroResume='true';expeditionList.append(button);
  button.onclick=async()=>{if(!current()||!heroReady())return;const request=++expeditionEpoch,valid=()=>request===expeditionEpoch&&!started&&!intro.hidden&&heroReady()&&!document.hidden;
   for(const b of expeditionList.querySelectorAll('button'))b.disabled=true;
   try{const latest=await api.repo.get(row.id);if(!latest||!valid())throw Error('Paire changée.');const checked=await api.read(latest);if(checked.kind!=='stable'||!valid()||!scene.prepareMassif||!scene.prepareDent)throw Error('Paire indisponible.');
    const copy=checked.session,seed=copy.cloches.world.seed;await loadDent();if(!valid())throw Error('Sélection annulée.');dentScene=await scene.prepareDent(seed);await dentScene.request(true);if(!valid()||dentScene.status().model!=='blender')throw Error('Dent indisponible.');
    if(copy.moulin&&!copy.massif?.trip&&!copy.dent?.trip&&!await scene.prepareExpeditionParts())throw Error('Moulin indisponible.');
    const m=await scene.prepareMassif(copy,true);if(!valid())throw Error('Sélection annulée.');massifScene=m;
    const owner=await api.resume(latest,api.repo,true,valid,valid,massifGate(m,copy));if(!owner||!valid())throw Error('Reprise refusée.');
    massifOwner=owner;dentOwner=null;expeditionMount=null;expeditionStage=null;sounds.unlock();if(!begin(owner.session.cloches.world,emptySlot(),owner.session.cloches)){massifOwner=null;throw Error('Montage annulé.');}expeditionEpoch++;feedback('Copie Massif reprise. Originaux séparés.');
   }catch{if(request===expeditionEpoch){releaseMassifScene();releaseDentScene();feedback('Paire Massif conservée ; reprise indisponible.',false);void refreshExpeditionCopies();}}
  };
 }
}
async function appendDentCopies(current:()=>boolean){
 const api=await loadDent(),rows=await api.repo.list();if(!current())return;
 const label=document.createElement('p');label.textContent='Dent Blanche · copies indépendantes du laboratoire';expeditionList.append(label);
 for(const row of rows){
  const checked=await api.read(row);if(!current())return;
  const button=document.createElement('button');button.type='button';button.dataset.dentResume=row.id;
  button.textContent=checked.kind==='stable'?'Reprendre Dent Blanche · graine '+checked.session.cloches.world.seed:'Paire Dent à préserver';
  button.disabled=checked.kind!=='stable'||!heroReady();if(checked.kind==='stable')button.dataset.heroResume='true';expeditionList.append(button);
  button.onclick=async()=>{
   if(!current()||!heroReady())return;
   const request=++expeditionEpoch,valid=()=>request===expeditionEpoch&&!started&&!intro.hidden&&heroReady()&&!document.hidden;
   for(const b of expeditionList.querySelectorAll('button'))b.disabled=true;
   try{
    const latest=await api.repo.get(row.id);if(!latest||!valid())throw Error('Paire changée.');
    const checked=await api.read(latest);if(checked.kind!=='stable'||!valid()||!scene.prepareDent)throw Error('Paire indisponible.');
    if(checked.session.moulin&&!checked.session.dent?.trip&&!await scene.prepareExpeditionParts())throw Error('Moulin indisponible.');
    if(!valid())throw Error('Sélection annulée.');
    const model=await scene.prepareDent(checked.session.cloches.world.seed);
    if(!valid())throw Error('Sélection annulée.');
    dentScene=model;
    const owner=await api.resume(latest,api.repo,true,valid,valid,model);
    if(!owner||!valid())throw Error('Reprise refusée.');
    dentOwner=owner;expeditionMount=null;expeditionStage=null;sounds.unlock();
    if(!begin(owner.session.cloches.world,emptySlot(),owner.session.cloches)){dentOwner=null;throw Error('Naufragé indisponible.');}
    expeditionEpoch++;feedback('Copie Dent reprise. Originaux séparés.');
   }catch{if(request===expeditionEpoch){releaseDentScene();feedback('Paire Dent conservée ; reprise indisponible.',false);void refreshExpeditionCopies();}}
  };
 }
}
function showSave(){
  if(expeditionLab){void refreshExpeditionCopies();return;}
  const best=getSave()?slot:ids.find(id=>getSave(id));
  $('continue').hidden=!best;
  intro.classList.toggle('has-carnets',ids.some(occupied));
  if(best){slot=best;slots.value=best;}
  if(scene)heroEntry();
}
async function importCarnet(file:File,stillOpen:()=>boolean,reprise=false):Promise<CarnetImport|null>{
  if(expeditionLab)return {error:'Utilise le laboratoire E2 pour importer une paire v11.'};
  if(file.size>170_000)return {error:'Sauvegarde trop volumineuse.'};
  const source=await file.text().catch(()=>'');
  if(!stillOpen())return null;
  const next=readClochesSession(source);
  if(!next)return {error:futureCarnet(source)?newerCarnetMessage:'Sauvegarde invalide ou incompatible.'};
  const free=ids.find(id=>!occupied(id));
  if(!free)return {error:'Aucun emplacement libre ; aucun carnet n’a été écrasé.'};
  if(reprise&&!canLeaveSlot())return null;
  let raw:string;
  try{
    raw=saveClochesSession(next);
    // Let the same writer confirm both copies are empty. Do not select or
    // resume this adventure before the imported snapshot really exists.
    if(!slotWriter(storageKey(free),emptySlot()).write(localStorage,raw,value=>!!readClochesSession(value)))
      return {error:'Ce carnet a changé. Aucun carnet n’a été écrasé.'};
  }catch{return {error:'Impossible d’enregistrer ce carnet. Vérifie le stockage du navigateur.'};}
  if(reprise){
    slot=slots.value=free;
    begin(next.world,{raw,backup:null},next);
  }else showSave();
  return {id:free};
}
const openCarnets=expeditionLab?(_full=false)=>{}:setupCarnets(id=>{
  const entry=getEntry(id);if(!entry?.state){showSave();return;}
  sounds.unlock();
  slot=slots.value=id;
  begin(entry.state,entry.bytes,entry.session,entry.canRotate);
},id=>{
  showSave();
  feedback('Carnet '+id+' supprimé. Tu peux lancer une nouvelle partie.');
  $('start').focus();
},importCarnet,true,heroReady);
window.addEventListener('storage',e=>{
  if(expeditionLab)return;
  if(!intro.hidden){showSave();return;}
  if(started&&(e.key===null||e.key===storageKey()||e.key===storageKey()+'-backup')){
    try{if(writer.changed(localStorage))noteConflict();}catch{}
  }
});
$('retry-models').onclick=dentLab?()=>{scene.retryModels();if(massifOwner&&massifScene)void massifScene.prepareSession(massifOwner.session,true).then(()=>{hud();modelStatus();});if(dentScene?.status().model==='indisponible')void dentScene.request(true)?.then(()=>hud());}:()=>scene.retryModels();
$('retry-lisiere').onclick=()=>scene.retryModels();
$('retry-construction').onclick=()=>scene.retryModels();
$('retry-canot').onclick=()=>scene.retryModels();
function modelStatus(){
  if(massifTrip()){const st=massifScene?.status();$('models-status').textContent=st?'Massif · '+Object.entries(st).filter(([k])=>k!=='seed'&&k!=='profile').map(([k,v])=>k+' '+v).join(' · '):'Massif · indisponible';$('retry-models').hidden=!massifBlocked();return;}
  if(dentLab&&activeNativeOwner()&&dentTrip()){
   const status=dentScene?.status().model??'indisponible',ponton=dentPontonBlocked();
   $('models-status').textContent='Dent Blanche · '+status+' — Naufragé · '+canvas.dataset.hero+' — Canot · '+canvas.dataset.canot+(ponton?' — '+pontonMessage():'');
   $('retry-models').hidden=status!=='indisponible'&&heroReady()&&canotReady()&&!ponton;return;
  }
  const excursion=nomsExcursion(session);
  const calcaire=canvas.dataset.calcaireModele;
  const calcaireText=calcaire===undefined?'':(' — Décor 3D local · '+(calcaire==='blender'?'chargé':calcaire==='erreur'?'indisponible (à recharger)':'chargement'));
  if(excursion){const q=canvas.dataset.quaiCloches??'attente',status=canvas.dataset.foursModele;$('models-status').textContent=excursion.modeles+' — Canot · '+(canotReady()?'Blender':canvas.dataset.canot==='indisponible'?'indisponible':'chargement')+' — '+(session.seen?'Quai des Cloches':'Quai du mouillage')+' · '+(q==='blender'?'Blender':q==='erreur'?'Indisponible (accostage possible)':'Chargement')+calcaireText+(session.seen?' — Fours · '+(status==='blender'?'Blender':status==='indisponible'?'indisponible (à recharger)':'chargement'):'');$('retry-models').hidden=canotReady()&&q!=='erreur'&&calcaire!=='erreur'&&status!=='indisponible';return;}
  const {rivage,hero,axe,bench,casier,potager,scierie,ponton,stationsCable,tetherCable,vestiges,refugeRoche,quaiRivage,ressources,canot,bacCable,foyer,mur,murPreview,treuilRivage,toit,toitPreview,voileRefuge,citeOuvrage,halleCite,lisiere,lisiereVisible,aulnaieOuvrages,gouletGestes,constructionBois,murIITemporaire,poissonsVeillemer,optiqueAmers}=canvas.dataset;
  const hasBench=mode==='etabli'||s.buildings.some(b=>b.kind==='etabli');
  const hasCrate=mode==='casier'||s.buildings.some(b=>b.kind==='casier');
  const hasDeck=mode==='caillebotis'||s.buildings.some(b=>b.kind==='caillebotis');
  const hasII=!!s.atelier?.bench2&&hasBench;
  const pack=canvas.dataset.ateliers;
  const atelierLabel=(v?:string)=>v==='blender'?'Blender':v==='indisponible'?'indisponible (à recharger)':'chargement';
  const benchLabel=hasII?'Établi II · '+atelierLabel(pack)+(pack!=='blender'&&bench==='blender'?' · Établi I Blender provisoire':''):'Établi · '+atelierLabel(bench);
  const hasHearth=mode==='feu'||foyer==='indisponible'||s.buildings.some(b=>b.kind==='feu');
  const hasConstruction=mode==='porte'||s.buildings.some(b=>b.kind==='porte'||b.kind==='mur'&&b.braced);
  const hasWall=murPreview!=='aucun'||s.buildings.some(b=>b.kind==='mur');
  const chosen=firstChoiceShelterId(s);
  const hasRecovered=voileRefuge==='indisponible'||!!chosen&&s.region==='home'&&dist(s.player,s.shelter)<38;
  const hasRoof=toit==='indisponible'||toitPreview!=='aucun'||s.buildings.some(b=>b.kind==='toit'&&b.id!==chosen);
  const hasGarden=mode==='jardin'||potager==='indisponible'||s.buildings.some(b=>b.kind==='jardin');
  const hasSawmill=mode==='scierie'||scierie==='indisponible'||s.buildings.some(b=>b.kind==='scierie');
  const hasPier=s.region==='shoal'||pontonModelBlocker(s,false);
  const hasCite=hasPier&&citeOuvrage!==undefined&&citeOuvrage!=='attente';
  const hasHalle=hasPier&&halleCite!==undefined&&halleCite!=='attente';
  const hasAulnaie=hasPier&&aulnaieOuvrages!==undefined&&aulnaieOuvrages!=='attente';
  const hasGestes=hasPier&&gouletGestes!==undefined&&gouletGestes!=='attente';
  const hasPoissons=hasPier&&poissonsVeillemer!==undefined&&poissonsVeillemer!=='attente'&&!s.veillemerPassage&&!s.veillemerPonton;
  const hasOptique=hasPier&&!!(s.veillemerPonton||s.cite?.ouvrage==='ponton');
  const hasBasket=hasPier&&s.shoalVisited&&!atSea(s);
  const hasVestiges=vestiges==='blender'||vestiges==='chargement'||vestiges==='indisponible';
  const hasRefuge=s.region==='home'&&dist(s.player,s.shelter)<38;
  const hasQuay=s.region==='home'&&dist(s.player,s.rack)<38;const hasQuayVisual=hasQuay||nearReturnQuay();
  const hasCanot=navigationUnlocked(s);
  const label=(v?:string)=>v==='blender'?'Blender':'secours';
  const text='Décor 3D · '+label(rivage)+' — Naufragé · '+label(hero)+(s.axe||axeStatus()==='indisponible'?' — Hache · '+atelierLabel(axeStatus()):'')+(hasBench?' — '+benchLabel:'')+(hasDeck?' — Caillebotis · '+atelierLabel(pack):'')+(hasGarden?' — Potager · '+atelierLabel(potager):'')+(hasSawmill?' — Scierie · '+atelierLabel(scierie):'')+(hasCrate?' — Casier · '+atelierLabel(casier):'')+(hasPier?' — Ponton du Goulet · '+atelierLabel(ponton)+' — Stations du câble · '+atelierLabel(stationsCable)+' — Câble physique · '+atelierLabel(tetherCable):'')+(hasVestiges?' — Vestiges · '+atelierLabel(vestiges):'')+(hasCite?' — Cité · '+(citeOuvrage==='blender'?'Blender':citeOuvrage==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasHalle?' — Halle · '+(halleCite==='blender'?'Blender':halleCite==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasAulnaie?' — Aulnaie · '+(aulnaieOuvrages==='blender'?'Blender':aulnaieOuvrages==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasGestes?' — Repères Goulet · '+(gouletGestes==='blender'?'Blender':gouletGestes==='erreur'?'Indisponible (à recharger)':'Chargement'):'');
  const models=text+(s.enemy&&s.region==='home'?' — Fend-Sel · '+atelierLabel(canvas.dataset.fendSel):'')+(s.region==='shoal'&&s.shoalVisited?' — Patelle · '+atelierLabel(canvas.dataset.patelleModele)+' — Pare-vent · '+atelierLabel(canvas.dataset.creteVestige):'')+(canvas.dataset.ferrureModele?' — Ferrures · '+atelierLabel(canvas.dataset.ferrureModele):'')+(hasPoissons?' — Poissons de Veillemer · '+(poissonsVeillemer==='blender'?'Blender':poissonsVeillemer==='erreur'?'Indisponibles (à recharger)':'Chargement'):'')+(hasOptique?' — Optique des amers · '+(optiqueAmers==='blender'?'Blender':optiqueAmers==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasConstruction?' — Mur II et porte · '+(constructionBois==='blender'?'Blender':constructionBois==='indisponible'?'indisponible (à recharger)':'chargement')+(Number(murIITemporaire)>0?' · Mur II affiché provisoirement en Mur I':''):'')+(hasRefuge?' — Refuge sous roche · '+atelierLabel(refugeRoche):'')+(hasQuayVisual?' — Quai de départ · '+atelierLabel(quayReady()?'blender':quaiRivage==='indisponible'?'indisponible':'chargement'):'')+(hasQuay?' — Treuil · '+(treuilRivage==='rivage'?'Blender Rivage provisoire'+(canvas.dataset.treuilTransport==='indisponible'?' (dédié indisponible, à recharger)':''):label(treuilRivage)):'')+' — Ressources · '+(ressources==='rivage'?'Blender Rivage provisoire':label(ressources))+(hasCanot?' — Canot · '+atelierLabel(canot):'')+(hasBasket?' — Bac du câble · '+atelierLabel(bacCable):'')+(hasHearth?' — Foyer · '+(foyer==='rivage'?'Blender Rivage provisoire':atelierLabel(foyer)):'')+(hasWall?' — Mur · '+(mur==='rivage'?'Blender Rivage provisoire':atelierLabel(mur)):'')+(hasRoof?' — Abri construit · '+(toit==='rivage'?'Blender Rivage provisoire':atelierLabel(toit)):'')+(hasRecovered?' — Voile récupérée · '+(voileRefuge==='rivage'?'Blender Rivage provisoire':atelierLabel(voileRefuge)):'')+(creatureBlocked()==='lisiere'||lisiereVisible==='true'?' — Bête de lisière · '+(lisiere==='blender'?'Blender':lisiere==='indisponible'?'indisponible':'chargement'):'');
  const hasCarrelet=s.region==='shoal'&&s.shoalVisited&&!!canvas.dataset.carreletStructure;
  const allModels=models+(hasCarrelet?' — Carrelet · '+atelierLabel(canvas.dataset.carreletStructure)+' — Contrepoids · '+atelierLabel(canvas.dataset.contrepoidsModele):'');
  if($('models-status').textContent!==allModels+calcaireText)$('models-status').textContent=allModels+calcaireText;
  $('retry-models').hidden=canvas.dataset.ferrureModele!=='indisponible'&&!carreletHeldBlocked()&&(!hasCarrelet||canvas.dataset.carreletStructure==='blender'&&canvas.dataset.contrepoidsModele==='blender')&&(!s.enemy||canvas.dataset.fendSel==='blender')&&!lisiereBlocked()&&!constructionBlocked()&&!cableTransitBarrier()&&constructionBois==='blender'&&rivage==='blender'&&hero==='blender'&&axeStatus()!=='indisponible'&&(!s.axe||axeStatus()==='blender')&&(!hasBench||(hasII?pack:bench)==='blender')&&(!hasDeck||pack==='blender')&&(!hasCrate||casier==='blender')&&(!hasGarden||potager==='blender')&&(!hasSawmill||scierie==='blender')&&(!hasPier||ponton==='blender'&&stationsCable==='blender'&&tetherCable==='blender')&&(!hasVestiges||vestiges==='blender')&&(!hasRefuge||refugeRoche==='blender')&&(!hasQuayVisual||quayReady())&&(!hasQuay||treuilRivage==='blender')&&ressources==='blender'&&(!hasCanot||canot==='blender')&&(!hasBasket||bacCable==='blender')&&(!hasHearth||foyer==='blender')&&(!hasWall||mur==='blender')&&(!hasRoof||toit==='blender')&&(!hasRecovered||voileRefuge==='blender')&&(!hasCite||citeOuvrage!=='erreur')&&(!hasHalle||halleCite!=='erreur')&&(!hasAulnaie||aulnaieOuvrages!=='erreur')&&(!hasGestes||gouletGestes!=='erreur')&&calcaire!=='erreur'&&(!hasPoissons||poissonsVeillemer!=='erreur')&&(!hasOptique||optiqueAmers!=='erreur');
  if(dentLab&&dentOwner&&dentScene?.status().model==='indisponible'){$('models-status').textContent+=' — Dent Blanche · indisponible (à recharger)';$('retry-models').hidden=false;}
}
function outcome(r:{ok:boolean,why:string},tone:SoundId='outil',refusedTone:SoundId='erreur'){
  watching=null;
  feedback(r.why,r.ok);sounds.play(r.ok?tone:refusedTone);if(r.ok)save();hud();
}
let sailclothOpener:HTMLElement|null=null;
function openSailcloth(opener=$('gather')){
  if(!allowQuay('sailcloth'))return;
  sailclothOpener=opener;scene.requestRecovered();updateChoiceRoof();
  choices.hidden=false;lockControls();choices.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
}
function updateChoiceRoof(){
  const {fireAtRefuge,missing}=sailRoofPreparation(s);
  const needs=[missing.bois?missing.bois+' bois':'',missing.pierre?missing.pierre+' pierre'+(missing.pierre>1?'s':''):''].filter(Boolean).join(', ');
  $('choice-roof-fire').textContent=fireAtRefuge?'Foyer déjà au refuge.':needs?'Foyer à poser : manque '+needs+' dans ton sac.':'Foyer à poser : matériel dans ton sac.';
  const ready=canvas.dataset.rivage==='blender'||canvas.dataset.voileRefuge==='blender';
  const choice=choices.querySelector<HTMLButtonElement>('[data-choice=toit]')!;choice.disabled=!ready;
  if(!ready)$('choice-roof-fire').textContent+=(canvas.dataset.voileRefuge==='indisponible'?' Modèle indisponible : ferme puis réessaie depuis Pause.':' Modèle en chargement…');
}
function closeSailcloth(result?:ReturnType<typeof choose>){
  if(choices.hidden)return;
  const opener=sailclothOpener;
  sailclothOpener=null;
  choices.hidden=true;lockControls();
  if(result)outcome(result);else hud();
  (opener&&!opener.hidden?opener:$('gather')).focus({preventScroll:true});
}
const finaleDialog=$<HTMLDialogElement>('finale-dialog'),finaleBack=$<HTMLButtonElement>('finale-back');
const finaleFix=$<HTMLButtonElement>('finale-fix');
const forgeDialog=$<HTMLDialogElement>('forge-dialog'),forgeCancel=$<HTMLButtonElement>('forge-cancel'),forgeConfirm=$<HTMLButtonElement>('forge-confirm');
function closeForge(){forgeDialog.close();lockControls();hud();$('gather').focus({preventScroll:true});}
forgeCancel.onclick=closeForge;forgeDialog.addEventListener('cancel',e=>{e.preventDefault();closeForge();});
forgeConfirm.onclick=()=>{if(forgeModelBlocked()){closeForge();return;}const result=useForge(session,'shelter');closeForge();outcome(result);};
function openCiteConfirmation(){
  const appui=s.chantierCite?.confirmation;
  if(!appui)return;
  $('finale-title').textContent='Fixer le caisson ?';
  $('finale-detail').textContent=detailFixationCaisson(appui);
  finaleBack.textContent='Revenir au chantier';finaleBack.classList.remove('primary');finaleFix.hidden=false;
  watching=null;lockControls();finaleDialog.showModal();finaleBack.focus({preventScroll:true});hud();
}
function closeCiteDialog(){
  annulerFixation(s);finaleDialog.close();lockControls();hud();$('gather').focus({preventScroll:true});
}
finaleBack.addEventListener('click',closeCiteDialog);
finaleDialog.addEventListener('cancel',e=>{e.preventDefault();closeCiteDialog();});
finaleFix.addEventListener('click',()=>{
  const appui=s.chantierCite?.confirmation;
  if(!appui)return;
  const result=fixerCaisson(s,appui);
  if(!result.ok){closeCiteDialog();outcome(result);return;}
  $('finale-title').textContent='Ouvrage de la Cité achevé';
  $('finale-detail').textContent='L’histoire de la Cité s’achève ici. '+(appui==='ponton'?'Le ponton est prêt. Récupère ton canot là où tu l’as laissé pour y accoster.':
    'Les terrasses sont asséchées. Tu peux y bâtir.')+' Ta partie continue : tes camps et tes autres explorations restent accessibles.';
  finaleBack.textContent='Continuer l’exploration';finaleBack.classList.add('primary');finaleFix.hidden=true;
  finaleBack.focus({preventScroll:true});outcome({...result,why:'Ouvrage de la Cité achevé · '+(appui==='ponton'?'Ponton ouvert.':'Terrasses asséchées.')});
});
function surveyPose(){const p=presentationCloches(session)?.player??s.player;return {p:{x:p.x,z:p.z},a:((Math.PI/2-p.a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)};}
function closeSurvey(){const hadSurvey=surveying;surveying=false;surveyPanel.hidden=true;if(hadSurvey)buildTool.focus({preventScroll:true});}
function showSurvey(){
  if(alpineTrip())return;
  if(blocked()||!session.arpentage||(presentationCloches(session)?.atSea??atSea(s)))return;
  if(surveying){closeSurvey();hud();return;}
  watching=null;cancelBuild();stopOrbit();surveying=true;surveyPanel.hidden=false;hud();chalkDraw.focus({preventScroll:true});
}
function surveyHud(){
  if(!surveying)return;
  const {p,a}=surveyPose(),draw=canDrawChalk(session,p,a),erase=canEraseChalk(session,p);
  chalkDraw.disabled=!draw.ok;chalkErase.disabled=!erase.ok;chalkDraw.classList.toggle('primary',draw.ok);
  const label=draw.ok?'Trait sec · orientation du regard':draw.why;
  const status=$('chalk-status');if(status.textContent!==label)status.textContent=label;status.dataset.valid=String(draw.ok);
}
function surveyAct(kind:'draw'|'erase'){
  if(!surveying||blocked())return;
  const {p,a}=surveyPose();outcome(kind==='draw'?drawChalk(session,p,a):eraseChalk(session,p));
}
function pontonBlocked(){return started&&!session.excursion&&!mode&&pontonModelBlocker(s,canvas.dataset.ponton==='blender'&&canvas.dataset.pontonSeed===String(s.seed));}
const dentPontonReady=()=>canvas.dataset.ponton==='blender'&&canvas.dataset.pontonSeed===String(s.seed);
const dentPontonBlocked=()=>dentLab&&!!activeNativeOwner()&&!!dentRuntime?.pontonBlocked(activeNativeOwner()!.session,dentPontonReady());
function pontonMessage(){return canvas.dataset.ponton==='indisponible'?'Ponton du Goulet indisponible · Pause → Recharger les modèles 3D.':'Ponton du Goulet en chargement · attends avant la manœuvre.';}
function finishDentTitle(){
 scene.setMoulin(undefined);started=false;boatResumeOwed=false;boatSavePending=false;$('canot-loading-notice').hidden=true;closeSurvey();cancelBuild();lockControls();
 menu.hidden=true;intro.hidden=false;document.body.classList.remove('in-game');
 marker.hidden=true;note.hidden=true;pauseNote.hidden=true;introNote.hidden=true;noteTime=0;
 sounds.update({wet:false,night:false,paused:true,shore:0},0);
 postcard=newWorld(chosenSeed()??seedDefault);s=postcard;setOutline();showSave();
}
function offerDent(){
 const source=activeDentSource();if(!source||dentOwner||expeditionLeaving||!atDentPass())return;
 const ticket=dentRuntime?.select(source,activeDentSource,()=>started&&heroReady()&&canotReady()&&!document.hidden);
 if(!ticket)return;
 expeditionLeaving=true;watching=null;lockControls();closeSurvey();
 const dialog=document.createElement('dialog');dialog.id='dent-consent';dialog.className='glass';dialog.setAttribute('aria-label','Copie Dent Blanche');
 const title=document.createElement('h2');title.textContent='Dent Blanche · nouvelle copie consentie';
 const details=document.createElement('p');details.textContent='Prendre la passe du nord dans une copie indépendante. Les carnets historiques, secours et copie Moulin restent intacts. Le modèle réel doit être chargé avant l’entrée.';
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Confirme pour préparer la copie.';
 const confirm=document.createElement('button');confirm.id='dent-confirm';confirm.textContent='Confirmer la copie Dent';
 const cancel=document.createElement('button');cancel.id='dent-cancel';cancel.textContent='Annuler';
 dialog.append(title,details,status,confirm,cancel);document.body.append(dialog);
 const close=()=>{ticket.invalidate();dialog.close();dialog.remove();expeditionLeaving=false;lockControls();hud();};
 cancel.onclick=close;dialog.oncancel=e=>{e.preventDefault();if(!ticket.locked())close();};
 confirm.onclick=async()=>{
  if(!ticket.confirm(true))return;
  confirm.disabled=cancel.disabled=true;status.textContent='Préparation du vrai modèle et de la paire…';
  let created=false;
  try{
   if(!await source.save()||!ticket.current()||!scene.prepareDent)throw Error('Source changée.');
   const api=await loadDent();if(!ticket.current())throw Error('Sélection annulée.');
   const model=await scene.prepareDent(source.session.cloches.world.seed);dentScene=model;
   const spec='acknowledged' in source?{kind:'moulin' as const,mount:source,sourceGet:expeditionRepo!.get}:
    {kind:'legacy' as const,session:source.session,origin:source.id,source:source.source,observed:source.pair(),selected:'primary' as const,leave:async()=>source.save()};
   const result=await api.handoff(spec,api.repo,{id:'dent-'+('acknowledged' in source?source.acknowledged().id:'legacy-'+source.id),explicit:true,current:()=>ticket.current()&&dialog.open,locked:()=>ticket.locked()&&expeditionLeaving},model);
   if(result.kind==='ready'){
    created=true;dentOwner=result.owner;expeditionMount=null;expeditionStage=null;
    close();if(!begin(dentOwner.session.cloches.world,emptySlot(),dentOwner.session.cloches))throw Error('Montage annulé.');
    feedback('Passe du nord · copie Dent enregistrée.');return;
   }
   created=result.kind==='created';
  }catch{}
  close();releaseDentScene();
  if(created){dentOwner=null;expeditionMount=null;expeditionStage=null;finishDentTitle();feedback('Copie Dent conservée sans activation. Reprends-la explicitement.',false);}
  else feedback('Copie Dent refusée. Source intacte ; réessaie depuis la passe.',false);
 };
 dialog.showModal();confirm.focus();
}
/** Local inherited worksite dialog. The native owner is the only writer; world stays paused. */
function openChantier(){
 const current=massifOwner;if(!chantierLab||!current||blocked()||massifBuilding||!chantierView(current.session,!massifBlocked())?.action||chantierDialog)return;const owner=current;
 watching=null;lockControls();const dialog=document.createElement('dialog');chantierDialog=dialog;dialog.id='massif-chantier-dialog';dialog.className='glass';dialog.setAttribute('aria-label','Ancien chantier');document.body.append(dialog);
 let working=false,confirmRemove=false;
 const close=()=>{if(working)return;dialog.close();dialog.remove();if(chantierDialog===dialog)chantierDialog=null;lockControls();hud();$('gather').focus({preventScroll:true});};
 const alive=()=>massifOwner===owner&&owner.active()&&!massifBlocked()&&!document.hidden;
 async function act(run:()=>{ok:boolean;why:string}){if(working||!alive())return;working=true;confirmRemove=false;const result=run();render(result.why);if(result.ok){sounds.play('poser');const ok=await owner.save();working=false;if(!ok){close();feedback('Carnet changé : les copies restent préservées.',false);return;}}else{working=false;sounds.play('erreur');}render(result.why);hud();}
 function render(message=''){
  const view=chantierView(owner.session,alive());dialog.replaceChildren();const title=document.createElement('h2');title.append(planIcon('etabli'),'Ancien chantier');dialog.append(title);
  const note=document.createElement('p');note.textContent=view?.phase==='ruine'?'Deux planches anciennes, trois manquantes. La restauration est facultative.':'Plancher restauré : les trois planches ajoutées restent récupérables.';dialog.append(note);
  if(view){const reason=document.createElement('p');reason.textContent=view.change.why;dialog.append(reason);const change=document.createElement('button');change.type='button';change.id='chantier-change';change.disabled=working||!view.change.ok;
    if(view.phase==='ruine'){change.append(planIcon('mur'),'Restaurer · −3 bois');change.onclick=()=>void act(()=>owner.repairChantier());}
    else{change.append(planIcon('mur'),confirmRemove?'Confirmer le retrait · +3 bois':'Retirer les trois planches ajoutées · +3 bois');change.onclick=()=>{if(confirmRemove)void act(()=>owner.removeChantier(true));else{confirmRemove=true;render();}};}
    dialog.append(change);const stockNote=document.createElement('p');stockNote.textContent='Sac : '+owner.session.cloches.world.bag.bois+' bois';dialog.append(stockNote);
    if(view.workbench){const bench=document.createElement('h3');bench.append(planIcon('etabli'),'Établi I à portée');dialog.append(bench);for(const r of view.recipes){const button=document.createElement('button');button.type='button';button.dataset.chantierRecipe=r.id;button.disabled=working||!!r.why;button.textContent=r.name+' · '+r.parts.map(p=>p.have+'/'+p.need+' '+p.key).join(' · ')+(r.why?' · '+r.why:'');button.onclick=()=>void act(()=>owner.assembleChantier(r.id));dialog.append(button);}}
  }else{const unavailable=document.createElement('p');unavailable.textContent='Appui ou modèles indisponibles.';dialog.append(unavailable);}
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent=working?'Enregistrement de la copie…':message;dialog.append(status);const cancel=document.createElement('button');cancel.type='button';cancel.id='chantier-close';cancel.textContent='Fermer';cancel.disabled=working;cancel.onclick=close;dialog.append(cancel);
 }
 dialog.oncancel=e=>{e.preventDefault();close();};render();dialog.showModal();dialog.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();hud();
}
async function offerMassif(){
 const source=dentOwner;if(!massifLab||!source||massifOwner||!atMassifPass()||expeditionLeaving)return;
 expeditionLeaving=true;watching=null;lockControls();closeSurvey();
 let api:MassifRuntime;try{api=await loadMassif();}catch{expeditionLeaving=false;hud();return;}
 const ticket=api.select(source,()=>dentOwner,()=>started&&heroReady()&&canotReady()&&!document.hidden);if(!ticket){expeditionLeaving=false;hud();return;}
 const dialog=document.createElement('dialog');dialog.id='massif-consent';dialog.className='glass';dialog.setAttribute('aria-label','Copie Massif');
 const title=document.createElement('h2');title.textContent='Massif · nouvelle copie consentie';const details=document.createElement('p');details.textContent='Prendre la vraie passe alpine dans une copie indépendante. Le carnet Dent et les originaux restent intacts ; les modèles Blender et les vêtements portés doivent être prêts.';
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Confirme pour préparer les modèles.';const confirm=document.createElement('button');confirm.id='massif-confirm';confirm.textContent='Confirmer la copie Massif';const cancel=document.createElement('button');cancel.id='massif-cancel';cancel.textContent='Annuler';dialog.append(title,details,status,confirm,cancel);document.body.append(dialog);
 const close=()=>{ticket.invalidate();dialog.close();dialog.remove();expeditionLeaving=false;lockControls();hud();};cancel.onclick=close;dialog.oncancel=e=>{e.preventDefault();if(!ticket.locked())close();};
 confirm.onclick=async()=>{if(!ticket.confirm(true))return;confirm.disabled=cancel.disabled=true;status.textContent='Préparation du vrai Massif…';let created=false,installed=false;
  try{if(!await source.save()||!ticket.current()||!scene.prepareMassif)throw Error('Source changée.');const copy=api.previewCopy(ticket.raw,true);if(!copy.ok)throw Error('Passe invalide.');
   const m=await scene.prepareMassif(copy.session,true);massifScene=m;if(!ticket.current()||!m.ready())throw Error('Modèles en attente.');
   const result=await api.handoff(source,api.repo,{id:'massif-'+source.acknowledged().id,explicit:true,current:()=>ticket.current()&&dialog.open,locked:()=>ticket.locked()&&expeditionLeaving},massifGate(m,copy.session));
   created=result.kind!=='refused';if(result.kind==='ready'){massifOwner=result.owner;dentOwner=null;expeditionMount=null;expeditionStage=null;close();if(!begin(massifOwner.session.cloches.world,emptySlot(),massifOwner.session.cloches)){massifOwner=null;releaseMassifScene();finishDentTitle();return;}installed=true;feedback('Passe alpine · copie Massif enregistrée.');return;}
  }catch{}finally{if(!installed&&dialog.open){
   // A confirmed refusal must not resume the old simulation or rotate its exact ACK.
   // Normal consent cancellation still closes without imposing a pause.
   watching=null;menu.hidden=false;boatResumeOwed=false;close();modelStatus();
   feedback(created?'Copie Massif conservée séparément ; reprise explicite au titre.':'Massif refusé · source Dent conservée. Reprends puis confirme pour réessayer.',false);
   $('resume').focus({preventScroll:true});
  }}
 };dialog.showModal();confirm.focus();
}
async function reenterMassif(){const source=massifOwner;if(!source||!atMassifPass()||expeditionLeaving||!scene.prepareMassif)return;const raw=saveMassifSource(source.session);expeditionLeaving=true;lockControls();
 try{const model=await scene.prepareMassif(source.session,true);if(source!==massifOwner||saveMassifSource(source.session)!==raw||!model.ready()||document.hidden)throw Error('Sélection annulée.');massifScene=model;expeditionLeaving=false;outcome(source.enterMassif(true));}catch{feedback('Modèles alpins indisponibles.',false);}finally{expeditionLeaving=false;lockControls();hud();}}
function action(){
  if(blocked())return;
  if(massifTrip()&&massifOwner){
   if(massifBuilding)return;
   const control=massifFieldControls(massifOwner.session,!massifBlocked());
   if(control.action==='gather'&&control.resource){outcome(massifOwner.gather(control.resource.id),control.resource.kind==='bois'?'bois':control.resource.kind==='pierre'?'silex':'outil');return;}
   if(control.action==='dock'||control.action==='embark'){const before=massifTrip()?.atSea,r=massifOwner.action();if(before!==massifTrip()?.atSea||!massifTrip())lockControls();outcome(r);return;}
   if(control.action==='none'&&chantierLab&&chantierView(massifOwner.session,!massifBlocked())?.action)openChantier();
   return;
  }
  if(atMassifPass()){if(massifOwner)void reenterMassif();else void offerMassif();return;}
  if(dentLab){
   const trip=dentTrip();
   if(activeNativeOwner()&&(trip||atDentPass())){
    if(!trip&&dentScene?.status().model!=='blender'){feedback('Dent indisponible · recharge les modèles depuis Pause.',false);return;}
    if(dentPontonBlocked()){feedback(pontonMessage(),false);return;}
    const wasSea=trip?.atSea,r=massifOwner?(trip?massifOwner.action():massifOwner.enterDent(true)):dentOwner!.action(dentPontonReady());if(wasSea!==dentTrip()?.atSea)lockControls();outcome(r);return;
   }
   if(!activeNativeOwner()&&atDentPass()){offerDent();return;}
  }
  if(surveying){surveyAct('draw');return;}
  if(!mode&&canotEmbarkBarrier(session,canotReady())){feedback(canvas.dataset.canot==='indisponible'?'Canot indisponible · réessaie depuis Pause.':'Canot en chargement · attends avant d’embarquer.',false);return;}
  if(session.excursion){
    const trip=presentationCloches(session)!,work=forgeAction(session);
    if(!trip.atSea&&!trip.action&&work?.kind==='shelter'&&work.ready){watching=null;lockControls();forgeDialog.showModal();forgeCancel.focus({preventScroll:true});hud();return;}
    const wasSea=session.excursion.nav.mode==='sailing',r=interactClochesSession(session);
    if(wasSea!==(session.excursion?.nav.mode==='sailing'))lockControls();
    outcome(r);return;
  }
  if(mode){applyBuild();return;}
  if(clochesPassageDisponible(session)){const r=interactClochesSession(session);if(r.ok)lockControls();outcome(r);return;}
  if(pontonBlocked()){feedback(pontonMessage(),false);return;}
  const sailed=atSea(s),target=sailed?null:footInteraction(s);
  if(target&&!allowQuay(target.kind))return;
  // Après le treuil, dans la lisière du premier quai, expliquer seulement le geste hors de portée.
  if(target?.kind==='none'&&s.region==='home'&&s.cargo==='pris'&&!s.shoalVisited&&s.t>=900&&navigationUnlocked(s)&&
    s.nav.mode==='moored'&&s.nav.dock==='home'&&dist(s.player,s.rack)<4.4&&s.player.temp>35&&!nearbyCharge(s)){
    feedback('Approche la cale pour embarquer.');
    return;
  }
  if(target?.kind==='carrelet'&&heavyCableCommandBlocked(s,cableAssetsReady(),target.action)){feedback(cableModelMessage(),false);return;}
  const node=target?.kind==='gather'?reach(s):undefined;
  if(node&&!allowAxe({kind:'gather',resource:node.kind}))return;
  if(target?.kind==='carrelet'&&!allowCarrelet(target.action))return;
  const firstCarry=target?.kind==='carrelet'&&target.action==='lift'&&!s.carrelet;
  const stock=node?.left,cargo=s.cargo,r=act(s);
  if(sailed!==atSea(s))lockControls();
  if(r==='voile'){openSailcloth();return;}
  if(r==='fixer-caisson'){openCiteConfirmation();return;}
  if(r.ok&&!sailed&&!atSea(s)){
    if(node&&node.left!==stock)scene.gesture(s,harvestGesture(node,s.axe,s.atelier?.pic),node,node.id);
    else if(cargo!==s.cargo)scene.gesture(s,'pickup',s.rack);
    else if(target?.kind==='production')scene.gesture(s,'pickup',target.building);
    else if(target?.kind==='porte')scene.gesture(s,'use',target.building);
    else if(target?.kind==='carrelet')scene.gesture(s,target.action==='lift'?'pickup':'use');
    else if(target?.kind==='cite-caisson'){
      const site=siteCite(s.seed),appui=s.chantierCite?.appui;
      scene.gesture(s,'use',islandToWorld(s.seed,'shoal',appui?site.caisson[appui]:site.halle));
    }
    else scene.gesture(s,'use',s.ruins);
  }
  const tip=firstCarry&&r.ok?counterweightCarryTip(s):undefined;
  outcome(tip?{...r,why:tip}:r,target?.kind==='production'||target?.kind==='carrelet'?'outil':r.why.includes('Caisse')?'caisse':r.why.startsWith('Stèle')?'silex':'bois');
}
function blocked(){return !!chantierDialog?.open||expeditionLeaving||massifBlocked()||!!(activeNativeOwner()&&(activeNativeOwner()!.conflict()||!heroReady()))||canotBlocked()||carreletHeldBlocked()||lisiereBlocked()||constructionBlocked()||cableTransitBarrier()||book.open||finaleDialog.open||forgeDialog.open|| !started||!menu.hidden||!choices.hidden||!map.hidden;}
function openMap(trigger?:HTMLButtonElement){
  if(alpineTrip())return;
  if(session.excursion&&!session.seen)return;
  if(blocked())return;
  const active=document.activeElement;
  mapReturn=trigger??(active instanceof HTMLButtonElement&&cablePanel.contains(active)?active:mapButton);
  watching=null;
  if(mode)cancelBuild();closeSurvey();
  drawMap(session);
  map.hidden=false;lockControls();save();mapClose.focus();hud();
}
function closeMap(){
  if(map.hidden)return;
  // Le HUD restaure d'abord les commandes visibles de la cale (et le bon bouton Carte).
  map.hidden=true;lockControls();hud();
  const next=[mapReturn,cableMap,mapButton].find(b=>b&&!b.hidden&&!b.disabled&&b.getClientRects().length);
  mapReturn=null;
  next?.focus({preventScroll:true});
}
mapButton.addEventListener('click',()=>openMap(mapButton));
cableMap.addEventListener('click',()=>openMap(cableMap));
mapClose.addEventListener('click',closeMap);
function rotateCamera(delta:number){scene.turn(delta);}
function getFront():P{
  const p=massifBuilding?massifTrip()?.player??s.player:s.player;return{x:Math.round(p.x+Math.sin(p.a)*2.8),z:Math.round(p.z+Math.cos(p.a)*2.8)};
}
let snapWalls=true,allowCrate=false;
function checkBuild(kind:Build,p:P,a:number,crate=allowCrate){
  const check=kind==='mur'&&useMetalFeet?canPlaceFerrure(session,p,a,crate):canPlace(s,kind,p,a,crate);
  return check.ok&&buildModelStatus(kind)!=='blender'?{ok:false,why:buildModelMessage(kind)}:check;
}
ferrureButton.onclick=()=>{if(mode!=='mur'||blocked()||!ferrureStock(session))return;useMetalFeet=!useMetalFeet;highlightBuild();renderGhost();hud();};
const useCrateButton=$('use-build-crate');
useCrateButton.onclick=()=>{
  if(!mode||blocked())return;
  const point=getPlace(),previous=checkBuild(mode,point,angle,allowCrate);
  allowCrate=!allowCrate;
  if(!previous.ok&&note.dataset.tone==='warn'&&note.textContent===previous.why&&checkBuild(mode,point,angle,allowCrate).ok){
    note.hidden=true;noteTime=0;
  }
  renderGhost();hud();
};
function getPlace():P{
  const p=placement??getFront();
  return (mode==='mur'||mode==='porte')&&snapWalls&&!explicitAlignment?joinWall(s,p,angle):p;
}
$('snap').onclick=()=>{if(explicitAlignment){explicitAlignment=false;snapWalls=true;}else snapWalls=!snapWalls;highlightBuild();renderGhost();hud();};
surveyAlign.onclick=()=>{
  if(blocked()||!mode)return;const match=alignChalk(session,mode,getPlace(),allowCrate);if(!match)return;
  placement=match.point;angle=match.angle;explicitAlignment=true;highlightBuild();renderGhost();hud();
};
function renderGhost(){
  if(!scene)return;
  if(massifBuilding&&massifOwner&&(mode==='toit'||mode==='feu')){
   const p=getPlace(),r=massifCampDraft(massifOwner.session,!massifBlocked(),mode,p,angle);
   const draft={kind:mode,p,a:angle} as const;scene.setMassifDraft?.(r.ok?draft:null,true);
   const visible=r.ok&&canvas.dataset.massifPreviewKey===massifDraftKey(draft),status=$('build-placement-status');
   const label=costText(costs[mode])+' · '+(r.ok?visible?'Aperçu Blender · pose possible':'Aperçu Blender en préparation':r.why);
   if(status.textContent!==label)status.textContent=label;status.dataset.valid=String(visible);
   $<HTMLButtonElement>('place').disabled=!visible||blocked();return;
  }
  scene.setMassifDraft?.(null);
  const p=mode?getPlace():null;
  ferrurePreviewValid=!!mode&&!!p&&checkBuild(mode,p,angle,allowCrate).ok&&!cableBuildBlocked(s,cableAssetsReady(),mode,p);
  scene.setGhost?.(mode,p,angle,ferrurePreviewValid);
}
function prepareBuild(selected:Build='feu'){
  if(massifTrip()&&massifOwner){
   if(blocked())return;
   const control=massifFieldControls(massifOwner.session,!massifBlocked());
   if(control.build==='discover'){outcome(massifOwner.enableCombe(true));return;}
   if(control.build!=='camp')return;
   if(massifBuilding){cancelBuild();hud();return;}
   massifBuilding=true;mode=massifOwner.session.massifCamp?.roof?'feu':'toit';placement=null;angle=0;watching=null;stopOrbit();construction.hidden=false;
   $('build-title').textContent='Camp alpin';highlightBuild();renderGhost();hud();return;
  }
  if(alpineTrip())return;
  if(session.excursion){showSurvey();return;}
  if(blocked()||atSea(s))return;
  if(surveying){closeSurvey();hud();return;}
  watching=null;stopOrbit();
  if(mode){cancelBuild();hud();return;}
  mode=selected;placement=null;angle=0;useMetalFeet=false;explicitAlignment=false;construction.hidden=false;s.cameraMode='construction';highlightBuild();renderGhost();hud();
}
function highlightBuild(){
  if(massifBuilding){
   document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>{b.hidden=b.dataset.build!=='toit'&&b.dataset.build!=='feu';b.setAttribute('aria-pressed',String(b.dataset.build===mode));});
   for(const id of ['survey-open','survey-align','ferrure-toggle','snap','use-build-crate'])$(id).hidden=true;
   $('build-help-name').textContent=mode==='toit'?'Toit alpin':'Foyer alpin';
   $('build-help-text').textContent=mode==='toit'?'Quatre appuis stables : touche un replat pour choisir la pose.':'Sur sol sec, à l’abri de la pluie : touche le sol.';
   $<HTMLButtonElement>('rotate').disabled=mode!=='toit';return;
  }
  $<HTMLButtonElement>('rotate').disabled=false;
  $('build-deck').hidden=!s.atelier?.bench2;surveyOpen.hidden=!session.arpentage;
  if(mode){
    const [name,copy]=buildHelp[mode];
    if($('build-help-name').textContent!==name){
      $('build-help-name').textContent=name;
      $('build-help-text').textContent=copy;
    }
  }
  ferrureButton.hidden=mode!=='mur'||!forgeLearned(session);ferrureButton.disabled=!ferrureStock(session);
  ferrureButton.querySelector('span')!.textContent='Sabots · '+ferrureStock(session);ferrureButton.setAttribute('aria-pressed',String(useMetalFeet));
  $('snap').hidden=mode!=='mur'&&mode!=='porte';
  $('snap').textContent=snapWalls&&!explicitAlignment?'Lié':'Libre';
  $('snap').setAttribute('aria-pressed',String(snapWalls&&!explicitAlignment));
  document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.build===mode)));
}
function applyBuild(){
  if(!mode||blocked())return;
  if(massifBuilding&&massifOwner&&(mode==='toit'||mode==='feu')){
   const p=getPlace(),draft=massifCampDraft(massifOwner.session,!massifBlocked(),mode,p,angle);
   if(!draft.ok){feedback(draft.why,false);return;}
   if(canvas.dataset.massifPreviewKey!==massifDraftKey({kind:mode,p,a:angle})){feedback('Attends le vrai aperçu 3D.',false);return;}
   const r=massifOwner.place(mode,p,angle);if(r.ok)cancelBuild();outcome(r,'poser');return;
  }
  if(buildModelStatus(mode)!=='blender'){feedback(buildModelMessage(mode),false);return;}
  const point=getPlace();if(cableBuildBlocked(s,cableAssetsReady(),mode,point)){feedback(cableModelMessage(),false);return;}
  const metal=mode==='mur'&&useMetalFeet,r=metal?placeFerrure(session,point,angle,allowCrate):place(s,mode,point,angle,allowCrate);
  if(r.ok){allowCrate=false;useMetalFeet=false;}
  if(r.ok)scene.gesture(s,'build',point);
  outcome(r,'poser');
  if(r.ok&&mode==='mur'&&snapWalls&&!explicitAlignment&&!metal){
    const extension=(i:number)=>({x:point.x+i*2.6*Math.cos(angle),z:point.z+i*2.6*Math.sin(angle)});
    placement=canPlace(s,'mur',extension(1),angle).ok?extension(1):extension(-1);
  }else if(r.ok)cancelBuild();
  renderGhost();hud();
}
function labelPoint(p:P,reach=2.65){
  const n=dist(p,s.player);
  if(n<=reach)return {text:'à portée',octant:null};
  const meters=n<reach+2?Math.max(1,Math.ceil(n-reach)):Math.round(n);
  return {text:(n<reach+2?'encore ':'')+meters+' m',octant:screenOctant(p.x-s.player.x,p.z-s.player.z,azimuth)};
}
function cableQuayTitle(cable:ReturnType<typeof worldCableStatus>|null):string{
  const fallback='Bac chargé à la cale';
  if(cable?.station!=='receiver'||cable.phase!=='reception'||s.bag.bois<costs.feu.bois||
    s.bag.pierre>=costs.feu.pierre||cable.auQuai+s.bag.pierre<costs.feu.pierre)return fallback;
  // Une seule dalle côté terre. Le paiement et la pose gardent leurs propres règles.
  const quay=worldCableRoute(s).receiver;
  const site={x:Math.round(quay.x+2),z:Math.round(quay.z+1.2)};
  return constructionFromCable(s,'feu',site)>0&&canPlace(s,'feu',site).ok?
    'Bac · pierres pour le foyer':fallback;
}
function syncHudInventory(){
  $('pack-axe').hidden=!s.axe;
  $('inventory').textContent=(s.axe?'Hache · ':'')+'Bois '+s.bag.bois+' · Pierre '+s.bag.pierre+' · Fibre '+s.bag.fibre+' · Baies '+s.bag.baies;
  for(const key of ['bois','pierre','fibre','baies'] as const){
    const n=s.bag[key];
    $('pack-'+key).textContent=n>=10000?Math.floor(n/1000)+'k':String(n);
  }
}
const citeFailureMessage='Modèles de la Cité indisponibles. Pause : recharger les modèles 3D.';
const aulnaieFailureMessage='Modèles de l’Aulnaie indisponibles. Pause : recharger les modèles 3D.';
let citeFailureNotified=false,aulnaieFailureNotified=false;
function hud(){
  if(!choices.hidden)updateChoiceRoof();
  syncHudInventory();axeWarning();
  $('hud').classList.toggle('night',isNight(s.t));
  const alpine=massifTrip();document.body.classList.toggle('massif-excursion',!!alpine);
  if(alpine){document.body.classList.add('dent-excursion');$('carrelet-model-local').hidden=$('quay-model-local').hidden=true;$('watch').hidden=voyageBar.hidden=voyageExpand.hidden=quayLift.hidden=quaySail.hidden=cablePanel.hidden=true;
   $('aulnaie-model-repere').hidden=true;routeExpanded=false;marker.hidden=true;objectivePoint=null;hint.hidden=false;combatCover.textContent='';
   bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':'Jour'),screenOctant(0,-1,azimuth));$('objective').textContent=alpine.atSea?'Massif · à la barre':'Massif · refuge et mouillage';
   $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp);for(const key of ['hp','stamina','temp'] as const){const gauge=$('gauge-'+key),value=Math.round(s.player[key]);gauge.style.setProperty('--level',value+'%');gauge.querySelector('b')!.textContent=String(value);}
   const thermal=massifThermalReading({atSea:alpine.atSea,ready:!massifBlocked(),wet:isWet(s.t),covered:alpine.exposure.covered,fire:'fire' in alpine.exposure&&alpine.exposure.fire===true,leeward:alpine.exposure.leeward,rate:alpine.thermalRate,temp:s.player.temp,hp:s.player.hp},massifColdBand);
   massifColdBand=thermal.band;massifHadThermal=true;const cover=$('sheltered'),shelterText=thermal.shelter;cover.hidden=!shelterText;
   if(shelterText&&cover.title!==shelterText){cover.title=shelterText;cover.querySelector('small')!.textContent=shelterText;cover.querySelector('use')!.setAttribute('href',shelterText.includes('foyer')||shelterText.includes('Foyer')?'#stat-flame':shelterText==='Sous le vent'?'#stat-wind':'#act-tent');}
   const gauge=$('gauge-temp');gauge.dataset.massifCold=thermal.band;gauge.title=thermal.hint??'Chaleur';if(thermal.notice)feedback(thermal.notice,thermal.band==='recovery');
   for(const id of ['craft','attack'])$<HTMLButtonElement>(id).disabled=true;mapButton.disabled=true;document.body.classList.toggle('aboard',alpine.atSea);
   const control=massifFieldControls(massifOwner!.session,!massifBlocked()),builder=$<HTMLButtonElement>('build'),buildLabel=control.build==='discover'?'Explorer la Combe':'Construire';builder.querySelector('span')!.textContent=buildLabel;builder.setAttribute('aria-label',buildLabel);builder.disabled=control.build==='none'||blocked();builder.hidden=control.build==='none';
   const yard=chantierLab?chantierView(massifOwner!.session,!massifBlocked()):null,yardAction=control.action==='none'&&!!yard?.action;
   const btn=$<HTMLButtonElement>('gather'),resource=control.resource,label=yardAction?'Ancien chantier':resource?(resource.kind==='bois'?'Récolter du bois':resource.kind==='pierre'?'Récolter la pierre':'Récolter la fibre'):control.action==='dock'?'Accoster':control.action==='embark'?'Rembarquer':alpine.atSea?'À la barre':'Explorer à pied';btn.querySelector('span')!.textContent=label;btn.setAttribute('aria-label',label);btn.removeAttribute('aria-describedby');if(resource)btn.dataset.resourceTarget=resource.id;else btn.removeAttribute('data-resource-target');btn.disabled=control.action==='none'&&!yardAction||massifBuilding||blocked();btn.classList.toggle('primary',!btn.disabled);
   if(massifBuilding)hint.hidden=true;else bearing(hint,thermal.hint??(massifBlocked()?'Massif : modèles indisponibles · Pause pour recharger.':resource?'Ressource à portée · '+resource.left+' restant.':yard?.hint??(alpine.atSea?'Navigue vers le mouillage, ralentis avant d’accoster.':control.build==='discover'?'La Combe peut être explorée librement ; le canot attend.':'Le canot attend au mouillage. Explore le relief.')),alpine.atSea?screenOctant(alpine.target.x-alpine.player.x,alpine.target.z-alpine.player.z,azimuth):null);return;
  }
  if(massifLab){const b=$<HTMLButtonElement>('build');b.hidden=false;b.querySelector('span')!.textContent='Construire';b.removeAttribute('aria-label');if(massifHadThermal){massifHadThermal=false;massifColdBand='none';const gauge=$('gauge-temp');delete gauge.dataset.massifCold;gauge.title='Chaleur';const cover=$('sheltered');if(cover.title!=='À couvert'){cover.title='À couvert';cover.querySelector('small')!.textContent='À couvert';cover.querySelector('use')!.setAttribute('href','#act-tent');}}}
  if(dentLab){
   const d=dentTrip();document.body.classList.toggle('dent-excursion',!!d);if(d){
    $('carrelet-model-local').hidden=$('quay-model-local').hidden=true;
    $('watch').hidden=voyageBar.hidden=voyageExpand.hidden=quayLift.hidden=quaySail.hidden=cablePanel.hidden=true;
    $('aulnaie-model-repere').hidden=true;routeExpanded=false;marker.hidden=true;objectivePoint=null;hint.hidden=false;combatCover.textContent='';
    bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':'Jour'),screenOctant(0,-1,azimuth));
    $('objective').textContent=d.atSea?'Dent Blanche · à la barre':'Dent Blanche · refuge et amer';
    $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp);
    for(const key of ['hp','stamina','temp'] as const){const gauge=$('gauge-'+key),value=Math.round(s.player[key]);gauge.style.setProperty('--level',value+'%');gauge.querySelector('b')!.textContent=String(value);}
    $('sheltered').hidden=!d.exposure.covered;for(const id of ['craft','build','attack'])$<HTMLButtonElement>(id).disabled=true;mapButton.disabled=true;
    document.body.classList.toggle('aboard',d.atSea);
    const ponton=dentPontonBlocked(),btn=$<HTMLButtonElement>('gather'),label=atMassifPass()?(massifOwner?'Prendre la passe alpine':'Massif · créer une copie'):(d.atSea?(d.action?'Accoster':'À la barre'):(d.action?'Rembarquer':'Explorer à pied'));
    btn.querySelector('span')!.textContent=label;btn.setAttribute('aria-label',label);btn.removeAttribute('aria-describedby');btn.removeAttribute('data-resource-target');btn.disabled=!(d.action||atMassifPass())||ponton;btn.classList.toggle('primary',(d.action||atMassifPass())&&!ponton&&!blocked());
    const ready=dentScene?.status().model==='blender';
    const text=ponton?pontonMessage():!ready&&!d.atSea?'Refuge indisponible · Pause pour recharger. Retour au mouillage possible.':d.atSea?'Navigue vers le mouillage, ralentis avant d’accoster.':'Explore le refuge ; le canot attend au mouillage.';
    bearing(hint,text,ponton?null:screenOctant(d.target.x-d.player.x,d.target.z-d.player.z,azimuth));return;
   }
  }
  const trip=presentationCloches(session);
  const nearCite=!trip&&!mode&&!surveying&&!blocked()&&surLeChantierCite(s),citeFailed=canvas.dataset.citeOuvrage==='erreur'||canvas.dataset.halleCite==='erreur';
  if(!citeFailed||s.region!=='shoal')citeFailureNotified=false;
  if(canvas.dataset.citeOuvrage==='blender'&&canvas.dataset.halleCite==='blender'&&!note.hidden&&note.textContent===citeFailureMessage)feedback('Modèles de la Cité rechargés.');
  // Preserve action hints and any current feedback; offer a local warning once,
  // with the persistent retry state under Pause > Modèles 3D. No save mutation.
  if(nearCite&&citeFailed&&!citeFailureNotified&&(note.hidden||!note.textContent)){citeFailureNotified=true;feedback(citeFailureMessage,false);}
  const localAulnaie=s.region==='shoal'&&s.shoalVisited?islandToLocal(s.seed,'shoal',s.player):null;
  const nearAulnaie=!trip&&!mode&&!surveying&&!blocked()&&!!localAulnaie&&Math.abs(localAulnaie.x)<=20&&localAulnaie.z>=26&&localAulnaie.z<=44;
  const aulnaieFailed=canvas.dataset.aulnaieOuvrages==='erreur';
  // The models can be absent while the native passage/quay remains real.
  // Local persistent status is distinct from the short action/result notice.
  const aulnaieRepere=$('aulnaie-model-repere');
  const service=aiguillesService(s.seed),nearAiguilles=!trip&&!mode&&!surveying&&!blocked()&&!!localAulnaie&&
    (dist(localAulnaie,service.lever)<3.5||!!s.aiguillesServiceOpen&&Math.abs(localAulnaie.x-service.bridge.x)<=service.bridge.width/2+2&&Math.abs(localAulnaie.z-service.bridge.z)<=service.bridge.depth/2+2);
  const ouvrageMissing=(nearAulnaie||nearAiguilles&&!!s.aiguillesServiceOpen)&&canvas.dataset.aulnaieOuvrages!=='blender';
  const repereMissing=(nearAulnaie||nearAiguilles)&&canvas.dataset.gouletGestes!=='blender';
  const localFailure=ouvrageMissing&&aulnaieFailed||repereMissing&&canvas.dataset.gouletGestes==='erreur';
  const localFamily=nearAiguilles?'Aiguilles':'Aulnaie';
  const aulnaieRepereText=ouvrageMissing||repereMissing?
    (localFailure?localFamily+' · modèles indisponibles · Pause pour recharger':
      localFamily+' · '+(ouvrageMissing&&repereMissing?'ouvrages et repères':ouvrageMissing?'ouvrages':'repères')+' en chargement'):'';
  if(aulnaieRepere.textContent!==aulnaieRepereText)aulnaieRepere.textContent=aulnaieRepereText;
  if(aulnaieRepere.hidden===!!aulnaieRepereText)aulnaieRepere.hidden=!aulnaieRepereText;

  if(!aulnaieFailed||s.region!=='shoal')aulnaieFailureNotified=false;
  if(canvas.dataset.aulnaieOuvrages==='blender'&&!note.hidden&&note.textContent===aulnaieFailureMessage)feedback('Modèles de l’Aulnaie rechargés.');
  if(nearAulnaie&&aulnaieFailed&&!aulnaieFailureNotified&&(note.hidden||!note.textContent)){aulnaieFailureNotified=true;feedback(aulnaieFailureMessage,false);}
  setHalleNotice(!trip&&!mode&&!surveying&&!blocked()&&!s.cite&&surLeChantierCite(s));
  if(trip){
    $('carrelet-model-local').hidden=true;
    $('quay-model-local').hidden=true;
    $('watch').hidden=true;voyageBar.hidden=true;routeExpanded=false;marker.hidden=true;objectivePoint=null;hint.hidden=false;combatCover.textContent='';
    bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':'Jour')+(isWet(s.t)?' · Pluie':''),screenOctant(0,-1,azimuth));
    $('objective').textContent=nomsExcursion(session)!.marker;
    const local=forgeWarmth(session),shelterLabel=local.covered?(local.fire?'Foyer abrité':'À couvert'):'';
    $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp)+(shelterLabel?' · '+shelterLabel:'');
    for(const key of ['hp','stamina','temp'] as const){
      const gauge=$('gauge-'+key),value=Math.round(s.player[key]);
      gauge.style.setProperty('--level',value+'%');gauge.querySelector('b')!.textContent=String(value);
    }
    const coverMark=$('sheltered');coverMark.hidden=!local.covered;
    if(shelterLabel){coverMark.title=shelterLabel;coverMark.querySelector('small')!.textContent=shelterLabel;coverMark.querySelector('use')!.setAttribute('href','#act-tent');}
    for(const id of ['craft','attack'])$<HTMLButtonElement>(id).disabled=true;
    buildTool.disabled=trip.atSea||!session.arpentage;buildTool.querySelector('span')!.textContent=session.arpentage?'Arpenter':'Construire';
    buildTool.querySelector('use')!.setAttribute('href',session.arpentage?'#act-chalk':'#act-tent');
    mapButton.disabled=!session.seen||canotBlocked();
    document.body.classList.toggle('aboard',trip.atSea);
    quayLift.hidden=true;quaySail.hidden=true;cablePanel.hidden=true;
    const work=!trip.atSea&&!trip.action?forgeAction(session):null,learn=!work&&!trip.atSea&&!trip.action&&chalkAvailable(session);
    const label=trip.atSea?(trip.action?'Accoster':'À la barre'):(trip.action?'Rembarquer':work?.label??(learn?'Étudier le calcaire':'Agir'));
    const actionButton=$<HTMLButtonElement>('gather');
    actionButton.querySelector('span')!.textContent=label;actionButton.setAttribute('aria-label',label);
    actionButton.removeAttribute('aria-describedby');actionButton.removeAttribute('data-resource-target');
    actionButton.disabled=trip.atSea&&!trip.action||forgeModelBlocked();
    actionButton.classList.toggle('primary',(trip.action||learn||!!work?.ready)&&!blocked()&&!canotEmbarkBarrier(session,canotReady()));
    const localBar=clochesBarHint(session,matchMedia('(pointer:coarse)').matches,trip);
    const fieldText=localBar?.text??(work?work.hint:learn?'Calcaire friable · étudie sa trace':'Au sec à terre · le canot reste au quai');
    const quaiText=s.player.temp>35&&!work&&!learn?clochesQuayStatusHint(trip,canvas.dataset.quaiCloches):null;
    bearing(hint,quaiText?(trip.atSea?fieldText:'Canot au mouillage')+' · '+quaiText:fieldText,
      (localBar&&!localBar.bearing)||learn||work?null:screenOctant(trip.target.x-trip.player.x,trip.target.z-trip.player.z,azimuth));
    if(surveying&&s.player.temp>35)hint.hidden=true;
    surveyHud();return;
  }
  mapButton.disabled=canotBlocked();buildTool.querySelector('span')!.textContent='Construire';
  buildTool.querySelector('use')!.setAttribute('href','#act-tent');
  const availability=!blocked()&&!mode?watchAvailability(s):null;
  watchButton.hidden=!availability||(!watching&&!availability.ok);
  const watchText=watching==='pluie'?'Interrompre l’attente (×'+WATCH_MULTIPLIER+')':watching?'Interrompre la veille (×'+WATCH_MULTIPLIER+')':
    availability?.ok&&availability.mode==='pluie'?RAIN_WATCH_LABEL:'Veiller près du feu';
  if(watchButton.textContent!==watchText){watchButton.setAttribute('aria-pressed',String(!!watching));watchButton.textContent=watchText;}
  bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':isDarkening(s.t)?'Crépuscule':'Jour')+(isWet(s.t)?' · Pluie':'')+' · N',screenOctant(0,-1,azimuth));
  const cover=warmth(s),coverLabel=isWet(s.t)?'À l’abri de la pluie':'À couvert';
  const lee=shoalWindShelter(s,cover),shelterLabel=lee==='mur'?'Vent freiné':lee==='relief'?'Sous le vent':coverLabel;
  $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp)+(cover.covered||lee?' · '+shelterLabel:'');
  for(const key of ['hp','stamina','temp'] as const){
    const gauge=$('gauge-'+key),value=Math.round(s.player[key]);
    gauge.style.setProperty('--level',value+'%');
    gauge.querySelector('b')!.textContent=String(value);
  }
  const sheltered=$('sheltered');
  sheltered.hidden=!cover.covered&&!lee;
  if(sheltered.title!==shelterLabel){
    sheltered.title=shelterLabel;
    sheltered.querySelector('small')!.textContent=shelterLabel;
    sheltered.querySelector('use')!.setAttribute('href',lee?'#stat-wind':'#act-tent');
  }
  const voyage=voyageStatus(s);
  const passReady=!mode&&!blocked()&&clochesPassageDisponible(session);
  const reefOnDirectRoute=voyage.atSea&&voyage.action==='none'&&reefBlocksDirectRoute(s.chart,s.player,voyage.target);
  const carrelet=worldCarreletStatus(s),cable=drawCablePanel(carrelet,voyage.action==='embark');
  const canChooseRoute=started&&!blocked()&&voyage.unlocked&&!s.cite?.auPonton&&(voyage.action!=='none'||voyage.atSea);
  const shelterAdvice=canChooseRoute&&!mode&&!voyage.atSea?quayShelterAdvice(s):null;
  // À la cale, ne pas déplier la passe parce que le panneau inerte a été retiré.
  const quietReceiverQuay=voyage.action==='embark'&&untouchedCableReceiver(cable);
  const compactRoute=canChooseRoute&&(!cablePanel.hidden||quietReceiverQuay);
  // Le mode pose masque les commandes de cale sans fermer la sélection ouverte.
  if(!mode&&!compactRoute)routeExpanded=false;
  voyageExpand.hidden=!!mode||!compactRoute||routeExpanded;
  voyageBar.hidden=!!mode||!canChooseRoute||(compactRoute&&!routeExpanded);
  voyageExpand.setAttribute('aria-expanded',String(routeExpanded&&!voyageBar.hidden));
  if(!voyageExpand.hidden){
    const chosen=voyage.passage==='large'?'Large':'Chenal', label='Passe · '+chosen;
    if(voyageExpand.textContent!==label){
      voyageExpand.textContent=label;
      voyageExpand.setAttribute('aria-label',label+' sélectionné · comparer les passes');
    }
  }
  $('sail-wide').setAttribute('aria-pressed',String(voyage.passage==='large'));
  $('sail-lee').setAttribute('aria-pressed',String(voyage.passage==='chenal'));
  routePicks.hidden=voyage.atSea;voyageEstimate.hidden=voyage.atSea;
  // Only warn at embarkation when the cable panel cannot already show the load.
  const leftAtGoulet=!voyageBar.hidden&&cablePanel.hidden&&s.region==='shoal'&&voyage.action==='embark'&&cable?
    cable.enTrajet+cable.auQuai:0;
  const leftCounterweight=!voyageBar.hidden&&cablePanel.hidden&&s.region==='shoal'&&voyage.action==='embark'&&
    (carrelet?.phase==='descending'||carrelet?.phase==='received');
  const cargoText=leftCounterweight?'Le contrepoids reste au Goulet.':
    leftAtGoulet===1?'1 pierre reste au Goulet.':leftAtGoulet>1?leftAtGoulet+' pierres restent au Goulet.':'';
  voyageCargo.toggleAttribute('hidden',!cargoText);
  if(voyageCargo.textContent!==cargoText)voyageCargo.textContent=cargoText;
  if(!voyageBar.hidden){
    if(voyage.atSea){
      const inShadow=reefShelter(s.chart,s.player)>.45;
      const route=voyage.pontonCite?'Passe de Duskvarn':voyage.passage==='large'?'Large':'Chenal';
      const seaNotice=route+' · '+(inShadow?'Abri du récif':voyage.exposure>.54?'Embruns forts':'Embruns faibles')+
        ' · '+Math.abs(voyage.speed).toFixed(1)+' m/s';
      if(voyageInfo.textContent!==seaNotice)voyageInfo.textContent=seaNotice;
    }else{
      const preview=passagePreview(s);
      const note=shelterAdvice==='arrival'?'Foyer abrité à la cale d’arrivée':
        preview.recommended==='chenal'?'Pluie forte · chenal conseillé':'Sans pluie · large conseillé';
      if(voyageInfo.textContent!==note)voyageInfo.textContent=note;
      for(const [suffix,course] of [['wide','large'],['lee','chenal']] as const){
        const {distance,cooling}=preview[course],value=$('sail-'+suffix+'-cold');
        const text=Math.round(distance)+' m · ≈ −'+Math.round(cooling);
        if(value.textContent!==text)value.textContent=text;
        value.setAttribute('aria-label',Math.round(distance)+' mètres, environ '+Math.round(cooling)+' points de chaleur perdus');
      }
    }
  }
  document.body.classList.toggle('aboard',voyage.atSea);
  for(const id of ['craft','build','attack'])($<HTMLButtonElement>(id)).disabled=voyage.atSea||ateliersBlocked()||(id==='attack'&&!!axeReason({kind:'strike'}));
  objectivePoint=null;localSchool=false;
  const foot=!mode&&!voyage.atSea?footInteraction(s):null;
  const liftAtQuay=!blocked()&&foot?.kind==='boat'&&canLiftQuayCounterweight(s);
  const sailAtQuay=!blocked()&&foot?.kind==='boat'&&sailclothNearby(s);
  const leavingQuayAction=(!liftAtQuay&&document.activeElement===quayLift)||(!sailAtQuay&&document.activeElement===quaySail);
  quayLift.hidden=!liftAtQuay;quayLift.disabled=liftAtQuay&&!!carreletReason('lift');quaySail.hidden=!sailAtQuay;quaySail.disabled=sailAtQuay&&!!quayReason('sailcloth');
  const localModel=carreletHeldBlocked()?(carreletReason('set-down')||'Contrepoids en chargement.'):foot?.kind==='carrelet'?carreletReason(foot.action):heavyKind?carreletReason(heavyKind):liftAtQuay?carreletReason('lift'):carrelet?.atLever&&carrelet.caught?carreletReason('release-fish'):'';
  const localCarrelet=$('carrelet-model-local');localCarrelet.hidden=!localModel;if(localModel&&localCarrelet.textContent!==localModel)localCarrelet.textContent=localModel;
  const localQuay=$('quay-model-local');
  // Un retour marin garde son repère natif et la vraie cale au sol, même si les bois sont indisponibles.
  const modelHint=(foot?quayReason(foot.kind):'')||(sailAtQuay?quayReason('sailcloth'):'')||(nearReturnQuay(voyage)&&!quayReady()?(canvas.dataset.quaiRivage==='indisponible'?'Quai 3D indisponible · mouillage natif utilisable.':'Quai 3D en chargement · mouillage natif utilisable.'):'');
  localQuay.hidden=!modelHint;if(modelHint&&localQuay.textContent!==modelHint)localQuay.textContent=modelHint;
  if(leavingQuayAction&&!blocked()&&!mode)$('gather').focus({preventScroll:true});
  localCargo=!blocked()&&foot?.kind==='cargo';
  const ouvrage=foot&&!blocked()&&!surveying?aideOuvrageGoulet(s,foot):null;
  const site=mode?getPlace():null;
  const check=mode&&site&&checkBuild(mode,site,angle,allowCrate);
  const match=mode&&site?alignChalk(session,mode,site,allowCrate):null;surveyAlign.hidden=!match;
  const aligned=!!match&&explicitAlignment&&match.angle===angle&&match.point.x===site?.x&&match.point.z===site?.z;surveyAlign.textContent=aligned?'Aligné':'Aligner';surveyAlign.setAttribute('aria-pressed',String(aligned));
  const campContext=!mode&&settledCampContext(s);
  const localHarvest=s.region==='home'&&s.dawn&&foot?.kind==='production'&&foot.canCollect;
  let description=mode?'':foot?.hint??context(s);
  if(s.region==='shoal'&&foot?.kind==='none'&&description==='Explore le littoral et les sous-bois.')
    description=surLeChantierCite(s)?(s.cite?'Retour à pied par le quai haut':'Le treuil de la halle est au bout du quai'):
      bifurcationHalle(s)?'Halle · par la corniche ou le pont de service':underLee(s)?'Plateau sous le vent':'À pied sur le Goulet';
  if(ouvrage)description=ouvrage.hint;
  if(foot?.kind==='boat'&&(s.player.temp>35||(cover.covered&&cover.fire))){
    if(shelterAdvice==='prepare')description='Toit + feu pour le retour ?';
    else if(shelterAdvice==='prepared')description='Repli prêt pour le retour.';
  }
  if(mode&&site&&check){
    const fromCable=check.ok?constructionFromCable(s,mode,site):0;
    const fromCrate=constructionCrateText(s,mode,site);
    useCrateButton.hidden=!allowCrate&&!(fromCrate&&checkBuild(mode,site,angle,true).ok);
    useCrateButton.setAttribute('aria-pressed',String(allowCrate));
    const sources=[fromCable?'dont '+fromCable+' du bac':'',allowCrate&&fromCrate?'casier : '+fromCrate:''].filter(Boolean).join(' · ');
    const manque=mode==='etabli'&&!check.ok&&check.why==='Il faut '+costText(costs.etabli)?benchBagShortfall():'';
    const label=check.ok?costText(costs[mode])+(mode==='mur'&&useMetalFeet?' + 1 paire':'')+' · '+(sources||(mode==='mur'&&snapWalls&&!explicitAlignment?'Jonction auto':'Pose possible')):
      check.why+(manque?' · Manque au sac : '+manque:'');
    const status=$('build-placement-status');
    const cableUnavailable=cableBuildBlocked(s,cableAssetsReady(),mode,site),visibleLabel=cableUnavailable?label+' · '+cableModelMessage():label;
    if(status.textContent!==visibleLabel)status.textContent=visibleLabel;
    status.dataset.valid=String(check.ok&&!cableUnavailable);
    $<HTMLButtonElement>('place').disabled=cableUnavailable;
  }
  let direction:number|null=null;
  let otherHarvestGuide:P|null=null;
  function direct(p:P,label:string,reach?:number){
    objectivePoint=p;
    const d=labelPoint(p,reach);
    description=label+d.text;
    direction=d.octant;
  }
  const fireDetersEnemy=!mode&&s.enemy?.phase==='traque'&&dist(s.enemy,s.player)<7&&cover.fire&&isNight(s.t);
  if(!s.axe&&!s.dawn&&s.region==='home'&&!campContext&&foot&&description===foot.hint&&!fireDetersEnemy){
    const harvest=foot.kind==='gather'?reach(s):null;
    const surplus=harvest&&s.bag[harvest.kind]>=toolsCost[harvest.kind];
    if(foot.kind==='none'||surplus){
      const nearest=s.nodes.filter(n=>n.left>0&&s.bag[n.kind]<toolsCost[n.kind])
        .sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
      // Le bouton garde sa vraie cible. Ne pas promettre un autre ramassage « à portée ».
      if(nearest&&(!surplus||labelPoint(nearest).octant!==null)){
        direct(nearest,'Cherche : '+({bois:'bois',pierre:'pierre',fibre:'fibres',baies:'baies'})[nearest.kind]+' · ');
        if(harvest)otherHarvestGuide=nearest;
      }
    }
  }
  if(fireDetersEnemy)description='Le feu tient le Fend-Sel à distance.';
  const cableGuide=mode?null:worldCableGuidance(s);
  if(localCargo)description=openCargoLabel;
  else if(foot?.kind==='carrelet'&&foot.action==='raise-net'&&carrelet){
    const bank=carrelet.net.school;
    localSchool=bank==='sur-filet';
    objectivePoint=localSchool?carrelet.site.net:null;
    description=bank==='sur-filet'?'Banc sous le filet : relève !':
      bank==='approche'?'Le banc approche : attends.':'Le banc s’éloigne : attends son retour.';
  }
  else if((carrelet?.atLever&&foot?.kind==='none')||(foot?.kind==='carrelet'&&foot.action!=='set-down'))
    description=foot?.hint??description;
  else if(cableGuide)direct(cableGuide.target,cableGuide.label+' · ',cableGuide.reach);
  else if(!mode&&!voyage.atSea&&s.region==='shoal'&&s.player.temp>35&&foot?.kind==='none'&&dist(s.player,s.shoal.plateau)<4){
    // Name the low passage separately from the vestige on the northern crest.
    const bordNord=s.player.z<s.shoal.plateau.z-1.35;
    const lisiereBasse=!bordNord&&s.player.x<s.shoal.plateau.x-.8;
    if(!lisiereBasse&&s.shoalReserveSeen&&!s.shoalWindKnown)
      description='Un vestige se dresse sur la crête, au-dessus du plateau.';
    else if(lisiereBasse&&!s.aiguillesCitySeen&&!s.aiguillesServiceOpen&&!s.cite)
      description='Le défilé continue entre les falaises, vers l’est.';
  }
  else if(voyage.unlocked&&!mode&&voyage.atSea){
      if(voyage.rockAhead){description='Roche · recule puis longe le bord';direction=null;objectivePoint=null;}
      else if(reefOnDirectRoute)description='Récif sur la route directe';
      else if(voyage.action==='return'||voyage.action==='none'){
        const touch=matchMedia('(pointer:coarse)').matches;
        const targetLabel=voyage.pontonCite?'Ponton de Duskvarn':voyage.targetKind==='mouillage'?(voyage.destination==='shoal'?'Mouillage du Goulet':'Mouillage du Rivage'):
          voyage.passage==='large'?'Bouées claires':'Bouées bleues';
        const tip=voyage.action==='return'?(touch?'Manche vers le haut : ramer · ':'Z ou ↑ : ramer · '):'';
        direct(voyage.target,tip+targetLabel+' · ',2);
      }
      else objectivePoint=voyage.target;
  }else if(morningSteleNearby(s)&&!mode&&!campContext&&!localHarvest&&dist(s.ruins,s.player)>3.3){
    const d=labelPoint(s.ruins,3.3);
    if(s.region==='home'&&foot&&d.octant!==null&&steleBehindRefuge(s.player,s.shelter,s.ruins,d.octant,azimuth)){
      description=(foot.kind==='none'?'':foot.hint+' · ')+'Stèle derrière le refuge';
      direction=null;objectivePoint=null;
    }else{
      objectivePoint=s.ruins;direction=d.octant;description+=' · Stèle : '+d.text;
    }
  }
  else if(!mode&&s.region==='home'&&voyage.unlocked&&voyage.action==='none'&&!campContext&&!localHarvest&&
    foot?.kind==='none'&&dist(s.player,s.rack)<13){
    const waiting=s.cargo==='livre'||s.cargo==='enRoute';
    direct(waiting?s.rack:voyage.target,description+(waiting?' · Treuil : ':' · Canot : '),waiting?4.4:2.8);
  }
  // Le treuil reste accessible en s’en approchant, sans détour imposé à un camp déjà prêt.
  else if(!mode&&firstNightPreparation(s)==='voile'&&dist(s.rack,s.player)>4.4)
    direct(s.rack,description+' · Treuil : ',4.4);
  else if(!mode&&!s.dawn&&s.region==='home'&&s.choice==='toit'&&dist(s.shelter,s.player)>2.45&&
    !s.buildings.some(b=>b.kind==='feu'))direct(s.shelter,'Ton toit est prêt · ',2.45);
  const halt=mode?null:shoalColdHalt(s,followingColdHalt);
  followingColdHalt=!!halt;
  const refuge=!mode&&!blocked()&&!localCargo?homeColdRefuge(s):null;
  const underFirstStormCover=!s.dawn&&s.region==='home'&&cover.covered&&isWet(s.t);
  if(halt){localSchool=false;direct(halt,'Froid : halte sous toit · ',.65);}
  else if(refuge)direct(refuge,'Froid : refuge sous roche · ',REFUGE_COVER_RADIUS);
  else if(!blocked()&&s.axe&&!s.choice&&foot?.kind==='none'&&firstStormCold(s)&&cover.covered&&!cover.fire)
    description='Construire → Feu';
  else if(foot?.kind==='boat'&&s.dawn&&s.shoalVisited&&s.region==='home'&&isWet(s.t)&&s.player.temp<=35&&!cover.covered&&!cover.fire){
    // After landing, put the real weather risk before any suggestion to sail again.
    description='Froid : mets-toi à l’abri de la pluie';
    direction=null;objectivePoint=null;
  }else if(!mode&&s.player.temp<=35&&!underFirstStormCover&&!(cover.covered&&cover.fire)){
    const cold=voyage.atSea?'Froid : vise le mouillage':'Froid : cherche un abri et un feu';
    description=voyage.rockAhead?'Froid · recule de la roche':reefOnDirectRoute?'Froid · récif à contourner':cold+' · '+description;
  }
  const wallCover=!blocked()&&!mode&&chargeWallCover(s);
  const coverText=wallCover?'Palissade entre toi et le Fend-Sel.':'';
  if(combatCover.textContent!==coverText)combatCover.textContent=coverText;
  hint.hidden=wallCover;
  const threat=!wallCover&&!blocked()&&!mode?nearbyCharge(s):null;
  if(threat){
    description='Fend-Sel en attaque';
    direction=dist(threat,s.player)>.7?screenOctant(threat.x-s.player.x,threat.z-s.player.z,azimuth):null;
  }
  const patelleThreat=!blocked()&&!mode&&patelleNear(s)&&(s.patelle?.phase==='redressement'||s.patelle?.phase==='souffle');
  if(patelleThreat){
    description=s.patelle?.phase==='redressement'?'Patelle : écarte-toi sur le côté':'Souffle de la Patelle';
    // La flèche de cap serait lue comme une direction d’esquive.
    direction=null;
    objectivePoint=null;
  }
  // No destination diamond on an enemy; keep the once-only attack announcement unchanged.
  if(wallCover||threat)objectivePoint=null;
  const normalCap=objective(s), calm=!threat&&!wallCover&&!patelleThreat&&s.player.temp>35;
  const atQuietQuay=normalCap===OPEN_QUAY_CAP&&calm&&!mode&&!blocked()&&foot?.kind==='boat'&&voyage.action==='embark'&&
    s.region==='home'&&s.shoalVisited&&s.nav.mode==='moored'&&s.nav.dock==='home'&&
    !(s.enemy?.phase==='traque'&&dist(s.enemy,s.player)<7);
  const planks=atQuietQuay?readyPlanksNearby(s):0;
  // Après un voyage, un lot prêt garde le titre qu'il avait déjà, même sous le toit.
  const progress=localHarvest&&(!campContext||s.shoalVisited)&&!blocked()&&calm?'Au Rivage · production prête':
    planks?'Scierie · '+planks+' planches prêtes':normalCap;
  // Seul le titre de la charge livrée change ; le repère et les gestes restent natifs.
  const cap=progress==='Goulet noir · récupère la charge'?cableQuayTitle(cable):progress;
  if($('objective').textContent!==cap)$('objective').textContent=cap;
  if(pontonBlocked()&&!passReady){description=(voyage.atSea?'Accoster':'Rembarquer')+' · '+pontonMessage();direction=null;}
  if(cableTransitBarrier()){description='Transit conservé · '+cableTransitMessage();direction=null;}
  const refugeWaiting=creatureBlocked()==='refuge'&&canvas.dataset.refugeRoche!=='indisponible';
  if(refugeWaiting){description='Refuge sous roche · modèle Blender en chargement';direction=null;objectivePoint=null;hint.hidden=false;}
  if(hintStamp.take(tick))bearing(hint,refugeWaiting?description:passReady?'Une passe s’ouvre au large.':description,refugeWaiting||passReady?null:direction);
  const gatherButton=$<HTMLButtonElement>('gather'),gatherLabel=gatherButton.querySelector('span')!;
  const actionLabel=passReady?'Prendre la passe':voyage.atSea?(voyage.action==='return'?'Revenir au quai':voyage.action==='dock'?(voyage.pontonCite?'Accoster au ponton':'Accoster'):'À la barre'):foot?.label??'Agir';
  // L’indication distante aide à s’orienter ; le bouton reste le geste à portée.
  const namedHarvest=foot?.kind==='gather'&&otherHarvestGuide!==null&&objectivePoint===otherHarvestGuide&&direction!==null;
  const visibleActionLabel=ouvrage?.label??(namedHarvest?foot.hint.replace(' ','\n'):actionLabel);
  gatherButton.toggleAttribute('data-resource-target',namedHarvest);
  if(gatherLabel.textContent!==visibleActionLabel)gatherLabel.textContent=visibleActionLabel;
  const axeNode=foot?.kind==='gather'?reach(s):undefined;
  const invisibleCable=!!mode&&cableBuildBlocked(s,cableAssetsReady(),mode,getPlace())||foot?.kind==='carrelet'&&heavyCableCommandBlocked(s,cableAssetsReady(),foot.action);
  gatherButton.disabled=!!invisibleCable||cableTransitBarrier()||!passReady&&pontonBlocked()||refugeWaiting||voyage.atSea&&!passReady&&!['return','dock'].includes(voyage.action)||!!axeNode&&!!axeReason({kind:'gather',resource:axeNode.kind})||foot?.kind==='carrelet'&&!!carreletReason(foot.action)||!!foot&&!!quayReason(foot.kind);
  gatherButton.classList.toggle('primary',!gatherButton.disabled&&!blocked()&&(voyage.atSea?!gatherButton.disabled:foot!==null&&footActionReady(s,foot))&&!canotEmbarkBarrier(session,canotReady()));
  const actionName=mode?'Action : placer la pièce':ouvrage?.actionName??(foot&&foot.label!=='Agir'?foot.hint:actionLabel);
  if(gatherButton.getAttribute('aria-label')!==actionName)gatherButton.setAttribute('aria-label',actionName);
  const describedBy=gatherButton.getAttribute('aria-describedby');
  const helpId=cargoText?voyageCargo.id:ouvrage?.actionName&&!wallCover&&description===ouvrage.hint?hint.id:null;
  if(helpId&&describedBy!==helpId)gatherButton.setAttribute('aria-describedby',helpId);
  else if(!helpId&&(describedBy===voyageCargo.id||describedBy===hint.id))gatherButton.removeAttribute('aria-describedby');
  if(dentLab&&atDentPass()){
   const label=activeNativeOwner()?'Prendre la passe Dent':'Dent Blanche · créer une copie';
   gatherButton.querySelector('span')!.textContent=label;gatherButton.setAttribute('aria-label',label);gatherButton.disabled=false;gatherButton.removeAttribute('aria-describedby');gatherButton.classList.toggle('primary',!blocked());hint.hidden=false;bearing(hint,'Passe du nord · choix explicite',null);
  }else if(dentLab&&dentRuntime&&s.shoalVisited&&s.region==='shoal'&&s.nav.mode==='sailing'&&s.nav.lastDock==='shoal'&&(activeNativeOwner()??activeDentSource())){
   const site=dentRuntime!.island(s.seed);hint.hidden=false;bearing(hint,'Laboratoire · passe Dent au nord du Goulet',screenOctant(site.center.x-s.nav.x,-30-s.nav.z,azimuth));
  }
  if(surveying&&!wallCover&&!threat&&!patelleThreat&&s.player.temp>35)hint.hidden=true;
  surveyHud();
}

const stopOrbit=bindOrbitDrag(canvas,()=>!blocked()&&!mode,delta=>scene.dragTurn(delta));
const joystick=$('joystick'),knob=$('knob');
function joymove(e:PointerEvent){
  const b=joystick.getBoundingClientRect(),r=Math.max(22,Math.min(b.width,b.height)*.34);
  joy=shapeTouchStick((e.clientX-b.left-b.width/2)/r,(e.clientY-b.top-b.height/2)/r);
  knob.style.transform='translate('+joy.x*r+'px,'+joy.z*r+'px)';
}
joystick.addEventListener('pointerdown',e=>{
  if(blocked()||joystickID>=0)return;
  joystickID=e.pointerId;joystick.setPointerCapture(e.pointerId);joymove(e);e.preventDefault();
});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===joystickID)joymove(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(event,(ev)=>{
  const e=ev as PointerEvent;if(e.pointerId!==joystickID)return;
  joystickID=-1;joy={x:0,z:0};knob.style.transform='';
});
function aimBuild(x:number,y:number){
  const p=scene.aim(x,y);
  if(!p)return false;
  explicitAlignment=false;placement=massifBuilding?{x:Math.round(p.x*4)/4,z:Math.round(p.z*4)/4}:{x:Math.round(p.x),z:Math.round(p.z)};highlightBuild();renderGhost();hud();
  return true;
}
const stopBuildTap=bindBuildTap(canvas,()=>!!mode&&!blocked(),aimBuild);
canvas.addEventListener('pointermove',e=>{
  if(!mode||blocked()||e.pointerType==='touch')return;
  aimBuild(e.clientX,e.clientY);
});
canvas.addEventListener('pointerup',e=>{
  if(!mode||blocked()||e.pointerType==='touch')return;
  if(aimBuild(e.clientX,e.clientY)&&!massifBuilding&&e.pointerType==='mouse'&&e.button===0)applyBuild();
});
canvas.addEventListener('wheel',e=>{if(!blocked()){scene.zoom(e.deltaY>0?1:-1);e.preventDefault();}},{passive:false});

const previewIsland=$('preview-island');
function showIsland(active:boolean){
  intro.classList.toggle('survey',active);
  previewIsland.setAttribute('aria-pressed',String(active));
  previewIsland.textContent=active?'Illustration':'Voir l’île';
}
previewIsland.onclick=()=>showIsland(!intro.classList.contains('survey'));
seedBox.addEventListener('input',()=>showIsland(true));
seedBox.addEventListener('input',()=>{window.clearTimeout(previewTimer);previewTimer=window.setTimeout(redrawSeed,180);});
seedBox.addEventListener('change',redrawSeed);
$('start').addEventListener('click',()=>{
  if(expeditionLab)return;
  sounds.unlock();
  const seed=chosenSeed();
  if(seed===null){feedback('Choisis un nombre entier de 0 à 4 294 967 295.',false);return;}
  const free=ids.find(id=>!occupied(id));
  if(!free){openCarnets(true);return;}
  slot=slots.value=free;
  if(begin(seed===postcard.seed?postcard:newWorld(seed)))feedback('Tu reprends pied dans les sous-bois. Trouve de quoi fabriquer une hache.');
});
$('continue').addEventListener('click',()=>{if(expeditionLab)return;sounds.unlock();const old=getEntry();if(old?.state){if(begin(old.state,old.bytes,old.session,old.canRotate))feedback('Partie reprise, au moment exact de la sauvegarde.');}else if(old?.future||old?.divergent){showSave();openCarnets();}});
$('pause').addEventListener('click',pause);
$('resume').addEventListener('click',pause);
$('return-title').addEventListener('click',async()=>{
  if(!started||menu.hidden||expeditionLeaving)return;
  if(expeditionLab){
    if(!massifTrip()&&(canotBlocked()||boatResumeOwed||carreletHeldBlocked()||cablePreserveEntry&&cableTransitBarrier())){feedback('Modèle en attente : copie conservée. Réessaie avant de quitter.',false);return;}
    if(expeditionStage){
      if(!expeditionStage.save()){feedback('Copie de travail non enregistrée.',false);return;}
      expeditionStage=null;
    }else{
      const mount=activeNativeOwner()||expeditionMount;if(!mount)return;
      expeditionLeaving=true;lockControls();
      const ok=await mount.leave();expeditionLeaving=false;
      if(!ok||mount!==(activeNativeOwner()||expeditionMount)){noteConflict();feedback('La copie reste ouverte : exporte la progression.',false);return;}
      if(massifOwner){massifOwner=null;releaseMassifScene();releaseDentScene();}
      else if(dentLab&&dentOwner){dentOwner=null;releaseDentScene();}
      expeditionMount=null;scene.setMoulin(undefined);
    }
  }else if(!canLeaveSlot())return;
  started=false;boatResumeOwed=false;boatSavePending=false;$('canot-loading-notice').hidden=true;closeSurvey();cancelBuild();lockControls();
  menu.hidden=true;intro.hidden=false;document.body.classList.remove('in-game');
  marker.hidden=true;note.hidden=true;pauseNote.hidden=true;introNote.hidden=true;noteTime=0;
  sounds.update({wet:false,night:false,paused:true,shore:0},0);
  postcard=newWorld(chosenSeed()??seedDefault);s=postcard;setOutline();showSave();
  if(!expeditionLab)$('manage-saves').focus({preventScroll:true});
});
$('save').addEventListener('click',()=>save(true));
bindTouchAction($<HTMLButtonElement>('gather'),action);
bindTouchAction(quaySail,()=>{
  if(quaySail.hidden||blocked()||mode||!sailclothNearby(s)||footInteraction(s).kind!=='boat')return;
  openSailcloth(quaySail);
});
bindTouchAction(quayLift,()=>{
  if(quayLift.hidden||blocked()||mode||!canLiftQuayCounterweight(s))return;
  performCarrelet('lift');
});
function strike(){
  if(alpineTrip())return;
  if(session.excursion)return;
  if(blocked()||!allowAxe({kind:'strike'}))return;
  const enemy=s.enemy,hp=enemy?.hp??0,patelleHp=s.patelle?.hp??54,before=s.fight,r=attack(s);
  const struckPatelle=s.region==='shoal'&&r.ok&&s.patelle!==undefined&&s.patelle.hp<patelleHp;
  const patelleAt=struckPatelle?worldPatelleSite(s).origin:undefined;
  // A swing that misses still costs stamina. A rejected input does not.
  const swing=s.fight>before;
  if(swing)scene.gesture(s,s.axe?'slash':'punch',r.ok?patelleAt??enemy??undefined:undefined);
  const touched=!!enemy&&enemy.hp<hp;
  if(touched)combatImpact.show('fend-sel',enemy);
  if(struckPatelle)combatImpact.show('patelle',patelleAt!);
  const cue=swingCue(r,swing,touched||struckPatelle);
  outcome(touched?{ok:r.ok,why:impactLabel['fend-sel']+'. '+r.why}:r,cue,cue);
}
$('attack').addEventListener('click',strike);
const tabs=[...book.querySelectorAll<HTMLButtonElement>('nav button')];
const benchPlan=$('book-bench-plan');
let category=0;
const benchOnShore=()=>s.buildings.some(b=>b.kind==='etabli'&&legacyBuildingShore(b)===s.region);
function benchBagShortfall(){
  const short={...costs.etabli};
  for(const key of crateResources)short[key]=Math.max(0,short[key]-s.bag[key]);
  return costText(short);
}
benchPlan.onclick=()=>{
  if(!book.open||category!==1||benchOnShore()||atSea(s))return;
  book.close();
  prepareBuild('etabli');
  if(mode==='etabli')construction.querySelector<HTMLButtonElement>('[data-build="etabli"]')?.focus({preventScroll:true});
};
type CampAction=Parameters<typeof manage>[2];
type CampFocus={id:string;action:CampAction};
function engraving(id:string){return cardIcon('#woodcut-'+id,'0 0 64 64');}
function planIcon(id:string){return cardIcon('#plan-'+id,'0 0 24 24');}
function cardIcon(href:string,viewBox:string){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS('http://www.w3.org/2000/svg','use');
  svg.setAttribute('viewBox',viewBox);
  svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  use.setAttribute('href',href);svg.append(use);return svg;
}
function drawCamp(list:HTMLElement,focus?:CampFocus){
  let nextFocus:HTMLElement|undefined;
  const nearby=s.buildings.filter(b=>legacyBuildingShore(b)===s.region).sort((a,b)=>dist(a,s.player)-dist(b,s.player));
  if(!nearby.length)list.textContent='Rien de construit sur cette rive. Construis un potager pour cultiver des baies ou du lin, ou une scierie pour débiter du bois.';
  for(const b of nearby){
    const card=document.createElement('article'),title=document.createElement('strong');
    card.className='camp-card';
    const samePost=focus?.id===b.id;
    if(samePost){title.tabIndex=-1;nextFocus=title;}
    const distance=dist(b,s.player),close=distance<=3.5;
    title.textContent=buildingNames[b.kind]+(b.improved||b.braced||b.kind==='etabli'&&stock(s).bench2?' II':'')+' n° '+b.id.slice(5);
    title.prepend(planIcon(b.kind==='mur'&&b.braced?'mur2':b.kind==='etabli'&&stock(s).bench2?'etabli2':
      b.kind==='jardin'&&b.improved?'jardin2':b.kind==='scierie'&&b.improved?'scierie2':b.kind));
    const range=document.createElement('span');
    range.textContent=distance.toFixed(1).replace('.',',')+' m';
    title.append(range);
    card.append(title);
    if(b.kind==='mur'&&ferrureWallIds(session).includes(b.id)){
      const badge=document.createElement('span');badge.className='ferrure-badge';
      badge.append(planIcon('sabots'),'Ferré');card.append(badge);
    }
    list.append(card);
    const millOwner=activeNativeOwner()||expeditionMount;const activeMill=millOwner?.session.moulin;
    if(activeMill&&(b.id===activeMill.sawId||b.id===activeMill.crateId)){
      const detail=document.createElement('p'),v=moulinView(millOwner!.session);
      detail.textContent='Transmission du moulin liée · '+(v?.rack??0)+' planches prêtes · '+(v?.source??0)+' bois. '+(v?.enabled?'En marche':'Arrêté');
      card.append(detail);
      if(b.id===activeMill.sawId){
        const action=(key:string,label:string,go:()=>{ok:boolean;why:string},disabled=false)=>{
          const btn=document.createElement('button');btn.type='button';btn.dataset.moulin=key;btn.textContent=label;btn.disabled=disabled||!close;
          btn.onclick=()=>{if(canotBlocked()||carreletHeldBlocked()||constructionBlocked()||scene.expeditionMoulinStatus()!=='blender'||canvas.dataset.scierie!=='blender'||canvas.dataset.casier!=='blender'){feedback('Modèles en attente, aucun débit.',false);return;}const r=go();outcome(r,'outil');drawBook();$('book-note').textContent=r.why;};card.append(btn);
        };
        const m=millOwner!.session;
        const linkedBox=s.buildings.find(k=>k.id===activeMill.crateId);
        action('charge','Déposer 3 bois',()=>chargeMoulin(m,3),s.bag.bois<3||!linkedBox||dist(s.player,linkedBox)>3.5||crateTotal(linkedBox.crate)+3>CRATE_LIMIT);
        action('toggle',v?.enabled?'Arrêter le moulin':'Démarrer le moulin',()=>setMoulinEnabled(m,!m.moulin?.enabled));
        action('take','Retirer les planches',()=>massifOwner?massifOwner.takePlanks(m.moulin?.rack??0):takeMoulinPlanks(m,m.moulin?.rack??0),!(v?.rack)||stock(s).planche+(v?.rack??0)>99);
      }
      continue;
    }
    if(expeditionStage&&b.kind==='scierie'&&close){
      const stage=expeditionStage;
      const box=s.buildings.find(k=>k.kind==='casier'&&!moulinInstallBlocker(stage.session,b.id,k.id,true));
      if(box&&expeditionRepo){
        const install=document.createElement('button');install.type='button';install.dataset.moulin='install';install.textContent='Installer un moulin dans une copie (2 bois, 2 pierre, 2 planches, 1 corde)';card.append(install);
        let confirmed:SlotBytes|null=null;
        install.onclick=async()=>{
          if(expeditionStage!==stage||!book.open||expeditionLeaving||!heroReady()||canotBlocked()||carreletHeldBlocked()||constructionBlocked())return;
          if(!confirmed){if(!stage.save()){feedback('Copie de travail changée.',false);return;}confirmed=stage.pair();install.textContent='Confirmer le coût et la création de la copie indépendante';return;}
          const snapshot=confirmed;confirmed=null;expeditionLeaving=true;book.inert=true;lockControls();
          $('book-note').textContent='Vérification des modèles et de la copie…';
          const result=await activateStageMoulin(stage,expeditionRepo,'moulin-'+stage.id,b.id,box.id,snapshot,true,()=>expeditionStage===stage&&book.open&&heroReady()&&!canotBlocked()&&!carreletHeldBlocked()&&!constructionBlocked(),()=>scene.prepareExpeditionParts());
          expeditionLeaving=false;book.inert=false;
          if(result.kind==='mounted'){
            if(!heroReady()){feedback('Copie créée séparément ; modèle en attente.',false);return;}
            expeditionMount=result.mount;book.close();if(begin(result.mount.session.cloches.world,emptySlot(),result.mount.session.cloches)){expeditionStage=null;feedback('Moulin installé, copie enregistrée. Originaux conservés.');}else{expeditionMount=null;feedback('Copie créée séparément.',false);}
          }else{feedback(result.kind==='created'?'Copie créée séparément, reprends-la depuis le titre.':'Installation refusée, aucun débit dans la copie de travail.',false);drawBook();}
        };
      }
    }
    function button(label:string,action:CampAction,disabled=false){
      const btn=document.createElement('button');
      btn.textContent=label;btn.disabled=disabled;
      if(samePost&&!disabled&&(focus?.action===action||(focus?.action==='sciage'&&action==='sciage-casier'))){
        nextFocus=btn;
        btn.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault();});
      }
      btn.onclick=e=>{
        if(action==='remove'&&!btn.dataset.confirm){
          btn.dataset.confirm='yes';
          const materials=salvageText(s,b),metal=ferrureWallIds(session).includes(b.id);
          btn.textContent=(materials?'Confirmer · '+materials+' rendus':'Confirmer · aucun matériau rendu')+(metal?' + paire de sabots':'');
          return;
        }
        const keep=action==='collect'&&e.detail===0&&document.activeElement===btn;
        if(action==='brace'&&canvas.dataset.constructionBois!=='blender'){
          $('book-note').textContent=constructionUnavailable();return;
        }
        const result=manageClochesSession(session,b.id,action);
        if(result.ok)scene.gesture(s,action==='collect'?'pickup':'build',b);
        outcome(result,'outil');
        const following=result.ok?current?.recipe.job:action;
        drawBook(keep&&following?{id:b.id,action:following}:undefined);
        $('book-note').textContent=result.why;
      };
      card.append(btn);
    }
    if(b.kind==='casier'){
      const total=crateTotal(b.crate), description=document.createElement('p');
      description.className='crate-stock';
      description.textContent=total+' / '+CRATE_LIMIT+' matériaux gardés'+(close?'':' · rapproche-toi pour y accéder.');
      card.append(description);
      if(close){
        if(total>1){
          const take=document.createElement('button');
          take.type='button';take.id=b.id+'-crate-all';take.className='crate-all';
          take.textContent='Tout récupérer · '+total;
          take.onclick=()=>{
            const result=withdrawCrate(s,b.id);
            if(result.ok)scene.gesture(s,'pickup',b);
            outcome(result,'outil');
            drawBook();$('book-note').textContent=result.why;
            const targets=result.ok?crateResources.map(k=>b.id+'-'+k+'-deposit'):[take.id];
            const next=targets.map(id=>document.getElementById(id) as HTMLButtonElement|null)
              .find(btn=>btn&&!btn.disabled);
            (next??$('close-book')).focus({preventScroll:true});
          };
          card.append(take);
        }
        const actions=document.createElement('div');actions.className='crate-controls';
        for(const k of crateResources){
          const label=document.createElement('span');
          const count=b.crate?.[k]??0;
          label.textContent=count+' '+k;label.prepend(engraving(k));actions.append(label);
          for(const direction of ['deposit','withdraw'] as const){
            const btn=document.createElement('button');
            const id=b.id+'-'+k+'-'+direction, other=b.id+'-'+k+'-'+(direction==='deposit'?'withdraw':'deposit');
            btn.type='button';btn.id=id;btn.textContent=direction==='deposit'?'+ Déposer':'− Retirer';
            btn.setAttribute('aria-label',(direction==='deposit'?'Déposer':'Retirer')+' 1 '+k);
            btn.disabled=direction==='deposit'?(total>=CRATE_LIMIT||s.bag[k]<1):count<1;
            btn.onclick=()=>{
              const result=transferCrate(s,b.id,k,direction);
              if(result.ok)scene.gesture(s,'pickup',b);
              outcome(result,'outil');
              drawBook();$('book-note').textContent=result.why;
              for(const target of [id,other]) {
                const restored=document.getElementById(target) as HTMLButtonElement|null;
                if(restored&&!restored.disabled){restored.focus({preventScroll:true});break;}
              }
            };
            actions.append(btn);
          }
        }
        card.append(actions);
        if(total){
          const note=document.createElement('p');note.textContent='Vide le casier avant de le démonter.';card.append(note);
          continue;
        }
      }
    }
    const current=production(b,s.t);
    if(current){
      const {remaining,progress,recipe}=current;
      const meter=document.createElement('progress');
      meter.value=progress;meter.max=1;card.append(meter);
      button(recipe.name+' · '+(remaining?Math.ceil(remaining)+' s':close?'Récupérer ×'+recipe.amount:'Prêt à récupérer'), 'collect',!close||remaining>0);
    }else if(close){
      if(b.kind==='mur'&&!b.braced){
        const why=wallBraceBlocker(s,b.id);
        const info=document.createElement('p');
        info.textContent='Mur II : repousse les charges interceptées du Fend-Sel.'+(why?' '+why:'');
        card.append(info);
        button('Renforcer · 2 planches + 1 corde','brace',!!why);
      }
      const options=jobs.filter(j=>j.kind===b.kind);
      for(const j of options){
        const fromCrate=j.job==='sciage'?scierieCrateWood(s,b.id):0;
        const batchLabel=j.cost+' '+(j.input==='baies'?'baie':j.input)+' → '+j.amount+' '+(j.output==='planche'?'planches':j.output)+' · '+Math.ceil(j.seconds/(b.improved?2:1))+' s';
        button(batchLabel+(fromCrate?' · dont '+fromCrate+' du casier':''),fromCrate?'sciage-casier':j.job,!fromCrate&&s.bag[j.input]<j.cost);
      }
      if(options.length&&!b.improved)button('Vitesse ×2 · 2 planches + 1 corde','improve',stock(s).planche<2||stock(s).corde<1);
      const recycle=document.createElement('details'),label=document.createElement('summary');
      label.textContent='Démontage';recycle.append(label);card.append(recycle);
      const materials=salvageText(s,b);
      button(materials?'Démonter · récupérer '+materials:'Démonter · aucun matériau rendu','remove');
      recycle.append(card.lastElementChild!);
    }
  }
  nextFocus?.focus();
}
function drawBook(campFocus?:CampFocus){
  const a=stock(s);
  $('station').textContent=workshopNear(s)?(a.bench2?'Établi II accessible':'Établi accessible'):'Travail à la main';
  const supplies=$('supplies');
  supplies.replaceChildren();
  const materials={bois:s.bag.bois,pierre:s.bag.pierre,fibre:s.bag.fibre,baies:s.bag.baies,corde:a.corde,planche:a.planche};
  for(const [id,count] of Object.entries(materials)){
    const item=document.createElement('span');
    const name=document.createElement('small');
    name.textContent=id;
    item.append(engraving(id),String(count),name);
    supplies.append(item);
  }
  if(forgeLearned(session)){
    const item=document.createElement('span'),name=document.createElement('small');
    item.dataset.stock='sabots';item.dataset.quantity=String(ferrureStock(session));
    name.textContent=ferrureStock(session)===1?'paire de sabots':'paires de sabots';
    item.append(planIcon('sabots'),item.dataset.quantity,name);supplies.append(item);
  }
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===category)));
  const list=$('recipes');
  list.replaceChildren();
  if(category===3)return drawCamp(list,campFocus);
  if(category===2&&s.carrelet?.caught){
    const card=document.createElement('article'),text=document.createElement('div'),title=document.createElement('strong'),
      effect=document.createElement('p'),button=document.createElement('button');
    title.textContent='Poisson du carrelet · 1';
    effect.textContent='Au foyer, rend jusqu’à '+CARRELET_FISH_HEAL+' points de vie sans consommer d’autre ressource.';
    const why=carreletFishBlocker(s);
    button.type='button';button.id='carrelet-braise';button.textContent=why||'Braiser et manger';button.disabled=!!why;
    button.onclick=()=>{
      const result=eatCarreletFish(s);
      if(result.ok)scene.gesture(s,'eat');
      outcome(result,'silex');$('book-note').textContent=result.why;
      drawBook();(list.querySelector<HTMLButtonElement>('#carrelet-braise')??tabs[category]).focus({preventScroll:true});
    };
    const actions=document.createElement('div'),release=document.createElement('button');
    actions.className='recipe-crate-actions';
    release.type='button';release.id='carrelet-release';
    const near=!!worldCarreletStatus(s)?.atLever,modelReason=near?carreletReason('release-fish'):'';
    release.disabled=!near||!!modelReason;
    release.textContent=modelReason||(near?'Relâcher au carrelet':'Relâche au levier');
    release.onclick=()=>{
      if(!allowCarrelet('release-fish'))return;
      const result=releaseCarreletFish(s);
      outcome(result,'silex');
      drawBook();$('book-note').textContent=result.why;
      (list.querySelector<HTMLButtonElement>('#carrelet-release')??tabs[category]).focus({preventScroll:true});
    };
    actions.append(button,release);
    text.append(title,effect);card.append(engraving('fish'),text,actions);list.append(card);
  }

  const box=atSea(s)?undefined:s.buildings.find(b=>b.kind==='casier'&&b.crate&&
    legacyBuildingShore(b)===s.region&&dist(s.player,b)<=3.5);
  const localStock=box?.crate;
  for(const r of (category===1?[...recipes.slice(3,6),...recipes.slice(9)]:recipes.slice(category*3,category*3+3))){
    const {why:nativeWhy,parts}=recipeState(s,r);const why=nativeWhy||axeReason({kind:'recipe',id:r.id});
    const card=document.createElement('article');
    const title=document.createElement('strong'),effect=document.createElement('p'),price=document.createElement('div');
    price.className='recipe-price';
    title.textContent=r.name;
    effect.textContent=r.effect;
    for(const part of parts){
      const label=document.createElement('span');
      label.dataset.material=part.key;
      label.textContent=part.key+' '+part.have+'/'+part.need;
      label.title=part.key+' · '+part.have+' en réserve, '+part.need+' requis';
      if(part.have<part.need)label.className='short';
      label.prepend(engraving(part.key));
      price.append(label);
    }
    const button=document.createElement('button');
    button.dataset.recipe=r.id;
    button.disabled=!!why;
    button.textContent=why||(category===2?(r.id==='meal'?'Manger':r.id==='soup'?'Boire':'Soigner'):'Fabriquer');
    if(why==='Équipé')button.className='equipped';
    button.onclick=()=>{
      if(!allowAxe({kind:'recipe',id:r.id}))return;
      const result=assemble(s,r.id);
      if(result.ok)scene.gesture(s,r.id==='meal'||r.id==='soup'?'eat':'craft');
      outcome(result,'silex');
      $('book-note').textContent=result.why;
      drawBook();
      const next=list.querySelector<HTMLButtonElement>('[data-recipe="'+r.id+'"]')!;
      (next.disabled?tabs[category]:next).focus({preventScroll:true});
    };
    const text=document.createElement('div');
    text.append(title,effect,price);
    card.append(engraving(r.id),text);
    const missing=parts.filter(({have,need})=>have<need);
    if(r.id==='pic'&&why==='Matériaux manquants'&&missing.length===1&&missing[0].key==='planche'){
      const handPlank=recipes.find(job=>job.id==='planche');
      if(handPlank?.cost.bois&&!recipeState(s,handPlank).why){
        const hint=document.createElement('p');
        hint.id='pic-planche-source';
        hint.textContent='Outils → '+handPlank.name+' · '+handPlank.cost.bois+' bois';
        text.append(hint);
        button.setAttribute('aria-describedby',hint.id);
      }
    }
    const first=crateResources.find(k=>missing.some(part=>part.key===k));
    if(why==='Matériaux manquants'&&box&&localStock&&first&&missing.every(({key,have,need})=>{
      const k=crateResources.find(k=>k===key);
      return k!==undefined&&localStock[k]>=need-have;
    })){
      const actions=document.createElement('div'),link=document.createElement('button');
      actions.className='recipe-crate-actions';
      link.type='button';link.textContent='Voir le casier';
      link.setAttribute('aria-label','Voir le casier pour retirer '+(first==='bois'?'du bois':first==='pierre'?'des pierres':'des fibres'));
      link.onclick=()=>openRecipeCrate(box.id,first);
      actions.append(button,link);card.append(actions);
    }else card.append(button);
    list.append(card);
  }
}
function selectTab(i:number){
  category=i;
  $('recipes').scrollTop=0;
  const offerPlan=i===1&&!benchOnShore();
  benchPlan.hidden=!offerPlan;
  const manque=offerPlan?benchBagShortfall():'';
  const benchNote=offerPlan?'Plan : '+costText(costs.etabli)+' · '+(manque?'Manque au sac : '+manque:'Matériel dans le sac.'):
    'Reste à moins de 3,5 m de ton établi pour utiliser ces recettes.';
  const care=i===2&&started?thermalCare(s,SIM_DT):null;
  const survivalNote=care==='froid'?'Le froid blesse. Un soin ne réchauffe pas.':
    care==='feu'?'Au feu, ta vie remonte sans soin.':'Les soins et repas sont consommés aussitôt.';
  const hasRemoteRelay=i===3&&s.shoalVisited&&navigationUnlocked(s)&&s.buildings.some(b=>
    legacyBuildingShore(b)!==s.region&&(b.kind==='casier'||b.kind==='feu'));
  const campNote='Le temps est suspendu. Portée · 3,5 m.'+(hasRemoteRelay?' Autre rive : Archipel → Relais des deux rives.':'');
  $('book-note').textContent=['Quantités indiquées en réserve / coût.',benchNote,survivalNote,campNote][i];
  drawBook();
}
function openRecipeCrate(id:string,material:typeof crateResources[number]){
  if(!book.open)return;
  selectTab(3);
  const target=document.getElementById(id+'-'+material+'-withdraw');
  if(!(target instanceof HTMLButtonElement)||target.disabled){tabs[3].focus({preventScroll:true});return;}
  const list=$('recipes');
  // Move only the recipe list, instantly even with reduced motion.
  list.scrollTop+=target.getBoundingClientRect().top-list.getBoundingClientRect().top-
    (list.clientHeight-target.offsetHeight)/2;
  target.focus({preventScroll:true});
}
tabs.forEach((tab,i)=>tab.onclick=()=>selectTab(i));
function openBook(){
  if(alpineTrip())return;
  if(session.excursion)return;
  if(blocked()||atSea(s))return;
  watching=null;lockControls();closeSurvey();cancelBuild();hud();selectTab(category);book.showModal();
}
const closeBookButton=$('close-book');
closeBookButton.onclick=()=>book.close();
book.addEventListener('close',()=>{note.hidden=true;noteTime=0;});
$('craft').onclick=openBook;
function toggleWatch(){
  if(alpineTrip())return;
  if(blocked()||mode||atSea(s))return;
  if(watching){const rain=watching==='pluie';watching=null;lag=0;feedback(rain?'Attente interrompue.':'Veille interrompue.');hud();return;}
  const can=watchAvailability(s);
  if(!can.ok){feedback(can.why,false);return;}
  stopMovement();lag=0;watching=can.mode;
  feedback(watching==='pluie'?'Tu attends la fin de la pluie près du feu.':'Tu veilles près du feu. La veille s’arrête si quelque chose change.');hud();
}
watchButton.addEventListener('click',toggleWatch);
function setPassage(course:'large'|'chenal'){
  if(alpineTrip())return;
  if(blocked()||mode||voyageBar.hidden||atSea(s))return;
  const compact=routeExpanded;
  routeExpanded=false;
  outcome(choosePassage(s,course));
  if(compact&&!voyageExpand.hidden)voyageExpand.focus({preventScroll:true});
}
$('sail-wide').addEventListener('click',()=>setPassage('large'));
$('sail-lee').addEventListener('click',()=>setPassage('chenal'));
$('build').addEventListener('click',()=>prepareBuild());
surveyOpen.addEventListener('click',showSurvey);
$('survey-close').addEventListener('click',()=>{closeSurvey();hud();buildTool.focus({preventScroll:true});});
chalkDraw.addEventListener('click',()=>surveyAct('draw'));chalkErase.addEventListener('click',()=>surveyAct('erase'));
$('rotate').addEventListener('click',()=>{angle=(angle+Math.PI/4)%(2*Math.PI);renderGhost();hud();});
$('place').addEventListener('click',applyBuild);
$('cancel-build').addEventListener('click',()=>{cancelBuild();hud();});
$('cancel-choice').addEventListener('click',()=>closeSailcloth());
document.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b=>b.addEventListener('click',()=>{
  if(choices.hidden)return;
  const kind=b.dataset.choice;
  if(kind!=='toit'&&kind!=='treuil')return;
  if(!allowQuay('choose'))return;
  if(kind==='toit'&&canvas.dataset.rivage!=='blender'&&canvas.dataset.voileRefuge!=='blender'){scene.requestRecovered();updateChoiceRoof();return;}
  const r=choose(s,kind);if(r.ok)scene.gesture(s,'use',s.rack);closeSailcloth(r);
}));
document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.addEventListener('click',()=>{
  if(construction.hidden)return;
  const item=b.dataset.build;
  if(massifBuilding&&item!=='toit'&&item!=='feu')return;
  if(item==='caillebotis'||item==='feu'||item==='mur'||item==='porte'||item==='toit'||item==='etabli'||item==='jardin'||item==='scierie'||item==='casier'){if(item!==mode){allowCrate=false;explicitAlignment=false;useMetalFeet=false;}mode=item;highlightBuild();renderGhost();hud();}
}));
$('camera-left').addEventListener('click',()=>rotateCamera(-Math.PI/4));
$('camera-right').addEventListener('click',()=>rotateCamera(Math.PI/4));
$('camera-in').addEventListener('click',()=>scene.zoom(-1));
$('camera-out').addEventListener('click',()=>scene.zoom(1));
const mix:Mix=(()=>{try{return readMix(localStorage);}catch{return {...DEFAULT_MIX};}})();
for(const name of ['ambience','effects','music'] as const){
  const control=$<HTMLInputElement>('mix-'+name);
  const label=$('mix-'+name+'-value');
  control.value=String(Math.round(mix[name]*100));
  const refresh=()=>{
    label.textContent=control.value+' %';
    control.setAttribute('aria-valuetext',control.value+' pour cent');
  };
  refresh();
  control.addEventListener('input',()=>{
    mix[name]=Number(control.value)/100;
    refresh();
    sounds.setLevels(mix);
    try{saveMix(localStorage,mix);}catch{}
  });
}
sounds.setLevels(mix);
$('mute').addEventListener('click',e=>{
  soundMuted=!soundMuted;sounds.setMuted(soundMuted);(e.currentTarget as HTMLElement).setAttribute('aria-pressed',String(soundMuted));
  (e.currentTarget as HTMLElement).textContent=soundMuted?'Son coupé':'Son activé';
});
slots.addEventListener('change',()=>{
  if(expeditionLab)return;
  const selected=slots.value;
  if((canotBlocked()||boatResumeOwed||carreletHeldBlocked()||cablePreserveEntry&&cableTransitBarrier())&&!occupied(selected)){slots.value=slot;feedback(cablePreserveEntry&&cableTransitBarrier()?'Transit conservé : réessaie le modèle ou exporte le carnet avant de copier.':carreletHeldBlocked()?'Contrepoids en attente : réessaie son chargement ou exporte le carnet avant de copier.':'Canot indisponible : réessaie son chargement ou exporte le carnet avant de copier.',false);return;}
  if(selected===slot||!['1','2','3'].includes(selected))return;
  const existing=getEntry(selected);
  if(existing?.state){if(!canLeaveSlot()){slots.value=slot;return;}slot=selected;begin(existing.state,existing.bytes,existing.session,existing.canRotate);feedback('Emplacement '+slot+' repris.');}
  else if(existing?.future){slots.value=slot;feedback(newerCarnetMessage,false);}
  else if(existing?.divergent){slots.value=slot;feedback('Deux versions de ce carnet restent à préserver. Exporte-les ou copie une version dans un carnet libre depuis l’accueil.',false);}
  else if(occupied(selected)){slots.value=slot;feedback('Ce carnet est illisible. Il n’a pas été écrasé.',false);}
  else {save();slot=selected;trackSlot(emptySlot());if(save(true))feedback('Copie enregistrée dans l’emplacement '+slot+'.');}
});
$('export').addEventListener('click',()=>{
  if(massifOwner&&started)download(saveExpedition(massifOwner.session),'duskvarn-massif-progression-'+s.seed);
  else if(dentLab&&started&&dentOwner)download(saveExpedition(dentOwner.session),'duskvarn-dent-progression-'+s.seed);
  else if(started&&expeditionStage)download(saveExpedition(expeditionStage.session),'duskvarn-travail-'+s.seed);
  else if(started&&expeditionMount)download(saveExpedition(expeditionMount.session),'duskvarn-v11-progression-'+s.seed);
  else if(started&&!expeditionLab)download(saveClochesSession(session),'duskvarn-graine-'+s.seed);
});
$<HTMLInputElement>('import').addEventListener('change',async e=>{
  const input=e.currentTarget as HTMLInputElement,f=input.files?.[0];input.value='';
  if(!f)return;
  const source=writer;
  const result=await importCarnet(f,()=>!menu.hidden&&writer===source,true);
  if(!result)return;
  if('error' in result)feedback(result.error,false);
  else feedback('Partie importée dans l’emplacement '+result.id+'.');
});

let closingBookWithEnter=false;
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k==='enter'){
    // La fermeture rend le focus au terrain : le même appui ne l'active pas en se répétant.
    if(e.repeat&&closingBookWithEnter){e.preventDefault();return;}
    if(!e.repeat)closingBookWithEnter=book.open&&e.target===closeBookButton;
  }
  if(k!=='escape'&&(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement))return;
  if(e.target instanceof HTMLElement&&e.target.closest('#build-options')&&
    ['arrowup','arrowdown','arrowleft','arrowright','pageup','pagedown','home','end',' '].includes(k))return;
  if(e.repeat||finaleDialog.open||forgeDialog.open)return;
  if(book.open){if(k==='f')book.close();return;}
  if(k==='escape'&&started){
    if(watching){toggleWatch();return;}
    if(!map.hidden)closeMap();
    else if(!choices.hidden)closeSailcloth();
    else if(surveying){closeSurvey();hud();}
    else if(mode){cancelBuild();hud();}
    else pause();
    return;
  }
  if(k==='m'&&!map.hidden){closeMap();return;}
  if(blocked())return;
  // Ces commandes au clavier doivent activer le bouton, sans lancer un coup.
  if(k===' '&&(e.target===quayLift||e.target===quaySail||e.target===mapButton||e.target===surveyOpen||e.target===surveyAlign||e.target===ferrureButton||
    (e.target instanceof HTMLButtonElement&&(cablePanel.contains(e.target)||surveyPanel.contains(e.target)))))return;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  keys.add(k);
  if(k==='e')action();
  else if(k===' ')strike();
  else if(k==='f')openBook();
  else if(k==='g'){if(alpineTrip())return;const r=eat(s,presentationCloches(session)?.atSea??atSea(s));if(r.ok)scene.gesture(s,'eat');outcome(r);}
  else if(k==='b')prepareBuild();
  else if(k==='m')openMap();
  else if(k==='t'&&!session.excursion)toggleWatch();
  else if(k==='r'&&mode){angle=(angle+Math.PI/4)%(2*Math.PI);renderGhost();hud();}
});
window.addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  if(k==='enter')closingBookWithEnter=false;
  keys.delete(k);
});
window.addEventListener('blur',()=>{stopOrbit();stopBuildTap();stopMovement();});
window.addEventListener('pagehide',()=>save());
document.addEventListener('visibilitychange',()=>{watching=null;lockControls();if(document.hidden)save();});

setOutline();
try{scene=makeRenderer(canvas);}catch{
  showIsland(true);
  $('start').setAttribute('disabled','');feedback('Ce navigateur n’arrive pas à ouvrir le rendu 3D WebGL. Essaie un navigateur récent.',false);
  throw new Error('Duskvarn ne dispose pas de WebGL.');
}
showSave();heroEntry();
if(seedBox.value==='')seedBox.value=String(seedDefault);
hud();
canvas.addEventListener('ponton-status',()=>{if(started){if((session.excursion||(dentLab&&dentTrip()))&&canvas.dataset.ponton==='blender')scene.presentMountedPier(s);hintStamp.reset();hud();if(!menu.hidden)modelStatus();}});
canvas.addEventListener('cable-model-status',()=>{if(started){hintStamp.reset();guardLisiere();finishBoatRestore();hud();if(!menu.hidden)modelStatus();}});
let last=0;
function frame(now:number){
  const dt=last?Math.min(.075,(now-last)/1000):0;last=now;
  if(!intro.hidden){
    if(!document.hidden&&(!openingView.dataset.presented||intro.classList.contains('survey'))&&scene.drawTitle(postcard,openingView.getBoundingClientRect())&&openingView.dataset.presented!==String(postcard.seed)){
      openingView.dataset.presented=String(postcard.seed);
    }
    requestAnimationFrame(frame);
    return;
  }
  if(!document.hidden)guardLisiere();
  let active=!blocked()&&!document.hidden;
  if(active){
    const x=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('q')||keys.has('arrowleft')?1:0)+joy.x;
    const z=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('z')||keys.has('arrowup')?1:0)+joy.z;
    const sin=Math.sin(azimuth),cos=Math.cos(azimuth);
    if(watching&&watchStop(s,undefined,{move:Math.hypot(x,z)>.1,mode:watching})){
      watching=null;lag=0;hud();
    }
    lag+=dt*(watching?WATCH_MULTIPLIER:1);
    let tookHit=false,tookPatelle=false;
    while(lag>=SIM_DT){
      if(guardLisiere())break;
      const pre=watching?watchSnapshot(s):undefined, cableBefore=s.cable?.phase;
      previousMotion=motionPose();
      const attacker=s.enemy?.phase==='charge'&&!s.enemy.spent?s.enemy:null, deaths=s.died,patelleImpact=s.patelleImpact,lisiereImpact=s.lisiereImpact;
      const move={x:x*cos+z*sin,z:z*cos-x*sin},helm={steer:-x,throttle:-z};
      if(activeNativeOwner())activeNativeOwner()!.frame(SIM_DT,helm,move,keys.has('shift'));
      else if(expeditionMount||expeditionStage)stepExpeditionSession((expeditionMount??expeditionStage)!.session,SIM_DT,helm,move,keys.has('shift'));
      else if(session.excursion||s.nav.mode==='sailing')stepClochesSession(session,SIM_DT,helm,move);
      else step(s,SIM_DT,move,keys.has('shift'),helm);
      if(surveying&&s.died!==deaths){closeSurvey();hud();}
      // Only a charge that actually hit spends the attack during a simulation step.
      // Keep the old reference for a lethal hit; a cold tick or a blocked charge never spends it.
      if(attacker?.spent){
        tookHit=true;
        combatImpact.show('survivor',s.died===deaths?s.player:null);
      }
      if(s.patelleImpact!==patelleImpact||s.lisiereImpact!==lisiereImpact){
        tookPatelle=true;
        combatImpact.show('survivor',s.died===deaths?s.player:null);
      }
      lag-=SIM_DT;
      if(cableBefore==='descente'&&String(s.cable?.phase)==='reception'&&worldCableStatus(s).station==='receiver'){
        sounds.play('cable-arrivee');save();
      }
      if(watching){
        const halt=watchStop(s,pre,{mode:watching});
        if(halt){watching=null;lag=0;feedback(halt.why);save();hud();break;}
      }
    }
    const cue=worldCue(s.condition,tookHit||tookPatelle,s.condition.includes(WALL_CHARGE_CONFIRMED));
    if(cue)sounds.play(cue);
    if(s.condition){
      feedback(tookHit||tookPatelle?impactLabel.survivor+'. '+s.condition:s.condition);
      s.condition='';
    }
    if(tookHit||tookPatelle)hud();
    if(!canotBlocked()&&!carreletHeldBlocked()&&!lisiereBlocked()&&!constructionBlocked()&&!cableTransitBarrier()){saveTime+=dt;if(saveTime>4){saveTime=0;save();}}else active=false;
  }
  const massif=massifTrip(),dent=dentLab?dentTrip():null,trip=presentationCloches(session),shelterAudio=massif?{covered:massif.exposure.covered,fire:'fire' in massif.exposure&&massif.exposure.fire===true}:dent?{covered:dent.exposure.covered,fire:false}:trip?forgeWarmth(session):warmth(s);
  const hostile=!massif&&!dent&&!trip&&s.enemy&&s.enemy.hp>0&&s.enemy.phase!=='fuite'&&dist(s.enemy,s.player)<15;
  sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:!active,
    shore:Math.max(0,1-Math.max(0,massif?massif.height(massif.player.x,massif.player.z):dent?dent.height(dent.player.x,dent.player.z):trip?trip.height(trip.player.x,trip.player.z):worldHeight(s.seed,s.player.x,s.player.z))/5),
    warmShelter:shelterAudio.covered&&shelterAudio.fire,danger:hostile||undefined},dt);

  if(!document.hidden){tick++;hudTime+=dt;if(hudTime>.13){hudTime=0;hud();}renderGhost();
    const pose=motionPose();
    const rendered=active&&!watching?sampleMotion(previousMotion,pose,lag/SIM_DT):pose;
    if(!alpineTrip()){
    scene.setChalk(chalkVisible(session),trip?trip.height:(x,z)=>constructionGround(s,x,z),`${s.seed}:${trip?'cloches':s.region}:${s.cite?.ouvrage??''}`);
    const wallIds=trip?[]:ferrureWallIds(session),wallList=s.buildings.filter(b=>wallIds.includes(b.id));
    const ferrurePlan=!trip&&mode==='mur'&&useMetalFeet?{p:getPlace(),a:angle,valid:ferrurePreviewValid}:null;
    const metalKey=JSON.stringify([s.seed,s.cite?.ouvrage,wallList.map(b=>[b.id,b.x,b.z,b.a]),ferrurePlan]);
    if(metalKey!==lastFerrureKey){
      lastFerrureKey=metalKey;const feet=wallList.flatMap(b=>{const f=ferrureSupports(s,b,b.a);return f.ok?f.feet:[];});
      const plan=ferrurePlan?ferrureSupports(s,ferrurePlan.p,ferrurePlan.a):null;
      scene.setFerrures(feet,plan?.ok?plan.feet:[],!!ferrurePlan?.valid,metalKey);
    }
    }else lastFerrureKey='';
    const mill=(activeNativeOwner()||expeditionMount)?.session.moulin;scene.setMoulin(mill?{sawId:mill.sawId,rack:mill.rack,energy:mill.completed*mill.duration+(mill.job?.dose??0)}:undefined);
    if(mill)canvas.dataset.moulinModele=scene.expeditionMoulinStatus();else delete canvas.dataset.moulinModele;
    if(massif&&massifOwner)scene.drawMassif?.(s,massifOwner.session,dt,rendered);
    else if(dentLab&&dent&&activeNativeOwner())scene.drawDent?.(s,dent,!!activeNativeOwner()!.session.dent?.seen,dt,rendered);
    else if(trip)scene.drawCloches(s,trip,dt,rendered,chalkSite(s.seed),{sites:forgeSites(s.seed),view:forgeView(session)});
    else scene.draw(s,dt,rendered);
    // Movement and the compass read the angle actually shown, not the end of a button rotation.
    azimuth=scene.viewAngle();
    if(active)combatImpact.draw(scene.screenOf);
    if(!menu.hidden)modelStatus();
    const showGuide=!massif&&!dent&&!trip&&!blocked()&&!mode;
    const cargoGuide=showGuide&&localCargo;
    const p=!showGuide?null:cargoGuide?scene.screenCargo():objectivePoint?scene.screenOf(objectivePoint):null;
    marker.hidden=!p||p.y<innerHeight*.19||p.y>innerHeight*.72;
    const symbol=cargoGuide?'Caisse':localSchool?'Banc':'◆';
    if(marker.textContent!==symbol){marker.textContent=symbol;marker.classList.toggle('cargo-guide',cargoGuide);}
    if(p&&!marker.hidden){
      const x=cargoGuide?Math.max(4,Math.min(innerWidth-56,p.x-26)):p.x-8;
      marker.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(p.y-(cargoGuide?20:9))+'px,0)';
    }
  }
  if(noteTime&&now>noteTime){note.hidden=true;if(introNote)introNote.hidden=true;if(pauseNote)pauseNote.hidden=true;noteTime=0;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
