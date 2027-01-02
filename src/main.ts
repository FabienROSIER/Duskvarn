import {campFilterMatches,campFilterOptions,type CampFilter} from './camp-filter.ts';
import {createConstructionAssistance,constructionAssistanceContext,type ConstructionAssistanceIntent} from './construction-assistance.ts';
import {createConstructionPrimaryClick,type OrdinaryPrimaryClickFacts} from './construction-primary-click.ts';
import {materialQuantity,materialName} from './resource-gather.ts';
import {constructionClues,constructionNotice,moveRegrowthNotice,elevationClues,constructionDetails,elevationDetails,wallFerrureAdvice} from './construction-diagnostic-presentation.ts';
import {inspectConstruction,inspectJ2Kit,inspectJ2Ramp,inspectJ3Extension,type ConstructionInspection} from './world.ts';
import {inspectFerrureConstruction} from './fours.ts';
import {benchNeedsAssises} from './etabli-assises-v3.ts';
import {j6LabEnabled,j6FeatureEnabled,j6Codec} from './j6-lab-mode.ts';
import {identifiedEntryMode,switchCarnetHref} from './identified-release-mode.ts';
import type {createJ6LiveApp} from './construction-j6-live-app.ts';
import {isOrdinaryCompositeLease,type OrdinaryCompositeLease} from './expedition-ordinary-borrow.ts';
import {stepExpeditionSession} from './expedition-session.ts';
import {inspectBorrowedIdentifiedMassif,type BorrowedIdentifiedMassifOwner} from './adventure-massif-runtime.ts';
import {inspectBorrowedIdentifiedDent,type BorrowedIdentifiedDentOwner} from './adventure-dent-preparation.ts';
import {selectedNativeDentTravel} from './adventure-dent-travel-native.ts';
import {selectedNativeMassifTravel} from './adventure-massif-travel-native.ts';
import {gearHud} from './hud-gear.ts';
import {appendBenchComparison,benchComparisonEligible,benchOnCurrentShore} from './bench-comparison.ts';
import {appendProductionComparison,productionComparisonEligible} from './production-comparison.ts';
import {appendMurComparison,murComparisonEligible} from './mur-comparison.ts';
import {doorActionIcon,doorCampIdentity} from './door-ui.ts';
import {gearPauseStatus,type GearVisualStatus} from './hero-base-gear.ts';
import {j3Candidates,j3ConfirmationReady} from './construction-j3-ui.ts';
import {j3AssetBarrier,j3MountKey} from './construction-j3-render.ts';
import {previewJ3Extension,attachJ3Extension,canRemoveJ3Extension,removeJ3Extension,previewJ2Kit,previewJ2Ramp,placeJ2Kit,attachJ2Ramp,removeJ2,canRemoveJ2,j2CostText} from './world.ts';
import {j2AssetBarrier,j2MountKey,j2PreviewKey} from './construction-j2-render.ts';
import {makeSawmillUI} from './scierie-ui.ts';
import {makeLocalSupplyUI,createLocalSupplyFooter} from './approvisionnement-ui.ts';
import {selectedSquare,selectFloorPose,floorPreview} from './construction-floor-display.ts';
import {floorContains,supportDependents} from './construction-support.ts';
import {floorCampTitle,floorCampIcon,floorVisualLabel} from './floor-bearing-visual.ts';
import {createManualDeckAnchor} from './construction-manual-anchor.ts';
import {ajustable,resolveJoint,type Pose,type JointResolution,type JointAnchor} from './jonctions.ts';
import {anchorFeedback} from './construction-ancrage.ts';
import {createConstructionCatalogue,catalogueFamilies,planCard,buildPlanIdentity,firePrice,fireShortfall,type CatalogueKind} from './construction-catalogue.ts';
import {toggleLiaison,furnitureLiaison} from './construction-liaison.ts';
import {createMovePreview} from './deplacement-interface.ts';
import {canopyAssetBarrier,snapCanopySocket} from './auvent-display.ts';
import {clochesQuayStatusHint} from './quai-cloches-blender.ts';
import {canotAssetBarrier,canotEmbarkBarrier,canotRestorePolicy} from './canot-display.ts';
import {cableCommandBlocked,heavyCableCommandBlocked,cableBuildBlocked,cableTransitBlocked} from './cable-model-guard.ts';
import {atelierAssetBarrier,benchPreviewII} from './ateliers-display.ts';
import {constructionAssetBarrier,productionAssetBarrier,roofAssetBarrier} from './construction-display.ts';
import {feedbackDuration,rememberFeedback,type FeedbackEntry} from './feedback-window.ts';
import {createPassiveNoticePlacement,passiveNoticeHintPolicy} from './passive-notice-placement.ts';
import {clochesSession,readClochesSession,saveClochesSession,stepClochesSession,interactClochesSession,presentationCloches,clochesBarHint,clochesFootHint,nomsExcursion,clochesPassageDisponible,type ClochesSession} from './cloches-session.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {bindTouchAction,createPassiveTouchSaveGate,createPassiveUiActivity} from './action-tactile.ts';
import {emptySlot,slotWriter,InvalidSnapshotError,type SlotBytes} from './carnet-ecriture.ts';
import {createOrdinaryAdmission,type OrdinaryAdmissionResult} from './adventure-ordinary-admission.ts';
import {createIdentifiedOrdinaryGate,type IdentifiedOrdinarySubject} from './identified-ordinary-writer.ts';
import {setupIdentifiedCarnets,readIdentifiedMenu,isCurrentOrdinaryMenuObservation,createIdentifiedTitleHints,type OrdinaryMenuRow} from './identified-carnets-accueil.ts';
import {createIdentifiedTitleUiGate} from './identified-title-ui.ts';
import {resumeLabels} from './verified-resume-destination.ts';
import type {AlpineSelection} from './identified-alpine-controller.ts';
import {readIdentifiedCarnetBytes} from './carnets-accueil.ts';
import {encodeOrdinaryPreservation} from './adventure-preservation.ts';
import {createCanonicalTransferLock} from './canonical-transfer-lock.ts';
import {reefBlocksDirectRoute,reefShelter} from './navigation.ts';
import {download,gameTime,ids,newerCarnetMessage,readCarnet,saveKey,setupCarnets,j6LiveModelRequired,windowWallModelUnavailable,windowIModelRequired,windowShuttersModelUnavailable,type CarnetImport} from './carnets-accueil.ts';
import {windowIIMountKey} from './fenetre-ii-blender.ts';
import {hasWindowI,hasWindowII,windowAssetBarrier,windowModelNotice,obsoleteWindowModelNotice} from './fenetre-display.ts';
import './style.css';
import './marine.css';
import './hud.css';
import './atelier.css';
import {sampleMotion,type MotionPose} from './presentation.ts';
import {createTouchMovement,touchMode,toggleTouchMode} from './touch-stick.ts';
import {RAIN_WATCH_LABEL,WATCH_MULTIPLIER,watchAvailability,watchSnapshot,watchStop,type WatchMode} from './veille.ts';
import {firstChoiceShelterId} from './toit-modele.ts';
import {buildHelp,deckHelpText,buildHelpSuffix} from './construction-aide.ts';
import {activeDeckIdentity,deckIdentity,j2CampIdentity} from './construction-formes-ui.ts';
import {impactLabel,makeCombatImpact} from './combat-impact.ts';
import {bindOrbitDrag} from './camera-glisse.ts';
import {bindBuildTap,createSeriesPressGuard} from './construction-tap.ts';
import {createDeckSeries} from './construction-series.ts';
import {bearing,screenOctant,steleBehindRefuge,createHudFrameStamp} from './hud-directions.ts';
import {DEFAULT_MIX,readMix,saveMix,type Mix} from './settings.ts';
import {mapSheet} from './carnet.ts';
import {setupChart,maritimePassageDirection} from './carte-ui.ts';
import {makeRenderer} from './render.ts';
import {lisiereAssetBarrier,patelleAssetBarrier,fendAssetBarrier,vestigesAssetBarrier,refugeAssetBarrier} from './lisiere-display.ts';
import {createSoundscape,swingCue,worldCue,type SoundId} from './audio.ts';
import {harvestGesture} from "./hero-action.ts";
import {axeUnavailable,type AxeUse} from './axe-display.ts';
import {isHeroUpgradeRecipe,desiredAxeUpgrade,effectiveAxeStatus} from './hero-upgrade-native.ts';
import {axeUiPresentation,axeUiRecipeLabel,type GearUiContext} from './axe-ui.ts';
import {stationUpgradeReason,stationVisualLabel,stationEffect} from './station-upgrades.ts';
import type {HeroStatus} from './hero-strict-slot.ts';
import {carreletAssetBlocked,carreletHeldBarrier,type CarreletAction} from './carrelet-display.ts';
import {quayRivageBlocked,nearReturnQuay as nearNativeReturnQuay} from './quai-rivage-display.ts';
import {ouvrageLabels,ouvrageOptions,paintOuvrageComparison,reflectOuvrageAdmission} from './ouvrage-preview-ui.ts';
import {footActionGesture} from './foot-action-gesture.ts';
import {aiguillesService} from './aiguilles.ts';
import {aideOuvrageGoulet,annulerFixation,fixerCaisson,annulerClaie,apercuClaie,fixerClaie,ouvrageFacts,type OuvrageChoice,islandToWorld,islandToLocal,surLeChantierCite,bifurcationHalle} from './world.ts';
import {WINCH_HAUL,WINCH_SECONDS,WALL_CHARGE_CONFIRMED,CRATE_LIMIT,benchPhysicalII,benchAccessible,workshopPartitionReason,crateResources,crateTotal,cratePartitionReason,stationPartitionReason,paroiActionReason,transferCrate,withdrawCrate,manage,pontonModelBlocker,wallBraceBlocker,windowShuttersUpgradeBlocker,jobs,production,nextProductionDuration,salvageText,buildingNames,stock,recipes,assemble,recipeState,workshopNear,costs,costText,toolsCost,act,reach,attack,nearbyCharge,chargeWallCover,atSea,boatPose,choosePassage,passagePreview,navigationUnlocked,canotDisplayExpected,morningSteleNearby,sailclothNearby,voyageStatus,quayShelterAdvice,useCable,worldCableGuidance,worldCableStatus,worldCableRoute,worldCarreletStatus,useCarrelet,canLiftQuayCounterweight,carriedCounterweightPresentation,eatCarreletFish,releaseCarreletFish,carreletFishPreview,REFUGE_COVER_RADIUS,firstStormCold,firstNightPreparation,thermalCare,thermalForecast,homeColdRefuge,shoalColdHalt,worldHeight,worldPatelleSite,patelleNear,constructionFromCable,constructionCrateText,constructionShortfall,canPlace,setFloorBearing,type PlacementSurface,choose,sailRoofPreparation,sailRoofCoverage,settledCampContext,context,footInteraction,footActionReady,resourceCycleHud,craft,dist,eat,heightAt,isDarkening,isNight,isWet,newWorld,objective,OPEN_QUAY_CAP,readyPlanksNearby,place,futureCarnet,restore,serialize,step,underLee,shoalWindShelter,warmth,type Build,type P,type State} from './world.ts';

import {chalkSite,basicSurveyAvailable,chalkAvailable,chalkVisible,canDrawChalk,canEraseChalk,drawChalk,eraseChalk,alignChalk} from './arpenteur.ts';
import {buildingMoveEligibility,constructionGround,resolveWallJoint} from './world.ts';
import {ferrureAssetBarrier,foursAssetBarrier,forgeSites,forgeView,forgeAction,useForge,forgeWarmth,ferrureStock,ferrureWallIds,forgeLearned,ferrureSupports,canPlaceFerrure,placeFerrure,manageClochesSession} from './fours.ts';
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.getElementById(s) as T;
const canvas=$<HTMLCanvasElement>('scene');
const combatImpact=makeCombatImpact($('combat-impact'),canvas);
const seedBox=$<HTMLInputElement>('seed');
const slots=$<HTMLSelectElement>('slots');
const book=$<HTMLDialogElement>('workshop');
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
// The return selector follows the actual readout, including the thermal
// line and wrapped quantities. Observe layout, not the simulation frames.
const voyageReadouts=document.querySelector<HTMLElement>('#hud .readouts')!;
const voyageDesktop=matchMedia('(min-width:851px) and (min-height:451px) and (pointer:fine)');
function measureVoyageReadouts(){
 const style=document.body.style;
 if(!voyageDesktop.matches){style.removeProperty('--voyage-readouts-bottom');return;}
 const next=Math.ceil(voyageReadouts.getBoundingClientRect().bottom+4)+'px';
 if(style.getPropertyValue('--voyage-readouts-bottom')!==next)style.setProperty('--voyage-readouts-bottom',next);
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(measureVoyageReadouts).observe(voyageReadouts);
voyageDesktop.addEventListener('change',measureVoyageReadouts);
window.addEventListener('resize',measureVoyageReadouts);
measureVoyageReadouts();
voyageExpand.addEventListener('click',()=>{if(!blocked()&&!buildActive()&&!voyageExpand.hidden){routeExpanded=true;hud();$('sail-wide').focus({preventScroll:true});}});
const cablePanel=$('cable-panel'),cableStatusLabel=$('cable-status');
const cableButtons=[...cablePanel.querySelectorAll<HTMLButtonElement>('[data-cable]')];
const cableAll=$<HTMLButtonElement>('cable-all');
const heavyAction=document.createElement('button');
heavyAction.id='cable-heavy';heavyAction.type='button';heavyAction.hidden=true;
cablePanel.querySelector('.cable-actions')!.append(heavyAction);
type CarreletStatus=ReturnType<typeof worldCarreletStatus>;
let heavyKind:Parameters<typeof useCarrelet>[1]|null=null;
heavyAction.addEventListener('click',()=>{
  if(heavyAction.hidden||heavyAction.disabled||!heavyKind||blocked()||buildActive())return;
  performCarrelet(heavyKind);
});
function cableAssetsReady(){const d=canvas.dataset;return d.cableSeed===String(s.seed)&&d.stationsCable==='blender'&&d.bacCable==='blender'&&d.tetherCable==='blender';}
function cableAssetsFailed(){return canvas.dataset.stationsCable==='indisponible'||canvas.dataset.bacCable==='indisponible'||canvas.dataset.tetherCable==='indisponible';}
function cableModelMessage(){return cableAssetsFailed()?'Câble, stations ou bac indisponibles · Pause → Recharger les modèles 3D.':'Câble, stations et bac : modèles 3D en cours de chargement. Attends avant la manœuvre.';}
function cableWeightTransit(){return cableTransitBlocked(s,true,!!session.excursion,carreletAssets().weight);}
function cableTransitBarrier(){return started&&cableTransitBlocked(s,cableAssetsReady(),!!session.excursion,carreletAssets().weight);}
function cableTransitFailed(){return cableAssetsFailed()||cableWeightTransit()&&canvas.dataset.contrepoidsModele==='indisponible';}
function cableTransitMessage(){return cableWeightTransit()?(canvas.dataset.contrepoidsModele==='indisponible'?'Modèle 3D du contrepoids indisponible · Pause → Recharger les modèles 3D.':'Modèle 3D du contrepoids en cours de chargement avant de reprendre la descente.') : cableModelMessage();}
function performCarrelet(action:Parameters<typeof useCarrelet>[1]){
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
  const controls=!blocked()&&!buildActive()?worldCableStatus(s):null;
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
  const carried=carriedCounterweightPresentation(s);
  const message=haul?.disabled?'Il manque 1 corde':modelReason?modelReason:unavailable?cableModelMessage():carried?.cableReason?carried.cableReason:
    haul?.action==='dispatch'?'Le bloc peut descendre sans les pierres.':
    carrelet?.phase==='received'?'Le contrepoids t’attend dans le bac.':
    carrelet?.phase==='descending'?(carrelet.braked?'Contrepoids au frein.':'Le contrepoids descend.'):
    carrelet?.returning?(carrelet.braked?'Bac vide au frein.':'Le bac remonte à vide.'):controls.message;
  if(cableStatusLabel.textContent!==message)cableStatusLabel.textContent=message;
  const allText='Descendre '+controls.maxDispatch+' pierres';
  if(cableAll.textContent!==allText)cableAll.textContent=allText;
  const oneText='Descendre 1 pierre';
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
  if(!button||button.hidden||blocked()||buildActive())return;
  const kind=button.dataset.cable as CableControl;
  if(cableCommandBlocked(s,cableAssetsReady(),kind)){feedback(cableModelMessage(),false);return;}
  const r=useCable(s,kind==='dispatch'?{kind,amount:button===cableAll?worldCableStatus(s).maxDispatch:1}:{kind});
  if(r.ok)scene.gesture(s,kind==='collect'?'pickup':'use');
  outcome(r,kind==='collect'?'caisse':kind==='brake'?'cable-frein':kind==='dispatch'||kind==='resume'?'cable-depart':'outil');
});
const note=$('notice'), hint=$('hint'), combatCover=$('combat-cover'), introNote=$('intro-feedback'),pauseNote=$('pause-feedback');
const noticePlacement=createPassiveNoticePlacement(note,hint);
let noticePassive=false,noticeDirty=false,noticePoseStamp='';
window.addEventListener('resize',()=>{noticeDirty=true;});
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
let s=postcard, session=clochesSession(s), started=false, mode:Build|null=null, placement:P|null=null, angle=0, azimuth=0;
let j2Mode:'kit'|'ramp'|'extension'|null=null,j2Target:string|null=null;
const buildActive=()=>!!mode||!!j2Mode;
const compactJ2Query=matchMedia('(max-width:900px) and (max-height:520px)');
const compactJ2Menu=()=>compactJ2Query.matches;
let movingId:string|null=null,moveLinked=false;
const movePreview=createMovePreview(),buildCatalogue=createConstructionCatalogue();
const deckSeries=createDeckSeries(),seriesPressGuard=createSeriesPressGuard(),seriesButton=$<HTMLButtonElement>('build-series');
const manualDeck=createManualDeckAnchor(),manualButton=$<HTMLButtonElement>('build-manual-anchor'),manualNext=$<HTMLButtonElement>('build-anchor-next');
let manualActive=false,manualOwner:{state:State;session:ClochesSession;died:number}|undefined;
function manualContextValid(){return manualActive&&seriesAllowed()&&manualOwner?.state===s&&manualOwner.session===session&&manualOwner.died===s.died;}
function manualTicket(){return manualContextValid()?manualDeck.current(s,session,allowCrate):undefined;}
function stopManualDeck(){if(manualActive)allowCrate=false;manualActive=false;manualOwner=undefined;manualDeck.clear();manualButton.setAttribute('aria-pressed','false');manualNext.hidden=true;}
function reflectManualCrate(){
 if(!manualContextValid()||!manualDeck.hasAim(s,session,allowCrate)){allowCrate=false;useCrateButton.hidden=true;useCrateButton.setAttribute('aria-pressed','false');return false;}
 const available=manualDeck.crateAvailable(s,session,allowCrate);useCrateButton.hidden=!available;useCrateButton.setAttribute('aria-pressed',String(allowCrate));return available;
}
function manualWaiting(){const status=$('build-placement-status');const offer=reflectManualCrate(),label=offer&&!allowCrate?'Ancrage manuel · Utiliser le casier ou viser une jonction':'Ancrage manuel · Viser une jonction';if(status.textContent!==label)status.textContent=label;status.dataset.valid='false';status.dataset.canopySocket='';$<HTMLButtonElement>('place').disabled=true;manualNext.hidden=true;surveyAlign.hidden=true;updateAnchorStatus(undefined,false,false);updatePlaceAppearance(false);}
function reflectManualControl(){manualButton.hidden=!seriesAllowed();const pressed=String(manualActive);if(manualButton.getAttribute('aria-pressed')!==pressed)manualButton.setAttribute('aria-pressed',pressed);manualNext.hidden=!manualTicket()||manualDeck.count()<2;}
let seriesOwner:{state:State;session:ClochesSession;died:number}|undefined;
const compactPortrait=matchMedia('(orientation:portrait) and (max-width:380px) and (max-height:520px)');
let catalogueTier='';
const j2Available=()=>!!s.atelier?.bench2&&s.region==='home'&&!session.excursion&&!atSea(s);
const j2ChooserOpen=()=>!!j2Mode&&compactJ2Menu()&&buildCatalogue.expanded();
/** Recherche du plan distincte de la pose, aussi pour le catalogue J2 compact. */
const catalogueBrowsing=()=>!movingId&&(!!mode&&compactPortrait.matches&&buildCatalogue.expanded()||j2ChooserOpen());
/** Le catalogue n'invente aucune disponibilité ; il reflète seulement les plans
 * que le moteur sait déjà placer. Les refus et paiements restent natifs. */
function reflectPlanFamilies(){
 const up=!!s.atelier?.bench2,available=j2Available(),extensionAvailable=j3Candidates(s,!!session.excursion).length>0,tier=String(up)+'|'+String(available)+'|'+String(extensionAvailable),jump=$<HTMLSelectElement>('build-family-jump');
 if(catalogueTier!==tier){
   catalogueTier=tier;
   const groups=catalogueFamilies(up,available,extensionAvailable);
   for(const section of construction.querySelectorAll<HTMLElement>('[data-build-family]')){const group=groups.find(g=>g.id===section.dataset.buildFamily);section.hidden=!group;section.dataset.planCount=String(group?.plans.length??0);}
   for(const card of construction.querySelectorAll<HTMLElement>('[data-build-card]')){
     const kind=card.dataset.buildCard as CatalogueKind,plan=planCard(kind,up,available,extensionAvailable),button=card.querySelector<HTMLButtonElement>('[data-build]')!;
     if(kind==='etabli'){
       const target=buildPlanIdentity(kind,up),label=button.lastChild;
       if(label?.nodeType===Node.TEXT_NODE&&label.nodeValue!==target.name)label.nodeValue=target.name;
       button.setAttribute('aria-label',target.name);button.querySelector('use')!.setAttribute('href','#plan-'+target.icon);
     }
     card.hidden=button.hidden=!plan.unlocked;card.querySelector<HTMLElement>('[data-build-cost]')!.textContent=plan.cost;
     const detail=card.querySelector<HTMLElement>('[data-build-detail]')!;detail.textContent=plan.detail;detail.hidden=!plan.detail;
   }
   jump.replaceChildren(...groups.map(group=>{const option=document.createElement('option');option.value=group.id;option.textContent=group.label;return option;}));
 }
 const ramp=$<HTMLButtonElement>('build-j2-ramp');
 ramp.disabled=!j2Candidates().length||!!s.j2?.on;
 ramp.title=ramp.disabled?'Approche un palier sans rampe et redescends au sol.':'Choisis un palier proche.';
 const detail=ramp.querySelector<HTMLElement>('[data-build-detail]');
 if(detail&&!ramp.hidden){const message=ramp.disabled?'Approche un palier sans rampe (≤3,5 m)':'Palier sans rampe à ≤3,5 m';if(detail.textContent!==message)detail.textContent=message;}
}

/** Jump to the family and keep its first card wholly within the real scrollport
 * when the heading and card cannot both fit at a short viewport. */
function scrollCatalogueFamily(section:HTMLElement){
 const options=$('build-options'),bounds=options.getBoundingClientRect(),nav=construction.querySelector<HTMLElement>('.build-family-nav');
 const inset=nav&&getComputedStyle(nav).position==='sticky'?nav.getBoundingClientRect().height+4:0;
 let shift=section.getBoundingClientRect().top-bounds.top-inset;
 const first=section.querySelector<HTMLElement>('[data-build]:not([hidden])')?.getBoundingClientRect();
 if(first&&first.height>0&&first.height<=bounds.height-inset-4){
   const below=first.bottom-shift-(bounds.bottom-2),above=first.top-shift-(bounds.top+inset+2);
   if(below>0)shift+=Math.min(below,Math.max(0,above));
 }
 options.scrollTop+=shift;
}
/** Le sélecteur indique le point de départ du défilement, jamais le plan actif. */
function resetCatalogueNavigation(){
 if(mode==='feu')measureBuilder();
 const options=$('build-options'),jump=$<HTMLSelectElement>('build-family-jump');options.scrollTop=0;
 if(mode==='feu'&&buildCatalogue.expanded()){jump.value='camp';const section=construction.querySelector<HTMLElement>('[data-build-family=camp]');if(section&&!section.hidden)scrollCatalogueFamily(section);}
 else jump.selectedIndex=0;
}
function reflectCatalogue(){
 const expanded=buildCatalogue.expanded();construction.dataset.catalogue=expanded?'ouvert':'compact';construction.dataset.moving=String(!!movingId);construction.dataset.j2Active=String(!!j2Mode);
 const activeFire=mode==='feu'&&!movingId,options=$('build-options'),catalogue=$('build-catalogue');
 construction.dataset.fireActive=String(activeFire);
 const familyNav=construction.querySelector<HTMLElement>('.build-family-nav')!,familyJump=$('build-family-jump');
 // Keep the same select and focus; its fixed fire-only row must not cover an
 // actual card when the player (or browser) scrolls to it. Other plans retain
 // the original in-catalogue navigation.
 const hadJumpFocus=document.activeElement===familyJump;
 if(activeFire){
   // Compact portrait groups the same selector under the visible title, beside
   // Fermer, instead of spending a separate full-height control row.
   const navParent=compactPortrait.matches&&expanded?construction.querySelector<HTMLElement>('.builder-title')!:construction;
   if(familyNav.parentElement!==navParent)navParent.insertBefore(familyNav,navParent===construction?options:$('cancel-build'));
   familyNav.hidden=!expanded;
 }
 else{if(familyNav.parentElement!==catalogue)catalogue.prepend(familyNav);familyNav.hidden=false;}
 if(hadJumpFocus&&document.activeElement!==familyJump&&familyJump.getClientRects().length)familyJump.focus({preventScroll:true});
 const toggle=$('change-build-plan');toggle.textContent=mode==='feu'?expanded?(catalogueBrowsing()?'Prévisualiser le feu':'Réduire'):'Autres plans':expanded?'Réduire':'Changer de plan';toggle.setAttribute('aria-expanded',String(expanded));
 const movingSaw=movingId&&mode==='scierie'?s.buildings.find(b=>b.id===movingId&&b.kind==='scierie'):undefined;
 $('build-title').textContent=movingSaw?'Déplacer la scierie '+(movingSaw.improved?'II':'I'):movingId?(mode==='casier'?'Déplacer le casier':'Déplacer l’établi'):catalogueBrowsing()?'Choisir un plan':j2Mode==='kit'?'Bâtir sur pilotis':j2Mode==='ramp'?'Relier une rampe':j2Mode==='extension'?'Prolonger le palier':'Bâtir au sol';
 $('build-options').setAttribute('aria-label',catalogueBrowsing()?'Plans de construction · défile pour parcourir les familles':'Plans et aide de construction');
 if(j2Mode){$('build-selected-name').textContent=j2Mode==='kit'?'Palier + pilotis':j2Mode==='ramp'?'Rampe liée':'Extension +1,50 m';$('build-selected-icon').setAttribute('href','#plan-j2-'+j2Mode);}
 else if(mode){const target=movingSaw?{name:'Scierie '+(movingSaw.improved?'II':'I'),icon:movingSaw.improved?'scierie2':'scierie'}:movingId&&mode==='etabli'&&benchPreviewII(s,movingId)?{name:'Établi II',icon:'etabli2'}:buildPlanIdentity(mode,!!s.atelier?.bench2);$('build-selected-name').textContent=target.name;$('build-selected-icon').setAttribute('href','#plan-'+target.icon);}
}
/** Mirror only the native resolved shape in the existing plan. The catalogue
 * label resets when its preview is hidden; leave the direct button text node
 * (and all existing cost/detail nodes) in place. */
function reflectDeckPresentation(angleSol?:number){
 const browsing=catalogueBrowsing(),form=activeDeckIdentity(mode,angleSol,browsing);
 const button=$<HTMLButtonElement>('build-deck'),icon=button.querySelector('use')!,label=button.lastChild;
 if(label?.nodeType===Node.TEXT_NODE&&label.nodeValue!==form.catalogueName)label.nodeValue=form.catalogueName;
 if(button.getAttribute('aria-label')!==form.catalogueName)button.setAttribute('aria-label',form.catalogueName);
 const href='#plan-'+form.icon;
 if(icon.getAttribute('href')!==href)icon.setAttribute('href',href);
 if(mode==='caillebotis'){
   const name=$('build-selected-name'),selected=$('build-selected-icon'),help=$('build-help-name');
   if(name.textContent!==form.name)name.textContent=form.name;
   if(selected.getAttribute('href')!==href)selected.setAttribute('href',href);
   if(help.textContent!==form.name)help.textContent=form.name;
   const copy=deckHelpText(browsing?undefined:angleSol),text=$('build-help-text');
   if(text.textContent!==copy)text.textContent=copy;
 }
}
const builderPocketMedia=matchMedia('(orientation:landscape) and (min-width:761px) and (min-height:360px)');
const builderPocketSources=[
 document.querySelector<HTMLElement>('#hud .quest-panel')!,
 document.querySelector<HTMLElement>('#hud .readouts')!,
 $('pause')
];
function measureBuilder(){
 const panel=construction.getBoundingClientRect(),style=document.body.style;
 const set=(name:string,value:number)=>{
  const pixels=Math.ceil(value)+'px';
  if(style.getPropertyValue(name)!==pixels)style.setProperty(name,pixels);
 };
 set('--builder-measured-height',panel.height);
 if(!builderPocketMedia.matches||construction.hidden||!panel.width){
  style.removeProperty('--builder-pocket-top');
  style.removeProperty('--builder-pocket-min');
  return;
 }
 // Only HUD blocks crossing this panel's horizontal interval need a pocket.
 // The geometry remains valid while the veil temporarily hides the HUD.
 const occupied=builderPocketSources.map(el=>el.getBoundingClientRect())
  .filter(r=>r.width>0&&r.height>0&&r.right>panel.left&&r.left<panel.right);
 set('--builder-pocket-top',Math.max(0,...occupied.map(r=>r.bottom+6)));
 // Retain fixed title/status/placement and a usable scrollport even if an
 // exceptional HUD fills a short landscape (or text wraps at large zoom).
 const options=$('build-options').getBoundingClientRect();
 set('--builder-pocket-min',Math.max(200,panel.height-options.height+96));
}
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(measureBuilder);
 // Fixed chrome can change while the outer panel stays capped at the same size.
 for(const el of [construction,$('build-options'),...builderPocketSources])observer.observe(el);
}
window.addEventListener('resize',measureBuilder);
builderPocketMedia.addEventListener('change',measureBuilder);
compactPortrait.addEventListener('change',()=>{reflectCatalogue();measureBuilder();});
compactJ2Query.addEventListener('change',()=>{if(j2Mode){reflectCatalogue();measureBuilder();renderGhost();}});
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
let j6UI:ReturnType<typeof createJ6LiveApp>|undefined;
const admittedJ6Codec=()=>j6FeatureEnabled&&canvas.dataset.j6LabStatus==='ready'&&scene?.j6Controller()?.authenticated()===true?j6Codec():{};
const j6Blocked=()=>j6FeatureEnabled&&s.j6?.version===2&&s.region==='home'&&!session.excursion&&(!scene?.j6Controller()?.paidDrawn(s));
const alpineLabEnabled=import.meta.env.DEV&&import.meta.env.MODE==='alpine-lab'&&new URLSearchParams(location.search).get('alpine-lab')==='1';
const alpineCandidateEnabled=import.meta.env.PROD&&(import.meta.env.MODE==='alpine-candidate'||import.meta.env.MODE==='duskvarn-union-candidate');
const alpineReleaseEnabled=import.meta.env.PROD&&import.meta.env.MODE==='production';
const alpineEnabled=alpineLabEnabled||alpineCandidateEnabled||alpineReleaseEnabled;
// The release supports a conservative, explicit opt-in from the title.
// The root and ambiguous URLs remain historical; the LAB union keeps its
// separate compile flag. No document switches a live writer in place.
const identifiedUnionCandidate=import.meta.env.PROD&&import.meta.env.MODE==='duskvarn-union-candidate'&&import.meta.env.VITE_DUSKVARN_IDENTIFIED_LAB==='1';
const identifiedEntry=identifiedEntryMode(import.meta.env.PROD,import.meta.env.MODE,import.meta.env.VITE_DUSKVARN_IDENTIFIED_LAB==='1',location.search);
const identifiedAdventureCandidate=identifiedEntry!=='unavailable';
const identifiedHistoricalEntry=identifiedEntry==='historical';
const identifiedAdventureLab=identifiedEntry==='independent';
type QualifiedOrdinary=Extract<OrdinaryAdmissionResult,{kind:'qualified'}>;
type MountedIdentified={subject:IdentifiedOrdinarySubject;gate:ReturnType<typeof createIdentifiedOrdinaryGate>;lastVerified:Readonly<SlotBytes>};
let identifiedAlpineApp:ReturnType<typeof import('./identified-alpine-app.ts').createIdentifiedAlpineApp>|undefined;
type BorrowedIdentifiedOrdinaryOwner=BorrowedIdentifiedDentOwner|BorrowedIdentifiedMassifOwner;
const inspectIdentifiedBorrow=(owner:unknown)=>inspectBorrowedIdentifiedDent(owner)??inspectBorrowedIdentifiedMassif(owner);
const selectedIdentifiedBorrowTravel=(owner:BorrowedIdentifiedOrdinaryOwner)=>owner.identity.stage==='dent'?selectedNativeDentTravel(owner.session):selectedNativeMassifTravel(owner.session);
const borrowedStageName=(owner:BorrowedIdentifiedOrdinaryOwner)=>owner.identity.stage==='dent'?'Dent':'Massif';
let identifiedBorrow:BorrowedIdentifiedOrdinaryOwner|null=null,identifiedBorrowSave:Promise<boolean>|null=null;
let identifiedCtx:MountedIdentified|null=null,identifiedPageInvalid=false,identifiedClosing=false,identifiedRecovery=false,identifiedAbandonArmed=false,identifiedTitleBusy=false;
let identifiedTitleEpoch=0,identifiedReadEpoch=0,identifiedReadyRow:OrdinaryMenuRow|null=null,identifiedReadyAlpine:AlpineSelection|null=null;
const identifiedTitleUi=createIdentifiedTitleUiGate();
let identifiedCloseToken:symbol|undefined;
let alpineApp:ReturnType<typeof import('./alpine-app.ts').createAlpineApp>|undefined,alpineTitleLock=false;
const alpineBorrowEnabled=alpineReleaseEnabled||import.meta.env.PROD&&import.meta.env.MODE==='duskvarn-union-candidate'||alpineLabEnabled&&new URLSearchParams(location.search).get('ordinary-borrow')==='1';
let borrowedOrdinary:OrdinaryCompositeLease|null=null,borrowedClosing=false,borrowedAbandonArmed=false;
let historicalOrdinarySource:{slotId:string;session:ClochesSession;writer:ReturnType<typeof slotWriter>}|null=null;
function identifiedOwnerLive(ctx=identifiedCtx){try{return !!ctx&&ctx.subject.session===session&&session.world===s&&ctx.subject.lease.current()&&ctx.subject.lease.slot()===ctx.subject.slotId&&ctx.subject.claim.matches(ctx.subject.identity.stageId,session,ctx.subject.writer)&&!ctx.gate.quarantined();}catch{return false;}}
function identifiedBorrowLive(owner=identifiedBorrow){try{return !!owner&&owner.session.cloches===session&&session.world===s&&inspectIdentifiedBorrow(owner)===owner;}catch{return false;}}
function identifiedBorrowBusy(){return !!identifiedBorrow&&(!!identifiedBorrowSave||identifiedBorrow.busy());}
function ordinaryUiBlocked(ignoreAlpineReservation=false){
 if(identifiedAdventureLab&&identifiedBorrow)return identifiedPageInvalid||identifiedClosing||identifiedRecovery||alpineTitleLock||identifiedAlpineApp?.blocksOrdinary()===true||identifiedBorrowBusy()||!identifiedBorrowLive();
 if(identifiedAdventureLab)return identifiedPageInvalid||identifiedClosing||identifiedRecovery||identifiedTitleBusy||alpineTitleLock||!!identifiedCtx?.gate.locked()||!ignoreAlpineReservation&&!!identifiedAlpineApp?.blocksOrdinary()||started&&!identifiedOwnerLive();
 return borrowedOrdinary?!borrowedOrdinary.active():transferGate.locked()||alpineTitleLock;}
const localSupplyFooter=createLocalSupplyFooter(()=>$('book-note').textContent??'',text=>{$('book-note').textContent=text;});
const localSupplyUI=makeLocalSupplyUI({status:localSupplyFooter,session:()=>session,assets:(benchId,crateId)=>scene?.localSupplyAssets(s,benchId,crateId)??{bench:false,crate:false,floor:false},
 guard:id=>ordinaryUiBlocked()||!started||!book.open||!menu.hidden||!choices.hidden||!map.hidden||finaleDialog.open||forgeDialog.open||session.world!==s||session.excursion||atSea(s)?'Reprends le carnet de fabrication sur cette rive.':
   axeReason({kind:'recipe',id})||(constructionBlocked()||lisiereBlocked()||cableTransitBarrier()||canotBlocked()||carreletHeldBlocked()?'Modèles du camp en attente · réessaie en Pause.':''),
 completed:(r,id)=>{scene.gesture(s,'craft');outcome(r,'silex');drawBook();$('book-note').textContent=r.why;
   const next=book.querySelector<HTMLButtonElement>('[data-local-supply="'+id+'"]');(next??tabs[category]).focus({preventScroll:true});}
});
const sawmillUI=makeSawmillUI({session:()=>session,assets:(sawId,crateId)=>scene?.sawmillPaymentAssets(s,sawId,crateId)??{saw:false,crate:false,floor:false,canopy:false},
 guard:()=>ordinaryUiBlocked()||!started||!book.open||!menu.hidden||!choices.hidden||!map.hidden||finaleDialog.open||forgeDialog.open||session.world!==s||session.excursion||atSea(s)||document.hidden?'Reprends le carnet de fabrication sur cette rive.':
   constructionBlocked()||lisiereBlocked()||cableTransitBarrier()||canotBlocked()||carreletHeldBlocked()?'Modèles du camp en attente · réessaie en Pause.':'',
 completed:(r,id)=>{const b=s.buildings.find(o=>o.id===id);if(b)scene.gesture(s,'build',b);outcome(r,'outil');drawBook();$('book-note').textContent=r.why;const title=book.querySelector<HTMLElement>('[data-camp-owner="'+id+'"] strong');if(title){title.tabIndex=-1;title.focus({preventScroll:true});}}
});
document.addEventListener('visibilitychange',()=>sawmillUI.invalidate());
for(const event of ['webglcontextlost','webglcontextrestored','station-upgrades-status','station-mounted-status','auvent-model-status','floor-bearing-status','floor-bearing-mounted-status'])canvas.addEventListener(event,()=>sawmillUI.invalidate());
// Capture before every historical retry handler; no new model-loading path.
for(const id of ['hero-entry-retry','retry-models','retry-lisiere','retry-construction','retry-canot'])
  $(id).addEventListener('click',()=>{localSupplyUI.invalidate('Réessai des modèles · reprends l’aperçu.');sawmillUI.invalidate();},true);

const keys=new Set<string>();
let lag=0;
const SIM_DT=1/60;
let previousMotion:MotionPose|undefined;
const motionPose=():MotionPose=>{
  const v=presentationCloches(session),p=v?.player??s.player;
  return {x:p.x,z:p.z,a:p.a,zone:v?(v.atSea?'cloches-sea':'cloches'):atSea(s)?'sea':s.region};
};
const storageKey=(n=slot)=>saveKey(n);

const windowEntryOptions=()=>({guardedEntry:true,modelReady:canvas.dataset.fenetre==='blender',shuttersReady:canvas.dataset.fenetreII==='blender',...admittedJ6Codec()});
const identifiedAdmission=identifiedAdventureLab?createOrdinaryAdmission({profile:'production',j6Enabled:j6FeatureEnabled,entryOptions:windowEntryOptions}):null;
const titleEntryHints=createIdentifiedTitleHints(id=>identifiedAdmission?.observe('identified',id)??{kind:'unknown',reason:'shape'});
function getTitleHints(id:string){
 if(identifiedBorrow)return null;
 const h=titleEntryHints(id,windowEntryOptions(),j6FeatureEnabled);
 if(h?.windowModelBlocked&&canvas.dataset.fenetre==='attente')scene?.requestFenetre();
 if(h?.shuttersModelBlocked&&canvas.dataset.fenetreII==='attente')scene?.requestFenetreII();
 if(j6FeatureEnabled&&h?.j6ModelBlocked&&canvas.dataset.j6LabStatus==='waiting')void scene?.loadJ6Lab();
 return h;
}

function getEntry(id=slot){
  // Borrowed Massif has no ordinary slot. Even title-model retries cannot observe one.
  if(identifiedBorrow)return null;
  try{const observed=identifiedAdmission?.observe('identified',id);
    const entry=identifiedAdmission?(observed?.kind==='observed'?readIdentifiedCarnetBytes(observed.pair,windowEntryOptions(),j6FeatureEnabled):null):readCarnet(id,true,windowEntryOptions());
    if(!entry)return null;
    if(entry.windowModelBlocked&&canvas.dataset.fenetre==='attente')scene?.requestFenetre();
    if(entry.shuttersModelBlocked&&canvas.dataset.fenetreII==='attente')scene?.requestFenetreII();
    // Cold start only requests J6 for a claimed V2 primary or backup. No
    // automatic retry after failure; the protected title/card offers it.
    if(j6FeatureEnabled&&entry.j6ModelBlocked&&canvas.dataset.j6LabStatus==='waiting')void scene?.loadJ6Lab();
    return entry;
  }catch{return null;}
}
const getSave=(id=slot)=>getEntry(id)?.state??null;
let writer=slotWriter(storageKey(),emptySlot());
// Exclusive ordinary-owner barrier, inert until an explicit future transfer calls its host.
// No Dent action, consent UI, model, route or second scheduler is mounted here.
const transferInputs=['click','dblclick','pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','touchstart','touchmove','touchend','touchcancel','mousedown','mouseup','mousemove','contextmenu','wheel','keydown','keyup','beforeinput','input','change','submit','dragstart','dragover','drop','cancel'];
const stopNativeTouchActions:ReturnType<typeof bindTouchAction>[]=[];
const passiveTouchSaveGate=createPassiveTouchSaveGate();
const passiveUiActivity=createPassiveUiActivity();
// The native event capture is already the actual authority barrier. When the
// borrowed ordinary game is free, remember an admitted real UI press and
// nearby control activity, only as a timing hint for a periodic save. No
// blocked event is buffered, replayed or allowed to mutate an in-flight save.
function observeBorrowedUiActivity(event:Event){
 if(!identifiedBorrow||!event.isTrusted)return;
 const target=event.target instanceof Element?event.target:null;
 const control=target?.closest('button,input,select,textarea');
 const enabled=!!control&&!control.matches(':disabled')&&!control.closest('[hidden]');
 const canvasInput=target===canvas&&event.type!=='pointermove';
 const id=event instanceof PointerEvent?event.pointerId:event instanceof KeyboardEvent?event.code||event.key:null;
 passiveUiActivity.observe(event.type,id,enabled||canvasInput,performance.now());
}
function stopTransferInput(event:Event){
  if(identifiedAdventureLab){
    // The top-layer title dialog may cancel its own pending alpine admission
    // even while the actual title lock captures normal input. No game command
    // or other modal action is forwarded through this narrow branch.
    if(alpineTitleLock&&identifiedTitleUi.owned('alpine','manager')&&$<HTMLDialogElement>('carnets').open&&(event.type==='cancel'||event instanceof KeyboardEvent&&event.type==='keydown'&&!event.repeat&&event.key==='Escape'||event.type==='click'&&event.target instanceof Element&&!!event.target.closest('#close-carnets'))){closeIdentifiedTitleManager();if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();return;}
    if(identifiedAlpineApp?.blocksOrdinary()||alpineTitleLock){identifiedAlpineApp?.input(event);if(event.cancelable&&!identifiedAlpineApp?.nativeCommandDefault(event))event.preventDefault();event.stopImmediatePropagation();return;}
    if(!ordinaryUiBlocked()){observeBorrowedUiActivity(event);return;}
    if(identifiedRecovery&&!identifiedClosing&&event.target instanceof Element&&event.target.closest('#pause,#return-title,#export'))return;
    if(event.cancelable)event.preventDefault();event.stopImmediatePropagation();return;
  }
  if(borrowedOrdinary){if(borrowedOrdinary.active()||borrowedOrdinary.conflict()&&event.target instanceof Element&&event.target.closest('#pause,#resume,#return-title,#export'))return;event.preventDefault();event.stopImmediatePropagation();return;}
  if(!transferGate.locked()&&!alpineTitleLock)return;
  alpineApp?.input(event);
  if(event.target===slots)slots.value=slot;
  if(event.cancelable&&!alpineApp?.nativeCommandDefault(event))event.preventDefault();event.stopImmediatePropagation();
}
const transferGate=createCanonicalTransferLock({
  subject:()=>historicalOrdinarySource??(started&&!borrowedOrdinary&&session.world===s?{slotId:slot,session,writer}:null),
  mayFreeze:()=>(import.meta.env.DEV||alpineCandidateEnabled||alpineReleaseEnabled)&&started&&intro.hidden&&!blocked()&&!buildActive()&&!surveying&&!$<HTMLDialogElement>('carnets').open&&heroReady()&&!boatResumeOwed&&!boatSavePending,
  pause:()=>{
    historicalOrdinarySource={slotId:slot,session,writer};
    for(const name of transferInputs)window.addEventListener(name,stopTransferInput,{capture:true,passive:false});
    localSupplyUI.clear();sawmillUI.clear();watching=null;stopNativeTouchActions.forEach(stop=>stop());closingBookWithEnter=false;lockControls();saveTime=0;hudTime=0;
    sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:true,shore:0},0);
  },
  checkpoint:permit=>save(false,permit),
  resume:()=>{
    historicalOrdinarySource=null;
    stopNativeTouchActions.forEach(stop=>stop());closingBookWithEnter=false;lockControls();last=0;saveTime=0;hudTime=0;
    guardLisiere();hud();if(!menu.hidden)modelStatus();
    for(const name of transferInputs)window.removeEventListener(name,stopTransferInput,true);
  }
});
/** Module contract for the later consent coordinator; no global test or gameplay setter. */
export const ordinaryDentCheckpointHost=transferGate.host;
/** Recovery needs to distinguish an actual quarantined barrier from a qualified owner proof. */
export const ordinaryDentTransferStatus=()=>({locked:transferGate.locked(),quarantined:transferGate.quarantined()});
function onOrdinaryAssetStatus(name:string,handler:()=>void){canvas.addEventListener(name,()=>{if(!ordinaryUiBlocked())handler();});}
function beginAlpineTitleLock(){
  if(!alpineEnabled||started||intro.hidden||transferGate.locked()||alpineTitleLock||identifiedTitleBusy||identifiedPageInvalid)return false;
  alpineTitleLock=true;for(const name of transferInputs)window.addEventListener(name,stopTransferInput,{capture:true,passive:false});lockControls();return true;
}
function endAlpineTitleLock(){
  if(!alpineTitleLock||transferGate.locked())return;
  alpineTitleLock=false;if(!identifiedAdventureLab)for(const name of transferInputs)window.removeEventListener(name,stopTransferInput,true);lockControls();
}
const saveConflict=$('save-conflict');
function noteConflict(){
  if(saveConflict.hidden){
    saveConflict.hidden=false;
    if(menu.hidden)feedback('Ce carnet a changé ailleurs. Ta partie reste ici : ouvre Pause pour la conserver.',false);
  }
}
const validSnapshot=(raw:string)=>{
  const decoded=readClochesSession(raw,admittedJ6Codec());
  return !!decoded&&(!windowShuttersModelUnavailable(raw)||windowEntryOptions().shuttersReady)&&(!windowIModelRequired(raw,decoded.world)||windowEntryOptions().modelReady);
};
let rotateSnapshot=validSnapshot;
function trackSlot(bytes:SlotBytes,canRotate=validSnapshot){
  if(identifiedAdventureLab||borrowedOrdinary||transferGate.locked())return false;
  transferGate.ownerChanged();writer=slotWriter(storageKey(),bytes);rotateSnapshot=canRotate;saveConflict.hidden=true;return true;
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
let noticeFromWindowModel=false;
function feedback(why:string,ok=true,passive=false,source?:'fenetre-model'){
  noticePlacement.clear();noticePassive=passive;noticeDirty=passive;
  noticeFromWindowModel=source==='fenetre-model';
  note.textContent=why;note.hidden=false;note.dataset.tone=ok?'ok':'warn';noteTime=performance.now()+feedbackDuration(why);
  if(started&&intro.hidden){
    recentFeedback=rememberFeedback(recentFeedback,why,ok);
    drawRecentFeedback();
  }
  const dialog=!intro.hidden?introNote:!menu.hidden?pauseNote:null;
  for(const n of [introNote,pauseNote])if(n){n.hidden=n!==dialog;n.textContent=n===dialog?why:'';n.dataset.tone=ok?'ok':'warn';}
}
let cablePreserveEntry=false,j2PreserveEntry=false;
let windowPreserveRaw:string|null=null;
function save(visible=false,permit?:symbol,borrowedAck?:(job:Promise<boolean>)=>void,closeToken?:symbol){
  if(identifiedAdventureLab){
    if(identifiedBorrow){if(permit!==undefined||identifiedPageInvalid||identifiedRecovery||identifiedClosing||!identifiedBorrowLive()||alpineTitleLock||identifiedAlpineApp?.blocksOrdinary())return false;if(identifiedBorrowSave){borrowedAck?.(identifiedBorrowSave);return false;}if(identifiedBorrow.busy())return false;}
    else if(!identifiedCtx||identifiedPageInvalid||identifiedRecovery||!identifiedOwnerLive()||identifiedClosing&&(!closeToken||closeToken!==identifiedCloseToken)||identifiedAlpineApp?.blocksOrdinary()&&permit===undefined||alpineTitleLock)return false;
  }else if(borrowedOrdinary){if(permit!==undefined||!borrowedOrdinary.active())return false;}else{if(alpineTitleLock)return false;if(!transferGate.authorizeSave(permit))return false;}
  if(!started)return false;
  if(j6Blocked()){if(visible)feedback('Mezzanine : montage non confirmé. Carnet conservé.',false);return false;}
  if(fenetreBlocked()){if(visible)feedback(windowGuardName()+' : montage en attente, carnet original conservé.',false);return false;}
  if(canotBlocked()||boatResumeOwed){if(visible)feedback('Canot indisponible : carnet original conservé.',false);return false;}
  if(carreletHeldBlocked()){if(visible)feedback('Contrepoids en attente : le carnet original reste intact.',false);return false;}
  if(cablePreserveEntry&&cableTransitBarrier()){if(visible)feedback('Carnet original conservé · attends le modèle avant la sauvegarde.',false);return false;}
  if(j3Blocked()){if(visible)feedback('Terrasse : montage non confirmé. Carnet original conservé.',false);return false;}
  if(j2PreserveEntry&&j2Blocked()){if(visible)feedback('Palier sur pilotis : montage non confirmé. Carnet original conservé.',false);return false;}
  cablePreserveEntry=false;j2PreserveEntry=false;
  if(identifiedAdventureLab&&identifiedBorrow){const job=queueIdentifiedBorrowSave(visible);borrowedAck?.(job);return false;}
  if(identifiedAdventureLab){
    const ctx=identifiedCtx!,owner=ctx.gate.host.current();
    if(!owner){if(!permit)enterIdentifiedRecovery();return false;}
    const before=ctx.subject.writer.ackGeneration(),ok=ctx.gate.write(owner,permit);
    const pair=ok&&ctx.subject.writer.ackGeneration()===before+1?ctx.subject.writer.acknowledged(localStorage):null;
    if(!pair){if(!permit)enterIdentifiedRecovery();return false;}
    ctx.lastVerified=Object.freeze({...pair});
    if(visible)feedback('Partie enregistrée dans le carnet '+slot+'.');
    return true;
  }
  if(borrowedOrdinary){const lease=borrowedOrdinary;
    if(visible)feedback('Sauvegarde du carnet alpin en cours.');
    const ack=lease.save();borrowedAck?.(ack);void ack.then(ok=>{if(borrowedOrdinary!==lease)return;if(ok){if(visible)feedback('Carnet alpin sauvegardé.');}else if(visible||lease.conflict()){feedback(lease.conflict()?'Carnet alpin changé ailleurs · conflit, progression protégée.':'Sauvegarde non confirmée · réessaie.',false);if(lease.conflict()){$('save-conflict').hidden=false;lockControls();}}});
    return false; // a queued write is not a synchronous durable acknowledgement
  }
  try {
    const next=saveClochesSession(session);
    if(!writer.write(localStorage,next,rotateSnapshot,validSnapshot)){noteConflict();return false;}
    rotateSnapshot=validSnapshot;windowPreserveRaw=null;
    if(visible)feedback('Partie enregistrée dans l’emplacement '+slot+'.');
    return true;
  }catch(err){if(visible)feedback(err instanceof InvalidSnapshotError?err.message:'Sauvegarde locale impossible. Exporte la partie pour la conserver.',false);return false;}
}
function canLeaveSlot(){
  if(identifiedAdventureLab)return false;
  if(j6Blocked())return false;
  if(borrowedOrdinary||transferGate.locked())return false;
  if(canotBlocked()||boatResumeOwed)return true; // reprise gelée : aucun changement de simulation à enregistrer
  // Ce gel ne peut survenir qu’à la reprise d’une charge déjà portée : aucun geste ni pas du monde n'a eu lieu.
  if(carreletHeldBlocked()||fenetreBlocked())return true;
  if(cablePreserveEntry&&cableTransitBarrier()||j2PreserveEntry&&j2Blocked()||j3Blocked())return true;
  if(save())return true;
  feedback('Ta partie reste ouverte. Exporte-la ou copie-la dans un carnet libre avant de quitter cet emplacement.',false);
  return false;
}
function stopMovement(){keys.clear();ordinaryTouch.clear();}
function lockControls(){if(deckSeries.active()||manualActive)cancelBuild();combatImpact.clear();stopOrbit();stopBuildTap();stopMovement();tick=0;hintStamp.reset();lag=0;previousMotion=undefined;}
let followingColdHalt=false,boatResumeOwed=false,boatSavePending=false;
function heroReady(){return canvas.dataset.hero==='blender';}
function axeStatus(state:State=s):HeroStatus{
  return effectiveAxeStatus(canvas.dataset.axeModel,canvas.dataset.heroUpgrades,desiredAxeUpgrade(state.axe,state.atelier?.lame,state.atelier?.axe2));
}
function heroUpgradeReason(id:string){return isHeroUpgradeRecipe(id)&&canvas.dataset.heroUpgrades!=='blender'?(canvas.dataset.heroUpgrades==='indisponible'?'Équipement 3D indisponible · Pause pour recharger.':'Équipement 3D en chargement.'):'';}
function axeReason(use:AxeUse){return axeUnavailable(s,use,axeStatus())?(axeStatus()==='indisponible'?'Hache 3D indisponible · Pause pour recharger.':'Hache 3D en chargement.'):use.kind==='recipe'?heroUpgradeReason(use.id)||stationPurchaseReason(use.id):'';}
function stationPurchaseReason(action:string,id?:string){
  const status=stationUpgradeReason(action,canvas.dataset.stationUpgrades,canvas.dataset.ateliers);if(status)return status;
  if(action!=='brace'&&action!=='improve'&&action!=='bench2')return '';
  if(action==='brace'&&canvas.dataset.constructionBois!=='blender')return constructionUnavailable();
  return !session.excursion&&scene.stationPurchaseReady(s,action,id)?'':'Attends le vrai bâti et sa variante 3D à cette pose · Pause pour recharger.';
}
function allowAxe(use:AxeUse){const why=axeReason(use);if(!why)return true;feedback(why,false);hud();return false;}
function axeWarning(){
  const el=$('axe-model-warning'),visible=started&&!session.excursion&&!atSea(s)&&s.axe&&axeStatus()!=='blender';
  const message=axeStatus()==='indisponible'?'Hache indisponible · Pause pour recharger.':'Hache en chargement · coupe et frappe suspendues.';
  if(visible&&el.textContent!==message)el.textContent=message;
  el.hidden=!visible;
}
function currentAxeUi(){return axeUiPresentation({armed:s.axe,lame:s.atelier?.lame,axe2:s.atelier?.axe2,actual:canvas.dataset.axeVersion,baseStatus:canvas.dataset.axeModel,packStatus:canvas.dataset.heroUpgrades,inactive:!!session.excursion||atSea(s)});}
function currentGearUi():GearUiContext{
 return {pic:{owned:!!s.atelier?.pic,improved:!!s.atelier?.pick2,actual:canvas.dataset.picVersion,status:canvas.dataset.picModelStatus},
   cape:{owned:!!s.atelier?.cape,improved:!!s.atelier?.jacket2,actual:canvas.dataset.capeVersion,status:canvas.dataset.capeModelStatus},
   inactive:!!session.excursion||atSea(s)};
}
let lastAxeUi='';
function syncMountedAxeUi(){
  const view=currentAxeUi(),stamp=JSON.stringify([view,currentGearUi()]);
  if(stamp===lastAxeUi)return;
  lastAxeUi=stamp;
  const badge=$('axe-level-badge'),attackButton=$('attack');
  badge.hidden=!view.badge;badge.textContent=view.badge;badge.dataset.level=view.badge;
  if(view.actionLabel==='Frapper')attackButton.removeAttribute('aria-label');else attackButton.setAttribute('aria-label',view.actionLabel);
  refreshAxeBook();
}
function refreshAxeBook(){
  if(!book.open)return;const view=currentAxeUi(),gear=currentGearUi();
  for(const item of recipes){const button=book.querySelector<HTMLButtonElement>('[data-recipe="'+item.id+'"]');if(!button)continue;
    if(!['axe','planche','bench2','pic','cape'].includes(item.id)&&!isHeroUpgradeRecipe(item.id))continue;
    const why=recipeState(s,item).why||axeReason({kind:'recipe',id:item.id});button.disabled=!!why;const label=axeUiRecipeLabel(item.id,why,view,gear);if(button.textContent!==(label||'Fabriquer'))button.textContent=label||'Fabriquer';if(['axe','lame','axe2','pic','pick2','cape','jacket2'].includes(item.id))button.classList.toggle('equipped',label==='Équipé');
  }
}

function heroEntry(){
  const ready=heroReady(),failed=canvas.dataset.hero==='indisponible';
  const hints=identifiedAdmission&&!started?ids.map(getTitleHints):null,old=hints?null:getEntry(),oldHint=hints?.[ids.indexOf(slot)],entries=hints??ids.map(id=>getEntry(id)),needsWindowI=entries.some(e=>e?.windowModelBlocked),needsWindowII=entries.some(e=>e?.shuttersModelBlocked),needsWindow=needsWindowI||needsWindowII,failedWindowI=needsWindowI&&canvas.dataset.fenetre==='indisponible',failedWindowII=needsWindowII&&canvas.dataset.fenetreII==='indisponible',windowFailed=failedWindowI||failedWindowII,windowLabel=failedWindowII||!failedWindowI&&needsWindowII?'Mur à fenêtre II':'Mur à fenêtre I',needsAxe=ready&&(hints?!!oldHint?.needsAxe:!!old?.state?.axe&&!old.session?.excursion&&!atSea(old.state));
  const entryAxe=hints&&oldHint?.hasWorld?effectiveAxeStatus(canvas.dataset.axeModel,canvas.dataset.heroUpgrades,oldHint.axeUpgrade):old?.state?axeStatus(old.state):axeStatus();
  const waitAxe=needsAxe&&['attente','chargement'].includes(entryAxe),failedAxe=needsAxe&&entryAxe==='indisponible';
  ($<HTMLButtonElement>('start')).disabled=!ready||identifiedAdventureLab&&(identifiedTitleBusy||identifiedPageInvalid||identifiedTitleUi.busy());($<HTMLButtonElement>('continue')).disabled=!ready||waitAxe&&!identifiedReadyAlpine||identifiedAdventureLab&&(!identifiedReadyRow&&!identifiedReadyAlpine||identifiedTitleBusy||identifiedPageInvalid||identifiedTitleUi.busy());
  const needsJ6=entries.some(e=>e?.j6ModelBlocked),failedJ6=needsJ6&&canvas.dataset.j6LabStatus==='error';
  const status=$('hero-entry-status');status.hidden=ready&&!waitAxe&&!failedAxe&&!needsWindow&&!needsJ6;
  const message=needsJ6?(failedJ6?'Mezzanine : modèles indisponibles. Les carnets restent intacts. Réessaie.':'Mezzanine : chargement des deux modèles avant la reprise.'):needsWindow?(windowFailed?windowLabel+' : modèle indisponible. Les carnets restent intacts. Réessaie.':windowLabel+' : chargement du modèle avant la reprise.'):waitAxe?'Hache : chargement du modèle avant la reprise.':failedAxe?'Hache indisponible : réessaie ou reprends sans coupe ni frappe.':failed?'Naufragé : modèle indisponible. Réessaie le chargement ; les carnets restent intacts.':'Naufragé : chargement du modèle avant de jouer.';
  if(status.textContent!==message)status.textContent=message;
  const retry=$('hero-entry-retry');retry.hidden=!failed&&!failedAxe&&!windowFailed&&!failedJ6;retry.textContent=failedJ6?'Réessayer la mezzanine':windowFailed?'Réessayer le '+windowLabel:failedAxe?'Réessayer la hache':'Réessayer le Naufragé';
  if(!identifiedAdventureLab)for(const button of document.querySelectorAll<HTMLButtonElement>('[data-hero-resume]'))button.disabled=!ready;
}
$('hero-entry-retry').onclick=()=>scene.retryModels();
onOrdinaryAssetStatus('hero-model-status',()=>{heroEntry();if(identifiedAdventureLab&&!started)showSave();});
onOrdinaryAssetStatus('axe-model-status',()=>{if(!intro.hidden)heroEntry();else if(started){axeWarning();refreshAxeBook();hud();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('hero-upgrades-status',()=>{if(!intro.hidden)heroEntry();else if(started){axeWarning();refreshAxeBook();hud();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('station-upgrades-status',()=>{if(started){refreshAxeBook();refreshStationBook();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('ateliers-model-status',()=>{if(started){refreshAxeBook();refreshStationBook();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('station-mounted-status',()=>{if(started){refreshAxeBook();refreshStationBook();if(!menu.hidden)modelStatus();}});
const refreshFloorUI=()=>{if(started){refreshFloorBook();if(!menu.hidden)modelStatus();}};
onOrdinaryAssetStatus('floor-bearing-status',refreshFloorUI);
onOrdinaryAssetStatus('floor-bearing-mounted-status',refreshFloorUI);
function finishBoatRestore(){if(!ordinaryUiBlocked()&&boatSavePending&&!canotBlocked()&&!boatResumeOwed&&menu.hidden&&!(cablePreserveEntry&&cableTransitBarrier())){boatSavePending=false;save();}}
 function mountBorrowedOrdinary(lease:OrdinaryCompositeLease){
  if(!isOrdinaryCompositeLease(lease)||!lease.active()||borrowedOrdinary||!alpineBorrowEnabled||!heroReady())return false;
  borrowedOrdinary=lease;borrowedClosing=false;borrowedAbandonArmed=false;$('return-title').textContent='Retour au titre';localSupplyUI.clear();sawmillUI.clear();recentFeedback=[];recentPanel.open=false;drawRecentFeedback();
  watching=null;routeExpanded=false;followingColdHalt=false;windowPreserveRaw=null;
  s=lease.session.cloches.world;session=lease.session.cloches;lastFerrureKey='';started=true;scene.invalidateCableSnapshot(s);scene.invalidateJ2();scene.invalidateFenetre();
  j2PreserveEntry=j2Blocked();cablePreserveEntry=cableTransitBarrier();intro.hidden=true;menu.hidden=true;choices.hidden=true;map.hidden=true;closeSurvey();cancelBuild();
  boatResumeOwed=false;boatSavePending=canotAssetBarrier(session,canotReady());
  slots.disabled=true;slots.parentElement!.hidden=true;$<HTMLInputElement>('import').disabled=true;$('import').parentElement!.hidden=true;$('export').textContent='Exporter le carnet alpin';$('save-conflict').hidden=true;
  document.body.classList.add('in-game');document.body.classList.remove('alpine-active');lockControls();last=0;saveTime=hudTime=0;guardLisiere();hud();feedback('Carnet alpin repris dans le jeu ordinaire.');return true;
 }
 /** The receiver is the actual private owner issued after retained cut, never a row or raw session. */
 function mountIdentifiedBorrow(owner:BorrowedIdentifiedOrdinaryOwner){
  if(!identifiedAdventureLab||identifiedPageInvalid||identifiedBorrow||inspectIdentifiedBorrow(owner)!==owner||owner.lease.slot()!==null||!owner.current()||!heroReady())return false;
  passiveTouchSaveGate.reset();passiveUiActivity.reset();identifiedBorrow=owner;identifiedCtx=null;identifiedBorrowSave=null;identifiedClosing=false;identifiedRecovery=false;identifiedAbandonArmed=false;identifiedTitleBusy=false;identifiedReadyRow=null;identifiedReadyAlpine=null;identifiedReadEpoch++;
  s=owner.session.cloches.world;session=owner.session.cloches;started=true;lastFerrureKey='';watching=null;routeExpanded=false;followingColdHalt=false;windowPreserveRaw=null;
  localSupplyUI.clear();sawmillUI.clear();recentFeedback=[];recentPanel.open=false;drawRecentFeedback();scene.invalidateCableSnapshot(s);scene.invalidateJ2();scene.invalidateFenetre();
  j2PreserveEntry=j2Blocked();cablePreserveEntry=cableTransitBarrier();intro.hidden=true;menu.hidden=true;choices.hidden=true;map.hidden=true;closeSurvey();cancelBuild();
  boatResumeOwed=false;boatSavePending=canotAssetBarrier(session,canotReady());
  slots.disabled=true;slots.parentElement!.hidden=true;$<HTMLInputElement>('import').disabled=true;$('import').parentElement!.hidden=true;$('export').textContent='Exporter le carnet '+borrowedStageName(owner);$('save-conflict').hidden=true;$('return-title').textContent='Retour au titre';$<HTMLButtonElement>('resume').disabled=false;$<HTMLButtonElement>('save').disabled=false;
  document.body.classList.add('in-game');document.body.classList.remove('alpine-active');azimuth=scene.viewAngle();lockControls();last=0;saveTime=hudTime=0;guardLisiere();hud();feedback('Carnet '+borrowedStageName(owner)+' repris dans le monde ordinaire.');return identifiedBorrowLive(owner);
 }
 type BorrowInput=HTMLButtonElement|HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement;
 const identifiedBorrowInputState=new Map<BorrowInput,boolean>();
 // The capture barrier suppresses all these native UI inputs during a durable
 // identified alpine write. Reflect that same state, including the liaison toggle and
 // catalogue selectors, so a displayed enabled command is not silently lost.
 const borrowedControlScopes='#tools,#hud,nav.cameras,#build-panel,#survey-panel,#workshop,#map-panel,#choice-panel,#finale-dialog,#forge-dialog,#voyage-bar,#cable-panel,#pause-panel';
 function syncIdentifiedBorrowButtons(){
  if(!identifiedBorrow)return;const busy=identifiedClosing||identifiedBorrowBusy();
  if(busy){
   const controls=document.querySelectorAll<BorrowInput>(`:is(${borrowedControlScopes}) :is(button,input,select,textarea),#voyage-expand,#watch,#quay-sail,#quay-lift`);
   for(const b of controls){if(['save','resume','return-title','export'].includes(b.id))continue;if(!identifiedBorrowInputState.has(b))identifiedBorrowInputState.set(b,b.disabled);b.disabled=true;}
  }else {for(const [b,wasDisabled] of identifiedBorrowInputState)b.disabled=wasDisabled;identifiedBorrowInputState.clear();}
  $<HTMLButtonElement>('save').disabled=busy||identifiedRecovery;$<HTMLButtonElement>('resume').disabled=busy||identifiedRecovery;$<HTMLButtonElement>('return-title').disabled=busy;$<HTMLButtonElement>('export').disabled=busy;
 }
 function freezeIdentifiedBorrow(){discardOuvragePreview();passiveTouchSaveGate.reset();passiveUiActivity.reset();stopNativeTouchActions.forEach(stop=>stop());stopMovement();stopOrbit();stopBuildTap();localSupplyUI.clear();sawmillUI.clear();lag=0;previousMotion=undefined;watching=null;}
 function queueIdentifiedBorrowSave(visible:boolean):Promise<boolean>{
  const owner=identifiedBorrow;if(!owner||identifiedPageInvalid||identifiedRecovery||identifiedClosing||!identifiedBorrowLive(owner))return Promise.resolve(false);
  if(identifiedBorrowSave)return identifiedBorrowSave;
  const watchBefore=watching;
  // Reserve synchronously; the snapshot starts at the end of the current native
  // action/RAF, after its remaining synchronous consequences. Every subsequent
  // input and frame is blocked until the genuine asynchronous ACK.
  const job=Promise.resolve().then(async()=>{
   if(identifiedBorrow!==owner||identifiedPageInvalid||identifiedRecovery||!identifiedBorrowLive(owner))return false;
   if(visible)feedback('Sauvegarde du carnet '+borrowedStageName(owner)+' en cours.');
   const r=await owner.save();return (r.kind==='saved'||r.kind==='unchanged')&&owner.current()&&identifiedBorrow===owner&&!identifiedPageInvalid;
  }).catch(()=>false).then(ok=>{if(identifiedBorrow===owner&&identifiedBorrowSave===job){identifiedBorrowSave=null;last=0;lag=0;previousMotion=undefined;if(!identifiedPageInvalid){syncIdentifiedBorrowButtons();if(!ok){enterIdentifiedRecovery();feedback('Sauvegarde non confirmée · carnet '+borrowedStageName(owner)+' conservé.',false);}else{if(watchBefore&&!document.hidden&&!identifiedClosing&&menu.hidden&&!blocked()){const can=watchAvailability(s);if(can.ok&&can.mode===watchBefore)watching=watchBefore;}if(visible)feedback('Carnet '+borrowedStageName(owner)+' sauvegardé.');hud();if(!menu.hidden)modelStatus();}}}return ok;});
  // Explicit native actions have just saved; don't schedule an unrelated periodic save in the next frame.
  identifiedBorrowSave=job;saveTime=0;freezeIdentifiedBorrow();syncIdentifiedBorrowButtons();return job;
 }
 async function closeIdentifiedBorrowToTitle(){
  const owner=identifiedBorrow;if(!owner||identifiedClosing||identifiedPageInvalid||menu.hidden||identifiedAlpineApp?.blocksOrdinary())return;
  if(identifiedRecovery&&!identifiedAbandonArmed){identifiedAbandonArmed=true;$('return-title').textContent='Confirmer le retour sans progression non enregistrée';feedback('Exporte le dernier carnet '+borrowedStageName(owner)+' confirmé avant de quitter.',false);return;}
  if(!identifiedRecovery&&!borrowedModelSaveReady()){feedback('Montage incomplet · carnet intact. Réessaie ou exporte le carnet.',false);return;}
  identifiedClosing=true;freezeIdentifiedBorrow();syncIdentifiedBorrowButtons();const e=identifiedTitleEpoch;
  try{
   if(identifiedBorrowSave&&!await identifiedBorrowSave){if(identifiedBorrow===owner&&!identifiedPageInvalid)enterIdentifiedRecovery();return;}
   if(identifiedBorrow!==owner||identifiedPageInvalid||e!==identifiedTitleEpoch)return;
   let released=false;if(identifiedRecovery)released=await owner.abandon();else{const r=await owner.close();released=r.kind==='closed';}
   if(identifiedBorrow!==owner||identifiedPageInvalid||e!==identifiedTitleEpoch)return;
   if(!released||owner.lease.current()||owner.claim.current()||!identifiedAlpineApp?.finishBorrowed(owner)){enterIdentifiedRecovery();feedback('Fermeture non confirmée · carnet '+borrowedStageName(owner)+' conservé.',false);return;}
  }catch{if(identifiedBorrow===owner&&!identifiedPageInvalid)enterIdentifiedRecovery();}
  finally{identifiedClosing=false;syncIdentifiedBorrowButtons();}
 }
 function leaveIdentifiedBorrow(owner:BorrowedIdentifiedOrdinaryOwner){
  if(identifiedBorrow!==owner||identifiedPageInvalid||owner.claim.current()||!owner.lease.current()||identifiedBorrowSave)return false;
  // Target owner has already been installed under the retained lease. This old
  // handle must never step, save, close, or invalidate the replacement.
  for(const [b,wasDisabled] of identifiedBorrowInputState)b.disabled=wasDisabled;identifiedBorrowInputState.clear();
  identifiedBorrow=null;identifiedClosing=false;identifiedRecovery=false;watching=null;lag=0;previousMotion=undefined;localSupplyUI.clear();sawmillUI.clear();
  stopMovement();stopOrbit();stopBuildTap();cancelBuild();closeSurvey();menu.hidden=true;choices.hidden=map.hidden=true;
  document.body.classList.add('alpine-active');return true;
 }
 async function returnIdentifiedBorrow(){
  const o=identifiedBorrow,app=identifiedAlpineApp;if(!o||!app||blocked()||buildActive()||surveying||!borrowedModelSaveReady()||selectedIdentifiedBorrowTravel(o)!=='enter-dent')return;
  freezeIdentifiedBorrow();
  const result=await app.returnBorrowed(o);
  if(!identifiedPageInvalid&&identifiedBorrow===o&&!app.blocksOrdinary()){last=0;saveTime=0;syncIdentifiedBorrowButtons();hud();if(!result)feedback('Passage indisponible · Réessaie.',false);}
 }
 async function exportIdentifiedBorrow(){
  const owner=identifiedBorrow;if(!owner||identifiedPageInvalid||identifiedClosing||identifiedBorrowBusy())return;
  // Export the exact latest acknowledged alpine pair, even in recovery; do not
  // accidentally create a slot copy or claim a new write during export.
  const row=owner.row,raw=await owner.repo.exportExact(row);if(identifiedBorrow!==owner||identifiedPageInvalid||owner.row!==row)return;
  if(raw)download(raw,'duskvarn-carnet-'+row.id);else feedback('Paire '+borrowedStageName(owner)+' indisponible · actualise le catalogue depuis le titre.',false);
 }
 function borrowedModelSaveReady(){return !j6Blocked()&&!fenetreBlocked()&&!canotBlocked()&&!boatResumeOwed&&!carreletHeldBlocked()&&!(cablePreserveEntry&&cableTransitBarrier())&&!j3Blocked()&&!(j2PreserveEntry&&j2Blocked());}
 async function closeBorrowedToTitle(){
  const lease=borrowedOrdinary;if(!lease||borrowedClosing||menu.hidden)return;
  if(lease.conflict()){if(!borrowedAbandonArmed){borrowedAbandonArmed=true;$('return-title').textContent='Confirmer le retour sans progression non enregistrée';feedback('Carnet alpin en conflit · exporte la dernière copie enregistrée. Confirme seulement pour abandonner la progression non enregistrée.',false);return;}borrowedClosing=true;try{if(await lease.abandon(true))location.reload();else feedback('Carnet encore occupé · réessaie.',false);}finally{borrowedClosing=false;}return;}
  if(!borrowedModelSaveReady()){feedback('Montage incomplet · carnet intact. Réessaie ou exporte la dernière copie enregistrée.',false);return;}
  borrowedClosing=true;lockControls();feedback('Enregistrement du carnet alpin en cours…');
  try{const acknowledged=await lease.close();if(!acknowledged){feedback('Sauvegarde non confirmée · le carnet reste ouvert.',false);return;}location.reload();}
  finally{borrowedClosing=false;}
 }
 async function detachBorrowedForRoute(lease:OrdinaryCompositeLease){
  if(borrowedOrdinary!==lease||borrowedClosing||!lease.active()||blocked()||buildActive()||!borrowedModelSaveReady())return null;
  borrowedClosing=true;stopOrbit();stopBuildTap();stopMovement();watching=null;localSupplyUI.clear();sawmillUI.clear();
  try{const acknowledged=await lease.close();if(!acknowledged)return null;
   if(borrowedOrdinary!==lease)return null;
   borrowedOrdinary=null;alpineTitleLock=true;lag=0;previousMotion=undefined;document.body.classList.add('alpine-active');return acknowledged;
  }finally{borrowedClosing=false;}
 }
 async function exportBorrowed(){const lease=borrowedOrdinary;if(!lease||borrowedClosing)return;if(lease.active()&&(!borrowedModelSaveReady()||!await lease.save())){feedback('Sauvegarde non confirmée. Export de la dernière copie enregistrée.',false);}const raw=await lease.exportCopy();if(raw&&borrowedOrdinary===lease)download(raw,'duskvarn-carnet-alpin-'+lease.acknowledged().id);else feedback('Export de la paire indisponible.',false);}
function begin(w:State,bytes:SlotBytes=emptySlot(),qualified?:ClochesSession|null,canRotate=validSnapshot){
  if(identifiedAdventureLab)return false;
  if(j6FeatureEnabled&&w.j6?.version===2&&(canvas.dataset.j6LabStatus!=='ready'||scene.j6Controller()?.authenticated()!==true)){feedback('Attends que les deux modèles 3D de la mezzanine soient prêts. Carnet intact.',false);return false;}
  if(alpineTitleLock||borrowedOrdinary)return false;
  if(transferGate.locked())return false;
  if(!heroReady()){feedback('Attends le vrai modèle du Naufragé avant de reprendre.',false);return false;}
  if(w.buildings.some(b=>b.kind==='fenetre'&&b.windowShutters!==undefined)&&!windowEntryOptions().shuttersReady){scene.requestFenetreII();feedback('Mur à fenêtre II : attends le vrai modèle. Carnet intact.',false);return false;}
  if(hasWindowI(w)&&!windowEntryOptions().modelReady){scene.requestFenetre();feedback('Mur à fenêtre I : attends le vrai modèle. Carnet intact.',false);return false;}
  const entry=getEntry();windowPreserveRaw=(windowWallModelUnavailable(bytes.raw)||windowWallModelUnavailable(bytes.backup)||w.buildings.some(b=>b.kind==='fenetre'))&&entry?.bytes.raw===bytes.raw&&entry?.bytes.backup===bytes.backup?entry.selectedRaw:null;
  localSupplyUI.clear();sawmillUI.clear();if(!trackSlot(bytes,canRotate))return false;
  recentFeedback=[];recentPanel.open=false;drawRecentFeedback();
  watching=null;routeExpanded=false;followingColdHalt=false;
  s=w;session=qualified??clochesSession(w);lastFerrureKey="";started=true;scene.invalidateCableSnapshot(s);scene.invalidateJ2();scene.invalidateFenetre();j2PreserveEntry=j2Blocked();cablePreserveEntry=cableTransitBarrier();intro.hidden=true;menu.hidden=true;choices.hidden=true;map.hidden=true;closeSurvey();cancelBuild();
  boatResumeOwed=false;boatSavePending=canotAssetBarrier(session,canotReady());
  document.body.classList.add('in-game');lockControls();if(fenetreBlocked())guardLisiere();hud();if(!windowPreserveRaw)save();return true;
}
function identifiedResetTitle(){
  passiveTouchSaveGate.reset();passiveUiActivity.reset();
  if(identifiedAdventureLab){for(const [b,wasDisabled] of identifiedBorrowInputState)b.disabled=wasDisabled;identifiedBorrowInputState.clear();slots.disabled=false;slots.parentElement!.hidden=false;$<HTMLInputElement>('import').disabled=false;$('import').parentElement!.hidden=false;$<HTMLButtonElement>('return-title').disabled=false;$<HTMLButtonElement>('export').disabled=false;$<HTMLButtonElement>('resume').disabled=false;}
  identifiedBorrow=null;identifiedBorrowSave=null;identifiedCtx=null;identifiedClosing=false;identifiedCloseToken=undefined;identifiedRecovery=false;identifiedAbandonArmed=false;identifiedTitleBusy=false;identifiedReadyRow=null;identifiedReadyAlpine=null;identifiedTitleEpoch++;identifiedReadEpoch++;
  localSupplyUI.clear();sawmillUI.clear();started=false;boatResumeOwed=false;boatSavePending=false;windowPreserveRaw=null;$('canot-loading-notice').hidden=true;
  closeSurvey();cancelBuild();lockControls();menu.hidden=true;intro.hidden=false;document.body.classList.remove('in-game','alpine-active');
  marker.hidden=true;note.hidden=true;pauseNote.hidden=true;introNote.hidden=true;noteTime=0;
  $('return-title').textContent='Retour au titre';saveConflict.hidden=true;$<HTMLButtonElement>('save').disabled=false;
  sounds.update({wet:false,night:false,paused:true,shore:0},0);
  postcard=newWorld(chosenSeed()??seedDefault);s=postcard;session=clochesSession(s);setOutline();
  queueMicrotask(()=>{showSave();$('manage-saves').focus({preventScroll:true});});
}
function enterIdentifiedRecovery(){
  if((!identifiedCtx&&!identifiedBorrow)||identifiedPageInvalid||identifiedAlpineApp?.blocksOrdinary())return;
  identifiedCtx?.gate.quarantine();identifiedRecovery=true;watching=null;
  stopNativeTouchActions.forEach(stop=>stop());localSupplyUI.clear();sawmillUI.clear();lockControls();
  if(book.open)book.close();if(forgeDialog.open)forgeDialog.close();discardOuvragePreview();if(finaleDialog.open)finaleDialog.close();
  choices.hidden=map.hidden=true;closeSurvey();menu.hidden=false;saveConflict.hidden=false;
  saveConflict.textContent='Ce carnet a changé ou son enregistrement est incertain. La dernière paire confirmée est exportable. Aucun autre enregistrement ne sera tenté.';
  $('return-title').textContent='Abandonner la progression non enregistrée';$<HTMLButtonElement>('resume').disabled=true;$<HTMLButtonElement>('save').disabled=true;
}
function ordinaryAlpinePort(){
  const ctx=identifiedCtx;if(!ctx||!started||identifiedPageInvalid||identifiedClosing||identifiedRecovery||!identifiedOwnerLive(ctx))return null;
  const owner=ctx.gate.host.current();return owner?Object.freeze({gate:ctx.gate,owner}):null;
}
function acceptIdentified(result:QualifiedOrdinary,current:()=>boolean,take:()=>boolean){
  if(!identifiedAdventureLab||!current()||identifiedPageInvalid||started||identifiedCtx||alpineTitleLock||identifiedAlpineApp?.blocksOrdinary()||!heroReady())return false;
  const subject=result.subject,w=subject.session.world,entry=windowEntryOptions();
  if(j6FeatureEnabled&&w.j6?.version===2&&!entry.j6LiveLabCodec)return false;
  if(hasWindowI(w)&&!entry.modelReady){scene.requestFenetre();return false;}
  if(hasWindowII(w)&&!entry.shuttersReady){scene.requestFenetreII();return false;}
  const old=readIdentifiedCarnetBytes(result.row,entry,j6FeatureEnabled);if(!old.session||!old.identity||old.selectedRaw!==result.row.raw)return false;
  let ctx:MountedIdentified;
  const gate=createIdentifiedOrdinaryGate({subject:()=>identifiedCtx===ctx?ctx.subject:null,profile:subject.address.profile,j6Enabled:j6FeatureEnabled,entryOptions:windowEntryOptions,
   mayFreeze:()=>started&&intro.hidden&&!blocked(true)&&!buildActive()&&!surveying&&!$<HTMLDialogElement>('carnets').open&&heroReady()&&!boatResumeOwed&&!boatSavePending,
   pause:()=>{localSupplyUI.clear();sawmillUI.clear();watching=null;stopNativeTouchActions.forEach(stop=>stop());closingBookWithEnter=false;lockControls();saveTime=hudTime=0;sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:true,shore:0},0);},
   checkpoint:permit=>save(false,permit),
   resume:()=>{stopNativeTouchActions.forEach(stop=>stop());closingBookWithEnter=false;lockControls();last=0;saveTime=hudTime=0;guardLisiere();hud();if(!menu.hidden)modelStatus();}
  });
  ctx={subject,gate,lastVerified:Object.freeze({...result.row})};identifiedCtx=ctx;
  let taken=false;
  try{
    const owner=gate.host.current();
    if(!owner||owner.session!==subject.session||owner.writer!==subject.writer||owner.claim!==subject.claim||owner.lease!==subject.lease||!current()||!heroReady()||JSON.stringify(windowEntryOptions())!==JSON.stringify(entry)||subject.writer.changed(localStorage)||!take())return false;
    taken=true;
    // The title menu relinquished this exact claim synchronously. No await or
    // old writer is involved before starting the actual native session.
    slot=slots.value=subject.slotId;identifiedTitleBusy=false;windowPreserveRaw=null;saveConflict.hidden=true;
    localSupplyUI.clear();sawmillUI.clear();recentFeedback=[];recentPanel.open=false;drawRecentFeedback();watching=null;routeExpanded=false;followingColdHalt=false;
    s=w;session=subject.session;lastFerrureKey='';started=true;scene.invalidateCableSnapshot(s);scene.invalidateJ2();scene.invalidateFenetre();
    j2PreserveEntry=j2Blocked();cablePreserveEntry=cableTransitBarrier();intro.hidden=true;menu.hidden=true;choices.hidden=true;map.hidden=true;closeSurvey();cancelBuild();
    boatResumeOwed=false;boatSavePending=canotAssetBarrier(session,canotReady());
    $('export').textContent='Exporter les copies enregistrées';document.body.classList.add('in-game');document.body.classList.remove('alpine-active');lockControls();last=0;saveTime=hudTime=0;
    if(fenetreBlocked())guardLisiere();hud();return true;
  }catch{if(taken){s=w;session=subject.session;started=true;intro.hidden=true;document.body.classList.add('in-game');enterIdentifiedRecovery();return true;}return false;}
  finally{if(!taken&&identifiedCtx===ctx)identifiedCtx=null;}
}
async function closeIdentifiedToTitle(){
  const ctx=identifiedCtx;if(!ctx||identifiedClosing||identifiedPageInvalid||menu.hidden||identifiedAlpineApp?.blocksOrdinary())return;
  if(identifiedRecovery&&!identifiedAbandonArmed){identifiedAbandonArmed=true;$('return-title').textContent='Confirmer le retour sans progression non enregistrée';feedback('Exporte la dernière paire confirmée avant de quitter, si tu veux la conserver.',false);return;}
  if(!identifiedRecovery&&!borrowedModelSaveReady()){feedback('Montage incomplet · carnet intact. Réessaie ou exporte les copies enregistrées.',false);return;}
  identifiedClosing=true;identifiedCloseToken=Symbol();const epoch=identifiedTitleEpoch;lockControls();
  try{
    if(!identifiedRecovery&&!save(false,undefined,undefined,identifiedCloseToken)){enterIdentifiedRecovery();feedback('Sauvegarde non confirmée. Carnet préservé.',false);return;}
    ctx.subject.lease.retire();
    const released=await ctx.subject.lease.releaseAfterRetire();
    if(identifiedPageInvalid||identifiedCtx!==ctx||epoch!==identifiedTitleEpoch)return;
    if(!released){enterIdentifiedRecovery();feedback('Libération non confirmée. Recharge la page pour réobserver le carnet.',false);return;}
    identifiedResetTitle();
  }finally{identifiedClosing=false;identifiedCloseToken=undefined;}
}
function exportIdentified(){
  const ctx=identifiedCtx;if(!ctx||identifiedClosing||identifiedPageInvalid||identifiedAlpineApp?.blocksOrdinary())return;
  if(!identifiedRecovery&&!save(true))feedback('Export de la dernière paire confirmée, sans progression non enregistrée.',false);
  const wrapped=encodeOrdinaryPreservation(ctx.lastVerified,{namespace:'identified',profile:ctx.subject.address.profile,stage:'ordinary',slot:ctx.subject.slotId});
  if(wrapped.kind==='encoded')download(wrapped.raw,'duskvarn-carnet-'+ctx.subject.slotId+'-a-preserver');
  else feedback('Export de préservation indisponible.',false);
}
function creatureBlocked(){
  if(!started)return null;
  return lisiereAssetBarrier(s,canvas.dataset.lisiere==='blender',!!session.excursion)?'lisiere':fendAssetBarrier(s,canvas.dataset.fendSel==='blender',!!session.excursion)?'fend':vestigesAssetBarrier(s,canvas.dataset.vestiges==='blender',!!session.excursion)?'ruines':refugeAssetBarrier(s,canvas.dataset.refugeRoche==='blender',!!session.excursion)?'refuge':patelleAssetBarrier(s,canvas.dataset.patelleModele==='blender',canvas.dataset.creteVestige==='blender',!!session.excursion);
}
function lisiereBlocked(){return !!creatureBlocked();}
function boisBlocked(){
  return started&&constructionAssetBarrier(s,canvas.dataset.constructionBois==='blender',!!session.excursion,(canvas.dataset.mur==='blender'||canvas.dataset.mur==='rivage'));
}
function ateliersBlocked(onlyFailure=false){
  const valid=(status:string|undefined)=>onlyFailure?status!=='indisponible':status==='blender';
  return started&&atelierAssetBarrier(s,{bench:valid(canvas.dataset.bench),pack:valid(canvas.dataset.ateliers),casier:valid(canvas.dataset.casier),triangles:valid(canvas.dataset.caillebotisTriangles)},!!session.excursion);
}
function productionBlocked(onlyFailure=false){
  const valid=(status:string|undefined)=>onlyFailure?status!=='indisponible':status==='blender';
  return started&&productionAssetBarrier(s,{jardin:valid(canvas.dataset.potager),scierie:valid(canvas.dataset.scierie),feu:canvas.dataset.foyer==='rivage'||valid(canvas.dataset.foyer)},!!session.excursion);
}
function canotReady(){return canvas.dataset.canot==='blender';}
function canotBlocked(){return started&&canotAssetBarrier(session,canotReady());}
function roofsBlocked(onlyFailure=false){
  const valid=(status:string|undefined)=>onlyFailure?status!=='indisponible':status==='blender'||status==='rivage';
  return started&&roofAssetBarrier(s,{toit:valid(canvas.dataset.toit),voile:valid(canvas.dataset.voileRefuge)||canvas.dataset.rivage==='blender'},!!session.excursion);
}
function carreletAssets(){return {rack:canvas.dataset.carreletStructure==='blender',weight:canvas.dataset.contrepoidsModele==='blender'};}
function carreletHeldBlocked(){return started&&carreletHeldBarrier(s,carreletAssets().weight,!!session.excursion);}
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
onOrdinaryAssetStatus('carrelet-model-status',()=>{if(started){refreshCarreletFish();hintStamp.reset();guardLisiere();finishBoatRestore();hud();if(!menu.hidden)modelStatus();}});
function forgeModelBlocked(){return started&&foursAssetBarrier(session,canvas.dataset.foursModele==='blender');}
function metalBlocked(){return started&&ferrureAssetBarrier(session,canvas.dataset.ferrureModele==='blender');}
function quayReady(){return canvas.dataset.quaiRivage==='blender'&&canvas.dataset.quaiRivageSeed===String(s.seed);}
function quayReason(gesture:string){
  if(!quayRivageBlocked(s,gesture,quayReady(),!!session.excursion))return '';
  return canvas.dataset.quaiRivage==='indisponible'?'Quai 3D indisponible · Pause pour recharger.':'Quai 3D en chargement.';
}
function allowQuay(gesture:string){const why=quayReason(gesture);if(!why)return true;feedback(why,false);hud();return false;}
function nearReturnQuay(v=voyageStatus(s)){return !session.excursion&&nearNativeReturnQuay(s,v);}
onOrdinaryAssetStatus('quay-model-status',()=>{if(started){hud();if(!menu.hidden)modelStatus();}});
function canopyBlocked(onlyFailure=false){return started&&canopyAssetBarrier(s,onlyFailure?canvas.dataset.auvent!=='indisponible':canvas.dataset.auvent==='blender',!!session.excursion);}
function j2Blocked(){return started&&j2AssetBarrier(s,canvas.dataset.j2Model==='blender'&&canvas.dataset.j2Mounted===j2MountKey(s),!!session.excursion);}
function j3Blocked(){return started&&j3AssetBarrier(s,canvas.dataset.j2Model==='blender'&&canvas.dataset.j3Model==='blender'&&canvas.dataset.j3MountState==='blender'&&canvas.dataset.j3Mounted===j3MountKey(s),!!session.excursion);}
function j3Failed(){return canvas.dataset.j2Model==='indisponible'||canvas.dataset.j3Model==='indisponible'||canvas.dataset.j3MountState==='indisponible';}
function windowGuardFailure(){return hasWindowI(s)&&canvas.dataset.fenetre==='indisponible'||hasWindowII(s)&&canvas.dataset.fenetreII==='indisponible';}
function windowGuardName(){
  const I=hasWindowI(s),II=hasWindowII(s);
  if(I&&canvas.dataset.fenetre==='indisponible')return 'Mur à fenêtre I';
  if(II&&canvas.dataset.fenetreII==='indisponible')return 'Mur à fenêtre II';
  if(I&&canvas.dataset.fenetre!=='blender')return 'Mur à fenêtre I';
  return II&&(!I||canvas.dataset.fenetreII!=='blender'||canvas.dataset.fenetreIIMounted!==windowIIMountKey(s))?'Mur à fenêtre II':'Mur à fenêtre I';
}
function fenetreBlocked(){return started&&windowAssetBarrier(s,windowEntryOptions().modelReady,canvas.dataset.fenetreMounted,!!session.excursion,windowEntryOptions().shuttersReady);}
function constructionBlocked(){return j6Blocked()||fenetreBlocked()||j3Blocked()||j2Blocked()||boisBlocked()||ateliersBlocked()||productionBlocked()||roofsBlocked()||canopyBlocked()||forgeModelBlocked()||metalBlocked();}
function buildModelStatus(kind:Build,p?:Pose|P,sourceId=movingId){
  const d=canvas.dataset;
  if(kind==='fenetre')return d.fenetre==='indisponible'?'indisponible':d.fenetre==='blender'&&d.fenetrePreview==='blender'?'blender':'chargement';
  if(kind==='porte')return d.constructionBois;
  if(kind==='auvent')return d.auvent;
  if(kind==='mur'){const wall=d.mur==='rivage'?'blender':d.mur;return wall==='blender'&&useMetalFeet?d.ferrureModele:wall;}
  if(kind==='jardin')return d.potager;
  if(kind==='scierie')return d.scierie;
  if(kind==='feu')return d.foyer==='rivage'?'blender':d.foyer;
  if(kind==='toit')return d.toit==='rivage'?'blender':d.toit;
  if(kind==='casier')return isFloorMode()&&(d.ateliers!=='blender'||d.casier!=='blender')?
    (d.ateliers==='indisponible'||d.casier==='indisponible'?'indisponible':'chargement'):d.casier;
  if(kind==='etabli'){
   const base=benchPreviewII(s,sourceId)?d.ateliers:d.bench;
   if(base==='blender'&&p&&benchNeedsAssises({...p,a:'a'in p?p.a:angle},constructionGround(s,p.x,p.z),(x,z)=>constructionGround(s,x,z)))return d.benchAssises==='blender'?'blender':d.benchAssises==='indisponible'?'indisponible':'chargement';
   return base;
  }
  if(kind==='caillebotis')return p&&'angleSol' in p&&p.angleSol!==undefined?d.caillebotisTriangles:d.ateliers;
  return 'blender';
}
const buildModelMessage=(kind:Build,p?:Pose|P,sourceId=movingId)=>kind==='fenetre'?windowModelNotice(buildModelStatus(kind,p,sourceId)==='indisponible'):buildModelStatus(kind,p,sourceId)==='indisponible'?
  'Modèle 3D indisponible · réessaie depuis Pause.':'Modèle 3D en chargement · attends avant de construire.';
function constructionUnavailable(){
  return canvas.dataset.constructionBois==='indisponible'?'Modèle 3D indisponible · réessaie depuis Pause.':'Modèle 3D en chargement · attends avant de construire.';
}
function guardLisiere(){
  if(ordinaryUiBlocked())return true;
  const blocked=lisiereBlocked(),warning=$('lisiere-model-warning');
  const resume=$<HTMLButtonElement>('resume');
  const reason=creatureBlocked(),name=reason==='refuge'?'Refuge sous roche':reason==='ruines'?'Vestiges du Rivage':reason==='fend'?'Fend-Sel':reason==='patelle'?'Patelle':reason==='vestige'?'Pare-vent de la crête':'Bête de lisière';
  const unavailable=(reason==='refuge'?canvas.dataset.refugeRoche:reason==='ruines'?canvas.dataset.vestiges:reason==='fend'?canvas.dataset.fendSel:reason==='patelle'?canvas.dataset.patelleModele:reason==='vestige'?canvas.dataset.creteVestige:canvas.dataset.lisiere)==='indisponible';
  const msg=name+(unavailable?' : modèle indisponible. Partie en pause pour ta sécurité. Réessaie le chargement ou retourne à l’accueil.':' : chargement du modèle. Partie en pause. Reprends quand le modèle est prêt.');
  if(warning.hidden===blocked)warning.hidden=!blocked;
  if(blocked&&warning.textContent!==msg)warning.textContent=msg;
  const constructionBarrier=constructionBlocked(),constructionWarning=$('construction-model-warning');
  if(j3Blocked()&&buildActive())cancelBuild();
  constructionWarning.hidden=!constructionBarrier;
  const failedJ6=j6Blocked()&&canvas.dataset.j6LabStatus==='error';
  const failed=failedJ6||fenetreBlocked()&&windowGuardFailure()||j3Blocked()&&j3Failed()||j2Blocked()&&canvas.dataset.j2Model==='indisponible'||boisBlocked()&&(canvas.dataset.constructionBois==='indisponible'||canvas.dataset.mur==='indisponible')||ateliersBlocked(true)||productionBlocked(true)||roofsBlocked(true)||canopyBlocked(true)||(forgeModelBlocked()&&canvas.dataset.foursModele==='indisponible')||(metalBlocked()&&canvas.dataset.ferrureModele==='indisponible');
    if(constructionBarrier)constructionWarning.textContent=j6Blocked()?(failedJ6?'Mezzanine : modèles indisponibles. Partie en pause, carnet conservé. Réessaie.':'Mezzanine : attends le montage réel. Partie en pause, carnet conservé.'):fenetreBlocked()?(windowGuardFailure()?windowGuardName()+' : modèle indisponible. Partie en pause pour éviter un ouvrage invisible. Carnet conservé. Réessaie.':windowGuardName()+' : attends le montage réel. Partie en pause. Carnet conservé.'):j3Blocked()?(j3Failed()?'Terrasse : modèle ou assemblage indisponible. Partie en pause pour éviter un ouvrage invisible. Carnet conservé. Réessaie ou retourne à l’accueil.':'Terrasse : chargement des deux dalles et huit pilotis. Partie en pause. Carnet conservé.') :j2Blocked()?(canvas.dataset.j2Model==='indisponible'?'Palier sur pilotis : modèle indisponible. Partie en pause pour éviter un obstacle invisible. Réessaie ou retourne à l’accueil.':'Palier sur pilotis : chargement du modèle. Partie en pause. Reprends quand le modèle est prêt.'):canopyBlocked()?(canopyBlocked(true)?'Auvent de travail : modèle indisponible. Partie en pause pour éviter des pieds invisibles. Réessaie ou retourne à l’accueil.':'Auvent de travail : chargement du modèle. Partie en pause avant les pieds de l’auvent.') : forgeModelBlocked()?(failed?'Fours : modèle indisponible. Partie en pause pour éviter un obstacle invisible. Réessaie ou retourne à l’accueil.':'Fours : chargement du modèle. Partie en pause. Reprends quand le modèle est prêt.'):failed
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
  if(!blocked&&!boisBlocked()&&!fenetreBlocked()&&!failed&&!heldFailed&&!boatPolicy.openPause&&!cableFailed)return true;
  // Fusion des gardes : une panne ou Pause requise par une autre famille ne doit jamais être masquée.
  if(reason==='refuge'&&!unavailable&&!boisBlocked()&&!fenetreBlocked()&&!j2Blocked()&&!j3Blocked()&&!failed&&!boatBarrier&&!held&&!boatPolicy.openPause&&!cableBarrier){lag=0;previousMotion=undefined;return true;}
  // Respecter les autres dialogues ouverts ; la simulation et les actions restent bloquées.
  if(menu.hidden&&choices.hidden&&map.hidden&&!book.open&&!forgeDialog.open&&!finaleDialog.open){
    watching=null;closeSurvey();menu.hidden=false;lockControls();
    $('return-title').focus({preventScroll:true});
  }
  return true;
}
onOrdinaryAssetStatus('canot-model-status',()=>{if(started&&intro.hidden){guardLisiere();finishBoatRestore();hud();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('auvent-model-status',()=>{if(started){guardLisiere();renderGhost();hud();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('fenetre-model-status',()=>{
  if(!intro.hidden){showSave();}
  if(started&&intro.hidden){guardLisiere();renderGhost();hud();if(!menu.hidden)modelStatus();}
  $('carnets').dispatchEvent(new Event('fenetre-model-status'));
});
onOrdinaryAssetStatus('fenetre-ii-model-status',()=>{
  if(!intro.hidden)showSave();
  if(started&&intro.hidden){guardLisiere();refreshWindowUpgradeUI();hud();if(!menu.hidden)modelStatus();}
  $('carnets').dispatchEvent(new Event('fenetre-model-status'));
});
function pause(){
  if(identifiedAdventureLab&&identifiedRecovery){menu.hidden=false;return;}
  if(ordinaryUiBlocked()&&!borrowedOrdinary?.conflict())return;
  localSupplyUI.clear();sawmillUI.clear();
  if(!started||!choices.hidden||!map.hidden)return;
  if(!menu.hidden&&guardLisiere())return;
  if(!menu.hidden)boatResumeOwed=false;
  else if(canotBlocked())boatResumeOwed=true;
  watching=null;
  if(movingId)cancelBuild();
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
  if(ordinaryUiBlocked())return;
  clearA6Aid();reflectStructureDetails();scene.setConstructionClues(s,[]);stopDeckSeries();stopManualDeck();seriesButton.hidden=true;manualButton.hidden=true;
  $<HTMLButtonElement>('place').disabled=false;$('build-placement-status').dataset.canopySocket='';
  const restoreFocus=construction.contains(document.activeElement);
  movePreview.clear();movingId=null;moveLinked=false;buildCatalogue.reset();reflectCatalogue();updateAnchorStatus(undefined,false,false);$('place').classList.add('primary');
  construction.querySelector<HTMLElement>('.blueprints')!.hidden=false;$('build-title').textContent='Bâtir au sol';$('place').textContent='Poser ici';
  stopBuildTap();resetFloorMode();resetJ2Mode();allowCrate=false;useMetalFeet=false;explicitAlignment=false;mode=null;placement=null;construction.hidden=true;s.cameraMode='joueur';renderGhost();
  if(restoreFocus)$('build').focus({preventScroll:true});
}
function occupied(id:string){
  if(identifiedAdmission){const o=identifiedAdmission.observe('identified',id);return o.kind!=='observed'||o.pair.raw!==null||o.pair.backup!==null;}
  try{return localStorage.getItem(saveKey(id))!==null||localStorage.getItem(saveKey(id)+'-backup')!==null;}
  catch{return false;}
}
function clearIdentifiedTitleChoice(){identifiedReadEpoch++;identifiedReadyRow=null;identifiedReadyAlpine=null;$('continue').hidden=true;}
let identifiedTitleReadInFlight=false,identifiedTitleReadOwed=false;
function showSave(){
  if(identifiedAdmission){
    if(started||identifiedTitleBusy||identifiedPageInvalid||alpineTitleLock||identifiedTitleUi.busy()||$<HTMLDialogElement>('carnets').open)return;
    clearIdentifiedTitleChoice();const generation=identifiedReadEpoch;
    // Coalesce asset/storage events while a title catalogue read is in flight.
    // The epoch invalidates its old choice immediately; never apply stale rows.
    if(identifiedTitleReadInFlight){identifiedTitleReadOwed=true;return;}
    // Actual model prerequisites and both catalogues, never a seed/date guess.
    const app=identifiedAlpineApp;if(!app){for(const id of ids)getTitleHints(id);heroEntry();return;}
    // Mark before requesting models: a synchronous asset callback can request
    // another refresh. It must invalidate, not start a parallel catalogue job.
    identifiedTitleReadInFlight=true;
    void (async()=>{for(const id of ids)getTitleHints(id);return Promise.all([readIdentifiedMenu(identifiedAdmission,windowEntryOptions(),j6FeatureEnabled),app.titleCatalogue.read()]);})().then(([result,alpineEntries])=>{
      if(generation!==identifiedReadEpoch||started||identifiedTitleBusy||identifiedPageInvalid||alpineTitleLock||identifiedTitleUi.busy()||$<HTMLDialogElement>('carnets').open||app!==identifiedAlpineApp||app.blocksOrdinary())return;
      let any=true;let choice=false;
      if(result.kind==='rows'&&alpineEntries!==null){
        const rows=result.rows.filter(x=>x.namespace==='identified'),ordinary=rows.filter(x=>x.canResume&&x.destination),alpine=alpineEntries.filter(x=>x.resume&&x.destination);
        const ids=new Set([...rows.filter(x=>x.stable&&x.nativeId).map(x=>x.nativeId!),...alpineEntries.flatMap(x=>x.adventureId?[x.adventureId]:[])]);
        const uncertain=rows.some(x=>x.status==='unavailable'||x.status==='successor-unknown'||x.status==='duplicate'||x.status==='preserve'&&!x.empty)||alpineEntries.some(x=>x.namespace!=='legacy'&&x.status!=='ready'&&x.status!=='linked'&&!x.adventureId);
        any=rows.some(x=>x.status!=='free')||result.rows.some(x=>x.namespace==='legacy'&&!x.empty)||alpineEntries.length>0;
        if(!uncertain&&ids.size===1&&ordinary.length+alpine.length===1){const o=ordinary[0],a=alpine[0];if(o&&o.destination){slot=slots.value=o.slot;identifiedReadyRow=o;$('continue').textContent=resumeLabels[o.destination];choice=true;}else if(a?.resume&&a.destination){identifiedReadyAlpine=a.resume;$('continue').textContent=resumeLabels[a.destination];choice=true;}}
      }
      $('continue').hidden=!choice;$('start').classList.toggle('primary',!any&&!choice);$('manage-saves').classList.toggle('primary',any&&!choice);
      intro.classList.toggle('has-carnets',any);heroEntry();
    }).catch(()=>{if(generation===identifiedReadEpoch){$('start').classList.remove('primary');$('manage-saves').classList.add('primary');heroEntry();}}).finally(()=>{identifiedTitleReadInFlight=false;if(identifiedTitleReadOwed){identifiedTitleReadOwed=false;showSave();}});
    return;
  }
  if(transferGate.locked())return;
  const best=getSave()?slot:ids.find(id=>getSave(id));
  $('continue').hidden=!best;
  intro.classList.toggle('has-carnets',ids.some(occupied));
  if(best){slot=best;slots.value=best;}
  if(scene)heroEntry();
}
async function importCarnet(file:File,stillOpen:()=>boolean,reprise=false):Promise<CarnetImport|null>{
  if(identifiedAdventureLab||borrowedOrdinary)return null;const operation=transferGate.captureOperation();if(!operation)return null;
  if(file.size>170_000)return {error:'Sauvegarde trop volumineuse.'};
  const source=await file.text().catch(()=>'');
  if(!transferGate.operationCurrent(operation)||!stillOpen())return null;
  if(windowShuttersModelUnavailable(source)&&!windowEntryOptions().shuttersReady){if(canvas.dataset.fenetreII==='attente')scene.requestFenetreII();return {error:'Mur à fenêtre II : attends le vrai modèle (ou réessaie son chargement), puis importe de nouveau. Aucun carnet n’a été écrit.'};}
  if(j6FeatureEnabled&&j6LiveModelRequired(source)&&(canvas.dataset.j6LabStatus!=='ready'||scene.j6Controller()?.authenticated()!==true)){void scene.loadJ6Lab();return {error:'Mezzanine : attends que les deux modèles 3D soient prêts, puis importe de nouveau. Aucun carnet n’a été écrit.'};}
  const next=readClochesSession(source,admittedJ6Codec());
  if(windowIModelRequired(source,next?.world??null)&&!windowEntryOptions().modelReady){if(canvas.dataset.fenetre==='attente')scene.requestFenetre();return {error:'Mur à fenêtre I : attends le vrai modèle (ou réessaie son chargement), puis importe de nouveau. Aucun carnet n’a été écrit.'};}
  if(!next)return {error:futureCarnet(source)?newerCarnetMessage:'Sauvegarde invalide ou incompatible.'};
  const free=ids.find(id=>!occupied(id));
  if(!free)return {error:'Aucun emplacement libre ; aucun carnet n’a été écrasé.'};
  if(reprise&&!canLeaveSlot())return null;
  if(!transferGate.operationCurrent(operation)||!stillOpen())return null;
  let raw:string;
  try{
    raw=windowWallModelUnavailable(source)?source:saveClochesSession(next);
    // Let the same writer confirm both copies are empty. Do not select or
    // resume this adventure before the imported snapshot really exists.
    if(!slotWriter(storageKey(free),emptySlot()).write(localStorage,raw,validSnapshot,validSnapshot))
      return {error:'Ce carnet a changé. Aucun carnet n’a été écrasé.'};
  }catch{return {error:'Impossible d’enregistrer ce carnet. Vérifie le stockage du navigateur.'};}
  if(reprise){
    slot=slots.value=free;
    begin(next.world,{raw,backup:null},next);
  }else showSave();
  return {id:free};
}
const openCarnets=identifiedAdmission?setupIdentifiedCarnets({admission:identifiedAdmission,entryOptions:windowEntryOptions,j6Enabled:j6FeatureEnabled,
  canManage:()=>!started&&!identifiedTitleBusy&&!identifiedPageInvalid&&!alpineTitleLock&&!identifiedAlpineApp?.blocksOrdinary()&&identifiedTitleUi.permits('ordinary'),
  titleUi:identifiedTitleUi,alpine:()=>identifiedAlpineApp?.titleCatalogue,onViewOpened:()=>{clearIdentifiedTitleChoice();identifiedAlpineApp?.titleCatalogue.reset();},onViewClosed:()=>queueMicrotask(showSave),
  resumeReady:heroReady,startSeed:chosenSeed,onQualified:(r,current,take)=>{sounds.unlock();return acceptIdentified(r,current,take);},
  onChanged:()=>showSave(),retryWindow:v=>v==='II'?scene.requestFenetreII(true):scene.requestFenetre(true),retryJ6:()=>void scene.loadJ6Lab()
}):setupCarnets(id=>{
  if(borrowedOrdinary||transferGate.locked())return;
  const entry=getEntry(id);if(!entry?.state){showSave();return;}
  sounds.unlock();
  slot=slots.value=id;
  begin(entry.state,entry.bytes,entry.session,entry.canRotate);
},id=>{
  showSave();
  feedback('Carnet '+id+' supprimé. Tu peux lancer une nouvelle partie.');
  $('start').focus();
},importCarnet,true,heroReady,windowEntryOptions,version=>version==='II'?scene.requestFenetreII(true):scene.requestFenetre(true),()=>!started&&!borrowedOrdinary&&!transferGate.locked(),()=>void scene.loadJ6Lab());
function closeIdentifiedTitleManager(){if(identifiedAdmission&&'close'in openCarnets&&typeof openCarnets.close==='function')openCarnets.close();}
function showIdentifiedResumeRefusal(scope:'title'|'manager'){
  if(!identifiedAdmission||started||identifiedPageInvalid||alpineTitleLock||identifiedTitleUi.busy()||identifiedAlpineApp?.blocksOrdinary())return false;
  const text='Cette suite ne peut pas être ouverte. Voir les états à préserver.';
  if(scope==='manager'&&!$<HTMLDialogElement>('carnets').open)return false;
  if(scope==='title')feedback(text,false);
  if('openNotice'in openCarnets&&typeof openCarnets.openNotice==='function'){openCarnets.openNotice(text);return true;}return false;
}
function refreshIdentifiedTitleSurface(){if(identifiedAdmission&&$<HTMLDialogElement>('carnets').open){if('refresh'in openCarnets&&typeof openCarnets.refresh==='function')void openCarnets.refresh();}else showSave();}
window.addEventListener('storage',e=>{
  if(identifiedAdmission){
    const ctx=identifiedCtx;
    if(ctx&&ctx.subject.lease.current()&&ctx.subject.lease.slot()===ctx.subject.slotId&&ctx.subject.claim.current()&&(e.key===null||e.key===ctx.subject.address.primary||e.key===ctx.subject.address.backup)){
      ctx.gate.quarantine();if(!identifiedAlpineApp?.blocksOrdinary())enterIdentifiedRecovery();
    }
    if(!started){if(identifiedTitleBusy){identifiedTitleEpoch++;identifiedAdmission.cancel();}else showSave();}
    return;
  }
  if(borrowedOrdinary)return;
  if(transferGate.locked()){
    if(e.key===null||e.key===storageKey()||e.key===storageKey()+'-backup'){
      // Another tab may restore the same bytes before the read; the event still retires this ticket.
      transferGate.quarantine();try{writer.changed(localStorage);noteConflict();}catch{}
    }
    return;
  }
  if(!intro.hidden){showSave();return;}
  if(started&&(e.key===null||e.key===storageKey()||e.key===storageKey()+'-backup')){
    try{if(writer.changed(localStorage)){localSupplyUI.invalidate('Le carnet a changé. Reprends l’aperçu.');noteConflict();}}catch{}
  }
});
$('retry-models').onclick=()=>scene.retryModels();
$('retry-lisiere').onclick=()=>scene.retryModels();
$('retry-construction').onclick=()=>scene.retryModels();
$('retry-canot').onclick=()=>scene.retryModels();
function modelStatus(){
  const excursion=nomsExcursion(session);
  const upgradeStatus=canvas.dataset.heroUpgrades;const upgradeOwned=!!(s.atelier?.lame||s.atelier?.axe2||s.atelier?.pick2||s.atelier?.jacket2);
  const upgradeText=upgradeStatus==='indisponible'||upgradeOwned?' — Équipement amélioré · '+(upgradeStatus==='blender'?'Blender':(upgradeStatus==='indisponible'?'indisponible (à recharger)':'chargement')+(upgradeOwned?' · modèle de base provisoire si disponible':'')):'';
  const picGear=gearPauseStatus('pic',!!s.atelier?.pic,!!s.atelier?.pick2,canvas.dataset.picVersion,canvas.dataset.picModelStatus as GearVisualStatus|undefined);
  const capeGear=gearPauseStatus('cape',!!s.atelier?.cape,!!s.atelier?.jacket2,canvas.dataset.capeVersion,canvas.dataset.capeModelStatus as GearVisualStatus|undefined);
  const axeGear=currentAxeUi(),baseGearText=picGear.text+capeGear.text,baseGearRetry=picGear.retry||capeGear.retry;
  const stationStatus=canvas.dataset.stationUpgrades,stationOwned=s.buildings.some(b=>b.braced||b.improved||benchPhysicalII(s,b));
  const provisional=['Mur','Etabli','Scierie','Jardin'].reduce((n,k)=>n+Number(canvas.dataset['stationUpgrade'+k]?.split('|')[1]??0),0);
  const absent=['Mur','Etabli','Scierie','Jardin'].reduce((n,k)=>n+Number(canvas.dataset['stationUpgrade'+k]?.split('|')[2]??0),0);
  const stationText=stationOwned||stationStatus==='indisponible'?' — Bâtis améliorés · '+(stationStatus==='blender'?'pack Blender chargé':(stationStatus==='indisponible'?'indisponibles (à recharger)':'chargement'))+(provisional?' · anciens modèles Blender provisoires : '+provisional:stationOwned&&stationStatus!=='blender'?' · anciens modèles Blender provisoires si disponibles':'')+(absent?' · modèles absents : '+absent:''):'';
  const canopyStatus=canvas.dataset.auvent,canopyRelevant=mode==='auvent'||s.buildings.some(b=>b.kind==='auvent')||canopyStatus==='indisponible';
  const canopyText=canopyRelevant?' — Auvent de travail · '+(canopyStatus==='blender'?'Blender':canopyStatus==='indisponible'?'indisponible (à recharger)':'chargement'):'';
  const calcaire=canvas.dataset.calcaireModele;
  const calcaireText=calcaire===undefined?'':(' — Décor 3D local · '+(calcaire==='blender'?'chargé':calcaire==='erreur'?'indisponible (à recharger)':'chargement'));
  if(excursion){const q=canvas.dataset.quaiCloches??'attente',status=canvas.dataset.foursModele;$('models-status').textContent=excursion.modeles+' — Canot · '+(canotReady()?'Blender':canvas.dataset.canot==='indisponible'?'indisponible':'chargement')+' — '+(session.seen?'Quai des Cloches':'Quai du mouillage')+' · '+(q==='blender'?'Blender':q==='erreur'?'Indisponible (accostage possible)':'Chargement')+calcaireText+upgradeText+axeGear.pauseText+baseGearText+stationText+canopyText+(session.seen?' — Fours · '+(status==='blender'?'Blender':status==='indisponible'?'indisponible (à recharger)':'chargement'):'');$('retry-models').hidden=!baseGearRetry&&canotReady()&&q!=='erreur'&&calcaire!=='erreur'&&status!=='indisponible'&&upgradeStatus!=='indisponible'&&stationStatus!=='indisponible'&&canopyStatus!=='indisponible';return;}
  const {rivage,hero,axe,bench,casier,potager,scierie,ponton,stationsCable,tetherCable,vestiges,refugeRoche,quaiRivage,ressources,canot,bacCable,foyer,mur,murPreview,treuilRivage,toit,toitPreview,voileRefuge,citeOuvrage,halleCite,lisiere,lisiereVisible,aulnaieOuvrages,gouletGestes,constructionBois,murIITemporaire,poissonsVeillemer,optiqueAmers}=canvas.dataset;
  const hasBench=mode==='etabli'||s.buildings.some(b=>b.kind==='etabli');
  const hasCrate=mode==='casier'||s.buildings.some(b=>b.kind==='casier');
  const hasDeck=mode==='caillebotis'&&getPlace().angleSol===undefined||s.buildings.some(b=>b.kind==='caillebotis'&&b.angleSol===undefined);
  const triangles=canvas.dataset.caillebotisTriangles;
  const hasTriangles=triangles==='indisponible'||mode==='caillebotis'&&getPlace().angleSol!==undefined||s.buildings.some(b=>b.kind==='caillebotis'&&b.angleSol!==undefined);
  const hasII=s.buildings.some(b=>benchPhysicalII(s,b));
  const pack=canvas.dataset.ateliers;
  const atelierLabel=(v?:string)=>v==='blender'?'Blender':v==='indisponible'?'indisponible (à recharger)':'chargement';
  const benchLabel=hasII?'Établi II · '+atelierLabel(pack)+(pack!=='blender'&&bench==='blender'?' · Établi I Blender provisoire':''):'Établi · '+atelierLabel(bench);
  const hasHearth=mode==='feu'||foyer==='indisponible'||s.buildings.some(b=>b.kind==='feu');
  const hasConstruction=mode==='porte'||s.buildings.some(b=>b.kind==='porte'||b.kind==='mur'&&b.braced);
  const hasFenetre=mode==='fenetre'||hasWindowI(s),hasFenetreII=!!windowUpgradeId||s.buildings.some(b=>b.kind==='fenetre'&&b.windowShutters!==undefined);
  const hasWall=murPreview!=='aucun'||s.buildings.some(b=>b.kind==='mur');
  const chosen=firstChoiceShelterId(s);
  const hasRecovered=voileRefuge==='indisponible'||(!!chosen||!!s.sailCarried)&&s.region==='home'&&dist(s.player,s.shelter)<38;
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
  const hasCanot=canotDisplayExpected(s);
  const label=(v?:string)=>v==='blender'?'Blender':'secours';
  const text='Décor 3D · '+label(rivage)+' — Naufragé · '+label(hero)+axeGear.pauseText+(hasBench?' — '+benchLabel:'')+(!hasII&&!hasDeck&&pack==='indisponible'?' — Établi II et caillebotis · '+atelierLabel(pack):'')+(hasDeck?' — Caillebotis · '+atelierLabel(pack):'')+(hasTriangles?' — Caillebotis triangulaires · '+atelierLabel(triangles):'')+(hasGarden?' — Potager · '+atelierLabel(potager):'')+(hasSawmill?' — Scierie · '+atelierLabel(scierie):'')+(hasCrate?' — Casier · '+atelierLabel(casier):'')+(hasPier?' — Ponton du Goulet · '+atelierLabel(ponton)+' — Stations du câble · '+atelierLabel(stationsCable)+' — Câble physique · '+atelierLabel(tetherCable):'')+(hasVestiges?' — Vestiges · '+atelierLabel(vestiges):'')+(hasCite?' — Cité · '+(citeOuvrage==='blender'?'Blender':citeOuvrage==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasHalle?' — Halle · '+(halleCite==='blender'?'Blender':halleCite==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasAulnaie?' — Aulnaie · '+(aulnaieOuvrages==='blender'?'Blender':aulnaieOuvrages==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasGestes?' — Repères Goulet · '+(gouletGestes==='blender'?'Blender':gouletGestes==='erreur'?'Indisponible (à recharger)':'Chargement'):'');
  const models=text+(hasFenetre?' — Mur à fenêtre I · '+atelierLabel(canvas.dataset.fenetre):'')+(hasFenetreII?' — Mur à fenêtre II · '+atelierLabel(canvas.dataset.fenetreII):'')+(s.enemy&&s.region==='home'?' — Fend-Sel · '+atelierLabel(canvas.dataset.fendSel):'')+(s.region==='shoal'&&s.shoalVisited?' — Patelle · '+atelierLabel(canvas.dataset.patelleModele)+' — Pare-vent · '+atelierLabel(canvas.dataset.creteVestige):'')+(canvas.dataset.ferrureModele?' — Ferrures · '+atelierLabel(canvas.dataset.ferrureModele):'')+(hasPoissons?' — Poissons de Veillemer · '+(poissonsVeillemer==='blender'?'Blender':poissonsVeillemer==='erreur'?'Indisponibles (à recharger)':'Chargement'):'')+(hasOptique?' — Optique des amers · '+(optiqueAmers==='blender'?'Blender':optiqueAmers==='erreur'?'Indisponible (à recharger)':'Chargement'):'')+(hasConstruction?' — Mur II et porte · '+(constructionBois==='blender'?'Blender':constructionBois==='indisponible'?'indisponible (à recharger)':'chargement')+(Number(murIITemporaire)>0?' · Mur II affiché provisoirement en Mur I':''):'')+(hasRefuge?' — Refuge sous roche · '+atelierLabel(refugeRoche):'')+(hasQuayVisual?' — Quai de départ · '+atelierLabel(quayReady()?'blender':quaiRivage==='indisponible'?'indisponible':'chargement'):'')+(hasQuay?' — Treuil · '+(treuilRivage==='rivage'?'Blender Rivage provisoire'+(canvas.dataset.treuilTransport==='indisponible'?' (dédié indisponible, à recharger)':''):label(treuilRivage)):'')+' — Ressources · '+(ressources==='rivage'?'Blender Rivage provisoire':label(ressources))+(hasCanot?' — Canot · '+atelierLabel(canot):'')+(hasBasket?' — Bac du câble · '+atelierLabel(bacCable):'')+(hasHearth?' — Foyer · '+(foyer==='rivage'?'Blender Rivage provisoire':atelierLabel(foyer)):'')+(hasWall?' — Mur · '+(mur==='rivage'?'Blender Rivage provisoire':atelierLabel(mur)):'')+(hasRoof?' — Abri construit · '+(toit==='rivage'?'Blender Rivage provisoire':atelierLabel(toit)):'')+(hasRecovered?' — Voile récupérée · '+(voileRefuge==='rivage'?'Blender Rivage provisoire':atelierLabel(voileRefuge)):'')+(creatureBlocked()==='lisiere'||lisiereVisible==='true'?' — Bête de lisière · '+(lisiere==='blender'?'Blender':lisiere==='indisponible'?'indisponible':'chargement'):'');
  const hasCarrelet=s.region==='shoal'&&s.shoalVisited&&!!canvas.dataset.carreletStructure;
  const allModels=models+(s.j2?.kits.length||j2Mode||canvas.dataset.j2Model==='indisponible'?' — Palier J2 · '+atelierLabel(canvas.dataset.j2Model):'')+(s.j2?.kits.some(k=>k.extension)||j2Mode==='extension'||canvas.dataset.j3Model==='indisponible'?' — Terrasse J3 · '+atelierLabel(j3Failed()?'indisponible':canvas.dataset.j3Model==='blender'&&(!s.j2?.kits.some(k=>k.extension)||canvas.dataset.j3Mounted===j3MountKey(s))?'blender':'chargement'):'')+(hasCarrelet?' — Carrelet · '+atelierLabel(canvas.dataset.carreletStructure)+' — Contrepoids · '+atelierLabel(canvas.dataset.contrepoidsModele):'');
  const floorStates=s.buildings.filter(b=>b.kind==='caillebotis'&&b.floorBearing&&b.angleSol===undefined&&legacyBuildingShore(b)===s.region).map(b=>scene.floorVisual(s,b.id));
  const mountedFloors=floorStates.filter(v=>v==='porteur').length,provisionalFloors=floorStates.filter(v=>v==='provisoire').length;
  const floorText=floorStates.length?' — Planchers porteurs · '+mountedFloors+' Blender'+(provisionalFloors?' · '+provisionalFloors+' ancien modèle Blender provisoire':'')+(floorStates.length>mountedFloors+provisionalFloors?' · '+(floorStates.length-mountedFloors-provisionalFloors)+' non monté':''):'';
  const displayModels=allModels+calcaireText+upgradeText+baseGearText+stationText+canopyText+floorText;
  if($('models-status').textContent!==displayModels)$('models-status').textContent=displayModels;
  $('retry-models').hidden=canvas.dataset.benchAssises!=='indisponible'&&!(floorStates.some(v=>v==='provisoire'||v==='aucun')&&canvas.dataset.floorBearingModel==='indisponible')&&!baseGearRetry&&canvas.dataset.fenetre!=='indisponible'&&canvas.dataset.fenetreII!=='indisponible'&&canvas.dataset.j3Model!=='indisponible'&&canvas.dataset.j3MountState!=='indisponible'&&canvas.dataset.j2Model!=='indisponible'&&canopyStatus!=='indisponible'&&pack!=='indisponible'&&stationStatus!=='indisponible'&&upgradeStatus!=='indisponible'&&canvas.dataset.ferrureModele!=='indisponible'&&!carreletHeldBlocked()&&(!hasCarrelet||canvas.dataset.carreletStructure==='blender'&&canvas.dataset.contrepoidsModele==='blender')&&(!s.enemy||canvas.dataset.fendSel==='blender')&&!lisiereBlocked()&&!constructionBlocked()&&!cableTransitBarrier()&&constructionBois==='blender'&&rivage==='blender'&&hero==='blender'&&axeStatus()!=='indisponible'&&(!s.axe||axeStatus()==='blender')&&(!hasBench||(hasII?pack:bench)==='blender')&&(!hasDeck||pack==='blender')&&(!hasTriangles||triangles==='blender')&&(!hasCrate||casier==='blender')&&(!hasGarden||potager==='blender')&&(!hasSawmill||scierie==='blender')&&(!hasPier||ponton==='blender'&&stationsCable==='blender'&&tetherCable==='blender')&&(!hasVestiges||vestiges==='blender')&&(!hasRefuge||refugeRoche==='blender')&&(!hasQuayVisual||quayReady())&&(!hasQuay||treuilRivage==='blender')&&ressources==='blender'&&(!hasCanot||canot==='blender')&&(!hasBasket||bacCable==='blender')&&(!hasHearth||foyer==='blender')&&(!hasWall||mur==='blender')&&(!hasRoof||toit==='blender')&&(!hasRecovered||voileRefuge==='blender')&&(!hasCite||citeOuvrage!=='erreur')&&(!hasHalle||halleCite!=='erreur')&&(!hasAulnaie||aulnaieOuvrages!=='erreur')&&(!hasGestes||gouletGestes!=='erreur')&&calcaire!=='erreur'&&(!hasPoissons||poissonsVeillemer!=='erreur')&&(!hasOptique||optiqueAmers!=='erreur');
}
function outcome(r:{ok:boolean,why:string},tone:SoundId='outil',refusedTone:SoundId='erreur',passive=false,deferSuccess=false){
  watching=null;
  if(r.ok&&deferSuccess){recentFeedback=rememberFeedback(recentFeedback,r.why,true);drawRecentFeedback();if(noticePassive&&note.dataset.tone==='ok'){noticePlacement.clear();noticePassive=false;noticeDirty=false;noteTime=0;note.hidden=true;}}
  else feedback(r.why,r.ok,passive);sounds.play(r.ok?tone:refusedTone);if(r.ok){if(!session.excursion)scene.presentFenetre(s);save();}hud();
}
let sailclothOpener:HTMLElement|null=null;
function openSailcloth(opener=$('gather')){
  if(!allowQuay('sailcloth'))return;
  sailclothOpener=opener;scene.requestRecovered();updateChoiceRoof();
  choices.hidden=false;lockControls();choices.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
}
function sailVisualReady(){return canvas.dataset.rivage==='blender'||canvas.dataset.voileRefuge==='blender';}
function updateChoiceRoof(){
  const {missing}=sailRoofPreparation(s),coverage=sailRoofCoverage(s);
  const needs=[missing.bois?missing.bois+' bois':'',missing.pierre?missing.pierre+' pierre'+(missing.pierre>1?'s':''):''].filter(Boolean).join(', ');
  $('choice-roof-fire').textContent=coverage==='already'?'Ton feu est déjà au sec.':coverage==='future'?'La toile couvrira aussi ton feu.':needs?'Foyer à poser : manque '+needs+' dans ton sac.':'Foyer à poser : matériel dans ton sac.';
  const ready=sailVisualReady();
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
const finaleComparison=$('finale-comparison'),finaleModelStatus=$('finale-model-status');
type OuvrageIntent={world:State;scope:typeof session;owner:object;actual:OuvrageChoice;selected:OuvrageChoice;painted:boolean};
let ouvrageIntent:OuvrageIntent|null=null;
const ouvrageOwner=()=>identifiedBorrow??identifiedCtx??borrowedOrdinary??writer;
function currentOuvrageIntent(i:OuvrageIntent){
  return !!i&&i.world===s&&i.scope===session&&session.world===s&&i.owner===ouvrageOwner()&&started&&!session.excursion&&!document.hidden&&!ordinaryUiBlocked();
}
function discardOuvragePreview(){
  const i=ouvrageIntent;if(!i)return;ouvrageIntent=null;
  annulerFixation(i.world);annulerClaie(i.world);
  finaleComparison.hidden=true;finaleModelStatus.hidden=true;finaleFix.disabled=true;
  if(finaleDialog.open)finaleDialog.close();
}
function syncOuvrageConfirm(){
  const i=ouvrageIntent;if(!i)return;
  if(!finaleDialog.open||!currentOuvrageIntent(i)){discardOuvragePreview();return;}
  const model=scene.ouvrageConfirmationReady(s,i.actual),facts=ouvrageFacts(s,i.selected);
  finaleFix.disabled=!i.painted||i.selected!==i.actual||!model||facts.blocked;
  reflectOuvrageAdmission(finaleComparison,s,i.actual,i.selected,facts);
  const status=model?'':'Modèles du chantier en attente. Reviens en Pause pour réessayer si nécessaire.';
  finaleModelStatus.hidden=model;if(finaleModelStatus.textContent!==status)finaleModelStatus.textContent=status;
}
function showOuvrageChoice(i:OuvrageIntent,selected:OuvrageChoice,focus=false){
  if(ouvrageIntent!==i||!currentOuvrageIntent(i)||!ouvrageOptions(i.actual).includes(selected))return;
  i.selected=selected;finaleFix.textContent=ouvrageLabels[selected];
  $('finale-detail').textContent='Aucun matériau. Choix définitif.';
  i.painted=paintOuvrageComparison(finaleComparison,s,i.actual,selected,choice=>showOuvrageChoice(i,choice,true));
  syncOuvrageConfirm();
  if(focus)finaleComparison.querySelector<HTMLElement>('[data-ouvrage-option="'+selected+'"]')?.focus({preventScroll:true});
}
function openOuvrageConfirmation(kind:'cite'|'claie'){
  const choice=kind==='cite'?s.chantierCite?.confirmation:apercuClaie(s);
  if(!choice||finaleDialog.open)return;
  const actual=(kind+'-'+choice) as OuvrageChoice;
  const i:OuvrageIntent={world:s,scope:session,owner:ouvrageOwner(),actual,selected:actual,painted:false};ouvrageIntent=i;
  finaleDialog.querySelector<HTMLElement>('.overline')!.textContent=kind==='cite'?'La halle de Duskvarn':'Veillemer · Aulnaie';
  $('finale-title').textContent=kind==='cite'?'Fixer le caisson ?':'Fixer la claie ?';
  finaleBack.textContent='Revenir au chantier';finaleBack.classList.remove('primary');finaleFix.hidden=false;finaleFix.disabled=true;
  finaleComparison.hidden=false;watching=null;lockControls();finaleDialog.showModal();showOuvrageChoice(i,actual);finaleBack.focus({preventScroll:true});hud();
}
function closeCiteDialog(){
  discardOuvragePreview();if(finaleDialog.open)finaleDialog.close();lockControls();hud();$('gather').focus({preventScroll:true});
}
finaleBack.addEventListener('click',closeCiteDialog);
finaleDialog.addEventListener('cancel',e=>{e.preventDefault();closeCiteDialog();});
finaleDialog.addEventListener('close',()=>{if(!finaleDialog.open)discardOuvragePreview();});
canvas.addEventListener('webglcontextlost',discardOuvragePreview);
finaleFix.addEventListener('click',()=>{
  const i=ouvrageIntent;if(!i||!finaleDialog.open)return;
  syncOuvrageConfirm();if(ouvrageIntent!==i||finaleFix.disabled)return;
  // Recheck identity, appui, attached model, and physical landing before the single native commit.
  if(!currentOuvrageIntent(i)||i.selected!==i.actual||!scene.ouvrageConfirmationReady(s,i.actual))return;
  const facts=ouvrageFacts(s,i.actual),target=footInteraction(s);
  const isCite=i.actual.startsWith('cite-'),ponton=i.actual.endsWith('-ponton');
  ouvrageIntent=null;finaleFix.disabled=true;
  const result=isCite?fixerCaisson(s,ponton?'ponton':'terrasses'):fixerClaie(s,ponton?'ponton':'passerelle');
  finaleComparison.hidden=true;finaleModelStatus.hidden=true;
  if(!result.ok){closeCiteDialog();outcome(result);return;}
  if(!isCite){const gesture=footActionGesture(s,target);if(gesture)scene.gesture(s,gesture.kind,gesture.target);closeCiteDialog();outcome(result);return;}
  $('finale-title').textContent='Chapitre de la Cité accompli';
  $('finale-detail').textContent='Le caisson a retrouvé un usage. '+(ponton?'Le ponton est prêt. Récupère ton canot : '+facts.boatLabel+'.':
    'Les terrasses sont asséchées. Tu peux y bâtir dans les jardins selon les règles de pose.')+' Le quai haut reste accessible à pied. Ta partie continue : tes camps et tes autres explorations restent accessibles.';
  finaleBack.textContent='Continuer l’exploration';finaleBack.classList.add('primary');finaleFix.hidden=true;
  finaleBack.focus({preventScroll:true});outcome({...result,why:'Chapitre de la Cité accompli · '+(ponton?'Ponton ouvert.':'Terrasses asséchées.')});
});
function surveyPose(){const p=presentationCloches(session)?.player??s.player;return {p:{x:p.x,z:p.z},a:((Math.PI/2-p.a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)};}
function closeSurvey(){const hadSurvey=surveying;surveying=false;surveyPanel.hidden=true;if(hadSurvey)buildTool.focus({preventScroll:true});}
function showSurvey(){
  if(blocked()||((!session.arpentage||!!session.arpentage.basic)&&!basicSurveyAvailable(session))||(presentationCloches(session)?.atSea??atSea(s)))return;
  if(surveying){closeSurvey();hud();return;}
  watching=null;cancelBuild();stopOrbit();surveying=true;surveyPanel.hidden=false;hud();chalkDraw.focus({preventScroll:true});
}
function surveyHud(){
  if(!surveying)return;
  const {p,a}=surveyPose(),draw=canDrawChalk(session,p,a),erase=canEraseChalk(session,p);
  chalkDraw.disabled=!draw.ok;chalkErase.disabled=!erase.ok;chalkDraw.classList.toggle('primary',draw.ok);
  const basic=!session.arpentage||!!session.arpentage.basic; $('survey-title').textContent=basic?'Repères':'Arpenter';surveyPanel.querySelector('.survey-help')!.textContent=basic?'Marque un repère simple du Rivage. La craie fine permet ensuite un alignement précis.':'Trace selon ton regard. Sur une rive bâtissable : Construire → Aligner.';
  const label=draw.ok?(basic?'Repère sec · direction générale':'Trait sec · orientation du regard'):draw.why;
  const status=$('chalk-status');if(status.textContent!==label)status.textContent=label;status.dataset.valid=String(draw.ok);
}
function surveyAct(kind:'draw'|'erase'){
  if(!surveying||blocked())return;
  const {p,a}=surveyPose();outcome(kind==='draw'?drawChalk(session,p,a):eraseChalk(session,p));
}
function pontonBlocked(){return started&&!session.excursion&&!buildActive()&&pontonModelBlocker(s,canvas.dataset.ponton==='blender'&&canvas.dataset.pontonSeed===String(s.seed));}
function pontonMessage(){return canvas.dataset.ponton==='indisponible'?'Ponton du Goulet indisponible · Pause → Recharger les modèles 3D.':'Ponton du Goulet en chargement · attends avant la manœuvre.';}
function action(){
  if(blocked())return;
  if(identifiedBorrow&&!buildActive()&&!surveying&&selectedIdentifiedBorrowTravel(identifiedBorrow)==='enter-dent'){void returnIdentifiedBorrow();return;}
  if(surveying){surveyAct('draw');return;}
  if(!buildActive()&&canotEmbarkBarrier(session,canotReady())){feedback(canvas.dataset.canot==='indisponible'?'Canot indisponible · réessaie depuis Pause.':'Canot en chargement · attends avant d’embarquer.',false);return;}
  if(session.excursion){
    const trip=presentationCloches(session)!,work=forgeAction(session);
    if(!trip.atSea&&!trip.action&&work?.kind==='shelter'&&work.ready){watching=null;lockControls();forgeDialog.showModal();forgeCancel.focus({preventScroll:true});hud();return;}
    const wasSea=session.excursion.nav.mode==='sailing',r=interactClochesSession(session);
    if(wasSea!==(session.excursion?.nav.mode==='sailing'))lockControls();
    outcome(r);return;
  }
  if(buildActive()){applyBuild();return;}
  if(clochesPassageDisponible(session)){const r=interactClochesSession(session);if(r.ok)lockControls();outcome(r);return;}
  if(pontonBlocked()){feedback(pontonMessage(),false);return;}
  const sailed=atSea(s),target=sailed?null:footInteraction(s);
  if(target&&!allowQuay(target.kind))return;
  if(target?.kind==='ville-aiguilles'&&(canvas.dataset.halleCite!=='blender'||canvas.dataset.citeOuvrage!=='blender')){feedback('Observation indisponible · attends les modèles de la Cité.',false);return;}
  if(target?.kind==='install-sail'&&!sailVisualReady()){scene.requestRecovered();feedback('Modèle de toile en attente · réessaie depuis Pause.',false);return;}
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
  const lift=target?.kind==='carrelet'&&target.action==='lift';
  const stock=node?.left,cargo=s.cargo,r=act(s);
  if(sailed!==atSea(s))lockControls();
  if(r==='voile'){openSailcloth();return;}
  if(r==='fixer-caisson'||r==='fixer-claie'){openOuvrageConfirmation(r==='fixer-caisson'?'cite':'claie');return;}
  if(r.ok&&!sailed&&!atSea(s)){
    if(node&&node.left!==stock)scene.gesture(s,harvestGesture(node,s.axe,s.atelier?.pic),node,node.id);
    else if(cargo!==s.cargo)scene.gesture(s,'pickup',s.rack);
    else if(target?.kind==='install-sail')scene.gesture(s,'use',s.shelter);
    else {
      const gesture=footActionGesture(s,target);
      if(gesture)scene.gesture(s,gesture.kind,gesture.target);
    }
  }
  outcome(r,target?.kind==='production'||target?.kind==='carrelet'?'outil':r.why.includes('Caisse')?'caisse':r.why.startsWith('Stèle')?'silex':'bois','erreur',false,lift&&r.ok);
}
function blocked(ignoreAlpineReservation=false){return ordinaryUiBlocked(ignoreAlpineReservation)||!!(j6FeatureEnabled&&j6UI?.active())||canotBlocked()||carreletHeldBlocked()||lisiereBlocked()||constructionBlocked()||cableTransitBarrier()||book.open||finaleDialog.open||forgeDialog.open|| !started||!menu.hidden||!choices.hidden||!map.hidden;}
function currentKnownNorth(){
  if(session.world!==s)return false;
  if(identifiedAdventureLab)return identifiedBorrowLive()&&identifiedBorrow!.session.dent?.seen===true;
  return !!borrowedOrdinary?.active()&&borrowedOrdinary.session.cloches===session&&borrowedOrdinary.session.dent?.seen===true;
}
function openMap(trigger?:HTMLButtonElement){
  const northSeen=currentKnownNorth(),knownAtlasOnly=!!session.excursion&&!session.seen;
  if(knownAtlasOnly&&!northSeen)return;
  if(blocked())return;
  const active=document.activeElement;
  mapReturn=trigger??(active instanceof HTMLButtonElement&&cablePanel.contains(active)?active:mapButton);
  watching=null;
  if(buildActive())cancelBuild();closeSurvey();
  drawMap(session,northSeen);
  // Consultation of the already known atlas before the first southern landing
  // must not write a new checkpoint. All previously admitted map paths keep theirs.
  map.hidden=false;lockControls();if(!knownAtlasOnly)save();mapClose.focus();hud();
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
  return{x:Math.round(s.player.x+Math.sin(s.player.a)*2.8),z:Math.round(s.player.z+Math.cos(s.player.a)*2.8)};
}
let snapWalls=true,snapFurniture=true,allowCrate=false;
const a6Aid=createConstructionAssistance(),a6Next=$<HTMLButtonElement>('build-assist-next');
const ordinaryPrimaryClick=createConstructionPrimaryClick();
type OrdinaryPrimaryPress={id:number;x:number;y:number;state:State;scope:ClochesSession;kind:Build;context:string;camera:string};
let ordinaryPrimaryPress:OrdinaryPrimaryPress|undefined;
function clearOrdinaryPrimaryClick(){ordinaryPrimaryClick.clear();ordinaryPrimaryPress=undefined;}
type A6Survey=ReturnType<typeof a6Aid.aim>;type A6Choice=A6Survey['primary'];
type A6State={owner:State;scope:ClochesSession;intent:ConstructionAssistanceIntent;intentKey:string;stamp:string;survey:A6Survey;choice:A6Choice;ticket?:A6Choice;index:number;stale:boolean};
let a6Shown:A6State|undefined;
const structureDetails=$<HTMLDetailsElement>('build-structure-details'),structureText=$('build-structure-text');
let structureOwner:State|undefined,structureScope:ClochesSession|undefined,structurePlan='';
function reflectStructureDetails(rows:string[]=[],plan=''){
 if(!rows.length||construction.hidden||catalogueBrowsing()||movingId){structureDetails.hidden=true;structureDetails.open=false;structureText.textContent='';structureOwner=undefined;structureScope=undefined;structurePlan='';return;}
 if(structureOwner!==s||structureScope!==session||structurePlan!==plan){structureDetails.open=false;structureOwner=s;structureScope=session;structurePlan=plan;}
 const text=rows.join('\n');if(structureText.textContent!==text)structureText.textContent=text;
 structureDetails.hidden=false;
}

function clearA6Aid(){clearOrdinaryPrimaryClick();a6Aid.clear();a6Shown=undefined;a6Next.hidden=true;a6Next.setAttribute('aria-pressed','false');delete $('build-placement-status').dataset.assistIntent;}
function a6Intent():ConstructionAssistanceIntent|undefined{
 if(!mode||construction.hidden||catalogueBrowsing()||movingId||manualActive||deckSeries.active()||j2Mode||isFloorMode()||useMetalFeet||session.excursion||atSea(s)||!liaisonActive()||!(furnitureLiaison(mode)||mode==='mur'||mode==='porte'||mode==='fenetre'))return;
 const p=placement??getFront();return {kind:mode,raw:{x:p.x,z:p.z},angle,linked:true};
}
function a6State():A6State|undefined{
 const intent=a6Intent();if(!intent){if(a6Shown)clearA6Aid();return;}
 const intentKey=JSON.stringify(intent),stamp=constructionAssistanceContext(s)+':'+allowCrate+':'+Math.floor(s.t);
 if(a6Shown?.owner===s&&a6Shown.scope===session&&a6Shown.intentKey===intentKey){
  if(a6Shown.stale||a6Shown.stamp===stamp)return a6Shown;
  if(a6Shown.ticket&&a6Aid.current(s,session,allowCrate,intent)===a6Shown.ticket){a6Shown.stamp=stamp;return a6Shown;}
  if(a6Shown.index>=0){a6Shown.ticket=undefined;a6Shown.stale=true;a6Shown.stamp=stamp;return a6Shown;}
 }
 const survey=a6Aid.aim(s,session,intent.kind,intent.raw,intent.angle,true,allowCrate),ticket=survey.primary.inspection.result.ok?a6Aid.showPrimary(s,session,allowCrate):undefined;
 return a6Shown={owner:s,scope:session,intent,intentKey,stamp,survey,choice:survey.primary,ticket,index:-1,stale:false};
}
function a6Usable(c:A6Choice){if(!mode)return false;const p=c.resolution.pose;return c.inspection.result.ok&&buildModelStatus(mode,p)==='blender'&&!cableBuildBlocked(s,cableAssetsReady(),mode,p);}
function a6Indices(a:A6State){return a.survey.alternatives.flatMap((c,i)=>a6Usable(c)?[i]:[]);}
function reflectA6Aid(a=a6State()){
 const status=$('build-placement-status');
 if(!a){a6Next.hidden=true;delete status.dataset.assistIntent;return;}
 status.dataset.assistIntent=JSON.stringify(a.intent);
 // The caillebotis already has its own explicit manual multi-anchor control.
 const indices=a.intent.kind==='caillebotis'?[]:a6Indices(a);
 a6Next.hidden=!a.stale&&!indices.length;a6Next.disabled=blocked();
 a6Next.setAttribute('aria-pressed',String(a.index>=0&&!a.stale));
 a6Next.textContent=a.stale?'Revoir les ancrages':a.index<0?'Autre ancrage':a.index===indices.at(-1)&&a6Usable(a.survey.primary)?'Revenir au premier':'Ancrage suivant';
}
function syncA6Confirm(){
 const a=a6State();if(!a)return;
 // Historical red ordinary previews remain tappable for their refusal reason;
 // the exact native result, never the button, prevents payment.
 if(!a.stale&&a.index<0&&!a.choice.inspection.result.ok){updatePlaceAppearance(false);return;}
 const ready=!a.stale&&!!a.ticket&&ferrurePreviewValid&&a6Usable(a.choice)&&!blocked()&&scene.constructionAssistReady(s,a.ticket);
 $<HTMLButtonElement>('place').disabled=!ready;updatePlaceAppearance(ready);
}
a6Next.onclick=()=>{
 const a=a6State();if(!a||blocked())return;
 if(a.stale){clearA6Aid();renderGhost();hud();return;}
 const indices=a6Indices(a);if(!indices.length)return;
 const next=indices.find(i=>i>a.index),index=next===undefined&&a6Usable(a.survey.primary)?-1:next??indices[0];
 const ticket=index<0?a6Aid.showPrimary(s,session,allowCrate):a6Aid.choose(s,session,allowCrate,index);
 if(!ticket){a.ticket=undefined;a.stale=true;renderGhost();hud();return;}
 a.choice=ticket;a.ticket=ticket;a.index=index;renderGhost();hud();
};
function inspectNativeBuild(kind:Build,p:Pose):ConstructionInspection{
 if(kind==='casier'&&isFloorMode()&&!selectedFloor){const why='Pointe ou touche un caillebotis carré.';return {result:{ok:false,why},failure:{cause:'support',why},regrowth:[]};}
 return kind==='mur'&&useMetalFeet?inspectFerrureConstruction(session,p,p.a,allowCrate):inspectConstruction(s,kind,p,p.a,allowCrate,false,floorSurfaceMode());
}

let floorMode=false,selectedFloor:string|null=null;
const floorSurfaceMode=():PlacementSurface=>!movingId&&floorMode&&mode==='casier'?{kind:'floor',ids:selectedFloor?[selectedFloor]:[]}:{kind:'ground'};
const isFloorMode=()=>!movingId&&floorMode&&mode==='casier';
function resetFloorMode(){floorMode=false;selectedFloor=null;}
function switchFloorMode(active:boolean){
 if(mode!=='casier'||movingId||blocked())return;
 floorMode=active;if(active)scene.requestFloorModels();selectedFloor=null;placement=null;explicitAlignment=false;
 highlightBuild();renderGhost();hud();
}
$('build-ground').onclick=()=>switchFloorMode(false);
$('build-floor').onclick=()=>switchFloorMode(true);
$('floor-next').onclick=()=>{
 if(!isFloorMode()||blocked())return;
 // Only squares whose analytical surface is visible from the present camera.
 const candidates=scene.floorCandidates();
 if(!candidates.length){feedback('Aucun carré visible · déplace-toi ou tourne la caméra.',false);return;}
 const index=candidates.findIndex(c=>c.floorId===selectedFloor),target=candidates[(index+1)%candidates.length];
 selectedFloor=target.floorId??null;placement={x:target.x,z:target.z};explicitAlignment=false;
 highlightBuild();renderGhost();hud();
};
function liaisonActive(){
  // Déplacement Libre par défaut, indépendant de la famille de construction.
  if(movingId)return moveLinked;
  return !explicitAlignment&&(mode&&furnitureLiaison(mode)?snapFurniture:snapWalls);
}
function checkBuild(kind:Build,p:P,a:number,crate=allowCrate){
  if(kind==='casier'&&isFloorMode()&&!selectedFloor)return {ok:false,why:'Pointe ou touche un caillebotis carré.'};
  const check=kind==='mur'&&useMetalFeet?canPlaceFerrure(session,p,a,crate):canPlace(s,kind,p,a,crate,false,floorSurfaceMode());
  return check.ok&&buildModelStatus(kind,p)!=='blender'?{ok:false,why:buildModelMessage(kind,p)}:check;
}
ferrureButton.onclick=()=>{if(mode!=='mur'||blocked()||!ferrureStock(session))return;useMetalFeet=!useMetalFeet;highlightBuild();renderGhost();hud();};
const useCrateButton=$('use-build-crate');
useCrateButton.onclick=()=>{
  if(!mode||blocked())return;
  if(manualActive){if(!manualContextValid())return;const next=manualDeck.toggleCrate(s,session,allowCrate);if(next===undefined){renderGhost();hud();return;}allowCrate=next;renderGhost();hud();return;}
  if(deckSeries.active()&&!seriesResolution())return;
  const point=getPlace(),previous=checkBuild(mode,point,point.a,allowCrate);
  allowCrate=!allowCrate;
  if(!previous.ok&&note.dataset.tone==='warn'&&note.textContent===previous.why&&checkBuild(mode,point,point.a,allowCrate).ok){
    note.hidden=true;noteTime=0;
  }
  renderGhost();hud();
};
function resolvePlace():JointResolution{
  if(manualActive){const t=manualTicket();if(t)return t.resolution;}
  const p=placement??getFront();
  if(movingId){const preview=movePreview.current();return {pose:preview?.pose??{...p,a:angle},anchor:preview?.anchor};}
  if(isFloorMode())return {pose:selectFloorPose(s,selectedFloor,{...p,a:angle},!!liaisonActive())??{...p,a:angle}};
  if(mode&&!manualActive&&!deckSeries.active()&&!j2Mode){const assisted=a6State();if(assisted)return assisted.choice.resolution;}
  if(mode&&liaisonActive()){
    const socket=snapCanopySocket(s,mode,p,angle);if(socket)return {pose:socket,anchor:{kind:'auvent',ids:[socket.canopySocket],point:socket}};
    if(ajustable(mode))return resolveJoint(s,mode,p,angle);
    if(mode==='mur'||mode==='porte'||mode==='fenetre')return resolveWallJoint(s,p,angle);
  }
  return {pose:{...p,a:angle}};
}
function getPlace():Pose{return resolvePlace().pose;}
function updateAnchorStatus(anchor:JointAnchor|undefined,valid:boolean,linked=!!mode&&!isFloorMode()&&!!liaisonActive()&&(furnitureLiaison(mode)||mode==='mur'||mode==='porte'||mode==='fenetre')){
  const badge=$('build-anchor-status'),{state,label}=anchorFeedback(linked,anchor,valid);
  badge.hidden=!label;badge.dataset.anchor=state;
  if(badge.textContent!==label)badge.textContent=label;
}
function updatePlaceAppearance(valid:boolean){$('place').classList.toggle('primary',valid);}

$('snap').onclick=()=>{
  clearA6Aid();
  if(manualActive){manualDeck.clear();placement=null;renderGhost();hud();return;}
  if(deckSeries.active())invalidateDeckAim();
  if(movingId)moveLinked=!moveLinked;
  else{const next=toggleLiaison(mode,explicitAlignment,snapWalls,snapFurniture);explicitAlignment=next.explicit;snapWalls=next.walls;snapFurniture=next.furniture;}
  highlightBuild();renderGhost();hud();
};
surveyAlign.onclick=()=>{
  if(blocked()||!mode||isFloorMode()||movingId||deckSeries.active()||manualActive)return;const match=alignChalk(session,mode,getPlace(),allowCrate);if(!match)return;
  placement=match.point;angle=match.angle;explicitAlignment=true;highlightBuild();renderGhost();hud();
};
let j2CacheKey='',j2Cached:ReturnType<typeof previewJ2Kit>|undefined,j2Observation:ReturnType<typeof inspectJ2Kit>|ReturnType<typeof inspectJ2Ramp>|ReturnType<typeof inspectJ3Extension>|undefined;
function resetJ2Mode(){j2Mode=null;j2Target=null;construction.dataset.j2Active='false';j2CacheKey='';j2Cached=undefined;j2Observation=undefined;scene?.setConstructionClues(s,[]);scene?.setJ2Ghost(null,false,false,false);scene?.setJ3Ghost(null,null,false);}
function j2Candidates(){
 return (s.j2?.kits??[]).filter(k=>!k.ramp&&dist(k,s.player)<=3.5).sort((a,b)=>dist(a,s.player)-dist(b,s.player)||a.id.localeCompare(b.id));
}
function j2TargetCandidates(){return j2Mode==='extension'?j3Candidates(s,!!session.excursion):j2Candidates();}
function j2Pose(){const p=placement??getFront();return {...p,a:angle};}
function currentJ2Preview(){
 const pose=j2Pose(),key=JSON.stringify([s.seed,s.serial,s.player.x,s.player.z,s.region,s.nav.mode,s.j2,s.buildings.map(b=>[b.id,b.x,b.z,b.a,b.kind,b.angleSol,b.floorBearing,b.support,b.doorOpen]),s.bag,s.atelier,j2Mode,j2Target,pose]);
 if(key!==j2CacheKey||!j2Cached){
   j2Observation=j2Mode==='kit'?inspectJ2Kit(s,pose):j2Mode==='extension'?inspectJ3Extension(s,j2Target??''):inspectJ2Ramp(s,j2Target??'');j2Cached=j2Observation.result;j2CacheKey=key;
 }
 return j2Cached;
}
function prepareJ2(kind:'kit'|'ramp'|'extension',preferred?:string){
 if(construction.hidden||movingId||blocked()||!j2Available()||kind==='ramp'&&(!j2Candidates().length||s.j2?.on)||kind==='extension'&&!j3Candidates(s,!!session.excursion).length)return;
 mode=null;resetFloorMode();resetJ2Mode();j2Mode=kind;allowCrate=false;useMetalFeet=false;explicitAlignment=true;
 placement=kind==='kit'?getFront():null;angle=0;
 if(kind!=='kit'){
   const candidates=j2TargetCandidates();
   j2Target=candidates.find(k=>k.id===preferred)?.id??(kind==='extension'?candidates.find(k=>previewJ3Extension(s,k.id).ok)?.id:undefined)??candidates[0]?.id??null;
 }
 if(kind==='extension')scene.requestJ3();else scene.requestJ2();buildCatalogue.select();highlightBuild();resetCatalogueNavigation();renderGhost();hud();
 if(compactJ2Menu())$('change-build-plan').focus({preventScroll:true});
}
$('j2-next').onclick=()=>{
 if((j2Mode!=='ramp'&&j2Mode!=='extension')||blocked()||catalogueBrowsing())return;
 const candidates=j2TargetCandidates();if(!candidates.length){feedback(j2Mode==='extension'?'Approche un palier avec rampe et sans extension.':'Approche un palier sans rampe.',false);return;}
 const i=candidates.findIndex(k=>k.id===j2Target);j2Target=candidates[(i+1)%candidates.length].id;j2CacheKey='';
 renderGhost();hud();
};
function renderJ2Ghost(){
 reflectPlanFamilies();
 if(j2Mode==='extension'){
   const id=j2Target??'',check=currentJ2Preview(),d=canvas.dataset,loaded=d.j2Model==='blender'&&d.j3Model==='blender';
   const valid=check.ok&&loaded&&!blocked(),shown=j3ConfirmationReady(s,id,check,d,j2ChooserOpen());
   const prefix=(id?'Palier n° '+id.slice(5)+' · ':'')+j2CostText('kit')+' · ';
   const label=prefix+(!check.ok?check.why:!loaded?(d.j2Model==='indisponible'||d.j3Model==='indisponible'?'Modèle indisponible · Pause pour réessayer':'Chargement des deux modèles 3D'):check.ok&&d.j3PreviewFrame==='obscured'?'Aperçu masqué.':check.ok&&!shown?'Aperçu en cours.':'4 pilotis.');
   const landmarks=j2Observation&&(!check.ok||loaded)?elevationClues(s,j2Observation):[];scene.setConstructionClues(s,landmarks);reflectStructureDetails(j2Observation&&(!check.ok||loaded)?elevationDetails(j2Observation):[],j2Mode+':'+(j2Target??''));
   const text=label+(check.ok&&loaded&&j2Observation?.ramp?' · Pied, haut et sortie repérés.':'');const status=$('build-placement-status');if(status.textContent!==text)status.textContent=text;status.dataset.valid=String(valid&&shown);
   $<HTMLButtonElement>('place').disabled=!valid||!shown;updatePlaceAppearance(valid&&shown);updateAnchorStatus(undefined,false,false);status.dataset.canopySocket='';
   scene.setGhost(null,null,angle,false);scene.setJ2Ghost(null,false,false,false);scene.setJ3Ghost(id,check.platform??null,valid);
   ferrurePreviewValid=false;return;
 }
 scene.setJ3Ghost(null,null,false);
 const check=currentJ2Preview(),loaded=canvas.dataset.j2Model==='blender',valid=check.ok&&loaded&&!blocked();
 const ramp=j2Mode==='ramp',shown=!!check.platform&&canvas.dataset.j2PreviewKey===j2PreviewKey(check.platform,ramp,ramp)&&canvas.dataset.j2PreviewFrame==='visible'&&!j2ChooserOpen();
 const cost=j2CostText(j2Mode!),prefix=(j2Mode==='ramp'&&j2Target?'Palier n° '+j2Target.slice(5)+' · ':'')+cost+' · ';
 const label=prefix+(!check.ok?check.why:!loaded?(canvas.dataset.j2Model==='indisponible'?'Modèle indisponible · Pause pour réessayer':'Chargement du modèle 3D'):j2ChooserOpen()?'Réduis le catalogue pour vérifier l’aperçu.':check.ok&&canvas.dataset.j2PreviewFrame==='obscured'?'Cadrage à dégager · vise un emplacement visible.':check.why);
 const landmarks=j2Observation&&(!check.ok||loaded)?elevationClues(s,j2Observation):[];scene.setConstructionClues(s,landmarks);reflectStructureDetails(j2Observation&&(!check.ok||loaded)?elevationDetails(j2Observation):[],j2Mode+':'+(j2Target??''));
   const text=label+(check.ok&&loaded&&j2Observation?.ramp?' · Pied, haut et sortie repérés.':'');const status=$('build-placement-status');if(status.textContent!==text)status.textContent=text;status.dataset.valid=String(valid&&shown);
 $<HTMLButtonElement>('place').disabled=!valid||!shown;updatePlaceAppearance(valid&&shown);updateAnchorStatus(undefined,false,false);status.dataset.canopySocket='';
 scene.setGhost(null,null,angle,false);scene.setJ2Ghost(check.platform??null,j2Mode==='ramp',j2Mode==='ramp',valid);
 ferrurePreviewValid=false;
}
function applyJ2(){
 if(!j2Mode||blocked()||session.excursion||atSea(s)||s.region!=='home')return;
 if(j2Mode==='extension'){
   const id=j2Target??'',check=previewJ3Extension(s,id);
   if(!j3ConfirmationReady(s,id,check,canvas.dataset,catalogueBrowsing())){feedback(check.ok?'Attends l’aperçu exact des deux paliers.':check.why,false);return;}
   const r=attachJ3Extension(s,id);if(r.ok){cancelBuild();scene.presentJ3(s);}outcome(r,'poser','erreur',true);renderGhost();hud();return;
 }
 const check=currentJ2Preview(),ramp=j2Mode==='ramp';
 if(canvas.dataset.j2Model!=='blender'||!check.platform||canvas.dataset.j2PreviewKey!==j2PreviewKey(check.platform,ramp,ramp)||canvas.dataset.j2Preview!=='valide'||canvas.dataset.j2PreviewFrame!=='visible'||j2ChooserOpen()){feedback(check.ok?(ramp?'Attends l’aperçu 3D de la rampe.':'Attends l’aperçu 3D du palier.'):check.why,false);return;}
 const r=j2Mode==='kit'?placeJ2Kit(s,j2Pose()):attachJ2Ramp(s,j2Target??'');
 if(r.ok){cancelBuild();scene.presentJ2(s);}
 outcome(r,'poser','erreur',true);renderGhost();hud();
}
function seriesAllowed(){
 return mode==='caillebotis'&&!!s.atelier?.bench2&&!movingId&&!j2Mode&&!session.excursion&&!atSea(s)&&
   !blocked()&&!document.hidden&&!construction.hidden&&!catalogueBrowsing();
}
function seriesContextValid(){return seriesAllowed()&&seriesOwner?.state===s&&seriesOwner.session===session&&seriesOwner.died===s.died;}
function reflectSeriesControl(){
 reflectManualControl();
 seriesButton.hidden=!seriesAllowed();
 const pressed=String(deckSeries.active());
 if(seriesButton.getAttribute('aria-pressed')!==pressed)seriesButton.setAttribute('aria-pressed',pressed);
 const status=$('build-placement-status');
 if(deckSeries.active()){if(status.getAttribute('aria-live')!=='polite')status.setAttribute('aria-live','polite');}else if(status.hasAttribute('aria-live'))status.removeAttribute('aria-live');
}
function stopDeckSeries(){
 stopManualDeck();
 if(deckSeries.active()){deckSeries.stop();seriesOwner=undefined;allowCrate=false;placement=null;stopBuildTap();stopSeriesMouseTap();}
 seriesButton.setAttribute('aria-pressed','false');
}
function invalidateDeckAim(){
 deckSeries.invalidateAim();allowCrate=false;placement=null;stopBuildTap();stopSeriesMouseTap();
}
function seriesResolution(){
 if(!deckSeries.active())return undefined;
 const ticket=deckSeries.current();
 if(!ticket)return undefined;
 // Re-resolve the same raw aim, not a new target generated by the render loop.
 const resolved=resolvePlace();
 if(JSON.stringify(resolved)!==JSON.stringify(ticket.resolution)){invalidateDeckAim();return undefined;}
 return resolved;
}
function showSeriesWaiting(){
 const status=$('build-placement-status'),text='Série · Viser puis poser';
 if(status.textContent!==text)status.textContent=text;
 status.dataset.valid='false';status.dataset.canopySocket='';
 useCrateButton.hidden=true;useCrateButton.setAttribute('aria-pressed','false');surveyAlign.hidden=true;
 updateAnchorStatus(undefined,false,false);updatePlaceAppearance(false);$<HTMLButtonElement>('place').disabled=true;
}
function renderGhost(inFrame=false){
  if(ordinaryUiBlocked()||!scene)return;
  if(deckSeries.active()&&!seriesContextValid()||manualActive&&!manualContextValid()){cancelBuild();return;}
  reflectSeriesControl();
  if(!construction.hidden)reflectPlanFamilies();
  if(catalogueBrowsing()){
    reflectStructureDetails();scene.setConstructionClues(s,[]);reflectDeckPresentation();
    ferrurePreviewValid=false;scene.setGhost(null,null,angle,false);scene.setJ2Ghost(null,false,false,false);scene.setJ3Ghost(null,null,false);
    if(j2Mode){$('build-placement-status').dataset.valid='false';$<HTMLButtonElement>('place').disabled=true;updatePlaceAppearance(false);}
    return;
  }
  if(j2Mode){reflectDeckPresentation();renderJ2Ghost();return;}
  scene.setJ2Ghost(null,false,false,false);scene.setJ3Ghost(null,null,false);
  if(manualActive&&!manualTicket()){reflectDeckPresentation();ferrurePreviewValid=false;scene.setGhost(null,null,angle,false);manualWaiting();return;}
  if(deckSeries.active()&&!seriesResolution()){
    reflectDeckPresentation();ferrurePreviewValid=false;scene.setGhost(null,null,angle,false);showSeriesWaiting();return;
  }
  if(movingId){
    reflectStructureDetails();scene.setConstructionClues(s,[]);reflectDeckPresentation();
    if(blocked()||session.excursion||atSea(s)){cancelBuild();return;}
    const b=s.buildings.find(o=>o.id===movingId);
    if(!b||(b.kind!=='etabli'&&b.kind!=='scierie'&&b.kind!=='casier')||mode!==b.kind){cancelBuild();return;}
    const kind=b.kind,saw=kind==='scierie',crate=kind==='casier';
    const raw=placement??getFront();
    const unavailable=buildModelStatus(kind)!=='blender'?buildModelMessage(kind):saw&&!scene.sawmillMoveSourceReady(s,b.id)?'Attends que le modèle 3D de la scierie soit prêt.':crate&&!scene.crateMoveSourceReady(s,b.id)?'Attends que le modèle 3D du casier soit prêt.':'';
    let shown=movePreview.show(s,movingId,raw,angle,!!liaisonActive(),unavailable);
    const p=shown.pose??{...raw,a:angle};
    if(!unavailable&&cableBuildBlocked(s,cableAssetsReady(),kind,p))
      shown=movePreview.show(s,movingId,raw,angle,!!liaisonActive(),cableModelMessage());
    ferrurePreviewValid=false;scene.setGhost?.(kind,p,p.a,shown.ok,undefined,{owner:s,id:b.id,plan:shown.plan});
    const status=$('build-placement-status'),label=shown.ok?readyMoveLabel(shown):shown.why;
    if(status.textContent!==label)status.textContent=label;status.dataset.valid=String(shown.ok);
    updateAnchorStatus(shown.anchor,shown.ok);updatePlaceAppearance(shown.ok);
    // A native valid plan is not itself a drawn saw preview. In the synchronous
    // RAF defer the positive update until render returns; outside RAF disable
    // immediately. Never re-enable here for saw.
    if(crate||kind==='etabli')$<HTMLButtonElement>('place').disabled=true;
    else if(!saw||!inFrame||!shown.plan)$<HTMLButtonElement>('place').disabled=saw||!shown.plan;
    if(saw&&!inFrame)syncSawmillMoveUI();
    if(crate&&!inFrame)syncCrateMoveUI();
    if(kind==='etabli'&&!inFrame)syncBenchMoveUI();
    return;
  }
  const resolved=mode?resolvePlace():null,p=resolved?.pose??null,a6=mode&&!manualActive&&!deckSeries.active()&&!isFloorMode()?a6State():undefined;
  reflectDeckPresentation(construction.hidden?undefined:p?.angleSol);
  ferrurePreviewValid=!!mode&&!!p&&!a6?.stale&&checkBuild(mode,p,p.a,allowCrate).ok&&!cableBuildBlocked(s,cableAssetsReady(),mode,p);
  updateAnchorStatus(resolved?.anchor,ferrurePreviewValid);if(mode)updatePlaceAppearance(ferrurePreviewValid);
  scene.setGhost?.(isFloorMode()&&!selectedFloor?null:mode,p,p?.a??angle,ferrurePreviewValid,isFloorMode()?selectedFloor:undefined,undefined,manualTicket(),a6?.ticket?{key:a6.ticket,choice:a6.index<0?'primary':'alternative'}:undefined);
  if(a6&&!inFrame)syncA6Confirm();
}
function readyMoveLabel(shown:ReturnType<typeof movePreview.current>,crate=false){
 const warning=shown?moveRegrowthNotice(shown):'';
 return '0 matériaux · '+(crate?'Stock conservé · ':'')+'Déplacement possible'+(warning?' · '+warning:'');
}
function syncSawmillMoveUI(){
  if(!movingId||mode!=='scierie')return;
  const shown=movePreview.current(),plan=shown?.plan,ready=!!plan&&!blocked()&&!document.hidden&&scene.sawmillMoveReady(s,plan);
  $<HTMLButtonElement>('place').disabled=!ready;updatePlaceAppearance(ready);
  const status=$('build-placement-status');status.dataset.valid=String(ready);
  const label=ready?readyMoveLabel(shown):shown?.ok?'0 matériaux · Attends l’aperçu 3D exact.':shown?.why??'Aucun déplacement préparé.';
  if(status.textContent!==label)status.textContent=label;
}
function syncBenchMoveUI(){
  if(!movingId||mode!=='etabli')return;
  const shown=movePreview.current(),plan=shown?.plan,ready=!!plan&&!blocked()&&!document.hidden&&scene.benchMoveReady(s,plan);
  $<HTMLButtonElement>('place').disabled=!ready;updatePlaceAppearance(ready);
  const status=$('build-placement-status');status.dataset.valid=String(ready);
  const label=ready?readyMoveLabel(shown):shown?.ok?'0 matériaux · Attends l’aperçu 3D exact.':shown?.why??'Aucun déplacement préparé.';
  if(status.textContent!==label)status.textContent=label;
}
function syncCrateMoveUI(){
  if(!movingId||mode!=='casier')return;
  const shown=movePreview.current(),plan=shown?.plan,ready=!!plan&&!blocked()&&!document.hidden&&scene.crateMoveReady(s,plan);
  $<HTMLButtonElement>('place').disabled=!ready;updatePlaceAppearance(ready);updateAnchorStatus(shown?.anchor,ready);
  const status=$('build-placement-status');status.dataset.valid=String(ready);
  const label=ready?readyMoveLabel(shown,true):shown?.ok?'0 matériaux · Attends l’aperçu 3D exact.':shown?.why??'Aucun déplacement préparé.';
  if(status.textContent!==label)status.textContent=label;
}
function prepareBuild(selected?:Build){
  if(session.excursion){showSurvey();return;}
  if(blocked()||atSea(s))return;
  if(surveying){closeSurvey();hud();return;}
  watching=null;stopOrbit();
  if(buildActive()){cancelBuild();hud();return;}
  resetFloorMode();resetJ2Mode();buildCatalogue.reset();if(selected)buildCatalogue.select();mode=selected??'feu';placement=null;angle=0;useMetalFeet=false;explicitAlignment=false;construction.hidden=false;s.cameraMode='construction';highlightBuild();
  if(mode!=='feu')resetCatalogueNavigation();
  renderGhost();hud();
  // The actual shortfall/status and measured HUD pocket change the scrollport
  // height. Jump only after both are established, before the player scrolls.
  if(mode==='feu')resetCatalogueNavigation();
}
function prepareMove(id:string){
  if(session.excursion||blocked()||!buildingMoveEligibility(s,id).ok)return;
  const b=s.buildings.find(x=>x.id===id);if(!b||(b.kind!=='etabli'&&b.kind!=='scierie'&&b.kind!=='casier')||buildModelStatus(b.kind,undefined,b.id)!=='blender'||b.kind==='scierie'&&!scene.sawmillMoveSourceReady(s,id)||b.kind==='casier'&&!scene.crateMoveSourceReady(s,id))return;
  lockControls();watching=null;movePreview.clear();resetFloorMode();resetJ2Mode();buildCatalogue.reset();
  movingId=id;moveLinked=false;mode=b.kind;placement={x:b.x,z:b.z};angle=b.a;allowCrate=false;useMetalFeet=false;explicitAlignment=false;
  construction.hidden=false;s.cameraMode='construction';highlightBuild();renderGhost();hud();
  $('build-title').tabIndex=-1;$('build-title').focus({preventScroll:true});
}
function highlightBuild(){
  delete $('build-placement-status').dataset.planName;
  reflectPlanFamilies();reflectCatalogue();reflectSeriesControl();
  $('floor-placement').hidden=mode!=='casier'||!!movingId;$('floor-next').hidden=!isFloorMode();$('build-ground').setAttribute('aria-pressed',String(!floorMode));$('build-floor').setAttribute('aria-pressed',String(floorMode));
  construction.querySelector<HTMLElement>('.blueprints')!.hidden=!!movingId;
  $('place').textContent=movingId?'Déplacer ici':'Poser ici';
  $('build-deck').hidden=$('build-auvent').hidden=!s.atelier?.bench2;surveyOpen.hidden=!!movingId||!!j2Mode||((!session.arpentage||!!session.arpentage.basic)&&!basicSurveyAvailable(session));const simple=!session.arpentage||!!session.arpentage.basic;surveyOpen.setAttribute('aria-label',simple?'Repères':'Arpenter');surveyOpen.lastChild!.textContent=simple?'Repères':'Arpenter';
  /* J2 visibility is governed by the same family catalogue. */
  $('build-j2-kit').setAttribute('aria-pressed',String(j2Mode==='kit'));$('build-j2-ramp').setAttribute('aria-pressed',String(j2Mode==='ramp'));
  $('build-j2-extension').setAttribute('aria-pressed',String(j2Mode==='extension'));
  $('j2-placement').hidden=j2Mode!=='ramp'&&j2Mode!=='extension';$('rotate').hidden=j2Mode==='ramp'||j2Mode==='extension';
  construction.dataset.j2Active=String(!!j2Mode);
  if(j2Mode){
    $('place').textContent=j2Mode==='kit'?'Poser le palier':j2Mode==='ramp'?'Relier la rampe':'Relier l’extension';
    $('build-help-name').textContent=j2Mode==='kit'?'Palier +72 cm':j2Mode==='ramp'?'Rampe 150 cm':'Terrasse 1,50 × 3 m';
    $('build-help-text').textContent=j2Mode==='kit'?'Quatre appuis réels de 60 cm. Pose libre, pas de 10 cm; garde l’approche dégagée. Rampe à relier ensuite.':j2Mode==='ramp'?'Sélectionne un palier proche. La rampe rejoint son niveau sans téléportation.':'Quatre appuis réels supplémentaires, au même niveau. Une extension par palier avec rampe. Sélectionne le parent proche.';
    useCrateButton.hidden=true;surveyAlign.hidden=true;
  }
  if(mode){
    const [name,baseCopy]=movingId?[mode==='casier'?'Casier · déplacement':mode==='scierie'?'Scierie · déplacement':'Établi · déplacement','Vise un sol à moins de 3,5 m, pivote ou lie au mur. L’original reste en place jusqu’à confirmation. Aucun matériau consommé.']:[buildPlanIdentity(mode,!!s.atelier?.bench2).name,buildHelp[mode][1]];
    const copy=baseCopy+(movingId?(mode==='scierie'?' Hors auvent, sans lot à récupérer.':mode==='casier'?' Au sol du Rivage uniquement. Stock conservé, même chargé.':''):buildHelpSuffix(mode,!!s.atelier?.bench2));
    if($('build-help-name').textContent!==name)$('build-help-name').textContent=name;
    if($('build-help-text').textContent!==copy)$('build-help-text').textContent=copy;
  }
  ferrureButton.hidden=mode!=='mur'||!forgeLearned(session);ferrureButton.disabled=!ferrureStock(session);
  ferrureButton.querySelector('span')!.textContent='Sabots · '+ferrureStock(session);ferrureButton.setAttribute('aria-pressed',String(useMetalFeet));
  $('snap').hidden=mode!=='mur'&&mode!=='porte'&&mode!=='fenetre'&&(!mode||!furnitureLiaison(mode));
  $('snap').textContent=manualActive?'Viser à nouveau':liaisonActive()?'Lié':'Libre';
  if(manualActive)$('snap').removeAttribute('aria-pressed');else $('snap').setAttribute('aria-pressed',String(liaisonActive()));
  document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.build===(j2Mode?'j2-'+j2Mode:mode))));
}
function applySeriesBuild(){
  if(!seriesContextValid()){cancelBuild();hud();return;}
  const resolved=seriesResolution();
  const ticket=resolved?deckSeries.consume(s,session,resolved):undefined;
  if(!ticket){showSeriesWaiting();renderGhost();hud();return;}
  const point=ticket.resolution.pose,check=checkBuild('caillebotis',point,point.a,allowCrate);
  if(!check.ok||cableBuildBlocked(s,cableAssetsReady(),'caillebotis',point)){
    const why=check.ok?cableModelMessage():check.why;
    invalidateDeckAim();feedback(why,false);renderGhost();hud();return;
  }
  const r=place(s,'caillebotis',point,point.a,allowCrate,false,{kind:'ground'});
  const accepted=r.ok&&deckSeries.paid(ticket); // settle before any invalidation or rendering
  invalidateDeckAim();
  if(r.ok){scene.gesture(s,'build',point);if(!accepted)cancelBuild();}
  outcome(r,'poser','erreur',true);renderGhost();hud();
}
function applyManualDeck(){
 if(!manualContextValid()){cancelBuild();hud();return;}
 const t=manualTicket();if(!t)return;
 const p=t.resolution.pose,check=checkBuild('caillebotis',p,p.a,allowCrate);
 if(!check.ok||cableBuildBlocked(s,cableAssetsReady(),'caillebotis',p)||!scene.manualDeckReady(s,t)){feedback(check.ok?'Attends l’aperçu 3D exact.':check.why,false);return;}
 const confirmed=manualDeck.consume(s,session,allowCrate,t);if(!confirmed)return;
 const r=place(s,'caillebotis',p,p.a,allowCrate,false,{kind:'ground'});
 if(r.ok){scene.gesture(s,'build',p);cancelBuild();}
 outcome(r,'poser','erreur',true);renderGhost();hud();
}
function applyBuild(){
  clearOrdinaryPrimaryClick();
  if(manualActive)return;
  if(deckSeries.active()){applySeriesBuild();return;}
  if(blocked()||catalogueBrowsing())return;
  if(j2Mode){applyJ2();return;}
  if(!mode)return;
  if(movingId){
    const shown=movePreview.current(),point=shown?.plan?.pose;
    const source=s.buildings.find(b=>b.id===movingId),kind=source?.kind;
    if(!point||(kind!=='etabli'&&kind!=='scierie'&&kind!=='casier')||mode!==kind||buildModelStatus(kind)!=='blender'||cableBuildBlocked(s,cableAssetsReady(),kind,point)||kind==='scierie'&&(document.hidden||!shown?.plan||!scene.sawmillMoveReady(s,shown.plan))||kind==='casier'&&(document.hidden||!shown?.plan||!scene.crateMoveReady(s,shown.plan))||kind==='etabli'&&(document.hidden||!shown?.plan||!scene.benchMoveReady(s,shown.plan))){movePreview.clear();renderGhost();hud();return;}
    if(kind==='etabli'&&benchNeedsAssises(point,constructionGround(s,point.x,point.z),(x,z)=>constructionGround(s,x,z))&&!scene.benchAssisePreviewReady(s,point)){feedback('Attends que les appuis de l’établi soient affichés.',false);renderGhost();hud();return;}
    const result=movePreview.confirm(s,movingId,kind==='scierie'?plan=>!document.hidden&&!blocked()&&scene.sawmillMoveReady(s,plan):kind==='casier'?plan=>!document.hidden&&!blocked()&&scene.crateMoveReady(s,plan):plan=>!document.hidden&&!blocked()&&scene.benchMoveReady(s,plan));
    if(result.ok){scene.gesture(s,'build',point);cancelBuild();}
    outcome(result,'poser');renderGhost();hud();return;
  }
  const a6=a6State();
  if(a6&&(a6.stale||!a6.ticket||!scene.constructionAssistReady(s,a6.ticket))){
    const p=a6.choice.resolution.pose;
    if(a6.stale)feedback('Ancrage périmé · vise de nouveau.',false);
    else if(!a6.choice.inspection.result.ok)feedback(a6.choice.inspection.result.why,false,true);
    else if(buildModelStatus(mode,p)!=='blender')feedback(buildModelMessage(mode,p),false,false,mode==='fenetre'?'fenetre-model':undefined);
    else feedback('Attends l’aperçu 3D exact.',false);
    return;
  }
  const point=a6?.ticket?.resolution.pose??getPlace();
  if(isFloorMode()){const checked=checkBuild(mode,point,point.a);if(!checked.ok){feedback(checked.why,false);return;}}
  if(buildModelStatus(mode,point)!=='blender'){feedback(buildModelMessage(mode,point),false,false,mode==='fenetre'?'fenetre-model':undefined);return;}
  if(cableBuildBlocked(s,cableAssetsReady(),mode,point)){feedback(cableModelMessage(),false);return;}
  if(mode==='etabli'&&benchNeedsAssises(point,constructionGround(s,point.x,point.z),(x,z)=>constructionGround(s,x,z))&&!scene.benchAssisePreviewReady(s,point)){feedback('Attends que les appuis de l’établi soient affichés.',false);return;}

  if(a6?.ticket&&!a6Aid.consume(s,session,allowCrate,a6.ticket,a6.intent)){a6.ticket=undefined;a6.stale=true;feedback('Ancrage périmé · vise de nouveau.',false);renderGhost();hud();return;}
  if(a6)clearA6Aid();
  const metal=mode==='mur'&&useMetalFeet,r=metal?placeFerrure(session,point,angle,allowCrate):place(s,mode,point,point.a,allowCrate,false,floorSurfaceMode());
  if(r.ok){allowCrate=false;useMetalFeet=false;}
  if(r.ok)scene.gesture(s,'build',point);
  if(!identifiedBorrow)outcome(r,'poser','erreur',true);
  if(r.ok&&mode==='mur'&&snapWalls&&!explicitAlignment&&!metal){
    const extension=(i:number)=>({x:point.x+i*2.6*Math.cos(angle),z:point.z+i*2.6*Math.sin(angle)});
    placement=canPlace(s,'mur',extension(1),angle).ok?extension(1):extension(-1);
  }else if(r.ok)cancelBuild();
  // Finish the originating native action before reserving its async save;
  // otherwise cancelBuild is correctly blocked by the new busy guard.
  if(identifiedBorrow)outcome(r,'poser','erreur',true);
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
let gearRenderedWorld:State|undefined,lastGearHud='';
function syncGearHud(rendered:boolean){
  if(rendered)gearRenderedWorld=s;
  const d=rendered?canvas.dataset:{},inactive=!!session.excursion||atSea(s);
  const items=gearHud({axe:{armed:s.axe,lame:s.atelier?.lame,axe2:s.atelier?.axe2,actual:d.axeVersion,baseStatus:d.axeModel,packStatus:d.heroUpgrades},
    pic:{owned:!!s.atelier?.pic,improved:!!s.atelier?.pick2,actual:d.picVersion,status:d.picModelStatus,visible:d.picVisible===undefined?undefined:d.picVisible==='oui'},
    cape:{owned:!!s.atelier?.cape,improved:!!s.atelier?.jacket2,actual:d.capeVersion,status:d.capeModelStatus,visible:d.cape===undefined?undefined:d.cape==='blender'},inactive});
  const stamp=JSON.stringify(items);
  if(stamp!==lastGearHud){
    lastGearHud=stamp;$('gear-strip').hidden=!items.length;
    for(const kind of ['axe','pic','cape'] as const){
      const el=$('pack-'+kind),item=items.find(g=>g.kind===kind);el.hidden=!item;if(!item)continue;
      el.title=item.description;el.querySelector('use')!.setAttribute('href','#'+item.icon);
      el.querySelector('b')!.textContent=item.level;el.querySelector('small')!.textContent=item.state;
    }
  }
  const inventory=items.map(g=>g.description).concat('Bois '+s.bag.bois+' · Pierre '+s.bag.pierre+' · Fibre '+s.bag.fibre+' · Baies '+s.bag.baies).join(' · ');
  if($('inventory').textContent!==inventory)$('inventory').textContent=inventory;
}
function syncHudInventory(){
  $('pack-axe').hidden=!s.axe;
  syncGearHud(gearRenderedWorld===s);
  for(const key of ['bois','pierre','fibre','baies'] as const){
    const n=s.bag[key];
    $('pack-'+key).textContent=n>=10000?Math.floor(n/1000)+'k':String(n);
  }
}
const citeFailureMessage='Modèles de la Cité indisponibles. Pause : recharger les modèles 3D.';
const aulnaieFailureMessage='Modèles de l’Aulnaie indisponibles. Pause : recharger les modèles 3D.';
let citeFailureNotified=false,aulnaieFailureNotified=false;
function hud(){
  if(ordinaryUiBlocked())return;
  if(deckSeries.active()&&!seriesContextValid())cancelBuild();
  reflectSeriesControl();
  if(!choices.hidden)updateChoiceRoof();
  syncHudInventory();axeWarning();
  $('hud').classList.toggle('night',isNight(s.t));
  const trip=presentationCloches(session);
  const nearCite=!trip&&!buildActive()&&!surveying&&!blocked()&&surLeChantierCite(s),citeFailed=canvas.dataset.citeOuvrage==='erreur'||canvas.dataset.halleCite==='erreur';
  if(!citeFailed||s.region!=='shoal')citeFailureNotified=false;
  if(canvas.dataset.citeOuvrage==='blender'&&canvas.dataset.halleCite==='blender'&&!note.hidden&&note.textContent===citeFailureMessage)feedback('Modèles de la Cité rechargés.');
  // Preserve action hints and any current feedback; offer a local warning once,
  // with the persistent retry state under Pause > Modèles 3D. No save mutation.
  if(nearCite&&citeFailed&&!citeFailureNotified&&(note.hidden||!note.textContent)){citeFailureNotified=true;feedback(citeFailureMessage,false);}
  const localAulnaie=s.region==='shoal'&&s.shoalVisited?islandToLocal(s.seed,'shoal',s.player):null;
  const nearAulnaie=!trip&&!buildActive()&&!surveying&&!blocked()&&!!localAulnaie&&Math.abs(localAulnaie.x)<=20&&localAulnaie.z>=26&&localAulnaie.z<=44;
  const aulnaieFailed=canvas.dataset.aulnaieOuvrages==='erreur';
  // The models can be absent while the native passage/quay remains real.
  // Local persistent status is distinct from the short action/result notice.
  const aulnaieRepere=$('aulnaie-model-repere');
  const service=aiguillesService(s.seed),nearAiguilles=!trip&&!buildActive()&&!surveying&&!blocked()&&!!localAulnaie&&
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
  setHalleNotice(!trip&&!buildActive()&&!surveying&&!blocked()&&!s.cite&&surLeChantierCite(s));
  if(trip){
    $('thermal-trend').hidden=true;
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
    const precise=!!session.arpentage&&!session.arpentage.basic;buildTool.disabled=trip.atSea||!precise;buildTool.querySelector('span')!.textContent=precise?'Arpenter':'Construire';
    buildTool.querySelector('use')!.setAttribute('href',precise?'#act-chalk':'#act-tent');
    mapButton.disabled=(!session.seen&&!currentKnownNorth())||canotBlocked();
    document.body.classList.toggle('aboard',trip.atSea);
    quayLift.hidden=true;quaySail.hidden=true;cablePanel.hidden=true;
    const work=!trip.atSea&&!trip.action?forgeAction(session):null,learn=!work&&!trip.atSea&&!trip.action&&chalkAvailable(session);
    const label=trip.atSea?(trip.action?'Accoster':'À la barre'):(trip.action?'Rembarquer':work?.label??(learn?'Étudier le calcaire':'Agir'));
    const actionButton=$<HTMLButtonElement>('gather');
    actionButton.querySelector('use')!.setAttribute('href',doorActionIcon(null));
    actionButton.querySelector('span')!.textContent=label;actionButton.setAttribute('aria-label',label);
    actionButton.removeAttribute('aria-describedby');actionButton.removeAttribute('data-resource-target');
    actionButton.disabled=trip.atSea&&!trip.action||forgeModelBlocked();
    actionButton.classList.toggle('primary',(trip.action||learn||!!work?.ready)&&!blocked()&&!canotEmbarkBarrier(session,canotReady()));
    const localBar=clochesBarHint(session,matchMedia('(pointer:coarse)').matches,trip);
    const fieldText=localBar?.text??clochesFootHint(session,work?work.hint:learn?'Calcaire friable · étudie sa trace':undefined)??'Canot au mouillage';
    const quaiText=s.player.temp>35&&!work&&!learn?clochesQuayStatusHint(trip,canvas.dataset.quaiCloches):null;
    bearing(hint,quaiText?fieldText+' · '+quaiText:fieldText,
      (localBar&&!localBar.bearing)||learn||work?null:screenOctant(trip.target.x-trip.player.x,trip.target.z-trip.player.z,azimuth));
    if(surveying&&s.player.temp>35)hint.hidden=true;
    surveyHud();return;
  }
  mapButton.disabled=canotBlocked();buildTool.querySelector('span')!.textContent='Construire';
  buildTool.querySelector('use')!.setAttribute('href','#act-tent');
  const availability=!blocked()&&!buildActive()?watchAvailability(s):null;
  watchButton.hidden=!availability||(!watching&&!availability.ok);
  const watchText=watching==='pluie'?'Interrompre l’attente (×'+WATCH_MULTIPLIER+')':watching?'Interrompre la veille (×'+WATCH_MULTIPLIER+')':
    availability?.ok&&availability.mode==='pluie'?RAIN_WATCH_LABEL:'Veiller près du feu';
  if(watchButton.textContent!==watchText){watchButton.setAttribute('aria-pressed',String(!!watching));watchButton.textContent=watchText;}
  bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':isDarkening(s.t)?'Crépuscule':'Jour')+(isWet(s.t)?' · Pluie':'')+' · N',screenOctant(0,-1,azimuth));
  const cover=warmth(s),coverLabel=isWet(s.t)?'À l’abri de la pluie':'À couvert';
  const lee=shoalWindShelter(s,cover),shelterLabel=lee==='mur'?'Vent freiné':lee==='relief'?'Sous le vent':coverLabel;
  const forecast=thermalForecast(s,SIM_DT),trend=$('thermal-trend');
  const temperature=forecast?.temperature??0,health=forecast?.health??0;
  const thermalDirection=temperature>0?'↑ Chaleur en hausse'+(cover.covered&&!cover.fire?' lente':''):temperature<0?'↓ Chaleur en baisse':'= Chaleur stable';
  const thermalContext=cover.fire?'Feu allumé':cover.covered?'Au sec':atSea(s)?'En mer':isWet(s.t)?'Sous la pluie':'';
  const thermalText=(thermalContext?thermalContext+' · ':'')+thermalDirection+(health<0?' · Le froid blesse':health>0?' · Vie en hausse':'');
  trend.hidden=!forecast;if(trend.textContent!==thermalText)trend.textContent=thermalText;
  $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp)+(cover.covered||lee?' · '+shelterLabel:'')+(forecast?' · '+thermalText:'');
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
  const passReady=!buildActive()&&!blocked()&&clochesPassageDisponible(session);
  const reefOnDirectRoute=voyage.atSea&&voyage.action==='none'&&reefBlocksDirectRoute(s.chart,s.player,voyage.target);
  const carrelet=worldCarreletStatus(s),cable=drawCablePanel(carrelet,voyage.action==='embark');
  const canChooseRoute=started&&!blocked()&&voyage.unlocked&&!s.cite?.auPonton&&(voyage.action!=='none'||voyage.atSea);
  const shelterAdvice=canChooseRoute&&!buildActive()&&!voyage.atSea?quayShelterAdvice(s):null;
  // À la cale, ne pas déplier la passe parce que le panneau inerte a été retiré.
  const quietReceiverQuay=voyage.action==='embark'&&untouchedCableReceiver(cable);
  const compactRoute=canChooseRoute&&(!cablePanel.hidden||quietReceiverQuay);
  // Le mode pose masque les commandes de cale sans fermer la sélection ouverte.
  if(!buildActive()&&!compactRoute)routeExpanded=false;
  voyageExpand.hidden=buildActive()||!compactRoute||routeExpanded;
  voyageBar.hidden=buildActive()||!canChooseRoute||(compactRoute&&!routeExpanded);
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
        ' · '+Math.abs(voyage.speed).toFixed(1)+' m/s · '+maritimePassageDirection(voyage);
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
  const foot=!buildActive()&&!voyage.atSea?footInteraction(s):null;
  const liftAtQuay=!blocked()&&foot?.kind==='boat'&&canLiftQuayCounterweight(s);
  const sailAtQuay=!blocked()&&foot?.kind==='boat'&&sailclothNearby(s);
  const leavingQuayAction=(!liftAtQuay&&document.activeElement===quayLift)||(!sailAtQuay&&document.activeElement===quaySail);
  quayLift.hidden=!liftAtQuay;quayLift.disabled=liftAtQuay&&!!carreletReason('lift');quaySail.hidden=!sailAtQuay;quaySail.disabled=sailAtQuay&&!!quayReason('sailcloth');
  const localModel=carreletHeldBlocked()?(carreletReason('set-down')||'Contrepoids en chargement.'):foot?.kind==='carrelet'?carreletReason(foot.action):heavyKind?carreletReason(heavyKind):liftAtQuay?carreletReason('lift'):carrelet?.atLever&&carrelet.caught?carreletReason('release-fish'):'';
  const localCarrelet=$('carrelet-model-local');localCarrelet.hidden=!localModel;if(localModel&&localCarrelet.textContent!==localModel)localCarrelet.textContent=localModel;
  const localQuay=$('quay-model-local');
  // Un retour marin garde son repère natif et la vraie cale au sol, même si les bois sont indisponibles.
  const modelHint=(foot?quayReason(foot.kind):'')||(sailAtQuay?quayReason('sailcloth'):'')||(nearReturnQuay(voyage)&&!quayReady()?(canvas.dataset.quaiRivage==='indisponible'?'Le quai ne s’affiche pas, mais tu peux accoster.':'Le quai se charge, mais tu peux accoster.'):'');
  localQuay.hidden=!modelHint;if(modelHint&&localQuay.textContent!==modelHint)localQuay.textContent=modelHint;
  if(leavingQuayAction&&!blocked()&&!buildActive())$('gather').focus({preventScroll:true});
  localCargo=!blocked()&&foot?.kind==='cargo';
  const ouvrage=foot&&!blocked()&&!surveying?aideOuvrageGoulet(s,foot):null;
  const resolvedSite=manualActive?manualTicket()?.resolution:deckSeries.active()?seriesResolution():mode?resolvePlace():null,site=resolvedSite?.pose??null;
  const check=movingId?movePreview.current():mode&&site&&checkBuild(mode,site,site.a,allowCrate),a6=a6State();
  const native=mode&&site&&!movingId&&!catalogueBrowsing()?a6?.choice.inspection??inspectNativeBuild(mode,site):undefined;
  if(!j2Mode){const observed=native&&!a6?.stale&&(!native.result.ok||!!check?.ok&&!cableBuildBlocked(s,cableAssetsReady(),mode!,site!))?native:undefined;scene.setConstructionClues(s,observed?constructionClues(s,observed):[]);reflectStructureDetails(observed?constructionDetails(s,observed,resolvedSite?.anchor):[],mode??'');}
  reflectA6Aid(a6);
  const match=!manualActive&&!deckSeries.active()&&!movingId&&mode&&site&&!isFloorMode()?alignChalk(session,mode,site,allowCrate):null;surveyAlign.hidden=!match;
  const aligned=!!match&&explicitAlignment&&match.angle===angle&&match.point.x===site?.x&&match.point.z===site?.z;surveyAlign.textContent=aligned?'Aligné':'Aligner';surveyAlign.setAttribute('aria-pressed',String(aligned));
  const campContext=!buildActive()&&settledCampContext(s);
  const localHarvest=s.region==='home'&&s.dawn&&foot?.kind==='production'&&foot.canCollect;
  let description=buildActive()?'':foot?.kind==='none'?context(s):foot?.hint??context(s);
  if(s.region==='shoal'&&foot?.kind==='none'&&description==='Explore le littoral et les sous-bois.')
    description=surLeChantierCite(s)?(s.cite?'Retour à pied par le quai haut':'Le treuil de la halle est au bout du quai'):
      bifurcationHalle(s)?'Halle · par la corniche ou le pont de service':underLee(s)?'Plateau sous le vent':'À pied sur le Goulet';
  if(ouvrage)description=ouvrage.hint;
  if(foot?.kind==='boat'&&(s.player.temp>35||(cover.covered&&cover.fire))){
    if(shelterAdvice==='prepare')description='Toit + feu pour le retour ?';
    else if(shelterAdvice==='prepared')description='Repli prêt pour le retour.';
  }
  const fireSummary=$('build-fire-summary');
  fireSummary.hidden=mode!=='feu'||!!movingId||!site||!check;
  if(!fireSummary.hidden&&site&&check){
    const missing=fireShortfall(constructionShortfall(s,'feu',site,allowCrate));
    const why=check.ok?'':check.why==='Il faut '+costText(costs.feu)?'':check.why;
    const text=[firePrice(),missing?'Manque '+missing:'',why].filter(Boolean).join(' · ');
    if(fireSummary.textContent!==text)fireSummary.textContent=text;
  }
  if(manualActive&&!resolvedSite)manualWaiting();
  else if(deckSeries.active()&&!resolvedSite)showSeriesWaiting();
  else if(movingId){useCrateButton.hidden=true;useCrateButton.setAttribute('aria-pressed','false');}
  else if(mode&&site&&check){
    const fromCable=check.ok?constructionFromCable(s,mode,site):0;
    const fromCrate=constructionCrateText(s,mode,site);
    if(manualActive)reflectManualCrate();else{useCrateButton.hidden=!allowCrate&&!(fromCrate&&checkBuild(mode,site,site.a,true).ok);useCrateButton.setAttribute('aria-pressed',String(allowCrate));}
    const sources=[fromCable?'dont '+fromCable+' du bac':'',allowCrate&&fromCrate?'casier : '+fromCrate:''].filter(Boolean).join(' · ');
    const manque=mode==='etabli'&&!check.ok&&check.why==='Il faut '+costText(costs.etabli)?benchBagShortfall():'';
    const a6Label=a6?.stale?'Ancrage périmé · vise de nouveau.':a6&&a6.index>=0?'Ancrage alternatif · ':'';
    const label=(manualActive?'Ancrage '+(manualDeck.index()+1)+'/'+manualDeck.count()+' · ':deckSeries.active()?'Série · ':a6Label)+(check.ok?costText(costs[mode])+(mode==='mur'&&useMetalFeet?' + 1 paire':'')+' · '+(site.canopySocket?['Ancrage scierie–auvent aligné',sources].filter(Boolean).join(' · '):sources||(site.angleSol?'Angle '+site.angleSol+'°':'Pose possible')):
      check.why+(manque?' · Manque au sac : '+manque:''));
    const status=$('build-placement-status');
    const onFloor=isFloorMode()&&selectedFloor?floorPreview(s,selectedFloor,site):null;
    const cableUnavailable=cableBuildBlocked(s,cableAssetsReady(),mode,site),warning=native?.result.ok&&check.ok&&!cableUnavailable&&!a6?.stale?constructionNotice(native):'';
    const ferrureAdvice=mode==='mur'&&!useMetalFeet&&!check.ok&&native&&!a6?.stale&&!cableUnavailable&&check.why===native.result.why&&canvas.dataset.ferrureModele!=='indisponible'?wallFerrureAdvice(session,native,site,site.a,allowCrate):'';
    const visibleLabel=[cableUnavailable?label+' · '+cableModelMessage():label,warning,ferrureAdvice].filter(Boolean).join(' · ');
    const floorLabel=onFloor?'Caillebotis n° '+onFloor.id.slice(5)+' · +11,24 cm · ':'';
    status.dataset.planName=mode==='caillebotis'?activeDeckIdentity(mode,site.angleSol,false).name:buildPlanIdentity(mode,!!s.atelier?.bench2).name;
    if(status.textContent!==floorLabel+visibleLabel)status.textContent=floorLabel+visibleLabel;
    status.dataset.valid=String(check.ok&&!cableUnavailable&&!a6?.stale);
    // La vraie prévision choisie est valide : seul son ancien refus de modèle devient caduc.
    if(mode==='fenetre'&&!catalogueBrowsing()&&menu.hidden&&!note.hidden&&
      obsoleteWindowModelNotice(noticeFromWindowModel,note.textContent,note.dataset.tone,check.ok&&!cableUnavailable&&buildModelStatus(mode,site)==='blender')){
      noticePlacement.clear();noticePassive=false;noticeDirty=false;noticePoseStamp='';note.hidden=true;noteTime=0;noticeFromWindowModel=false;
    }
    updateAnchorStatus(resolvedSite?.anchor,check.ok&&!cableUnavailable&&!a6?.stale);updatePlaceAppearance(check.ok&&!cableUnavailable&&!a6?.stale);
    status.dataset.canopySocket=check.ok&&!cableUnavailable?site.canopySocket??'':'';
    $<HTMLButtonElement>('place').disabled=manualActive&&(!check.ok||!manualTicket()||!scene.manualDeckReady(s,manualTicket()!))||deckSeries.active()&&!check.ok||cableUnavailable||isFloorMode()&&!check.ok||mode==='feu'&&(!check.ok||catalogueBrowsing())||((mode==='caillebotis'&&site.angleSol!==undefined)||mode==='auvent'||mode==='fenetre')&&buildModelStatus(mode,site)!=='blender';
    if(a6)syncA6Confirm();
  }
  let direction:number|null=null;
  let otherHarvestGuide:P|null=null;
  function direct(p:P,label:string,reach?:number){
    objectivePoint=p;
    const d=labelPoint(p,reach);
    description=label+d.text;
    direction=d.octant;
  }
  const fireDetersEnemy=!buildActive()&&s.enemy?.phase==='traque'&&dist(s.enemy,s.player)<7&&cover.fire&&isNight(s.t);
  if(!buildActive()&&firstNightPreparation(s)==='voile'&&!campContext&&foot&&description===foot.hint&&!fireDetersEnemy){
    const harvest=foot.kind==='gather'?reach(s):null;
    const surplus=harvest&&costs.feu[harvest.kind]>0&&s.bag[harvest.kind]>=costs.feu[harvest.kind];
    if(foot.kind==='none'||surplus){
      const nearest=s.nodes.filter(n=>n.left>0&&s.bag[n.kind]<costs.feu[n.kind]&&dist(n,s.player)<=12)
        .sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
      // Le bouton garde sa vraie cible. Ne pas promettre un autre ramassage « à portée ».
      if(nearest&&(!surplus||labelPoint(nearest).octant!==null)){
        direct(nearest,'Cherche : '+({bois:'bois',pierre:'pierre',fibre:'fibres',baies:'baies'})[nearest.kind]+' · ');
        if(harvest)otherHarvestGuide=nearest;
      }
    }
  }
  if(fireDetersEnemy)description='Le feu tient le Fend-Sel à distance.';
  const carried=buildActive()?null:carriedCounterweightPresentation(s);
  const cableGuide=buildActive()?null:worldCableGuidance(s);
  if(localCargo)description=foot?.hint??openCargoLabel;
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
  else if(!buildActive()&&!voyage.atSea&&s.region==='shoal'&&s.player.temp>35&&foot?.kind==='none'&&dist(s.player,s.shoal.plateau)<4){
    // Name the low passage separately from the vestige on the northern crest.
    const bordNord=s.player.z<s.shoal.plateau.z-1.35;
    const lisiereBasse=!bordNord&&s.player.x<s.shoal.plateau.x-.8;
    if(!lisiereBasse&&s.shoalReserveSeen&&!s.shoalWindKnown)
      description='Un vestige se dresse sur la crête, au-dessus du plateau.';
    else if(lisiereBasse&&!s.aiguillesCitySeen&&!s.aiguillesServiceOpen&&!s.cite)
      description='Le défilé continue entre les falaises, vers l’est.';
  }
  else if(voyage.unlocked&&!buildActive()&&voyage.atSea){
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
  }else if(morningSteleNearby(s)&&!buildActive()&&!campContext&&!localHarvest&&dist(s.ruins,s.player)>3.3){
    const d=labelPoint(s.ruins,3.3);
    if(s.region==='home'&&foot&&d.octant!==null&&steleBehindRefuge(s.player,s.shelter,s.ruins,d.octant,azimuth)){
      description=(foot.kind==='none'?'':foot.hint+' · ')+'Stèle derrière le refuge';
      direction=null;objectivePoint=null;
    }else{
      objectivePoint=s.ruins;direction=d.octant;description+=' · Stèle : '+d.text;
    }
  }
  else if(!buildActive()&&s.region==='home'&&voyage.unlocked&&voyage.action==='none'&&!campContext&&!localHarvest&&
    foot?.kind==='none'&&dist(s.player,s.rack)<13){
    const waiting=s.cargo==='livre'||s.cargo==='enRoute';
    direct(waiting?s.rack:voyage.target,description+(waiting?' · Treuil : ':' · Canot : '),waiting?4.4:2.8);
  }
  // Le treuil reste accessible en s’en approchant, sans détour imposé à un camp déjà prêt.
  else if(!buildActive()&&firstNightPreparation(s)==='voile'&&foot?.kind==='none'&&direction===null&&dist(s.rack,s.player)>4.4)
    direct(s.rack,description+' · Treuil : ',4.4);
  else if(!buildActive()&&s.region==='home'&&s.sailCarried&&foot?.kind==='none'&&dist(s.shelter,s.player)>4)direct(s.shelter,'Toile à tendre au refuge · ',4);
  else if(!buildActive()&&!s.dawn&&s.region==='home'&&s.choice==='toit'&&!s.sailCarried&&!!firstChoiceShelterId(s)&&dist(s.shelter,s.player)>2.45&&
    !s.buildings.some(b=>b.kind==='feu'))direct(s.shelter,'Ton toit est prêt · ',2.45);
  const halt=buildActive()?null:shoalColdHalt(s,followingColdHalt);
  followingColdHalt=!!halt;
  const refuge=!buildActive()&&!blocked()&&!localCargo?homeColdRefuge(s):null;
  const underFirstStormCover=!s.dawn&&s.region==='home'&&cover.covered&&isWet(s.t);
  if(halt){localSchool=false;direct(halt,'Froid : halte sous toit · ',.65);}
  else if(refuge)direct(refuge,'Froid : refuge sous roche · ',REFUGE_COVER_RADIUS);
  else if(!blocked()&&foot?.kind==='none'&&firstStormCold(s)&&cover.covered&&!cover.fire){
    description='Construire → Feu';direction=null;objectivePoint=null;
  }
  else if(foot?.kind==='boat'&&s.dawn&&s.shoalVisited&&s.region==='home'&&isWet(s.t)&&s.player.temp<=35&&!cover.covered&&!cover.fire){
    // After landing, put the real weather risk before any suggestion to sail again.
    description='Froid : mets-toi à l’abri de la pluie';
    direction=null;objectivePoint=null;
  }else if(!buildActive()&&s.player.temp<=35&&!underFirstStormCover&&!(cover.covered&&cover.fire)){
    const cold=voyage.atSea?'Froid : vise le mouillage':'Froid : cherche un abri et un feu';
    description=voyage.rockAhead?'Froid · recule de la roche':reefOnDirectRoute?'Froid · récif à contourner':cold+' · '+description;
  }
  const wallCover=!blocked()&&!buildActive()&&chargeWallCover(s);
  const coverText=wallCover?'Palissade entre toi et le Fend-Sel.':'';
  if(combatCover.textContent!==coverText)combatCover.textContent=coverText;
  hint.hidden=wallCover;
  const threat=!wallCover&&!blocked()&&!buildActive()?nearbyCharge(s):null;
  if(threat){
    description='Fend-Sel en attaque';
    direction=!carried&&dist(threat,s.player)>.7?screenOctant(threat.x-s.player.x,threat.z-s.player.z,azimuth):null;
  }
  const patelleThreat=!blocked()&&!buildActive()&&patelleNear(s)&&(s.patelle?.phase==='redressement'||s.patelle?.phase==='souffle');
  if(patelleThreat){
    description=s.patelle?.phase==='redressement'?'Patelle : écarte-toi sur le côté':'Souffle de la Patelle';
    // La flèche de cap serait lue comme une direction d’esquive.
    direction=null;
    objectivePoint=null;
  }
  // No destination diamond on an enemy; keep the once-only attack announcement unchanged.
  if(wallCover||threat)objectivePoint=null;
  const normalCap=objective(s), calm=!threat&&!wallCover&&!patelleThreat&&s.player.temp>35;
  const atQuietQuay=normalCap===OPEN_QUAY_CAP&&calm&&!buildActive()&&!blocked()&&foot?.kind==='boat'&&voyage.action==='embark'&&
    s.region==='home'&&s.shoalVisited&&s.nav.mode==='moored'&&s.nav.dock==='home'&&
    !(s.enemy?.phase==='traque'&&dist(s.enemy,s.player)<7);
  const planks=atQuietQuay?readyPlanksNearby(s):0;
  // Après un voyage, un lot prêt garde le titre qu'il avait déjà, même sous le toit.
  const progress=localHarvest&&(!campContext||s.shoalVisited)&&!blocked()&&calm?'Au Rivage · production prête':
    planks?'Scierie · '+planks+' planches prêtes':normalCap;
  // Seul le titre de la charge livrée change ; le repère et les gestes restent natifs.
  const cap=carried?.label??(progress==='Goulet noir · récupère la charge'?cableQuayTitle(cable):progress);
  if($('objective').textContent!==cap)$('objective').textContent=cap;
  if(pontonBlocked()&&!passReady){description=(voyage.atSea?'Accoster':'Rembarquer')+' · '+pontonMessage();direction=null;}
  if(cableTransitBarrier()){description='Transit conservé · '+cableTransitMessage();direction=null;}
  const refugeWaiting=creatureBlocked()==='refuge'&&canvas.dataset.refugeRoche!=='indisponible';
  if(refugeWaiting){description='Refuge sous roche · modèle 3D en cours de chargement';direction=null;objectivePoint=null;hint.hidden=false;}
  if(hintStamp.take(tick)){
    const fieldText=passReady&&!refugeWaiting?'Une passe s’ouvre au large.'+(s.bag.bois<2?' · Un peu de bois sera utile.':''):description;
    // Supplement only the calm local action strip, after all mission, danger,
    // weather, navigation and model arbiters. The Agir label remains native.
    const node=foot?.kind==='gather'?reach(s):undefined;
    const cycleAllowed=!!foot&&!buildActive()&&!surveying&&!blocked()&&calm&&!passReady&&!refugeWaiting&&
      !pontonBlocked()&&!cableTransitBarrier()&&!ouvrage&&!localCargo&&direction===null&&objectivePoint===null&&
      (!note.textContent?.trim()||note.hidden)&&!fireDetersEnemy&&!(s.enemy&&dist(s.enemy,s.player)<7)&&
      ($('watch').hidden||foot.kind==='production'&&!foot.canCollect&&!watching)&&
      (!node||!axeReason({kind:'gather',resource:node.kind}));
    bearing(hint,resourceCycleHud(s,fieldText,cycleAllowed),refugeWaiting||passReady?null:direction);
  }
  const gatherButton=$<HTMLButtonElement>('gather'),gatherLabel=gatherButton.querySelector('span')!;
  const dentPassReady=!!identifiedBorrow&&!buildActive()&&!surveying&&selectedIdentifiedBorrowTravel(identifiedBorrow)==='enter-dent';
  const actionLabel=dentPassReady?'Vers la Dent Blanche':passReady?'Prendre la passe':voyage.atSea?(voyage.action==='return'?'Revenir au quai':voyage.action==='dock'?(voyage.pontonCite?'Accoster au ponton':'Accoster'):'À la barre'):foot?.label??'Agir';
  // L’indication distante aide à s’orienter ; le bouton reste le geste à portée.
  const namedHarvest=foot?.kind==='gather'&&otherHarvestGuide!==null&&objectivePoint===otherHarvestGuide&&direction!==null;
  const visibleActionLabel=dentPassReady?actionLabel:ouvrage?.label??(namedHarvest?foot.hint.replace(' ','\n'):actionLabel);
  gatherButton.toggleAttribute('data-resource-target',namedHarvest);
  if(gatherLabel.textContent!==visibleActionLabel)gatherLabel.textContent=visibleActionLabel;
  const actionIcon=doorActionIcon(dentPassReady||ouvrage||passReady||voyage.atSea||buildActive()||surveying||blocked()?null:foot);
  const actionUse=gatherButton.querySelector('use')!;if(actionUse.getAttribute('href')!==actionIcon)actionUse.setAttribute('href',actionIcon);
  const axeNode=foot?.kind==='gather'?reach(s):undefined;
  const invisibleCable=!!mode&&cableBuildBlocked(s,cableAssetsReady(),mode,getPlace())||foot?.kind==='carrelet'&&heavyCableCommandBlocked(s,cableAssetsReady(),foot.action);
  gatherButton.disabled=dentPassReady?!borrowedModelSaveReady():!!j2Mode&&$<HTMLButtonElement>('place').disabled||!!invisibleCable||foot?.kind==='ville-aiguilles'&&(canvas.dataset.halleCite!=='blender'||canvas.dataset.citeOuvrage!=='blender')||cableTransitBarrier()||!passReady&&pontonBlocked()||refugeWaiting||foot?.kind==='install-sail'&&!sailVisualReady()||voyage.atSea&&!passReady&&!['return','dock'].includes(voyage.action)||!!axeNode&&!!axeReason({kind:'gather',resource:axeNode.kind})||foot?.kind==='carrelet'&&!!carreletReason(foot.action)||!!foot&&!!quayReason(foot.kind);
  gatherButton.classList.toggle('primary',!gatherButton.disabled&&!blocked()&&(dentPassReady|| (voyage.atSea?!gatherButton.disabled:foot!==null&&footActionReady(s,foot)))&&!canotEmbarkBarrier(session,canotReady()));
  const actionName=dentPassReady?actionLabel:buildActive()?'Action : placer la pièce':ouvrage?.actionName??(foot&&foot.label!=='Agir'?foot.hint:actionLabel);
  if(gatherButton.getAttribute('aria-label')!==actionName)gatherButton.setAttribute('aria-label',actionName);
  const describedBy=gatherButton.getAttribute('aria-describedby');
  const helpId=cargoText?voyageCargo.id:ouvrage?.actionName&&!wallCover&&description===ouvrage.hint?hint.id:null;
  if(helpId&&describedBy!==helpId)gatherButton.setAttribute('aria-describedby',helpId);
  else if(!helpId&&(describedBy===voyageCargo.id||describedBy===hint.id))gatherButton.removeAttribute('aria-describedby');
  if(surveying&&!wallCover&&!threat&&!patelleThreat&&s.player.temp>35)hint.hidden=true;
  surveyHud();if(identifiedBorrowBusy())syncIdentifiedBorrowButtons();
}

const stopOrbit=bindOrbitDrag(canvas,()=>!blocked()&&!buildActive(),delta=>scene.dragTurn(delta));
const joystick=$('joystick'),knob=$('knob'),touchGroup=document.createElement('div');touchGroup.id='ordinary-touch-group';joystick.before(touchGroup);touchGroup.append(joystick);
const directionButtons=(['up','left','down','right'] as const).map((direction,i)=>{const b=document.createElement('button');b.type='button';b.dataset.direction=direction;b.textContent=['▲','◀','▼','▶'][i];b.setAttribute('aria-label',['Avancer','Gauche','Reculer','Droite'][i]);touchGroup.append(b);return b;});
const ordinaryTouch=createTouchMovement(touchGroup,joystick,knob,directionButtons);
const touchPreference=document.createElement('button');touchPreference.type='button';touchPreference.id='touch-preference';$('mute').after(touchPreference);
function reflectTouchPreference(){const four=touchMode()==='buttons';const label=four?'Déplacement : quatre touches':'Déplacement : manche';if(touchPreference.textContent!==label)touchPreference.textContent=label;if(touchPreference.getAttribute('aria-pressed')!==String(four))touchPreference.setAttribute('aria-pressed',String(four));}
touchPreference.onclick=()=>{stopMovement();toggleTouchMode();reflectTouchPreference();ordinaryTouch.reflect(false);};
reflectTouchPreference();ordinaryTouch.reflect(false);
for(const event of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])touchGroup.addEventListener(event,e=>{if(e instanceof PointerEvent){ordinaryTouch.reflect(!blocked());ordinaryTouch.handle(e);if(e.cancelable)e.preventDefault();}});
window.addEventListener('resize',()=>{stopMovement();stopNativeTouchActions.forEach(stop=>stop());});
function aimBuild(x:number,y:number){
  if(catalogueBrowsing())return false;
  const p=scene.aim(x,y,isFloorMode());
  if(manualActive){
    if(!manualContextValid()){cancelBuild();hud();return false;}
    if(!manualDeck.hasAim(s,session,allowCrate))allowCrate=false;
    manualDeck.clear();placement=null;
    if(p){placement={x:p.x,z:p.z};manualDeck.aim(s,session,placement,angle,allowCrate);}
    renderGhost();hud();return !!manualTicket();
  }
  if(deckSeries.active()){
    if(!seriesContextValid()){cancelBuild();hud();return false;}
    if(!p){invalidateDeckAim();renderGhost();hud();return false;}
    allowCrate=false;explicitAlignment=false;placement={x:p.x,z:p.z};
    const aimed=deckSeries.aim(s,session,placement,resolvePlace());
    if(!aimed)invalidateDeckAim();
    $('build-options').scrollTop=0;highlightBuild();renderGhost();hud();return aimed;
  }
  if(j2Mode==='ramp'||j2Mode==='extension'){if(!p)return false;const target=j2TargetCandidates().sort((a,b)=>dist(p,a)-dist(p,b))[0];if(target&&dist(p,target)<2){j2Target=target.id;j2CacheKey='';renderGhost();hud();return true;}return false;}
  if(j2Mode==='kit'){if(!p)return false;placement={x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10};renderGhost();hud();return true;}
  if(!p){if(isFloorMode()){selectedFloor=null;placement=null;renderGhost();hud();}return false;}
  if(isFloorMode())selectedFloor=p.floorId??null;
  explicitAlignment=false;placement=mode&&furnitureLiaison(mode)?{x:p.x,z:p.z}:{x:Math.round(p.x),z:Math.round(p.z)};highlightBuild();renderGhost();hud();
  return true;
}
function ordinaryPrimaryClickFacts(at:Readonly<{x:number;y:number}>):OrdinaryPrimaryClickFacts|undefined{
  if(!mode||blocked()||document.hidden||catalogueBrowsing()||s.cameraMode!=='construction'||movingId||manualActive||deckSeries.active()||j2Mode||isFloorMode()||document.elementFromPoint(at.x,at.y)!==canvas)return;
  const a=a6State();
  if(!a||a.stale||a.index!==-1||!a.ticket||a.ticket!==a.choice||a.ticket!==a.survey.primary||!ferrurePreviewValid||!a6Usable(a.ticket)||a6Aid.current(s,session,allowCrate,a.intent)!==a.ticket)return;
  const p=scene.aim(at.x,at.y,false),camera=scene.constructionAssistViewStamp(s);
  if(!p||!camera)return;
  const raw=furnitureLiaison(mode)?{x:p.x,z:p.z}:{x:Math.round(p.x),z:Math.round(p.z)};
  if(raw.x!==a.intent.raw.x||raw.z!==a.intent.raw.z)return;
  return {s,scope:session,ticket:a.ticket,intent:a.intent,crate:allowCrate,camera,at};
}
// New player input invalidates the short click reservation before any handler
// can change a plan, camera or owner. The original trusted canvas click follows
// the pointer release synchronously and is not a second action. Only a real
// primary press originating on the canvas can schedule a delayed placement.
function matchingPrimaryPress(e:PointerEvent,p=ordinaryPrimaryPress){return !!p&&e.isTrusted&&e.isPrimary&&e.pointerType==='mouse'&&e.pointerId===p.id&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<8;}
for(const name of ['pointerdown','pointercancel','lostpointercapture','keydown','wheel','resize','pagehide'] as const)
  window.addEventListener(name,clearOrdinaryPrimaryClick,true);
// A genuine canvas press can move focus from a plan button to the scene.
// Only losing the document/window focus cancels that press, not child blur.
window.addEventListener('blur',e=>{if(e.target===window||!document.hasFocus())clearOrdinaryPrimaryClick();},true);
window.addEventListener('pointermove',e=>{ordinaryPrimaryClick.clear();if(!matchingPrimaryPress(e))ordinaryPrimaryPress=undefined;},true);
window.addEventListener('pointerup',e=>{ordinaryPrimaryClick.clear();if(e.target!==canvas||e.button!==0||!matchingPrimaryPress(e))ordinaryPrimaryPress=undefined;},true);
window.addEventListener('click',e=>{if(e.target!==canvas||!e.isTrusted)clearOrdinaryPrimaryClick();},true);
document.addEventListener('visibilitychange',clearOrdinaryPrimaryClick,true);
const stopBuildTap=bindBuildTap(canvas,()=>buildActive()&&!blocked()&&!catalogueBrowsing(),aimBuild);
const stopSeriesMouseTap=bindBuildTap(canvas,()=>manualContextValid()||deckSeries.active()&&seriesContextValid(),aimBuild,e=>e.pointerType==='mouse'&&e.button===0);
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')seriesPressGuard.down(e.pointerId,deckSeries.active()||manualActive);
  if(e.isTrusted&&e.isPrimary&&e.pointerType==='mouse'&&e.button===0&&mode&&buildActive()&&!blocked()&&!document.hidden&&!catalogueBrowsing()&&!manualActive&&!deckSeries.active()&&!movingId&&!j2Mode&&!isFloorMode()){
    const camera=scene.constructionAssistViewStamp(s);
    if(camera)ordinaryPrimaryPress={id:e.pointerId,x:e.clientX,y:e.clientY,state:s,scope:session,kind:mode,context:constructionAssistanceContext(s),camera};
  }
});
for(const event of ['pointercancel','lostpointercapture'] as const)canvas.addEventListener(event,e=>{if(e.pointerType==='mouse')seriesPressGuard.cancel(e.pointerId);});
canvas.addEventListener('pointermove',e=>{
  if(manualActive||deckSeries.active()||!buildActive()||blocked()||e.pointerType==='touch'||isFloorMode()||j2Mode==='extension')return;
  const aimed=aimBuild(e.clientX,e.clientY);
  // A genuinely admitted, valid mouse construction aim is quiet activity,
  // not a press. blocked() also checks the live borrowed owner and its ACK.
  // The existing first-overdue deadline is never restarted by this hint.
  if(aimed&&identifiedBorrow&&e.isTrusted&&e.isPrimary&&e.pointerType==='mouse'&&e.buttons===0&&e.target===canvas&&document.elementFromPoint(e.clientX,e.clientY)===canvas&&
    mode&&!movingId&&!manualActive&&!deckSeries.active()&&!j2Mode&&!isFloorMode()&&!construction.hidden&&!catalogueBrowsing()&&s.cameraMode==='construction'&&!document.hidden&&!blocked()&&
    $('build-placement-status').dataset.valid==='true'&&!$<HTMLButtonElement>('place').disabled&&buildModelStatus(mode,getPlace())==='blender'){
    passiveUiActivity.observe('pointermove',e.pointerId,true,performance.now());
  }
});
canvas.addEventListener('pointerup',e=>{
  const press=ordinaryPrimaryPress;ordinaryPrimaryPress=undefined;
  if(e.pointerType==='mouse'&&seriesPressGuard.blocksRelease(e.pointerId))return;
  if(manualActive||deckSeries.active()||!buildActive()||blocked()||e.pointerType==='touch')return;
  if(aimBuild(e.clientX,e.clientY)&&e.pointerType==='mouse'&&e.button===0&&!isFloorMode()&&!movingId&&!j2Mode){
    const click=press&&matchingPrimaryPress(e,press)&&press.state===s&&press.scope===session&&press.kind===mode&&press.context===constructionAssistanceContext(s)?ordinaryPrimaryClickFacts({x:e.clientX,y:e.clientY}):undefined;
    // Already drawn tickets still pay immediately. A fresh, valid primary
    // mouse click can wait only for its next real frame, never an invisible
    // model, a second frame, an alternate anchor or a changed quote.
    if(click&&click.camera===press?.camera&&!scene.constructionAssistReady(s,click.ticket)&&ordinaryPrimaryClick.reserve(click))return;
    applyBuild();
  }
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
async function identifiedTitleEntry(fresh:boolean){
  if(!identifiedAdmission||started||identifiedTitleBusy||identifiedPageInvalid||alpineTitleLock||identifiedTitleUi.busy()||$<HTMLDialogElement>('carnets').open||identifiedAlpineApp?.blocksOrdinary()||!heroReady())return;
  const seed=chosenSeed(),displayed=identifiedReadyRow;
  if(fresh&&seed===null){feedback('Choisis un nombre entier de 0 à 4 294 967 295.',false);return;}
  if(!fresh&&!displayed)return;
  sounds.unlock();identifiedTitleBusy=true;const epoch=++identifiedTitleEpoch;++identifiedReadEpoch;
  const current=()=>identifiedTitleEpoch===epoch&&!identifiedPageInvalid&&!started&&!alpineTitleLock&&!identifiedAlpineApp?.blocksOrdinary();
  let r:QualifiedOrdinary|null=null,taken=false,showMenu=false;
  try{
    let target=displayed;
    if(fresh){const rows=await readIdentifiedMenu(identifiedAdmission,windowEntryOptions(),j6FeatureEnabled);if(!current())return;target=rows.kind==='rows'?(rows.freeTargets[0]??null):null;}
    if(!target||!isCurrentOrdinaryMenuObservation(identifiedAdmission,target.observation)){showMenu=true;return;}
    const ticket=fresh?identifiedAdmission.prepareFresh(target.observation,seed!):identifiedAdmission.prepareResume(target.observation);
    if(!ticket){showMenu=true;return;}
    const result=await identifiedAdmission.confirm(ticket,true);
    if(result.kind==='qualified'){r=result;if(current()&&acceptIdentified(r,current,()=>{if(!current())return false;taken=true;return true;})){feedback(fresh?'La nuit sera froide. Un feu à l’abri aide à tenir. Une hache peut faciliter la récolte.':'Partie reprise, au moment exact de la sauvegarde.',true,true);return;}}
    if(current()){feedback(result.kind==='recovery'?'Enregistrement incertain. Vérifie les copies avant toute reprise.':'Carnet non disponible pour la reprise. Vérifie-le depuis le titre.',false);showMenu=true;}
  }catch{if(current()){feedback('Carnet non vérifié. Réobserve les copies au titre.',false);showMenu=true;}}finally{
    if(r&&!taken){r.subject.lease.retire();await r.subject.lease.releaseAfterRetire();}
    identifiedTitleBusy=false;if(!started&&!identifiedPageInvalid){showSave();if(showMenu)openCarnets(true);}
  }
}
$('start').addEventListener('click',()=>{
  if(identifiedAdventureLab){void identifiedTitleEntry(true);return;}
  if(borrowedOrdinary||transferGate.locked())return;
  sounds.unlock();
  const seed=chosenSeed();
  if(seed===null){feedback('Choisis un nombre entier de 0 à 4 294 967 295.',false);return;}
  const free=ids.find(id=>!occupied(id));
  if(!free){openCarnets(true);return;}
  slot=slots.value=free;
  if(begin(seed===postcard.seed?postcard:newWorld(seed)))feedback('La nuit sera froide. Un feu à l’abri aide à tenir. Une hache peut faciliter la récolte.');
});
$('continue').addEventListener('click',()=>{if(identifiedAdventureLab){const a=identifiedReadyAlpine;if(a&&identifiedAlpineApp&&!identifiedTitleUi.busy()){sounds.unlock();clearIdentifiedTitleChoice();if(!identifiedAlpineApp.titleCatalogue.resume(a,'title'))showSave();}else void identifiedTitleEntry(false);return;}if(borrowedOrdinary||transferGate.locked())return;sounds.unlock();const old=getEntry();if(old?.state){if(begin(old.state,old.bytes,old.session,old.canRotate))feedback('Partie reprise, au moment exact de la sauvegarde.',true,true);}else if(old?.future||old?.divergent){showSave();openCarnets();}});
stopNativeTouchActions.push(bindTouchAction($<HTMLButtonElement>('pause'),pause));
stopNativeTouchActions.push(bindTouchAction($<HTMLButtonElement>('resume'),pause));
$('return-title').addEventListener('click',()=>{
  if(identifiedAdventureLab){if(identifiedBorrow)void closeIdentifiedBorrowToTitle();else void closeIdentifiedToTitle();return;}
  if(borrowedOrdinary){void closeBorrowedToTitle();return;}
  if(!started||menu.hidden||!canLeaveSlot())return;
  localSupplyUI.clear();sawmillUI.clear();started=false;transferGate.ownerChanged();boatResumeOwed=false;boatSavePending=false;$('canot-loading-notice').hidden=true;closeSurvey();cancelBuild();lockControls();
  menu.hidden=true;intro.hidden=false;document.body.classList.remove('in-game');
  marker.hidden=true;note.hidden=true;pauseNote.hidden=true;introNote.hidden=true;noteTime=0;
  sounds.update({wet:false,night:false,paused:true,shore:0},0);
  postcard=newWorld(chosenSeed()??seedDefault);s=postcard;setOutline();showSave();
  $('manage-saves').focus({preventScroll:true});
});
$('save').addEventListener('click',()=>save(true));
stopNativeTouchActions.push(bindTouchAction($<HTMLButtonElement>('gather'),action));
stopNativeTouchActions.push(bindTouchAction(quaySail,()=>{
  if(quaySail.hidden||blocked()||buildActive()||!sailclothNearby(s)||footInteraction(s).kind!=='boat')return;
  openSailcloth(quaySail);
}));
stopNativeTouchActions.push(bindTouchAction(quayLift,()=>{
  if(quayLift.hidden||blocked()||buildActive()||!canLiftQuayCounterweight(s))return;
  performCarrelet('lift');
}));
function strike(){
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
let campFilter:CampFilter='all';
const benchOnShore=()=>benchOnCurrentShore(s);
function benchBagShortfall(){
  const short={...costs.etabli};
  for(const key of crateResources)short[key]=Math.max(0,short[key]-s.bag[key]);
  return costText(short);
}
benchPlan.onclick=()=>{
  if(!book.open||category!==1||benchOnShore()||atSea(s))return;
  book.close();
  prepareBuild('etabli');
  if(mode==='etabli'){const focus=compactPortrait.matches?$('change-build-plan'):construction.querySelector<HTMLButtonElement>('[data-build="etabli"]');focus?.focus({preventScroll:true});}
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
function floorModelDetail(visual:ReturnType<typeof scene.floorVisual>){
 return visual==='porteur'||visual==='sol'?'Modèle Blender prêt.':visual==='provisoire'?'Ancien modèle Blender provisoire.':'Modèle Blender indisponible ou en chargement.';
}
function refreshFloorBook(){
  if(!book.open||category!==3)return;
  for(const label of book.querySelectorAll<HTMLElement>('[data-floor-bearing-visual]')){
    const id=label.dataset.floorBearingVisual!,b=s.buildings.find(o=>o.id===id&&o.kind==='caillebotis'&&o.angleSol===undefined);
    if(!b)continue;
    const visual=scene.floorVisual(s,id);
    label.dataset.visual=visual;label.textContent=floorVisualLabel(!!b.floorBearing,visual);const model=label.parentElement?.querySelector<HTMLElement>('[data-floor-model-detail]');if(model)model.textContent=floorModelDetail(visual);
    const retry=label.parentElement?.querySelector<HTMLButtonElement>('[data-floor-bearing-retry]');
    if(retry)retry.hidden=visual!=='aucun'&&visual!=='provisoire';
  }
}
function reflectMoveReason(button:HTMLButtonElement,reason:string){
 button.title=reason;
 const id='move-reason-'+button.dataset.moveBuilding;
 let line=button.parentElement?.querySelector<HTMLElement>('#'+id);
 if(!line){line=document.createElement('p');line.id=id;line.className='move-reason';button.after(line);}
 if(line.textContent!==reason)line.textContent=reason;
 line.hidden=!reason;
 button.setAttribute('aria-describedby',id);
}
function refreshStationBook(){
  if(!book.open)return;
  sawmillUI.check();
  for(const button of book.querySelectorAll<HTMLButtonElement>('[data-move-building]')){
    const id=button.dataset.moveBuilding!,b=s.buildings.find(x=>x.id===id);
    if(b?.kind==='casier'){
      const eligibility=buildingMoveEligibility(s,id);button.disabled=!eligibility.ok||buildModelStatus('casier')!=='blender'||!scene.crateMoveSourceReady(s,id);
      reflectMoveReason(button,button.disabled?(eligibility.ok?'Casier 3D indisponible ou en chargement.':eligibility.why):'');continue;
    }
    if(b?.kind!=='scierie'&&b?.kind!=='etabli')continue;
    const eligibility=buildingMoveEligibility(s,id);button.disabled=!eligibility.ok||buildModelStatus(b.kind,undefined,id)!=='blender'||b.kind==='scierie'&&!scene.sawmillMoveSourceReady(s,id);
    reflectMoveReason(button,button.disabled?(eligibility.ok?(b.kind==='scierie'?'Scierie 3D indisponible ou en chargement.':'Établi 3D indisponible ou en chargement.'):eligibility.why):'');
  }
  for(const button of book.querySelectorAll<HTMLButtonElement>('[data-station-upgrade-action]')){
    const reason=stationPurchaseReason(button.dataset.stationUpgradeAction!,button.dataset.stationOwner);
    button.disabled=button.dataset.stationNativeDisabled==='oui'||!!reason;
    button.textContent=button.dataset.stationLabel+(reason?' · '+reason:'');
  }
  for(const label of book.querySelectorAll<HTMLElement>('[data-station-visual]')){
    const id=label.dataset.stationVisual!,b=s.buildings.find(b=>b.id===id);if(!b)continue;
    const up=!!(b.braced||b.improved||benchPhysicalII(s,b)),visual=scene.stationVisual(s,id);
    label.textContent=stationVisualLabel(up,visual);label.dataset.visual=visual;const effect=label.closest('.camp-card')?.querySelector<HTMLElement>('[data-station-effect]');if(effect)effect.textContent=stationEffect(s,b);
    const retry=label.closest('.camp-card')?.querySelector<HTMLButtonElement>('[data-station-retry]');
    if(retry)retry.hidden=visual!=='aucun'&&!visual.startsWith('provisoire')&&canvas.dataset.stationUpgrades!=='indisponible'&&!(b.kind==='mur'&&canvas.dataset.constructionBois==='indisponible')&&!(b.kind==='etabli'&&canvas.dataset.ateliers==='indisponible');
  }
}
let windowUpgradeId:string|null=null;
const windowPreviewImages=[new URL('../art/paroi-fenetre-ii/studio-ouvert-oblique.jpg',import.meta.url).href,new URL('../art/paroi-fenetre-ii/studio-ferme-oblique.jpg',import.meta.url).href];
function clearWindowUpgrade(){windowUpgradeId=null;scene.clearWindowIIUpgrade();}
function refreshWindowUpgradeUI(){
  if(!book.open||category!==3)return;
  for(const panel of book.querySelectorAll<HTMLElement>('[data-window-upgrade-panel]')){
    const id=panel.dataset.windowUpgradePanel!,selected=id===windowUpgradeId;
    panel.hidden=!selected;if(!selected)continue;
    const why=windowShuttersUpgradeBlocker(s,id),status=canvas.dataset.fenetreII;
    const staged=!why&&status==='blender'&&scene.stageWindowIIUpgrade(s,id);
    const message=panel.querySelector<HTMLElement>('[data-window-upgrade-status]')!;
    message.textContent=why??(staged?'Vrai modèle II et pose exacte prêts. Aucun matériau débité.':status==='indisponible'?'Mur à fenêtre II : modèle indisponible. Aucun matériau débité.':'Mur à fenêtre II : attends le vrai modèle et la pose exacte.');
    panel.dataset.state=staged?'valide':status??'attente';
    panel.querySelector<HTMLButtonElement>('[data-window-upgrade-confirm]')!.disabled=!staged;
    panel.querySelector<HTMLButtonElement>('[data-window-upgrade-retry]')!.hidden=status!=='indisponible';
  }
}
function appendCrateMoveButton(card:HTMLElement,b:State['buildings'][number]){
  const eligibility=buildingMoveEligibility(s,b.id),move=document.createElement('button');
  move.type='button';move.dataset.moveBuilding=b.id;move.textContent='Déplacer / pivoter · 0 matériau';
  move.disabled=!eligibility.ok||buildModelStatus('casier')!=='blender'||!scene.crateMoveSourceReady(s,b.id);

  move.onclick=()=>{if(!book.open||session.excursion||!s.buildings.includes(b)||!buildingMoveEligibility(s,b.id).ok||buildModelStatus('casier')!=='blender'||!scene.crateMoveSourceReady(s,b.id))return;book.close();prepareMove(b.id);};
  const detail=document.createElement('p');detail.textContent=eligibility.ok?'Stock conservé, même chargé. Sol du Rivage.':eligibility.why;
  card.append(move,detail);reflectMoveReason(move,move.disabled?(eligibility.ok?'Casier 3D indisponible ou en chargement.':eligibility.why):'');
}
function drawCamp(list:HTMLElement,focus?:CampFocus){
  let nextFocus:HTMLElement|undefined;
  const nearby=s.buildings.filter(b=>legacyBuildingShore(b)===s.region).sort((a,b)=>dist(a,s.player)-dist(b,s.player));
  const kits=s.region==='home'?s.j2?.kits??[]:[];
  const filters=campFilterOptions([...nearby.map(b=>b.kind),...kits.map(()=>'pilotis' as const)],campFilter);
  if(filters.length){
    const group=document.createElement('label'),select=document.createElement('select');group.className='camp-filter';select.id='camp-filter';group.textContent='Filtrer les ouvrages';
    for(const choice of filters){const option=document.createElement('option');option.value=choice.id;option.textContent=choice.label;select.append(option);}
    select.value=campFilter;select.onchange=()=>{
      const choice=filters.find(o=>o.id===select.value);if(!choice||!book.open||category!==3)return;
      clearWindowUpgrade();campFilter=choice.id;drawBook();list.scrollTop=0;
      (list.querySelector<HTMLSelectElement>('#camp-filter')??tabs[3]).focus({preventScroll:true});
    };group.append(select);list.append(group);
  }
  if(!nearby.length&&!kits.length&&campFilter==='all')list.append('Rien de construit sur cette rive. Construis un potager pour cultiver des baies ou du lin, ou une scierie pour débiter du bois.');
  if(filters.find(o=>o.id===campFilter)?.count===0){const empty=document.createElement('p');empty.className='camp-filter-empty';empty.textContent='Aucun ouvrage de cette famille sur cette rive.';list.append(empty);}
  for(const b of nearby){
    if(!campFilterMatches(campFilter,b.kind))continue;
    const card=document.createElement('article'),title=document.createElement('strong');
    card.className='camp-card';card.dataset.campOwner=b.id;
    const samePost=focus?.id===b.id;
    if(samePost){title.tabIndex=-1;nextFocus=title;}
    const distance=dist(b,s.player),close=distance<=3.5;
    const cratePartition=close&&b.kind==='casier'?cratePartitionReason(s,b):'';
    const stationPartition=close?stationPartitionReason(s,b):'';
    const square=b.kind==='caillebotis'&&b.angleSol===undefined;
    const deck=b.kind==='caillebotis'&&b.angleSol!==undefined?deckIdentity(b.angleSol):null;
    title.textContent=(square?floorCampTitle(!!b.floorBearing):deck?.name??(b.kind==='fenetre'&&b.windowShutters!==undefined?'Mur à fenêtre II':buildingNames[b.kind]+(b.improved||b.braced||benchPhysicalII(s,b)?' II':'')))+' n° '+b.id.slice(5);
    title.prepend(planIcon(square?floorCampIcon(!!b.floorBearing):deck?.icon??(b.kind==='fenetre'&&b.windowShutters!==undefined?'fenetre2':b.kind==='mur'&&b.braced?'mur2':benchPhysicalII(s,b)?'etabli2':
      b.kind==='jardin'&&b.improved?'jardin2':b.kind==='scierie'&&b.improved?'scierie2':b.kind==='porte'?doorCampIdentity(b).icon:b.kind)));
    const range=document.createElement('span');
    range.textContent=distance.toFixed(1).replace('.',',')+' m';
    title.append(range);
    card.append(title);
    if(stationPartition){const reason=document.createElement('p');reason.textContent=stationPartition;card.append(reason);}
    if(b.kind==='porte'){const state=document.createElement('p');state.dataset.doorState=b.id;state.textContent=doorCampIdentity(b).label;card.append(state);}
    if(['mur','etabli','scierie','jardin'].includes(b.kind)){
      const up=!!(b.braced||b.improved||benchPhysicalII(s,b)),visual=scene.stationVisual(s,b.id);
      const effect=document.createElement('p');effect.dataset.stationEffect=b.id;effect.textContent=stationEffect(s,b);card.append(effect);const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Détails du modèle';details.append(summary);const label=document.createElement('p');label.dataset.stationVisual=b.id;label.dataset.visual=visual;label.textContent=stationVisualLabel(up,visual);details.append(label);card.append(details);
      const retry=document.createElement('button');retry.type='button';retry.dataset.stationRetry=b.id;retry.textContent='Recharger ce bâti 3D';retry.hidden=visual!=='aucun'&&!visual.startsWith('provisoire')&&canvas.dataset.stationUpgrades!=='indisponible'&&!(b.kind==='mur'&&canvas.dataset.constructionBois==='indisponible')&&!(b.kind==='etabli'&&canvas.dataset.ateliers==='indisponible');
      retry.onclick=()=>{if(book.open&&!session.excursion&&s.buildings.includes(b)){scene.retryStationModels(s,b.id);refreshStationBook();}};card.append(retry);
    }
    if(b.support){const info=document.createElement('p');info.textContent='Sur caillebotis n° '+b.support.floors[0].slice(5);card.append(info);}
    const dependents=b.floorBearing?supportDependents(b.id,s.buildings):[];
    const occupiedFloor=!!b.floorBearing&&floorContains(b,s.player);
    if(b.kind==='caillebotis'&&b.angleSol===undefined){
      const visual=scene.floorVisual(s,b.id),label=document.createElement('p');
      label.dataset.floorBearingVisual=b.id;label.dataset.visual=visual;label.textContent=floorVisualLabel(!!b.floorBearing,visual);card.append(label);
      const technical=document.createElement('details'),summary=document.createElement('summary'),model=document.createElement('p');summary.textContent='Détails du modèle';model.dataset.floorModelDetail='';model.textContent=floorModelDetail(visual);technical.append(summary,model);card.append(technical);
      const retry=document.createElement('button');retry.type='button';retry.dataset.floorBearingRetry=b.id;
      retry.textContent=b.floorBearing?'Recharger le porteur 3D':'Recharger ce caillebotis 3D';retry.hidden=visual!=='aucun'&&visual!=='provisoire';
      retry.onclick=()=>{if(book.open&&!session.excursion&&s.buildings.includes(b)){scene.retryFloorModel(s,b.id);refreshFloorBook();}};card.append(retry);
      const info=document.createElement('p');info.textContent=b.floorBearing?'Plancher porteur'+(dependents.length?' · Casier n° '+dependents.map(id=>id.slice(5)).join(', ')+' repose ici.':''):'Caillebotis au sol · activation facultative.';card.append(info);
      if(occupiedFloor){const hint=document.createElement('p');hint.textContent='Quitte le plancher avant de le démonter ou le déclasser.';card.append(hint);}
      if(close){const toggle=document.createElement('button');toggle.type='button';toggle.textContent=b.floorBearing?'Déclasser le plancher':'Activer comme plancher porteur';toggle.disabled=!!dependents.length||occupiedFloor||canvas.dataset.ateliers!=='blender';toggle.onclick=()=>{if(!b.floorBearing&&cableBuildBlocked(s,cableAssetsReady(),'caillebotis',b)){$('book-note').textContent=cableModelMessage();return;}const r=setFloorBearing(s,b.id,!b.floorBearing);outcome(r,'outil');drawBook();$('book-note').textContent=r.why;};card.append(toggle);}
    }
    if(b.kind==='fenetre'){
      const description=document.createElement('p');
      description.textContent=b.windowShutters==='closed'?'Volets fermés · coupe-vent du Goulet selon la position, sans protection de combat.':
        b.windowShutters==='open'?'Volets ouverts · pas de pare-vent.':'Baie ouverte · ne se traverse pas. Amélioration facultative : deux volets, vent du Goulet uniquement.';
      card.append(description);
      if(close&&b.windowShutters===undefined){
        const preview=document.createElement('button'),why=windowShuttersUpgradeBlocker(s,b.id);
        preview.type='button';preview.dataset.windowUpgradePreview=b.id;preview.textContent='Prévisualiser Mur à fenêtre II · 2 planches + 1 corde'+(why?' · '+why:'');
        preview.disabled=!!why;card.append(preview);
        const panel=document.createElement('section');panel.className='window-upgrade-panel';panel.dataset.windowUpgradePanel=b.id;panel.hidden=windowUpgradeId!==b.id;
        const illustrations=document.createElement('div');illustrations.className='window-upgrade-images';
        for(const [i,label] of ['Volets ouverts','Volets fermés'].entries()){
          const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');
          img.src=windowPreviewImages[i];img.loading='lazy';img.alt='Aperçu studio du vrai modèle II, '+label.toLowerCase();caption.textContent=label;figure.append(img,caption);illustrations.append(figure);
        }
        panel.append(illustrations);
        const detail=document.createElement('p');detail.textContent='Aperçus studio · pas un ouvrage posé. Le vrai modèle doit être prêt avant paiement.';
        const status=document.createElement('p');status.dataset.windowUpgradeStatus='';status.setAttribute('aria-live','polite');
        const retry=document.createElement('button');retry.type='button';retry.dataset.windowUpgradeRetry=b.id;retry.textContent='Réessayer le modèle II';retry.hidden=true;
        const confirm=document.createElement('button');confirm.type='button';confirm.dataset.windowUpgradeConfirm=b.id;confirm.textContent='Confirmer l’amélioration · 2 planches + 1 corde';confirm.disabled=true;
        panel.append(detail,status,retry,confirm);card.append(panel);
        preview.onclick=()=>{
          if(!book.open||session.excursion||windowShuttersUpgradeBlocker(s,b.id))return;
          clearWindowUpgrade();windowUpgradeId=b.id;panel.hidden=false;scene.requestFenetreII();refreshWindowUpgradeUI();
        };
        retry.onclick=()=>{if(book.open&&windowUpgradeId===b.id){scene.requestFenetreII(true);refreshWindowUpgradeUI();}};
        confirm.onclick=()=>{
          if(!book.open||session.excursion||windowUpgradeId!==b.id||windowShuttersUpgradeBlocker(s,b.id)||
            fenetreBlocked()||!scene.windowIIUpgradeReady(s,b.id)){status.textContent='Attends le vrai modèle et la pose exacte. Aucun matériau débité.';return;}
          const result=manageClochesSession(session,b.id,'upgrade-window',canvas.dataset.auvent==='blender');
          if(result.ok){scene.presentFenetre(s);clearWindowUpgrade();scene.gesture(s,'build',b);}
          outcome(result,'outil');
          if(result.ok&&fenetreBlocked()){book.close();guardLisiere();return;}
          drawBook();$('book-note').textContent=result.why;
        };
      }
    }
    if(b.kind==='mur'&&ferrureWallIds(session).includes(b.id)){
      const badge=document.createElement('span');badge.className='ferrure-badge';
      badge.append(planIcon('sabots'),'Ferré');card.append(badge);
    }
    list.append(card);
    function button(label:string,action:CampAction,disabled=false){
      const btn=document.createElement('button');
      disabled=disabled||!!stationPartition;
      const upgrade=action==='brace'||action==='improve';
      const upgradeReason=upgrade?stationPurchaseReason(action,b.id):'';
      if(upgrade){btn.dataset.stationUpgradeAction=action;btn.dataset.stationOwner=b.id;btn.dataset.stationNativeDisabled=disabled?'oui':'non';btn.dataset.stationLabel=label;}
      btn.textContent=label+(upgradeReason?' · '+upgradeReason:'');btn.disabled=disabled||!!upgradeReason;
      if(samePost&&!btn.disabled&&(focus?.action===action||(focus?.action==='sciage'&&action==='sciage-casier'))){
        nextFocus=btn;
        btn.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault();});
      }
      const originalBatch=b.batch;
      btn.onclick=e=>{
        if(action==='collect-restart'||action==='cancel-production'){if(!book.open||!s.buildings.includes(b)||b.batch!==originalBatch)return;}
        if(action==='cancel-production'&&!btn.dataset.confirm){btn.dataset.confirm='yes';btn.textContent='Confirmer abandon · '+current?.recipe.amount+' '+(current?.recipe.output==='planche'?'planches':current?.recipe.output)+' perdues · aucun remboursement';return;}
        if(action==='remove'&&!btn.dataset.confirm){
          btn.dataset.confirm='yes';
          const materials=salvageText(s,b),metal=ferrureWallIds(session).includes(b.id);
          btn.textContent=(materials?'Confirmer · '+materials+' rendus':'Confirmer · aucun matériau rendu')+(metal?' + paire de sabots':'');
          return;
        }
        const keep=action==='collect'&&e.detail===0&&document.activeElement===btn;
        const reason=upgrade?(!book.open||!s.buildings.includes(b)?'Ouvrage sélectionné périmé.':stationPurchaseReason(action,b.id)):'';
        if(reason){$('book-note').textContent=reason;return;}
        if(action==='brace'&&canvas.dataset.constructionBois!=='blender'){
          $('book-note').textContent=constructionUnavailable();return;
        }
        if(b.kind==='fenetre'&&b.windowShutters!==undefined&&(!book.open||session.excursion||fenetreBlocked()||!scene.windowIIOwnedReady(s,b.id))){
          $('book-note').textContent='Mur à fenêtre II : attends le montage réel.';return;
        }
        const result=manageClochesSession(session,b.id,action,canvas.dataset.auvent==='blender',action==='cancel-production'||action==='collect-restart'?originalBatch:undefined);
        if(result.ok)scene.gesture(s,action==='collect'||action==='collect-restart'?'pickup':'build',b);
        outcome(result,'outil');
        if(result.ok&&b.kind==='fenetre'&&b.windowShutters!==undefined&&fenetreBlocked()){book.close();guardLisiere();return;}
        const following=result.ok?current?.recipe.job:action;
        drawBook(keep&&following?{id:b.id,action:following}:undefined);
        $('book-note').textContent=result.why;
      };
      card.append(btn);
    }
    if(b.kind==='casier'){
      const total=crateTotal(b.crate), description=document.createElement('p');
      description.className='crate-stock';
      description.textContent=total+' / '+CRATE_LIMIT+' matériaux gardés'+(close?(cratePartition?' · '+cratePartition:''):' · rapproche-toi pour y accéder.');
      card.append(description);
      if(close){
        if(total>1){
          const take=document.createElement('button');
          take.type='button';take.id=b.id+'-crate-all';take.className='crate-all';
          take.textContent='Tout récupérer · '+total;take.disabled=!!cratePartition;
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
            btn.disabled=!!cratePartition||(direction==='deposit'?(total>=CRATE_LIMIT||s.bag[k]<1):count<1);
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
        const grouped=document.createElement('div');grouped.className='crate-bulk';
        for(const k of crateResources)for(const direction of ['deposit','withdraw'] as const){const n=direction==='deposit'?Math.min(CRATE_LIMIT-total,s.bag[k]):Math.min(b.crate?.[k]??0,1_000_000-s.bag[k]);if(n<2)continue;const btn=document.createElement('button');btn.type='button';btn.textContent=(direction==='deposit'?'Déposer ':'Retirer ')+materialQuantity(k,n);btn.dataset.crateBulk=k+'-'+direction;btn.disabled=!!cratePartition;btn.onclick=()=>{if(!book.open||!s.buildings.includes(b))return;const result=transferCrate(s,b.id,k,direction,n);if(result.ok)scene.gesture(s,'pickup',b);outcome(result,'outil');drawBook();$('book-note').textContent=result.why;(document.getElementById(b.id+'-'+k+'-'+direction)??$('close-book')).focus({preventScroll:true});};grouped.append(btn);}
        card.append(grouped);
        appendCrateMoveButton(card,b);
        if(total){
          const note=document.createElement('p');note.textContent='Vide le casier avant de le démonter.';card.append(note);
          continue;
        }
      }
    }
    const current=production(b,s.t);
    if(current){
      const {remaining,progress,recipe}=current;
      if(b.kind==='scierie'){const state=document.createElement('p');state.textContent=remaining?'3 planches · encore '+Math.ceil(remaining)+' s de jeu':'3 planches prêtes';card.append(state);}
      if(b.batch?.covered===true){const info=document.createElement('p');info.textContent='Lot commencé sous auvent · durée −10% verrouillée, même si l’auvent est retiré.';card.append(info);}
      const meter=document.createElement('progress');
      meter.value=progress;meter.max=1;card.append(meter);
      button(recipe.name+' · '+(remaining?Math.ceil(remaining)+' s':close?'Récupérer ×'+recipe.amount:'Prêt à récupérer'), 'collect',!close||remaining>0);
      if(close){if(!remaining){if(b.kind==='scierie')sawmillUI.attach(card,s,b,'collect-restart');else{const room=recipe.output==='planche'?99-stock(s).planche:1_000_000-s.bag[recipe.output];button('Retirer puis relancer depuis le sac · '+materialQuantity(recipe.input,recipe.cost),'collect-restart',room<recipe.amount||s.bag[recipe.input]+(recipe.input===recipe.output?recipe.amount:0)<recipe.cost);}}
        button('Abandonner le lot · '+materialQuantity(recipe.output,recipe.amount)+(recipe.amount>1?' perdues':' perdue'),'cancel-production');}
    }else if(close){
      if(b.kind==='fenetre'&&b.windowShutters!==undefined){
        const why=paroiActionReason(s,b);if(why){const info=document.createElement('p');info.textContent=why;card.append(info);}
        button(b.windowShutters==='open'?'Fermer les volets':'Ouvrir les volets',b.windowShutters==='open'?'close-window':'open-window',!!why||!scene.windowIIOwnedReady(s,b.id));
      }
      if(b.kind==='mur'&&!b.braced){
        const why=wallBraceBlocker(s,b.id);
        const info=document.createElement('p');
        info.textContent='Mur II : repousse les charges interceptées du Fend-Sel.'+(why?' '+why:'');
        card.append(info);
        button('Renforcer · 2 planches + 1 corde','brace',!!why);
        if(murComparisonEligible(s,b))appendMurComparison(card,b,()=>book.open&&!session.excursion&&murComparisonEligible(s,b));
      }
      const options=jobs.filter(j=>j.kind===b.kind);
      for(const j of options){
        if(j.job==='sciage'){sawmillUI.attach(card,s,b,'launch');continue;}
        const duration=nextProductionDuration(s,b,j.job)??j.seconds/(b.improved?2:1);
        const batchLabel=materialQuantity(j.input,j.cost)+' → '+materialQuantity(j.output,j.amount)+' · '+Math.ceil(duration)+' s';
        button(batchLabel,j.job,s.bag[j.input]<j.cost);
      }
      if(options.length&&!b.improved){
        button('Vitesse ×2 · 2 planches + 1 corde','improve',stock(s).planche<2||stock(s).corde<1);
        if(productionComparisonEligible(s,b))appendProductionComparison(card,b,()=>book.open&&!session.excursion&&productionComparisonEligible(s,b));
      }
      if(b.kind==='etabli'||b.kind==='scierie'){
        const eligibility=buildingMoveEligibility(s,b.id),move=document.createElement('button');
        move.type='button';move.dataset.moveBuilding=b.id;move.textContent='Déplacer / pivoter · 0 matériau';
        move.disabled=!eligibility.ok||buildModelStatus(b.kind,undefined,b.id)!=='blender'||b.kind==='scierie'&&!scene.sawmillMoveSourceReady(s,b.id);
        move.onclick=()=>{if(!book.open||session.excursion||!buildingMoveEligibility(s,b.id).ok||buildModelStatus(b.kind,undefined,b.id)!=='blender'||b.kind==='scierie'&&!scene.sawmillMoveSourceReady(s,b.id))return;book.close();prepareMove(b.id);};
        card.append(move);reflectMoveReason(move,move.disabled?(eligibility.ok?(b.kind==='scierie'?'Scierie 3D indisponible ou en chargement.':'Établi 3D indisponible ou en chargement.'):eligibility.why):'');
      }
      const recycle=document.createElement('details'),label=document.createElement('summary');
      label.textContent='Démontage';recycle.append(label);card.append(recycle);
      const materials=salvageText(s,b),removePartition=paroiActionReason(s,b);
      if(removePartition){const reason=document.createElement('p');reason.textContent=removePartition;recycle.append(reason);}
      button(materials?'Démonter · récupérer '+materials:'Démonter · aucun matériau rendu','remove',!!dependents.length||occupiedFloor||!!cratePartition||!!removePartition);
      recycle.append(card.lastElementChild!);
    }
  }
  if(campFilterMatches(campFilter,'pilotis'))for(const k of kits){
    const card=document.createElement('article'),title=document.createElement('strong'),info=document.createElement('p'),distance=dist(k,s.player);
    const identity=j2CampIdentity(k);
    card.className='camp-card';title.append(planIcon(identity.icon),identity.title);
    const range=document.createElement('span');range.textContent=distance.toFixed(1).replace('.',',')+' m';title.append(range);
    info.textContent=identity.detail;card.append(title,info);list.append(card);
    if(distance>3.5)continue;
    if(!k.ramp){
      const ramp=document.createElement('button');ramp.type='button';ramp.textContent='Relier une rampe · '+j2CostText('ramp');
      ramp.onclick=()=>{if(!book.open||session.excursion)return;book.close();prepareBuild();prepareJ2('ramp',k.id);};
      card.append(ramp);
    }
    if(k.ramp&&!k.extension){
      if(j3Candidates(s,!!session.excursion).some(o=>o.id===k.id)){
        const ext=document.createElement('button');ext.type='button';ext.textContent='Prolonger le palier · '+j2CostText('kit');ext.dataset.extendJ3=k.id;
        ext.onclick=()=>{if(!book.open||session.excursion||!j3Candidates(s).some(o=>o.id===k.id))return;book.close();prepareBuild();prepareJ2('extension',k.id);};card.append(ext);
      }else{const hint=document.createElement('p');hint.textContent='Pour prolonger, redescends et approche aussi l’arrière du palier (≤3,5 m).';card.append(hint);}
    }
    const recycle=document.createElement('details'),label=document.createElement('summary');label.textContent='Démontage';recycle.append(label);card.append(recycle);
    if(k.extension){
      const check=canRemoveJ3Extension(s,k.id),btn=document.createElement('button'),why=document.createElement('p');btn.type='button';btn.dataset.removeJ3=k.id;
      btn.disabled=!check.ok||j3Blocked()||j2Blocked();btn.title=check.why;btn.textContent='Démonter l’extension · récupérer '+j2CostText('kit');
      why.textContent=btn.disabled?(check.ok?'Attends que les modèles 3D soient prêts.':check.why):'Le garde-corps du parent se referme. Retire l’extension avant la rampe ou le palier.';
      btn.onclick=()=>{if(!book.open||session.excursion||j3Blocked()||j2Blocked()||!canRemoveJ3Extension(s,k.id).ok)return;
        if(!btn.dataset.confirm){btn.dataset.confirm='yes';btn.textContent='Confirmer · '+j2CostText('kit')+' rendus';return;}
        const r=removeJ3Extension(s,k.id);if(r.ok)scene.presentJ3(s);outcome(r,'outil');drawBook();$('book-note').textContent=r.why;};
      recycle.append(btn,why);
    }
    for(const part of (k.ramp?['ramp']:['kit']) as ('ramp'|'kit')[]){
      const check=canRemoveJ2(s,k.id,part),btn=document.createElement('button');btn.type='button';btn.disabled=!check.ok||j2Blocked();btn.title=k.extension?'Retire d’abord l’extension.':check.why;
      const text='Démonter '+(part==='ramp'?'la rampe':'le palier')+' · récupérer '+j2CostText(part);btn.textContent=text+(k.extension?' · extension dépendante':'');
      btn.onclick=()=>{if(!btn.dataset.confirm){btn.dataset.confirm='yes';btn.textContent='Confirmer · '+j2CostText(part)+' rendus';return;}
        if(!book.open||session.excursion||j2Blocked())return;const r=removeJ2(s,k.id,part);if(r.ok)scene.presentJ2(s);outcome(r,'outil');drawBook();$('book-note').textContent=r.why;};
      recycle.append(btn);
    }
    if(s.j2?.on?.id===k.id){const warn=document.createElement('p');warn.textContent='Redescends avant le démontage.';card.append(warn);}
  }
  nextFocus?.focus();
}
function drawBook(campFocus?:CampFocus){
  localSupplyUI.clear();sawmillUI.clear();const a=stock(s);
  if(category===1&&!a.bench2&&!atSea(s)&&workshopNear(s))scene.requestBenchUpgrade();
  $('station').textContent=workshopNear(s)?(a.bench2?(s.buildings.some(b=>benchPhysicalII(s,b)&&benchAccessible(s,b))?'Établi II accessible':'Établi accessible · Plans II appris'):'Établi accessible'):(workshopPartitionReason(s)||'Travail à la main');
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
  if(category===3){drawCamp(list,campFocus);refreshWindowUpgradeUI();return;}
  if(category===2&&s.carrelet?.caught){
    const card=document.createElement('article'),text=document.createElement('div'),title=document.createElement('strong'),
      effect=document.createElement('p'),button=document.createElement('button');
    title.textContent='Poisson du carrelet · 1';
    const preview=carreletFishPreview(s),why=preview.why;
    effect.id='carrelet-effect';effect.textContent=preview.text+'.';
    button.type='button';button.id='carrelet-braise';button.textContent=why||'Braiser et manger';button.disabled=!!why;
    if(!why)button.setAttribute('aria-describedby',effect.id);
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
    // The native refusal is already visible on the disabled action; avoid repeating it.
    text.append(title);if(!why)text.append(effect);
    if(!atSea(s)&&(s.player.stamina<100||s.meal<55)){
      const berry=document.createElement('p');berry.id='carrelet-berry';
      berry.textContent=s.bag.baies>0?'Baie du sac : même souffle et récupération, sans soin.':'Une baie rend aussi du souffle, sans soin.';
      text.append(berry);
    }
    card.append(engraving('fish'),text,actions);list.append(card);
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
      label.textContent=materialName(part.key,part.need)+' '+part.have+'/'+part.need;
      label.title=materialQuantity(part.key,part.have)+' en réserve · '+materialQuantity(part.key,part.need)+' pour fabriquer';
      if(nativeWhy!=='Équipé'&&part.have<part.need)label.className='short';
      label.prepend(engraving(part.key));
      price.append(label);
    }
    const button=document.createElement('button');
    button.dataset.recipe=r.id;
    button.disabled=!!why;
    const shownWhy=axeUiRecipeLabel(r.id,why,currentAxeUi(),currentGearUi());
    button.textContent=shownWhy||(category===2?(r.id==='meal'?'Manger':r.id==='soup'?'Boire':'Soigner'):'Fabriquer');
    if(shownWhy==='Équipé')button.className='equipped';
    button.onclick=()=>{
      localSupplyUI.clear();sawmillUI.clear();if(!allowAxe({kind:'recipe',id:r.id}))return;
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
    localSupplyUI.attach(card,r.id,s);
    if(benchComparisonEligible(s,r.id)){const owner=s;appendBenchComparison(card,()=>book.open&&category===1&&!session.excursion&&s===owner&&benchComparisonEligible(s,r.id));}
    list.append(card);
  }
}
function selectTab(i:number){
  campFilter='all';
  if(i!==3)clearWindowUpgrade();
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
  if(session.excursion)return;
  if(blocked()||atSea(s))return;
  localSupplyUI.clear();sawmillUI.clear();watching=null;lockControls();closeSurvey();cancelBuild();hud();selectTab(category);book.showModal();
}
const closeBookButton=$('close-book');
closeBookButton.onclick=()=>book.close();
book.addEventListener('cancel',()=>{localSupplyUI.clear();sawmillUI.clear();clearWindowUpgrade();});
book.addEventListener('close',()=>{localSupplyUI.clear();sawmillUI.clear();clearWindowUpgrade();note.hidden=true;noteTime=0;});
$('craft').onclick=openBook;
function toggleWatch(){
  if(blocked()||buildActive()||atSea(s))return;
  if(watching){const rain=watching==='pluie';watching=null;lag=0;feedback(rain?'Attente interrompue.':'Veille interrompue.');hud();return;}
  const can=watchAvailability(s);
  if(!can.ok){feedback(can.why,false);return;}
  stopMovement();lag=0;watching=can.mode;
  feedback(watching==='pluie'?'Tu attends la fin de la pluie près du feu.':'Tu veilles près du feu. La veille s’arrête si quelque chose change.');hud();
}
watchButton.addEventListener('click',toggleWatch);
function setPassage(course:'large'|'chenal'){
  if(blocked()||buildActive()||voyageBar.hidden||atSea(s))return;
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
function pivoter(){
  if(catalogueBrowsing()||j2Mode==='ramp'||j2Mode==='extension')return;
  if(manualActive){angle=(angle+Math.PI/4)%(2*Math.PI);manualDeck.clear();placement=null;renderGhost();hud();return;}
  if(deckSeries.active()){
    const target=seriesResolution()?.pose;
    if(liaisonActive()){if(target)angle=target.a;snapFurniture=false;}
    angle=(angle+Math.PI/4)%(2*Math.PI);invalidateDeckAim();highlightBuild();renderGhost();hud();return;
  }
  if(mode&&furnitureLiaison(mode)&&liaisonActive()){
    const cible=getPlace();
    placement={x:cible.x,z:cible.z};
    angle=cible.a;if(movingId)moveLinked=false;else snapFurniture=false;highlightBuild();
  }
  angle=(angle+Math.PI/4)%(2*Math.PI);renderGhost();hud();
}
$('rotate').addEventListener('click',pivoter);
$('place').addEventListener('click',()=>manualActive?applyManualDeck():applyBuild());
$('place').addEventListener('keydown',e=>{if((manualActive||movingId||deckSeries.active())&&e.repeat&&['Enter',' '].includes(e.key))e.preventDefault();});
seriesButton.addEventListener('click',()=>{
 if(!seriesAllowed())return;
 if(deckSeries.active())stopDeckSeries();
 else{stopManualDeck();stopBuildTap();stopSeriesMouseTap();allowCrate=false;explicitAlignment=false;placement=null;seriesOwner={state:s,session,died:s.died};deckSeries.start(s,session);$('build-options').scrollTop=0;$('snap').focus({preventScroll:true});}
 highlightBuild();renderGhost();hud();measureBuilder();
});
manualButton.addEventListener('click',()=>{
 if(!seriesAllowed())return;
 if(manualActive){stopManualDeck();placement=null;}
 else{stopDeckSeries();allowCrate=false;explicitAlignment=false;placement=null;manualActive=true;manualOwner={state:s,session,died:s.died};manualDeck.clear();stopBuildTap();stopSeriesMouseTap();$('build-options').scrollTop=0;}
 highlightBuild();renderGhost();hud();measureBuilder();
});
manualNext.addEventListener('click',()=>{if(!manualContextValid())return;manualDeck.next(s,session,allowCrate);renderGhost();hud();});
$('cancel-build').addEventListener('click',()=>{cancelBuild();hud();});
$('cancel-choice').addEventListener('click',()=>closeSailcloth());
document.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b=>b.addEventListener('click',()=>{
  if(choices.hidden)return;
  const kind=b.dataset.choice;
  if(kind!=='toit'&&kind!=='treuil')return;
  if(!allowQuay('choose'))return;
  if(kind==='toit'&&canvas.dataset.rivage!=='blender'&&canvas.dataset.voileRefuge!=='blender'){scene.requestRecovered();updateChoiceRoof();return;}
  const r=choose(s,kind);if(r.ok)scene.gesture(s,kind==='toit'?'pickup':'use',s.rack);closeSailcloth(r);
}));
$('change-build-plan').addEventListener('click',()=>{if(!buildActive()||movingId||blocked())return;stopBuildTap();stopDeckSeries();buildCatalogue.toggle();reflectCatalogue();if(mode!=='feu')resetCatalogueNavigation();renderGhost();hud();if(mode==='feu')resetCatalogueNavigation();else measureBuilder();});
$('build-family-jump').addEventListener('change',()=>{
 if(!buildActive()||movingId||blocked())return;
 const target=[...construction.querySelectorAll<HTMLElement>('[data-build-family]')].find(section=>!section.hidden&&section.dataset.buildFamily===$<HTMLSelectElement>('build-family-jump').value);
 if(target)scrollCatalogueFamily(target);
});

document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.addEventListener('click',()=>{
  if(construction.hidden||movingId)return;
  stopDeckSeries();
  const item=b.dataset.build;
  if(item==='j2-kit'||item==='j2-ramp'||item==='j2-extension'){prepareJ2(item==='j2-kit'?'kit':item==='j2-ramp'?'ramp':'extension');return;}
  if(item==='auvent'||item==='caillebotis'||item==='feu'||item==='mur'||item==='porte'||item==='fenetre'||item==='toit'||item==='etabli'||item==='jardin'||item==='scierie'||item==='casier'){if(item!==mode||j2Mode){resetJ2Mode();resetFloorMode();allowCrate=false;explicitAlignment=false;useMetalFeet=false;}mode=item;buildCatalogue.select();highlightBuild();renderGhost();hud();if(compactPortrait.matches||item==='feu'){$('build-options').scrollTop=0;$('change-build-plan').focus({preventScroll:true});}else{const options=$('build-options'),help=$('build-help');const bounds=options.getBoundingClientRect(),card=help.getBoundingClientRect();if(card.bottom>bounds.bottom)options.scrollTop+=card.bottom-bounds.bottom;}}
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
  if(identifiedAdventureLab){slots.value=slot;feedback('Retourne au titre pour reprendre ou copier un autre carnet.',false);return;}
  if(borrowedOrdinary||transferGate.locked()){slots.value=slot;return;}
  localSupplyUI.clear();sawmillUI.clear();const selected=slots.value;
  if((fenetreBlocked()||canotBlocked()||boatResumeOwed||carreletHeldBlocked()||cablePreserveEntry&&cableTransitBarrier()||j2PreserveEntry&&j2Blocked()||j3Blocked())&&!occupied(selected)){slots.value=slot;feedback(fenetreBlocked()?windowGuardName()+' en attente : réessaie le modèle ou exporte le carnet avant de copier.':j3Blocked()?'Terrasse en attente : réessaie le modèle ou exporte le carnet avant de copier.':j2PreserveEntry&&j2Blocked()?'Palier sur pilotis en attente : réessaie le modèle ou exporte le carnet avant de copier.':cablePreserveEntry&&cableTransitBarrier()?'Transit conservé : réessaie le modèle ou exporte le carnet avant de copier.':carreletHeldBlocked()?'Contrepoids en attente : réessaie son chargement ou exporte le carnet avant de copier.':'Canot indisponible : réessaie son chargement ou exporte le carnet avant de copier.',false);return;}
  if(selected===slot||!['1','2','3'].includes(selected))return;
  const existing=getEntry(selected);
  if(existing?.state){if(!canLeaveSlot()){slots.value=slot;return;}slot=selected;begin(existing.state,existing.bytes,existing.session,existing.canRotate);feedback('Emplacement '+slot+' repris.');}
  else if(existing?.future){slots.value=slot;feedback(newerCarnetMessage,false);}
  else if(existing?.divergent){slots.value=slot;feedback('Deux versions de ce carnet restent à préserver. Exporte-les ou copie une version dans un carnet libre depuis l’accueil.',false);}
  else if(occupied(selected)){slots.value=slot;feedback('Ce carnet est illisible. Il n’a pas été écrasé.',false);}
  else {save();slot=selected;trackSlot(emptySlot());if(save(true))feedback('Copie enregistrée dans l’emplacement '+slot+'.');}
});
$('export').addEventListener('click',()=>{
  if(identifiedAdventureLab){if(identifiedBorrow)void exportIdentifiedBorrow();else exportIdentified();return;}
  if(borrowedOrdinary){void exportBorrowed();return;}
  if(started)download(windowPreserveRaw??saveClochesSession(session),'duskvarn-graine-'+s.seed);
});
$<HTMLInputElement>('import').addEventListener('change',async e=>{
  const input=e.currentTarget as HTMLInputElement,f=input.files?.[0];input.value='';
  if(!f)return;
  if(identifiedAdventureLab){feedback('Retourne au titre pour préserver un fichier puis créer une copie indépendante.',false);return;}
  const source=writer;
  const result=await importCarnet(f,()=>!menu.hidden&&writer===source,true);
  if(!result)return;
  if('error' in result)feedback(result.error,false);
  else feedback('Partie importée dans l’emplacement '+result.id+'.');
});

let closingBookWithEnter=false;
// Tab expresses keyboard navigation of controls. A real pointer gesture
// returns to play, even when the browser leaves focus on the clicked HUD
// button (Space remains the combat shortcut after a mouse/touch action).
let keyboardControlFocus=false;
window.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Tab')keyboardControlFocus=true;},true);
window.addEventListener('pointerdown',e=>{if(e.isTrusted)keyboardControlFocus=false;},true);
window.addEventListener('keydown',e=>{
  if(ordinaryUiBlocked())return;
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
    else if(buildActive()){cancelBuild();hud();}
    else pause();
    return;
  }
  if(k==='m'&&!map.hidden){closeMap();return;}
  if(blocked())return;
  // Ces commandes au clavier doivent activer le bouton, sans lancer un coup.
  if(k===' '&&(e.target===quayLift||e.target===quaySail||e.target===mapButton||e.target===surveyOpen||e.target===surveyAlign||e.target===ferrureButton||
    (e.target instanceof HTMLButtonElement&&(keyboardControlFocus||cablePanel.contains(e.target)||surveyPanel.contains(e.target)||construction.contains(e.target)))))return;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(e.isTrusted&&['z','q','w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))keyboardControlFocus=false;
  keys.add(k);
  if(k==='e')action();
  else if(k===' ')strike();
  else if(k==='f')openBook();
  else if(k==='g'){const r=eat(s,presentationCloches(session)?.atSea??atSea(s));if(r.ok)scene.gesture(s,'eat');outcome(r);}
  else if(k==='b')prepareBuild();
  else if(k==='m')openMap();
  else if(k==='t'&&!session.excursion)toggleWatch();
  else if(k==='r'&&buildActive())pivoter();
});
window.addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  if(k==='enter')closingBookWithEnter=false;
  keys.delete(k);
});
window.addEventListener('blur',()=>{clearA6Aid();discardOuvragePreview();if(identifiedBorrow){passiveUiActivity.reset();stopNativeTouchActions.forEach(stop=>stop());}if(identifiedAdventureLab&&identifiedAlpineApp?.blocksOrdinary()){identifiedAlpineApp.suspend();return;}if(!borrowedOrdinary&&(transferGate.locked()||alpineTitleLock)){alpineApp?.suspend();return;}localSupplyUI.invalidate('Reprends l’aperçu après l’interruption.');if(movingId||deckSeries.active()||manualActive)cancelBuild();stopOrbit();stopBuildTap();stopMovement();});
if(identifiedAdventureLab){for(const name of transferInputs)window.addEventListener(name,stopTransferInput,{capture:true,passive:false});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});}
window.addEventListener('pagehide',()=>{clearA6Aid();discardOuvragePreview();sawmillUI.clear();if(identifiedAdmission){identifiedPageInvalid=true;identifiedTitleEpoch++;identifiedReadEpoch++;identifiedAlpineApp?.pagehide();identifiedAdmission.invalidatePage();stopNativeTouchActions.forEach(stop=>stop());stopMovement();return;}if(!borrowedOrdinary&&(transferGate.locked()||alpineTitleLock)){alpineApp?.suspend();return;}if(deckSeries.active()||manualActive)cancelBuild();localSupplyUI.clear();save();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)discardOuvragePreview();if(document.hidden&&identifiedBorrow){passiveUiActivity.reset();stopNativeTouchActions.forEach(stop=>stop());}if(identifiedAdventureLab&&identifiedAlpineApp?.blocksOrdinary()){if(document.hidden)identifiedAlpineApp.suspend();return;}if(identifiedAdventureLab&&ordinaryUiBlocked())return;if(!borrowedOrdinary&&(transferGate.locked()||alpineTitleLock)){if(alpineApp&&document.hidden)alpineApp.suspend();return;}if(document.hidden)localSupplyUI.invalidate('Reprends l’aperçu après l’interruption.');watching=null;if(document.hidden&&movingId)cancelBuild();lockControls();if(document.hidden)save();});

setOutline();
try{scene=makeRenderer(canvas,{...(j6FeatureEnabled?{j6Lab:true as const}:{}),...(alpineEnabled?{alpineLab:true}:{})});}catch{
  showIsland(true);
  $('start').setAttribute('disabled','');feedback('Ce navigateur n’arrive pas à ouvrir le rendu 3D WebGL. Essaie un navigateur récent.',false);
  throw new Error('Duskvarn ne dispose pas de WebGL.');
}
if(j6FeatureEnabled){
  canvas.addEventListener('j6-lab-status',()=>{if(identifiedAdventureLab&&(identifiedPageInvalid||identifiedAlpineApp?.blocksOrdinary()||identifiedRecovery||identifiedClosing||identifiedBorrowBusy()))return;showSave();if(!identifiedBorrow)heroEntry();$('carnets').dispatchEvent(new Event('j6-lab-status'));if(started){hud();if(!menu.hidden)modelStatus();}});
  // The isolated existing trials retain their eager boot. The compiled
  // ordinary production waits for a V2 carnet or a real plan opening.
  if(j6LabEnabled)void scene.loadJ6Lab();
  void import('./construction-j6-live-app.ts').then(m=>{j6UI=m.createJ6LiveApp({state:()=>s,available:()=>started&&intro.hidden&&!blocked()&&buildActive()&&!construction.hidden&&!movingId&&(!compactPortrait.matches&&!j2Mode||buildCatalogue.expanded())&&!session.excursion&&s.region==='home'&&!atSea(s)&&!!s.atelier?.bench2&&!s.j2?.on&&!(s.j6?.version===2&&s.j6.on),scope:()=>session,controller:()=>scene.j6Controller(),aim:(x,y)=>scene.aim(x,y),open(){cancelBuild();lockControls();s.cameraMode='construction';},close(){s.cameraMode='joueur';lockControls();hud();},reopen(){if(!blocked()&&!buildActive())prepareBuild();},save:()=>{let ack:Promise<boolean>|undefined;const immediate=save(true,undefined,job=>{ack=job;});return ack??immediate;},canvas,lab:j6LabEnabled,launchParent:construction.querySelector<HTMLElement>('[data-build-family=structure] .build-family-grid')!,retry:()=>scene.loadJ6Lab()});});
  const retryOwnedJ6=()=>{if(j6LabEnabled||s.j6?.version===2||!identifiedBorrow&&ids.some(id=>getEntry(id)?.j6ModelBlocked))void scene.loadJ6Lab();};
  $('hero-entry-retry').addEventListener('click',retryOwnedJ6);
  $('retry-models').addEventListener('click',retryOwnedJ6);
  $('retry-construction').addEventListener('click',retryOwnedJ6);
}
if(identifiedAdmission)void import('./identified-alpine-app.ts').then(({createIdentifiedAlpineApp})=>{
  if(identifiedPageInvalid)return;
  identifiedAlpineApp=createIdentifiedAlpineApp({ordinary:ordinaryAlpinePort,dentRepo:identifiedAdmission.dentRepo,massifRepo:identifiedAdmission.massifRepo,
    host:()=>scene.labAlpineHost?.()??Promise.resolve(null),title:()=>!started&&!intro.hidden&&!identifiedTitleBusy&&!identifiedPageInvalid&&identifiedTitleUi.permits('alpine'),beginTitleLock:beginAlpineTitleLock,endTitleLock:endAlpineTitleLock,
    managedTitle:{dialog:$<HTMLDialogElement>('carnets'),host:$('identified-alpine-title-host'),gate:identifiedTitleUi,changed:refreshIdentifiedTitleSurface,mounted:closeIdentifiedTitleManager,refused:showIdentifiedResumeRefusal},
    returnToTitle:identifiedResetTitle,ordinaryCheckpoint:()=>scene.identifiedOrdinaryCheckpoint,mountBorrowedOrdinary:mountIdentifiedBorrow,leaveBorrowedOrdinary:leaveIdentifiedBorrow,j6Enabled:j6FeatureEnabled,codec:admittedJ6Codec,ordinaryEntryOptions:windowEntryOptions,j6Status:()=>j6FeatureEnabled?canvas.dataset.j6LabStatus:'disabled',requestJ6:()=>scene.loadJ6Lab(),
    viewAngle:()=>scene.viewAngle(),turn:delta=>scene.turn(delta),zoom:delta=>scene.zoom(delta)});
  refreshIdentifiedTitleSurface();
}).catch(()=>{feedback('Catalogue alpin identifié indisponible.',false);});
else if(alpineEnabled)void import('./alpine-app.ts').then(({createAlpineApp})=>{
  alpineApp=createAlpineApp({publicRelease:alpineReleaseEnabled||identifiedHistoricalEntry,borrowEnabled:alpineBorrowEnabled,codec:admittedJ6Codec,ordinaryEntryOptions:windowEntryOptions,j6Status:()=>j6FeatureEnabled?canvas.dataset.j6LabStatus:'disabled',requestJ6:()=>scene.loadJ6Lab(),mountOrdinary:mountBorrowedOrdinary,borrowed:()=>borrowedOrdinary,borrowedRouteAvailable:()=>!borrowedClosing&&!blocked()&&!buildActive(),detachBorrowedForRoute,mountain:()=>scene.labMountainView?.()??null,gate:transferGate,host:()=>scene.labAlpineHost?.()??Promise.resolve(null),ordinary:()=>started?session:null,title:()=>!started&&!intro.hidden,beginTitleLock:beginAlpineTitleLock,endTitleLock:endAlpineTitleLock,viewAngle:()=>scene.viewAngle(),turn:delta=>scene.turn(delta),zoom:delta=>scene.zoom(delta)});
});
if(identifiedAdventureCandidate){
 const historicalSwitch=document.createElement('button');historicalSwitch.type='button';historicalSwitch.id='switch-carnet-mode';
 historicalSwitch.textContent=identifiedHistoricalEntry?'Aventures indépendantes':'Jouer les anciens carnets';
 historicalSwitch.title=identifiedHistoricalEntry?'Revenir au gestionnaire indépendant au titre.':'Reprendre séparément les sauvegardes historiques, sans les convertir.';
 historicalSwitch.onclick=()=>{
  if(started||intro.hidden||document.body.classList.contains('alpine-active')||alpineTitleLock||transferGate.locked()||identifiedTitleBusy||identifiedClosing||identifiedPageInvalid||identifiedTitleUi.busy()||$<HTMLDialogElement>('carnets').open||identifiedAlpineApp?.blocksOrdinary()||borrowedOrdinary||identifiedBorrow)return;
  location.assign(switchCarnetHref(location.href,identifiedHistoricalEntry?'historical':'independent',identifiedUnionCandidate));
 };
 $('manage-saves').after(historicalSwitch);
 if(identifiedHistoricalEntry){const modeNote=document.createElement('p');modeNote.className='history-play-note';modeNote.textContent=identifiedUnionCandidate?'Carnets historiques · jeu séparé':'Tes anciens carnets restent séparés.';historicalSwitch.after(modeNote);}
}
showSave();heroEntry();
if(seedBox.value==='')seedBox.value=String(seedDefault);
hud();
onOrdinaryAssetStatus('bench-assises-status',()=>{if(started){renderGhost();hud();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('ponton-status',()=>{if(started){if(session.excursion&&canvas.dataset.ponton==='blender')scene.presentMountedPier(s);hintStamp.reset();hud();if(!menu.hidden)modelStatus();}});
onOrdinaryAssetStatus('cable-model-status',()=>{if(started){hintStamp.reset();guardLisiere();finishBoatRestore();hud();if(!menu.hidden)modelStatus();}});
let last=0;
function frame(now:number){
  const primaryClick=ordinaryPrimaryClick.beginFrame();
  try{
  const dt=last?Math.min(.075,(now-last)/1000):0;last=now;
  if(identifiedAdventureLab){
    if(identifiedPageInvalid)return;
    if(identifiedAlpineApp?.ownsFrame()||alpineTitleLock){stopMovement();lag=0;previousMotion=undefined;sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:true,shore:0},dt);identifiedAlpineApp?.frame(dt);requestAnimationFrame(frame);return;}
    if(started&&!(identifiedBorrow?identifiedBorrowLive():identifiedOwnerLive())&&!identifiedRecovery&&!identifiedClosing)enterIdentifiedRecovery();
    if(identifiedClosing||identifiedRecovery||identifiedBorrowBusy()){stopMovement();lag=0;previousMotion=undefined;sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:true,shore:0},dt);requestAnimationFrame(frame);return;}
    identifiedAlpineApp?.ordinaryFrame();
  }
  if(!borrowedOrdinary&&(transferGate.locked()||alpineTitleLock)){
    lag=0;previousMotion=undefined;sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:true,shore:0},dt);
    alpineApp?.frame(dt);
    requestAnimationFrame(frame);return;
  }
  alpineApp?.ordinaryFrame();
  if(!intro.hidden){
    ordinaryTouch.reflect(false);reflectTouchPreference();
    if(j6FeatureEnabled)j6UI?.frame();
    if(!document.hidden&&(!openingView.dataset.presented||intro.classList.contains('survey'))&&scene.drawTitle(postcard,openingView.getBoundingClientRect())&&openingView.dataset.presented!==String(postcard.seed)){
      openingView.dataset.presented=String(postcard.seed);
    }
    requestAnimationFrame(frame);
    return;
  }
  if(!document.hidden)guardLisiere();
  let active=!blocked()&&!document.hidden;
  ordinaryTouch.reflect(active);if(!active)stopMovement();reflectTouchPreference();
  if(active){
    const joy=ordinaryTouch.vector();
    const x=Math.max(-1,Math.min(1,(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('q')||keys.has('arrowleft')?1:0)+joy.x));
    const z=Math.max(-1,Math.min(1,(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('z')||keys.has('arrowup')?1:0)+joy.z));
    const sin=Math.sin(azimuth),cos=Math.cos(azimuth);
    if(watching&&watchStop(s,undefined,{move:Math.hypot(x,z)>.1,mode:watching})){
      watching=null;lag=0;hud();
    }
    lag+=dt*(watching?WATCH_MULTIPLIER:1);
    let tookHit=false,tookPatelle=false,dawnCrossed=false;
    while(lag>=SIM_DT){
      if(identifiedBorrowBusy()||guardLisiere())break;
      const pre=watching?watchSnapshot(s):undefined, cableBefore=s.cable?.phase,dayBefore=Math.floor(s.t/900);
      previousMotion=motionPose();
      const attacker=s.enemy?.phase==='charge'&&!s.enemy.spent?s.enemy:null, deaths=s.died,patelleImpact=s.patelleImpact,lisiereImpact=s.lisiereImpact;
      const move={x:x*cos+z*sin,z:z*cos-x*sin},helm={steer:-x,throttle:-z};
      if(identifiedBorrow)stepExpeditionSession(identifiedBorrow.session,SIM_DT,helm,move,keys.has('shift'));
      else if(borrowedOrdinary)stepExpeditionSession(borrowedOrdinary.session,SIM_DT,helm,move,keys.has('shift'));
      else if(session.excursion||s.nav.mode==='sailing')stepClochesSession(session,SIM_DT,helm,move);
      else step(s,SIM_DT,move,keys.has('shift'),helm);
      dawnCrossed=dawnCrossed||Math.floor(s.t/900)>dayBefore;
      if((deckSeries.active()||manualActive)&&s.died!==deaths)cancelBuild();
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
    const cue=worldCue(s.condition,tookHit||tookPatelle,s.condition.includes(WALL_CHARGE_CONFIRMED),dawnCrossed);
    if(cue)sounds.play(cue);
    if(s.condition){
      feedback(tookHit||tookPatelle?impactLabel.survivor+'. '+s.condition:s.condition);
      s.condition='';
    }
    if(tookHit||tookPatelle)hud();
    if(!canotBlocked()&&!carreletHeldBlocked()&&!lisiereBlocked()&&!constructionBlocked()&&!cableTransitBarrier()){saveTime+=dt;if(saveTime>4){
      // Quiet activity keeps its original bound; an admitted native press
      // gets one absolute completion window across even an overdue deadline.
      // No blocked command is buffered/replayed; explicit saves and ACK stay unchanged.
      const activityNow=identifiedBorrow?performance.now():0,nativeHeld=!!identifiedBorrow&&stopNativeTouchActions.some(stop=>stop.held());
      if(!identifiedBorrow||passiveTouchSaveGate.due(true,nativeHeld||passiveUiActivity.active(activityNow),activityNow,nativeHeld||passiveUiActivity.completing(activityNow))){saveTime=0;passiveTouchSaveGate.reset();save();}
    }else if(identifiedBorrow)passiveTouchSaveGate.due(false,false,now);}else active=false;
  }
  if(identifiedBorrowBusy()){lag=0;previousMotion=undefined;requestAnimationFrame(frame);return;}
  const trip=presentationCloches(session),shelterAudio=trip?forgeWarmth(session):warmth(s);
  const hostile=!trip&&s.enemy&&s.enemy.hp>0&&s.enemy.phase!=='fuite'&&dist(s.enemy,s.player)<15;
  sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:!active,
    shore:Math.max(0,1-Math.max(0,trip?trip.height(trip.player.x,trip.player.z):worldHeight(s.seed,s.player.x,s.player.z))/5),
    warmShelter:shelterAudio.covered&&shelterAudio.fire,danger:hostile||undefined},dt);

  // Expire the old notice before the HUD so a pending local warning can appear in the same frame.
  if(noteTime&&now>noteTime){noticePlacement.clear();noticePassive=false;noticeFromWindowModel=false;note.hidden=true;if(introNote)introNote.hidden=true;if(pauseNote)pauseNote.hidden=true;noteTime=0;hudTime=.14;}
  if(!document.hidden){tick++;hudTime+=dt;const hudDue=hudTime>.13;if(hudDue){hudTime=0;hud();}renderGhost(true);
    const pose=motionPose();
    const rendered=active&&!watching?sampleMotion(previousMotion,pose,lag/SIM_DT):pose;
    scene.setChalk(chalkVisible(session),trip?trip.height:(x,z)=>constructionGround(s,x,z),`${s.seed}:${trip?'cloches':s.region}:${s.cite?.ouvrage??''}`);
    const wallIds=trip?[]:ferrureWallIds(session),wallList=s.buildings.filter(b=>wallIds.includes(b.id));
    const ferrurePlan=!trip&&mode==='mur'&&useMetalFeet&&!catalogueBrowsing()?{p:getPlace(),a:angle,valid:ferrurePreviewValid}:null;
    const metalKey=JSON.stringify([s.seed,s.cite?.ouvrage,wallList.map(b=>[b.id,b.x,b.z,b.a]),ferrurePlan]);
    if(metalKey!==lastFerrureKey){
      lastFerrureKey=metalKey;const feet=wallList.flatMap(b=>{const f=ferrureSupports(s,b,b.a);return f.ok?f.feet:[];});
      const plan=ferrurePlan?ferrureSupports(s,ferrurePlan.p,ferrurePlan.a):null;
      scene.setFerrures(feet,plan?.ok?plan.feet:[],!!ferrurePlan?.valid,metalKey);
    }
    const citeReadyBefore=canvas.dataset.halleCite==='blender'&&canvas.dataset.citeOuvrage==='blender';
    if(trip)scene.drawCloches(s,trip,dt,rendered,chalkSite(s.seed),{sites:forgeSites(s.seed),view:forgeView(session)});
    else scene.draw(s,dt,rendered);
    // The local observation must reflect the same frame that mounts the two models.
    if(citeReadyBefore!==(canvas.dataset.halleCite==='blender'&&canvas.dataset.citeOuvrage==='blender')){hudTime=0;hintStamp.reset();hud();}
    if(ouvrageIntent)syncOuvrageConfirm();
    if(j6FeatureEnabled)j6UI?.frame();
    syncSawmillMoveUI();syncCrateMoveUI();syncBenchMoveUI();syncA6Confirm();
    if(primaryClick){
      const facts=ordinaryPrimaryClickFacts(primaryClick.at),drawn=!!facts&&scene.constructionAssistReady(s,facts.ticket);
      if(ordinaryPrimaryClick.consume(primaryClick,facts,drawn))applyBuild();
      else if(facts&&facts.ticket===primaryClick.ticket&&!drawn)feedback('Attends l’aperçu 3D exact.',false);
    }
    if(manualActive){const t=manualTicket();if(t){const p=t.resolution.pose;const ready=checkBuild('caillebotis',p,p.a,allowCrate).ok&&!cableBuildBlocked(s,cableAssetsReady(),'caillebotis',p)&&scene.manualDeckReady(s,t);$<HTMLButtonElement>('place').disabled=!ready;updatePlaceAppearance(ready);}else manualWaiting();}
    syncMountedAxeUi(); // actual mounted gear is published by the just-rendered frame
    syncGearHud(true);
    // The passive sample runs only on the existing HUD cadence or a changed
    // notice/pose/viewport. Survival, blocked/loading states and other
    // islands keep their historical presentation and every command in place.
    const passive=noticePassive&&!note.hidden&&!!note.textContent&&active&&!trip&&s.region==='home'&&!atSea(s)&&!hostile&&s.player.temp>35&&!surveying&&!document.body.classList.contains('halle-notice')&&!watching;
    if(passive){
      const poseStamp=[mode,j2Mode,j2Target,placement?.x,placement?.z,angle,selectedFloor,catalogueBrowsing(),s.j2?.on?.id,s.j2?.on?.part,hint.textContent].join('|');
      if(hudDue||noticeDirty||poseStamp!==noticePoseStamp){
        noticeDirty=false;noticePoseStamp=poseStamp;
        const bounds=scene.passiveNoticeBounds(s);
        const noticeHint=passiveNoticeHintPolicy(hint.textContent??'',!buildActive()&&firstNightPreparation(s)==='voile'&&dist(s.rack,s.player)>4.4);
        noticePlacement.place(bounds,canvas,noticeHint.moveHint,noticeHint.wrapNotice);
      }
    }else if(noticePlacement.active()){noticePlacement.clear();noticeDirty=true;noticePoseStamp='';}
    localSupplyUI.check(); // only checks an existing ticket, never prepares one on a frame
    // Movement and the compass read the angle actually shown, not the end of a button rotation.
    azimuth=scene.viewAngle();
    if(active)combatImpact.draw(scene.screenOf);
    if(!menu.hidden)modelStatus();
    const showGuide=!trip&&!blocked()&&!buildActive();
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
  requestAnimationFrame(frame);
  }finally{ordinaryPrimaryClick.endFrame();}
}
requestAnimationFrame(frame);
