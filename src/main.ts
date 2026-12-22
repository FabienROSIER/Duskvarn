import {makeBlockedWalk} from './massif-lisibilite.ts';
import {massifCooling} from './massif-decouverte.ts';
import {combeActionView,combeActivationPreview,combeNoticeShouldLift} from './massif-combe-app.ts';
import {enableCombe,gatherCombe,reachCombe} from './massif-combe.ts';
import {anchorControl,anchorFeedback,anchorRecipeViews} from './massif-frein-app.ts';
import {installAnchor,removeAnchor,clearAnchorVisual} from './massif-frein.ts';
import {chantierActivationPreview,chantierView,chantierRecipes} from './massif-chantier-app.ts';
import {enableAncienChantier,reparerAncienChantier,deposerPlanchesChantier,atelierAncienAccessible,assembleAncienChantier} from './ancien-chantier.ts';
import {assisesCost,assisePlacementView,assiseRemovalView,selectAssiseAt,benchPlacementView,benchRemovalView,localBenchAccess,localBenchRecipes,type AssiseEntry,type AssisesPreview} from './massif-assises-app.ts';
import {placeMassifAssise,removeMassifAssise,placeMassifBench,removeMassifBench,assembleMassifBench} from './massif-assises.ts';
import type {AssiseKind} from './assises-pente.ts';
import type {PilotageWarning,mountRose,SledControl} from './massif-sled.ts';
import {campCost,campPlacementView} from './massif-camp-app.ts';
import {placeMassifCamp,previewRemoveMassifCamp,removeMassifCamp,massifCampFireBurns,type CampKind} from './massif-camp.ts';
import {massifSession,saveMassifSession,stepMassifSession,interactMassifSession,presentationMassif,massifPassageDisponible,craftSled,mountMassifSled,dismountMassifSled,type MassifSession} from './massif.ts';
import {massifRendererReady,massifActionView,setupMassifChart,type MassifAction} from './massif-app.ts';
import './massif-lab.css';
import {feedbackDuration,rememberFeedback,type FeedbackEntry} from './feedback-window.ts';
import {clochesSession,saveClochesSession,stepClochesSession,interactClochesSession,presentationCloches,clochesBarHint,nomsExcursion,clochesPassageDisponible,type ClochesSession} from './cloches-session.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
import {bindTouchAction} from './action-tactile.ts';
import {emptySlot,slotWriter,type SlotBytes} from './carnet-ecriture.ts';
import {reefBlocksDirectRoute,reefShelter} from './navigation.ts';
import {download,gameTime,ids,newerCarnetMessage,readCarnet,readAdventure as readVisitWithRenderer,saveKey,setupCarnets,type CarnetImport} from './carnets-accueil.ts';
import './style.css';
import './marine.css';
import './hud.css';
import './atelier.css';
import './dent-lab.css';
import {presentationDent,interactDentSession} from './dent.ts';
import {dentRendererReady,dentActionView,clearDentCap,setupDentChart} from './dent-app.ts';
import {sampleMotion,type MotionPose} from './presentation.ts';
import {shapeTouchStick} from './touch-stick.ts';
import {RAIN_WATCH_LABEL,WATCH_MULTIPLIER,watchAvailability,watchSnapshot,watchStop,type WatchMode} from './veille.ts';
import {firstChoiceShelterId} from './toit-modele.ts';
import {buildHelp} from './construction-aide.ts';
import {impactLabel,makeCombatImpact} from './combat-impact.ts';
import {bindOrbitDrag} from './camera-glisse.ts';
import {bindBuildTap} from './construction-tap.ts';
import {bearing,screenOctant,steleBehindRefuge} from './hud-directions.ts';
import {DEFAULT_MIX,readMix,saveMix,type Mix} from './settings.ts';
import {mapSheet} from './carnet.ts';
import {setupChart} from './carte-ui.ts';
import {makeRenderer} from './render.ts';
import {createSoundscape,swingCue,worldCue,type SoundId} from './audio.ts';
import {harvestGesture} from "./hero-action.ts";
import {detailFixationCaisson,siteCite} from './cite.ts';
import {aideOuvrageGoulet,annulerFixation,fixerCaisson,islandToWorld,surLeChantierCite,bifurcationHalle} from './world.ts';
import {WINCH_HAUL,WINCH_SECONDS,WALL_CHARGE_CONFIRMED,CRATE_LIMIT,crateResources,crateTotal,transferCrate,withdrawCrate,manage,wallBraceBlocker,scierieCrateWood,jobs,production,salvageText,buildingNames,stock,recipes,assemble,recipeState,workshopNear,joinWall,costs,costText,toolsCost,act,reach,attack,nearbyCharge,chargeWallCover,atSea,boatPose,choosePassage,passagePreview,navigationUnlocked,morningSteleNearby,sailclothNearby,voyageStatus,quayShelterAdvice,useCable,worldCableGuidance,worldCableStatus,worldCableRoute,worldCarreletStatus,useCarrelet,canLiftQuayCounterweight,counterweightCarryTip,eatCarreletFish,releaseCarreletFish,carreletFishBlocker,CARRELET_FISH_HEAL,REFUGE_COVER_RADIUS,firstStormCold,firstNightPreparation,thermalCare,homeColdRefuge,shoalColdHalt,worldHeight,worldPatelleSite,patelleNear,constructionFromCable,constructionCrateText,canPlace,choose,sailRoofPreparation,settledCampContext,context,footInteraction,footActionReady,craft,dist,eat,heightAt,isDarkening,isNight,isWet,newWorld,objective,OPEN_QUAY_CAP,readyPlanksNearby,place,futureCarnet,restore,serialize,step,underLee,shoalWindShelter,warmth,type Build,type P,type State} from './world.ts';

import {chalkSite,chalkAvailable,chalkVisible,canDrawChalk,canEraseChalk,drawChalk,eraseChalk,alignChalk} from './arpenteur.ts';
import {constructionGround} from './world.ts';
import {forgeSites,forgeView,forgeAction,useForge,forgeWarmth,ferrureStock,ferrureWallIds,forgeLearned,ferrureSupports,canPlaceFerrure,placeFerrure,manageClochesSession} from './fours.ts';
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.getElementById(s) as T;
const canvas=$<HTMLCanvasElement>('scene');
const combatImpact=makeCombatImpact($('combat-impact'),canvas);
// A read-only local compass: coloured sectors are native mount checks, not destinations.
const massifRose=document.createElement('aside');massifRose.id='massif-heading-rose';massifRose.hidden=true;massifRose.innerHTML=`<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="37" fill="#132834e8" stroke="#dcc58f" stroke-width="1"/>${Array.from({length:8},(_,i)=>`<g data-sector="${i}"><path d="M48 9V21" stroke-width="6" stroke-linecap="round"/></g>`).join('')}<g data-cap><path d="M48 65V28M39 37L48 28L57 37" fill="none" stroke="#fff0c0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="48" cy="48" r="3" fill="#fff0c0"/></svg><small>Vert : prêt<br>Ambre : raide</small>`;document.body.append(massifRose);
let massifWarning:PilotageWarning|null=null;const massifBlockedWalk=makeBlockedWalk();let massifViewTurning=false;
function updateMassifRose(rose:ReturnType<typeof mountRose>|undefined,heading:number,camera:number,montageOnly=false){massifRose.hidden=!rose;document.body.classList.toggle('massif-preparing',!!rose);if(!rose)return;const legend=massifRose.querySelector('small')!,legendText=montageOnly?'Vert : montage<br>Ambre : raide':'Vert : prêt<br>Ambre : raide';if(legend.innerHTML!==legendText)legend.innerHTML=legendText;const deg=(a:number)=>180-(a-camera)*180/Math.PI;for(const [i,r] of rose.entries()){const g=massifRose.querySelector<SVGGElement>(`[data-sector="${i}"]`)!;g.setAttribute('transform',`rotate(${deg(r.heading)} 48 48)`);g.dataset.state=r.state;const path=g.firstElementChild!;path.setAttribute('stroke',r.state==='pret'?'#9de8ad':r.state==='raide'?'#ffc270':'#859397');path.setAttribute('stroke-dasharray',r.state==='raide'?'4 3':r.state==='refuse'?'2 5':'none');}massifRose.querySelector('[data-cap]')!.setAttribute('transform',`rotate(${deg(heading)} 48 48)`);massifRose.setAttribute('aria-label',`Caps du traîneau : ${rose.filter(r=>r.state==='pret').length} praticables, ${rose.filter(r=>r.state==='raide').length} raides, autres refusés. Flèche : cap choisi.${montageOnly?' Montage seul : trajet non garanti.':''}`);}

const seedBox=$<HTMLInputElement>('seed');
const slots=$<HTMLSelectElement>('slots');
const book=$<HTMLDialogElement>('workshop');
const intro=$('intro'), openingView=$('opening-view'), menu=$('pause-panel'),choices=$('choice-panel'),construction=$('build-panel');
const surveyPanel=$('survey-panel'),surveyOpen=$<HTMLButtonElement>('survey-open'),surveyAlign=$<HTMLButtonElement>('survey-align'),chalkDraw=$<HTMLButtonElement>('chalk-draw'),chalkErase=$<HTMLButtonElement>('chalk-erase'),buildTool=$<HTMLButtonElement>('build');
const campPanel=document.createElement('section');campPanel.id='massif-camp-panel';campPanel.hidden=true;campPanel.setAttribute('aria-label','Camp alpin');campPanel.innerHTML=`<div class="camp-row"><button type="button" id="camp-roof">Abri de toile</button><button type="button" id="camp-fire">Foyer</button><button type="button" id="camp-assise" hidden>Terrasse</button><button type="button" id="camp-bench" hidden>Établi</button><button type="button" id="camp-back" hidden>Ouvrages</button><select id="assise-method" aria-label="Supports" hidden><option value="bois">Bois</option><option value="pierre">Pierre</option></select><select id="assise-entry" aria-label="Raccord" hidden><option value="">Sans rampe</option><option value="north">Rampe : devant</option><option value="east">Rampe : droite</option><option value="south">Rampe : arrière</option><option value="west">Rampe : gauche</option></select><button type="button" id="camp-close" aria-label="Fermer le chantier">×</button></div><p id="camp-price"></p><p id="camp-placement" role="status">Choisis un ouvrage puis vise le sol.</p><div class="camp-row"><button type="button" id="camp-rotate">Tourner</button><button type="button" id="assise-join" hidden>Accoler</button><button type="button" id="camp-place">Poser</button><button type="button" id="camp-remove">Démonter</button></div>`;construction.after(campPanel);
const campRoof=$<HTMLButtonElement>('camp-roof'),campFire=$<HTMLButtonElement>('camp-fire'),campRotate=$<HTMLButtonElement>('camp-rotate'),campPlace=$<HTMLButtonElement>('camp-place'),campRemove=$<HTMLButtonElement>('camp-remove');
const campAssise=$<HTMLButtonElement>('camp-assise'),campBench=$<HTMLButtonElement>('camp-bench'),campBack=$<HTMLButtonElement>('camp-back'),assiseMethod=$<HTMLSelectElement>('assise-method'),assiseEntrySelect=$<HTMLSelectElement>('assise-entry'),assiseJoinButton=$<HTMLButtonElement>('assise-join');
let campKind:CampKind|'assise'|'etabli'='toit',campPoint:P|null=null,campAngle=0,campConfirm=false,assiseKind:AssiseKind='bois',assiseEntry:AssiseEntry=undefined,assiseJoinMode=false,assiseRemoving=false,assiseSelected:number|null=null,assisesPreview:AssisesPreview|null=null;
const localBenchDialog=document.createElement('dialog');localBenchDialog.id='massif-local-workshop';localBenchDialog.setAttribute('aria-label','Établi du Massif');localBenchDialog.innerHTML=`<header><h2>Établi du Massif</h2><button id="local-bench-close" type="button">Fermer</button></header><div id="local-bench-list"></div><p id="local-bench-note" role="status">Recettes de l’établi, ressources du sac.</p>`;document.body.append(localBenchDialog);
let localBenchSite:'personnel'|'chantier'='personnel',chantierConfirm=false;
const chantierDialog=document.createElement('dialog');chantierDialog.id='massif-chantier-dialog';chantierDialog.setAttribute('aria-label','Ancien chantier');chantierDialog.innerHTML=`<header><h2>Ancien chantier</h2><button id="chantier-close" type="button">Fermer</button></header><p id="chantier-detail" role="status"></p><button id="chantier-repair" type="button">Réparer · 3 bois</button><button id="chantier-remove" type="button">Retirer les planches ajoutées · 3 bois</button><p id="chantier-change-why"></p><button id="chantier-bench" type="button">Établi de versant · Fabriquer</button><p id="chantier-bench-why"></p><button id="chantier-personal-bench" type="button" hidden>Établi installé · Fabriquer</button>`;document.body.append(chantierDialog);
const anchorHold=document.createElement('button');anchorHold.id='massif-anchor-hold';anchorHold.type='button';anchorHold.className='action';anchorHold.hidden=true;anchorHold.setAttribute('aria-label','Maintenir la griffe avec le frein bas (X au clavier)');anchorHold.setAttribute('aria-pressed','false');anchorHold.innerHTML='<span>Griffe</span><small>Tenir + frein</small>';$('tools').append(anchorHold);
const chantierOptIn=document.createElement('button');chantierOptIn.id='chantier-optin';chantierOptIn.type='button';chantierOptIn.hidden=true;chantierOptIn.textContent='LAB103 · Ajouter le chantier à ce carnet';$('retry-models').after(chantierOptIn);

const combeOptIn=document.createElement('button');combeOptIn.id='combe-optin';combeOptIn.type='button';combeOptIn.hidden=true;combeOptIn.textContent='LAB105 · Ajouter la combe à ce carnet';chantierOptIn.after(combeOptIn);
let surveying=false,explicitAlignment=false,useMetalFeet=false,ferrurePreviewValid=false,lastFerrureKey="";
const ferrureButton=$<HTMLButtonElement>('ferrure-toggle');
$('choice-haul').textContent=`Dans ${WINCH_SECONDS} s : ${WINCH_HAUL.bois} bois, ${WINCH_HAUL.pierre} pierres et ${WINCH_HAUL.fibre} fibres`;
const map=$('map-panel'), mapButton=$<HTMLButtonElement>('map-open'), mapClose=$('map-close');
const cableMap=$<HTMLButtonElement>('cable-map');
let mapReturn:HTMLButtonElement|null=null;
const watchButton=$<HTMLButtonElement>('watch'),quayLift=$<HTMLButtonElement>('quay-lift'),quaySail=$<HTMLButtonElement>('quay-sail');
let watching:WatchMode|null=null;
const drawMap=setupChart(map);
const dentMap=setupDentChart(map),massifMap=setupMassifChart(map);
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
function performCarrelet(action:Parameters<typeof useCarrelet>[1]){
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
  heavyAction.hidden=!haul;heavyAction.disabled=!!haul?.disabled;
  if(haul&&heavyAction.textContent!==haul.label)heavyAction.textContent=haul.label;
  cablePanel.hidden=!controls?.station||(!haul&&(pointlessRepair||idleReceiver||idleExhaustedCable));
  if(!controls?.station||cablePanel.hidden)return controls;
  const message=haul?.disabled?'Il manque une corde tressée. Tu peux aussi porter le bloc.':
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
let s=postcard, session=clochesSession(s), adventure=massifSession(session), started=false, mode:Build|null=null, placement:P|null=null, angle=0, azimuth=0;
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
let slot='1',hintStamp=0, tick=0, hudTime=0, saveTime=0, noteTime=0, soundMuted=false;
type Scene=Omit<ReturnType<typeof makeRenderer>,'drawDent'|'dentRenderable'|'clearDent'>&{drawDent?:(w:State,v:NonNullable<ReturnType<typeof presentationDent>>,dt:number,pose:MotionPose)=>void;dentRenderable?:()=>boolean;clearDent?:()=>void;prepareAssisesAssets?:(retry?:boolean)=>Promise<boolean>;assisesRenderable?:()=>boolean;assisesAssetStatus?:()=>"idle"|"loading"|"ready"|"missing";prepareChantierAssets?:(retry?:boolean)=>Promise<boolean>;chantierRenderable?:()=>boolean;chantierAssetStatus?:()=>"idle"|"loading"|"ready"|"missing";prepareAnchorAssets?:(retry?:boolean)=>Promise<boolean>;anchorRenderable?:()=>boolean;anchorAssetStatus?:()=>"idle"|"loading"|"ready"|"missing"};
let scene:Scene;
const massifRequested=new URLSearchParams(location.search).get('massif-lab')==='1';
const assisesRequested=massifRequested&&new URLSearchParams(location.search).get('assises-lab')==='1';
const chantierRequested=massifRequested&&new URLSearchParams(location.search).get('chantier-lab')==='1';
const anchorRequested=massifRequested&&new URLSearchParams(location.search).get('frein-lab')==='1';
const combeRequested=massifRequested&&new URLSearchParams(location.search).get('combe-lab')==='1';
if(assisesRequested||chantierRequested||anchorRequested||combeRequested)document.body.classList.add('assises-lab-status');
const dentRequested=massifRequested||new URLSearchParams(location.search).get('dent-lab')==='1';let dentContextLost=false,dentSceneActive=false,lastDentReady=false;
const dentRenderable=()=>!dentContextLost&&dentRendererReady(dentRequested,scene);
let lastMassifReady=false,lastMassifScene:'idle'|'loading'|'ready'|'missing'='idle',massifPreparing=false,massifHeading=0,massifControl:SledControl={steer:0,brake:false};let anchorPointer:number|null=null,anchorKeyboard=false;
const massifReady=()=>dentRenderable()&&massifRendererReady(massifRequested,scene);
const campReady=()=>massifReady()&&scene?.campRenderable()===true;
const assisesReady=()=>assisesRequested&&massifReady()&&scene?.assisesRenderable?.()===true;
const chantierReady=()=>chantierRequested&&massifReady()&&scene?.chantierRenderable?.()===true;
const anchorReady=()=>anchorRequested&&massifReady()&&scene?.anchorRenderable?.()===true;
const combeReady=()=>combeRequested&&massifReady()&&scene?.combeRenderable?.()===true;
const requiresMassif=(q:MassifSession)=>!!q.massif||!!q.sled;
const readVisit=(raw:string)=>readVisitWithRenderer(raw,dentRenderable(),massifReady(),campReady(),assisesReady(),chantierReady(),anchorReady(),combeReady());
const dentSuspended=()=>!!session.dentEngaged&&!dentRenderable()||requiresMassif(adventure)&&!massifReady()||!!adventure.camp&&!campReady()||!!adventure.assises&&!assisesReady()||!!adventure.chantier&&!chantierReady()||!!adventure.anchor&&!anchorReady()||!!adventure.combe&&!combeReady();
const clearMassifScene=()=>{scene?.clearMassif?.();lastMassifScene='idle';};
const massifSceneBlocked=()=>!!adventure.massif?.trip&&scene?.massifSceneState()!=='ready';
const cancelMassifPrepare=()=>{massifPreparing=false;};
function clearDentScene(){if(dentSceneActive){scene?.clearDent?.();dentSceneActive=false;}}
const keys=new Set<string>();
let joy={x:0,z:0},joystickID=-1,lag=0;
const SIM_DT=1/60;
let previousMotion:MotionPose|undefined;
const motionPose=():MotionPose=>{
  const massif=presentationMassif(adventure),dent=presentationDent(session),v=massif??dent??presentationCloches(session),p=v?.player??s.player;
  return {x:p.x,z:p.z,a:p.a,zone:massif?'massif-'+massif.mode:dent?(dent.atSea?'dent-sea':'dent'):v?(v.atSea?'cloches-sea':'cloches'):atSea(s)?'sea':s.region};
};
const storageKey=(n=slot)=>saveKey(n);

function getEntry(id=slot){
  try{return readCarnet(id,true,dentRenderable(),massifReady(),campReady(),assisesReady(),chantierReady(),anchorReady(),combeReady());}catch{return null;}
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
const validSnapshot=(raw:string)=>!!readVisit(raw);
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
function save(visible=false){
  if(!started)return false;
  try {
    if(!writer.write(localStorage,saveMassifSession(adventure),rotateSnapshot)){noteConflict();return false;}
    rotateSnapshot=validSnapshot;
    if(visible)feedback('Partie enregistrée dans l’emplacement '+slot+'.');
    return true;
  }catch{if(visible)feedback('Sauvegarde locale impossible. Exporte la partie pour la conserver.',false);return false;}
}
function canLeaveSlot(){
  if(save())return true;
  feedback('Ta partie reste ouverte. Exporte-la ou copie-la dans un carnet libre avant de quitter cet emplacement.',false);
  return false;
}
function anchorHeld(){return anchorPointer!==null||anchorKeyboard||keys.has('x');}
function releaseAnchorHold(){const pointer=anchorPointer;anchorPointer=null;anchorKeyboard=false;keys.delete('x');if(pointer!==null&&anchorHold.hasPointerCapture(pointer))anchorHold.releasePointerCapture(pointer);clearAnchorVisual(adventure);massifControl=anchorControl(adventure,massifControl,false,false);anchorHold.setAttribute('aria-pressed','false');}
function releaseAnchorBrake(){if(adventure.anchor&&!keys.has('s')&&!keys.has('arrowdown')&&joy.z<=.18){clearAnchorVisual(adventure);massifControl={...massifControl,brake:false};}}
function stopMovement(){massifBlockedWalk.reset();keys.clear();releaseAnchorHold();massifControl={steer:0,brake:false};joy={x:0,z:0};joystickID=-1;knob.style.transform='';}
function lockControls(){combatImpact.clear();stopOrbit();stopBuildTap();stopMovement();tick=0;lag=0;previousMotion=undefined;}
let followingColdHalt=false;
function begin(w:State,bytes:SlotBytes=emptySlot(),qualified?:MassifSession|null,canRotate=validSnapshot){
  if(qualified?.core.dentEngaged&&!dentRenderable()||qualified&&requiresMassif(qualified)&&!massifReady()||qualified?.camp&&!campReady()||qualified?.assises&&!assisesReady()||qualified?.chantier&&!chantierReady()||qualified?.anchor&&!anchorReady()||qualified?.combe&&!combeReady()){feedback(newerCarnetMessage,false);return;}
  clearMassifScene();clearDentScene();dentMap.hide();massifMap.hide();cancelMassifPrepare();cancelCamp();
  trackSlot(bytes,canRotate);
  recentFeedback=[];recentPanel.open=false;drawRecentFeedback();
  watching=null;routeExpanded=false;followingColdHalt=false;
  s=w;adventure=qualified??massifSession(clochesSession(w));session=adventure.core;lastFerrureKey="";started=true;intro.hidden=true;menu.hidden=true;choices.hidden=true;map.hidden=true;closeSurvey();cancelBuild();
  document.body.classList.add('in-game');if(adventure.sled?.mode==='riding')menu.hidden=false;lockControls();hud();save();if(!menu.hidden)$('resume').focus();
}
function pause(){
  if(!started||!choices.hidden||!map.hidden)return;
  if(!menu.hidden&&(dentSuspended()||massifSceneBlocked())){feedback(massifSceneBlocked()?(scene.massifSceneState()==='missing'?'Modèles du Massif indisponibles · réessaie dans Modèles 3D.':'Chargement des modèles du Massif…'):'Affichage 3D interrompu. Attends son retour avant de reprendre.',false);return;}
  watching=null;
  closeSurvey();cancelMassifPrepare();cancelCamp();menu.hidden=!menu.hidden;lockControls();
  if(!menu.hidden){save();if(chantierRequested||combeRequested)modelStatus();$('resume').focus();}
  else {if(anchorRequested||combeRequested)hud();$('pause').focus();}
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
  const restoreFocus=construction.contains(document.activeElement);
  stopBuildTap();allowCrate=false;useMetalFeet=false;explicitAlignment=false;mode=null;placement=null;construction.hidden=true;s.cameraMode='joueur';renderGhost();
  if(restoreFocus)$('build').focus({preventScroll:true});
}
function occupied(id:string){
  try{return localStorage.getItem(saveKey(id))!==null||localStorage.getItem(saveKey(id)+'-backup')!==null;}
  catch{return false;}
}
function showSave(){
  updateMassifAssetNotice();
  const best=getSave()?slot:ids.find(id=>getSave(id));
  $('continue').hidden=!best;
  intro.classList.toggle('has-carnets',ids.some(occupied));
  if(best){slot=best;slots.value=best;}
}
async function importCarnet(file:File,stillOpen:()=>boolean,reprise=false):Promise<CarnetImport|null>{
  if(file.size>(massifReady()?360_000:170_000))return {error:'Sauvegarde trop volumineuse.'};
  const source=await file.text().catch(()=>'');
  if(!stillOpen())return null;
  const next=readVisit(source);
  if(!next)return {error:futureCarnet(source)?newerCarnetMessage:'Sauvegarde invalide ou incompatible.'};
  const free=ids.find(id=>!occupied(id));
  if(!free)return {error:'Aucun emplacement libre ; aucun carnet n’a été écrasé.'};
  if(reprise&&!canLeaveSlot())return null;
  let raw:string;
  try{
    raw=saveMassifSession(next);
    // Let the same writer confirm both copies are empty. Do not select or
    // resume this adventure before the imported snapshot really exists.
    if(!slotWriter(storageKey(free),emptySlot()).write(localStorage,raw,value=>!!readVisit(value)))
      return {error:'Ce carnet a changé. Aucun carnet n’a été écrasé.'};
  }catch{return {error:'Impossible d’enregistrer ce carnet. Vérifie le stockage du navigateur.'};}
  if(reprise){
    slot=slots.value=free;
    begin(next.core.world,{raw,backup:null},next);
  }else showSave();
  return {id:free};
}
const openCarnets=setupCarnets(id=>{
  const entry=getEntry(id);if(!entry?.state){showSave();return;}
  sounds.unlock();
  slot=slots.value=id;
  begin(entry.state,entry.bytes,entry.adventure,entry.canRotate);
},id=>{
  showSave();
  feedback('Carnet '+id+' supprimé. Tu peux lancer une nouvelle partie.');
  $('start').focus();
},importCarnet,true,dentRenderable,massifReady,campReady,assisesReady,chantierReady,anchorReady,combeReady);
window.addEventListener('storage',e=>{
  if(!intro.hidden){showSave();return;}
  if(started&&(e.key===null||e.key===storageKey()||e.key===storageKey()+'-backup')){
    try{if(writer.changed(localStorage))noteConflict();}catch{}
  }
});
$('retry-models').onclick=()=>{if(combeRequested&&scene.combeAssetStatus?.()==='missing')startCombeAssetCheck(true);if(anchorRequested&&scene.anchorAssetStatus?.()==='missing')startAnchorAssetCheck(true);if(chantierRequested&&scene.chantierAssetStatus?.()==='missing')startChantierAssetCheck(true);if(assisesRequested&&scene.assisesAssetStatus?.()==='missing')startAssisesAssetCheck(true);if(massifRequested&&scene.campAssetStatus()==='missing')startCampAssetCheck(true);if(requiresMassif(adventure)&&(scene.massifAssetStatus()!=='ready'||scene.massifSceneState()==='missing'))startMassifAssetCheck(true);else scene.retryModels();};
function modelStatus(){combeOptIn.hidden=!combeReady()||!!adventure.combe||!combeActivationPreview(adventure).ok;chantierOptIn.hidden=!chantierReady()||!!adventure.chantier||!chantierActivationPreview(adventure).ok;if(adventure.massif?.trip||requiresMassif(adventure)&&scene.massifAssetStatus()!=='ready'){const st=adventure.massif?.trip?scene.massifSceneState():scene.massifAssetStatus();$('models-status').textContent=st==='ready'?'Massif · traîneau, assise, refuges et balises Blender':st==='missing'?'Modèles Blender du Massif indisponibles · partie suspendue.':'Chargement des modèles Blender du Massif…';$('retry-models').hidden=st!=='missing'&&scene.campAssetStatus()!=='missing'&&scene.assisesAssetStatus?.()!=='missing'&&scene.chantierAssetStatus?.()!=='missing'&&scene.anchorAssetStatus?.()!=='missing'&&scene.combeAssetStatus?.()!=='missing';if(scene.campAssetStatus()==='missing')$('models-status').textContent+=' · Camp indisponible';if(assisesRequested)$('models-status').textContent+=assisesReady()?' · Terrasses et établi Blender':' · Terrasses indisponibles';if(chantierRequested)$('models-status').textContent+=chantierReady()?' · Ancien chantier Blender':scene.chantierAssetStatus?.()==='loading'?' · Chantier en chargement':' · Chantier indisponible';if(anchorRequested)$('models-status').textContent+=anchorReady()?' · Griffe Blender':scene.anchorAssetStatus?.()==='loading'?' · Griffe en chargement':' · Griffe indisponible';if(combeRequested)$('models-status').textContent+=combeReady()?' · Combe Blender':scene.combeAssetStatus?.()==='loading'?' · Combe en chargement':' · Combe indisponible';return;}
  const excursion=nomsExcursion(session);
  if(excursion){$('models-status').textContent=session.excursion?.kind==='dent'&&!dentRenderable()?'Affichage interrompu. Partie suspendue.':excursion.modeles;$('retry-models').hidden=true;return;}
  const {rivage,hero,axe,bench,casier,potager,scierie,ponton,stationsCable,vestiges,refugeRoche,quaiRivage,ressources,canot,bacCable,foyer,mur,murPreview,treuilRivage,toit,toitPreview,voileRefuge}=canvas.dataset;
  const hasBench=s.buildings.some(b=>b.kind==='etabli');
  const hasCrate=s.buildings.some(b=>b.kind==='casier');
  const hasHearth=s.buildings.some(b=>b.kind==='feu');
  const hasWall=murPreview!=='aucun'||s.buildings.some(b=>b.kind==='mur');
  const chosen=firstChoiceShelterId(s);
  const hasRecovered=!!chosen&&s.region==='home'&&dist(s.player,s.shelter)<38;
  const hasRoof=toitPreview!=='aucun'||s.buildings.some(b=>b.kind==='toit'&&b.id!==chosen);
  const hasGarden=s.buildings.some(b=>b.kind==='jardin');
  const hasSawmill=s.buildings.some(b=>b.kind==='scierie');
  const hasPier=s.region==='shoal';
  const hasBasket=hasPier&&s.shoalVisited&&!atSea(s);
  const hasVestiges=vestiges==='blender'||vestiges==='secours';
  const hasRefuge=s.region==='home'&&dist(s.player,s.shelter)<38;
  const hasQuay=s.region==='home'&&dist(s.player,s.rack)<38;
  const hasCanot=navigationUnlocked(s);
  const label=(v?:string)=>v==='blender'?'Blender':'secours';
  const text='Décor 3D · '+label(rivage)+' — Naufragé · '+label(hero)+(s.axe?' — Hache · '+label(axe):'')+(hasBench?' — Établi · '+label(bench):'')+(hasGarden?' — Potager · '+label(potager):'')+(hasSawmill?' — Scierie · '+label(scierie):'')+(hasCrate?' — Casier · '+label(casier):'')+(hasPier?' — Ponton du Goulet · '+label(ponton)+' — Stations du câble · '+label(stationsCable):'')+(hasVestiges?' — Vestiges · '+label(vestiges):'');
  const models=text+(hasRefuge?' — Refuge sous roche · '+label(refugeRoche):'')+(hasQuay?' — Quai de départ · '+label(quaiRivage)+' — Treuil · '+label(treuilRivage):'')+' — Ressources · '+label(ressources)+(hasCanot?' — Canot · '+label(canot):'')+(hasBasket?' — Bac du câble · '+label(bacCable):'')+(hasHearth?' — Foyer · '+label(foyer):'')+(hasWall?' — Mur · '+label(mur):'')+(hasRoof?' — Abri construit · '+label(toit):'')+(hasRecovered?' — Voile récupérée · '+label(voileRefuge):'');
  const withAnchor=models+(anchorRequested?(anchorReady()?' — Griffe Blender':scene.anchorAssetStatus?.()==='loading'?' — Griffe en chargement':' — Griffe indisponible'):'');const withCombe=withAnchor+(combeRequested?(combeReady()?' — Combe Blender':scene.combeAssetStatus?.()==='loading'?' — Combe en chargement':' — Combe indisponible'):'');if($('models-status').textContent!==withCombe)$('models-status').textContent=withCombe;
  $('retry-models').hidden=scene.combeAssetStatus?.()!=='missing'&&scene.anchorAssetStatus?.()!=='missing'&&rivage==='blender'&&hero==='blender'&&(!s.axe||axe==='blender')&&(!hasBench||bench==='blender')&&(!hasCrate||casier==='blender')&&(!hasGarden||potager==='blender')&&(!hasSawmill||scierie==='blender')&&(!hasPier||ponton==='blender'&&stationsCable==='blender')&&(!hasVestiges||vestiges==='blender')&&(!hasRefuge||refugeRoche==='blender')&&(!hasQuay||quaiRivage==='blender'&&treuilRivage==='blender')&&ressources==='blender'&&(!hasCanot||canot==='blender')&&(!hasBasket||bacCable==='blender')&&(!hasHearth||foyer==='blender')&&(!hasWall||mur==='blender')&&(!hasRoof||toit==='blender')&&(!hasRecovered||voileRefuge==='blender');
}
function outcome(r:{ok:boolean,why:string},tone:SoundId='outil',refusedTone:SoundId='erreur'){
  watching=null;
  if(r.ok)massifBlockedWalk.reset();
  feedback(r.why,r.ok);sounds.play(r.ok?tone:refusedTone);if(r.ok)save();hud();
}
let sailclothOpener:HTMLElement|null=null;
function openSailcloth(opener=$('gather')){
  sailclothOpener=opener;
  const {fireAtRefuge,missing}=sailRoofPreparation(s);
  const needs=[missing.bois?missing.bois+' bois':'',missing.pierre?missing.pierre+' pierre'+(missing.pierre>1?'s':''):''].filter(Boolean).join(', ');
  $('choice-roof-fire').textContent=fireAtRefuge?'Foyer déjà au refuge.':needs?'Foyer à poser : manque '+needs+' dans ton sac.':'Foyer à poser : matériel dans ton sac.';
  choices.hidden=false;lockControls();choices.querySelector('button')?.focus();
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
forgeConfirm.onclick=()=>{const result=useForge(session,'shelter');closeForge();outcome(result);};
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
  if(blocked()||session.excursion?.kind==='dent'||!session.arpentage||(presentationCloches(session)?.atSea??atSea(s)))return;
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
function action(){
  if(blocked())return;
  if(adventure.massif?.trip){if(!campPanel.hidden)return;const view=massifActionView(adventure,massifReady(),massifPreparing,massifHeading);const resource=view.kind==='none'?combeActionView(adventure,combeReady()):null;if(resource?.ready){const n=reachCombe(adventure),r=gatherCombe(adventure,resource.id);if(r.ok&&n)scene.gesture(s,harvestGesture(n,s.axe,s.atelier?.pic),n,n.id);outcome(r);return;}if(view.kind==='none'&&chantierReady()&&chantierView(adventure)?.action){openChantier();return;}if(view.kind==='none'&&assisesReady()&&localBenchAccess(adventure).ok){openLocalBench();return;}if(!view.ready)return;const previouslySeen=!!adventure.massif?.seen;const r=view.kind==='ride'?dismountMassifSled(adventure):view.kind==='prepare'?mountMassifSled(adventure,massifHeading):interactMassifSession(adventure);if(r.ok){if(!previouslySeen&&adventure.massif?.seen){if(chantierReady())enableAncienChantier(adventure);if(combeReady())enableCombe(adventure);}cancelMassifPrepare();lockControls();if(!adventure.massif?.trip)clearMassifScene();}outcome(r);return;}
  if(massifReady()&&massifPassageDisponible(adventure)){const r=interactMassifSession(adventure);if(r.ok){lockControls();clearDentScene();}outcome(r);return;}
  if(surveying){surveyAct('draw');return;}
  if(session.excursion?.kind==='dent'){const a=dentActionView(session,dentRenderable());if(!a.ready)return;const r=interactDentSession(session);if(r.ok){clearDentCap(session);lockControls();if(session.excursion?.kind!=='dent')clearDentScene();}outcome(r);return;}
  if(session.excursion){
    const trip=presentationCloches(session)!,work=forgeAction(session);
    if(!trip.atSea&&!trip.action&&work?.kind==='shelter'&&work.ready){watching=null;lockControls();forgeDialog.showModal();forgeCancel.focus({preventScroll:true});hud();return;}
    const wasSea=session.excursion.nav.mode==='sailing',r=interactClochesSession(session);
    if(wasSea!==(session.excursion?.nav.mode==='sailing'))lockControls();
    outcome(r);return;
  }
  if(mode){applyBuild();return;}
  if(dentActionView(session,dentRenderable()).kind==='pass'){const r=interactDentSession(session);if(r.ok)lockControls();outcome(r);return;}
  if(clochesPassageDisponible(session)){const r=interactClochesSession(session);if(r.ok)lockControls();outcome(r);return;}
  const sailed=atSea(s),target=sailed?null:footInteraction(s);
  // Après le treuil, dans la lisière du premier quai, expliquer seulement le geste hors de portée.
  if(target?.kind==='none'&&s.region==='home'&&s.cargo==='pris'&&!s.shoalVisited&&s.t>=900&&navigationUnlocked(s)&&
    s.nav.mode==='moored'&&s.nav.dock==='home'&&dist(s.player,s.rack)<4.4&&s.player.temp>35&&!nearbyCharge(s)){
    feedback('Approche la cale pour embarquer.');
    return;
  }
  const node=target?.kind==='gather'?reach(s):undefined;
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
function blocked(){return chantierDialog.open||localBenchDialog.open||book.open||finaleDialog.open||forgeDialog.open|| !started||!menu.hidden||!choices.hidden||!map.hidden||dentSuspended()||massifSceneBlocked();}
function openMap(trigger?:HTMLButtonElement){
  const isMassif=!!adventure.massif?.trip,isDent=!isMassif&&session.excursion?.kind==='dent';
  if(isMassif?!(adventure.massif?.seen&&massifReady()):session.excursion&&!(isDent?session.dentSeen&&dentRenderable():session.seen))return;
  if(blocked())return;
  const active=document.activeElement;
  mapReturn=trigger??(active instanceof HTMLButtonElement&&cablePanel.contains(active)?active:mapButton);
  watching=null;
  if(mode)cancelBuild();closeSurvey();
  cancelMassifPrepare();cancelCamp();dentMap.hide();massifMap.hide();if(isMassif){if(!massifMap.show(adventure))return;}else if(isDent)dentMap.show(session);else drawMap(session);
  map.hidden=false;lockControls();save();(isMassif?massifMap.close:isDent?dentMap.close:mapClose).focus();hud();
}
function closeMap(){
  if(map.hidden)return;
  // Le HUD restaure d'abord les commandes visibles de la cale (et le bon bouton Carte).
  map.hidden=true;dentMap.hide();massifMap.hide();if(adventure.sled?.mode==='riding')menu.hidden=false;lockControls();hud();if(!menu.hidden){$('resume').focus();return;}
  const next=[mapReturn,cableMap,mapButton].find(b=>b&&!b.hidden&&!b.disabled&&b.getClientRects().length);
  mapReturn=null;
  next?.focus({preventScroll:true});
}
mapButton.addEventListener('click',()=>openMap(mapButton));
cableMap.addEventListener('click',()=>openMap(cableMap));
mapClose.addEventListener('click',closeMap);dentMap.close.addEventListener('click',closeMap);massifMap.close.addEventListener('click',closeMap);
function clearBlockedWalkForTurn(){if(massifBlockedWalk.blocked()){massifBlockedWalk.reset();hud();}else massifBlockedWalk.reset();}
function rotateCamera(delta:number){clearBlockedWalkForTurn();scene.turn(delta);}
function getFront():P{
  return{x:Math.round(s.player.x+Math.sin(s.player.a)*2.8),z:Math.round(s.player.z+Math.cos(s.player.a)*2.8)};
}
let snapWalls=true,allowCrate=false;
function checkBuild(kind:Build,p:P,a:number,crate=allowCrate){return kind==='mur'&&useMetalFeet?canPlaceFerrure(session,p,a,crate):canPlace(s,kind,p,a,crate);}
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
  const p=mode?getPlace():null;
  ferrurePreviewValid=!!mode&&!!p&&checkBuild(mode,p,angle,allowCrate).ok;
  scene.setGhost?.(mode,p,angle,ferrurePreviewValid);
}
function prepareBuild(selected:Build='feu'){
  if(adventure.massif?.trip){toggleCamp();return;}
  if(session.excursion){showSurvey();return;}
  if(blocked()||atSea(s))return;
  if(surveying){closeSurvey();hud();return;}
  watching=null;stopOrbit();
  if(mode){cancelBuild();hud();return;}
  mode=selected;placement=null;angle=0;useMetalFeet=false;explicitAlignment=false;construction.hidden=false;s.cameraMode='construction';highlightBuild();renderGhost();hud();
}
function highlightBuild(){
  $('build-deck').hidden=!s.atelier?.bench2;surveyOpen.hidden=!session.arpentage;
  if(mode){
    const [name,copy]=buildHelp[mode];
    if($('build-help-name').textContent!==name){
      $('build-help-name').textContent=name;
      $('build-help-text').textContent=copy;
    }
  }
  ferrureButton.hidden=mode!=='mur'||!forgeLearned(session);ferrureButton.disabled=!ferrureStock(session);
  ferrureButton.textContent='Sabots · '+ferrureStock(session);ferrureButton.setAttribute('aria-pressed',String(useMetalFeet));
  $('snap').hidden=mode!=='mur'&&mode!=='porte';
  $('snap').textContent=snapWalls&&!explicitAlignment?'Lié':'Libre';
  $('snap').setAttribute('aria-pressed',String(snapWalls&&!explicitAlignment));
  document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.build===mode)));
}
function applyBuild(){
  if(!mode||blocked())return;
  const point=getPlace(),metal=mode==='mur'&&useMetalFeet,r=metal?placeFerrure(session,point,angle,allowCrate):place(s,mode,point,angle,allowCrate);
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
  $('inventory').textContent=(s.axe?'Hache · ':'')+'Bois '+s.bag.bois+' · Pierre '+s.bag.pierre+' · Fibre '+s.bag.fibre+' · Baies '+s.bag.baies;
  for(const key of ['bois','pierre','fibre','baies'] as const){
    const n=s.bag[key];
    $('pack-'+key).textContent=n>=10000?Math.floor(n/1000)+'k':String(n);
  }
}
function hudDent(d:NonNullable<ReturnType<typeof presentationDent>>){
  $('watch').hidden=true;voyageBar.hidden=true;voyageExpand.hidden=true;routeExpanded=false;marker.hidden=true;objectivePoint=null;hint.hidden=false;combatCover.textContent='';
  bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':'Jour')+(isWet(s.t)?' · Pluie':''),screenOctant(0,-1,azimuth));
  $('objective').textContent=nomsExcursion(session)!.marker;
  $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp);
  for(const key of ['hp','stamina','temp'] as const){const gauge=$('gauge-'+key),value=Math.round(s.player[key]);gauge.style.setProperty('--level',value+'%');gauge.querySelector('b')!.textContent=String(value);}
  const coverMark=$('sheltered'),label=!d.atSea?(d.exposure.covered?'À couvert':d.exposure.leeward?'Sous le vent':null):null;coverMark.hidden=!label;
  if(label){coverMark.title=label;coverMark.querySelector('small')!.textContent=label;coverMark.querySelector('use')!.setAttribute('href',d.exposure.covered?'#act-tent':'#stat-wind');}
  for(const id of ['craft','attack'])$<HTMLButtonElement>(id).disabled=true;
  buildTool.disabled=true;buildTool.querySelector('span')!.textContent='Construire';mapButton.disabled=!session.dentSeen||!dentRenderable();mapButton.setAttribute('aria-label',mapButton.disabled?'Carte indisponible avant accostage':'Ouvrir la carte de la Dent');mapButton.title=mapButton.disabled?'Carte indisponible':'Carte de la Dent (M)';
  document.body.classList.toggle('aboard',d.atSea);quayLift.hidden=true;quaySail.hidden=true;cablePanel.hidden=true;
  const a=massifReady()&&massifPassageDisponible(adventure)?massifActionView(adventure,true,false,0):dentActionView(session,dentRenderable()),button=$<HTMLButtonElement>('gather');button.querySelector('span')!.textContent=a.label;button.setAttribute('aria-label',a.label);button.removeAttribute('aria-describedby');button.removeAttribute('data-resource-target');button.removeAttribute('data-local-passage');button.disabled=!a.ready||blocked();button.classList.toggle('primary',!button.disabled);
  bearing(hint,a.hint+(a.target&&!d.atSea?' · '+(a.targetKind==='shelter'?'Abri ':'Quai ')+Math.round(dist(d.player,a.target))+' m':''),a.target?screenOctant(a.target.x-d.player.x,a.target.z-d.player.z,azimuth):null);
}
function resetAssiseChoice(){assiseJoinMode=false;assiseRemoving=false;assiseSelected=null;assiseKind='bois';assiseEntry=undefined;assiseMethod.value='bois';assiseEntrySelect.value='';assisesPreview=null;}
function cancelCamp(){if(campPanel.hidden)return;campPanel.hidden=true;document.body.classList.remove('massif-camp-open');campPoint=null;campConfirm=false;resetAssiseChoice();stopBuildTap();}
function toggleCamp(){const v=presentationMassif(adventure);if(blocked()||!campReady()&&!assisesReady()||v?.mode!=='walking')return;if(!campPanel.hidden){cancelCamp();hud();return;}cancelMassifPrepare();lockControls();campKind=campReady()?(adventure.camp?.roof&&!adventure.camp?.fire?'feu':'toit'):'assise';campPoint=null;campAngle=0;campConfirm=false;resetAssiseChoice();campPanel.hidden=false;document.body.classList.add('massif-camp-open');hud();}
function chooseCamp(kind:typeof campKind){if(campPanel.hidden||blocked()||((kind==='assise'||kind==='etabli')?!assisesReady():!campReady()))return;campKind=kind;campConfirm=false;campPoint=null;resetAssiseChoice();updateCampPanel();}
function aimCamp(x:number,y:number){if(campPanel.hidden||blocked()||!campReady()&&!assisesReady())return;const p=scene.aim(x,y);campPoint=p?(campKind==='assise'||campKind==='etabli'?{x:p.x,z:p.z}:{x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10}):null;campConfirm=false;if(campKind==='assise'&&assiseRemoving)assiseSelected=campPoint?selectAssiseAt(adventure,campPoint):null;updateCampPanel();}
function rotateCamp(){if(campPanel.hidden||blocked())return;if(campKind==='assise'&&assiseRemoving){assiseRemoving=false;assiseSelected=null;campPoint=null;campConfirm=false;updateCampPanel();return;}if(campKind==='feu'||campKind==='assise'&&assiseJoinMode)return;campAngle=(campAngle+Math.PI/4)%(2*Math.PI);campConfirm=false;updateCampPanel();}
function updateCampPanel(){
 if(campPanel.hidden)return;const assise=campKind==='assise',bench=campKind==='etabli',deckReady=assisesReady(),campAvailable=campReady();
 assisesPreview=null;campPanel.dataset.kind=campKind;campPanel.dataset.assises=deckReady?"yes":"no";campRoof.hidden=assise||!campAvailable;campFire.hidden=assise||!campAvailable;campAssise.hidden=assise||!deckReady;campBench.hidden=assise||!deckReady;campBack.hidden=!assise;assiseMethod.hidden=!assise||assiseRemoving;assiseEntrySelect.hidden=!assise||assiseRemoving;assiseJoinButton.hidden=!assise||assiseRemoving;assiseJoinButton.setAttribute('aria-pressed',String(assiseJoinMode));assiseJoinButton.textContent=assiseJoinMode?'Accolé':'Accoler';campRotate.textContent='Tourner';campRotate.disabled=false;campPlace.textContent='Poser';campRemove.textContent=campConfirm?'Confirmer le démontage':'Démonter';campRoof.textContent=(deckReady?'Abri':'Abri de toile')+(adventure.camp?.roof?' ✓':'');campFire.textContent='Foyer'+(adventure.camp?.fire?' ✓':'');campBench.textContent='Établi'+(adventure.assises?.bench?' ✓':'');campRoof.setAttribute('aria-pressed',String(campKind==='toit'));campFire.setAttribute('aria-pressed',String(campKind==='feu'));campBench.setAttribute('aria-pressed',String(bench));
 if(assise){
  if(assiseRemoving){const r=assiseRemovalView(adventure,assiseSelected);$('camp-price').textContent='Récupération : '+assisesCost(r.refund);$('camp-placement').textContent=campConfirm?'Confirme : seules les pièces non partagées seront rendues.':r.why;campRotate.hidden=false;campRotate.textContent='Revenir à la pose';campPlace.hidden=true;campRemove.hidden=false;campRemove.disabled=!r.ok||blocked();campPanel.dataset.preview=r.ok?'valide':campPoint?'refuse':'aucun';return;}
  const r=assisePlacementView(adventure,campPoint,campAngle,assiseKind,assiseEntry,assiseJoinMode);assisesPreview=r.ghost;$('camp-price').textContent=r.cost?'Coût : '+assisesCost(r.cost):'Coût selon les vrais appuis';$('camp-placement').textContent=r.why;campRotate.hidden=false;campRotate.disabled=assiseJoinMode;campPlace.hidden=false;campPlace.disabled=!r.ok||blocked();campRemove.hidden=!adventure.assises?.decks.length;campRemove.disabled=blocked();campRemove.textContent='Démonter';campPanel.dataset.preview=r.ok?'valide':campPoint?'refuse':'aucun';return;
 }
 if(bench){const exists=!!adventure.assises?.bench,r=benchPlacementView(adventure,campPoint,campAngle),rem=benchRemovalView(adventure);assisesPreview=exists?null:r.ghost;$('camp-price').textContent=(exists?'Récupération : ':'Coût : ')+assisesCost(r.cost);$('camp-placement').textContent=exists?(campConfirm?'Confirme le démontage : composants rendus.':rem.why):r.why;campRotate.hidden=exists;campPlace.hidden=exists;campPlace.disabled=!r.ok||blocked();campRemove.hidden=!exists;campRemove.disabled=!rem.ok||blocked();campPanel.dataset.preview=r.ok&&!exists?'valide':campPoint?'refuse':'aucun';return;}
 const kind=campKind as CampKind,exists=kind==='toit'?!!adventure.camp?.roof:!!adventure.camp?.fire,r=campPlacementView(adventure,kind,campPoint,campAngle),rem=previewRemoveMassifCamp(adventure,kind);$('camp-price').textContent=(exists?'Récupération : ':'Coût : ')+campCost(kind);$('camp-placement').textContent=exists?(campConfirm?'Confirme le démontage : tu récupéreras '+campCost(kind)+'.':kind==='feu'?(massifCampFireBurns(adventure)?'Foyer allumé. ':'Foyer éteint sous la pluie. ')+rem.why:rem.why):r.why;campRotate.hidden=exists||kind!=='toit';campPlace.hidden=exists;campPlace.disabled=!r.ok||blocked();campRemove.hidden=!exists;campRemove.disabled=!rem.ok||blocked();campPanel.dataset.preview=r.ok&&!exists?'valide':campPoint?'refuse':'aucun';
}
campRoof.onclick=()=>chooseCamp('toit');campFire.onclick=()=>chooseCamp('feu');campAssise.onclick=()=>chooseCamp('assise');campBench.onclick=()=>chooseCamp('etabli');campBack.onclick=()=>chooseCamp(campReady()?'toit':'etabli');campRotate.onclick=rotateCamp;$('camp-close').onclick=()=>{cancelCamp();hud();};
assiseMethod.onchange=()=>{assiseKind=assiseMethod.value==='pierre'?'pierre':'bois';campConfirm=false;updateCampPanel();};assiseEntrySelect.onchange=()=>{assiseEntry=(assiseEntrySelect.value||undefined) as AssiseEntry;campConfirm=false;updateCampPanel();};assiseJoinButton.onclick=()=>{assiseJoinMode=!assiseJoinMode;campConfirm=false;updateCampPanel();};
campPlace.onclick=()=>{if(campPanel.hidden||blocked()||!campPoint)return;
 if(campKind==='assise'){if(!assisesReady()||assiseRemoving)return;const v=assisePlacementView(adventure,campPoint,campAngle,assiseKind,assiseEntry,assiseJoinMode);if(!v.ok||!v.request)return;const r=placeMassifAssise(adventure,v.request);if(r.ok)cancelCamp();outcome(r,'poser');return;}
 if(campKind==='etabli'){if(!assisesReady())return;const r=placeMassifBench(adventure,campPoint,campAngle);if(r.ok)cancelCamp();outcome(r,'poser');return;}
 if(!campReady())return;const r=placeMassifCamp(adventure,campKind,campPoint,campAngle);if(r.ok)cancelCamp();outcome(r,'poser');};
campRemove.onclick=()=>{if(campPanel.hidden||blocked())return;
 if(campKind==='assise'){if(!assisesReady())return;if(!assiseRemoving){assiseRemoving=true;assiseSelected=null;campPoint=null;campConfirm=false;updateCampPanel();return;}const r=assiseRemovalView(adventure,assiseSelected);if(!r.ok||assiseSelected===null){outcome(r);return;}if(!campConfirm){campConfirm=true;updateCampPanel();return;}const done=removeMassifAssise(adventure,assiseSelected);if(done.ok)cancelCamp();outcome(done,'poser');return;}
 if(campKind==='etabli'){if(!assisesReady())return;const r=benchRemovalView(adventure);if(!r.ok){outcome(r);return;}if(!campConfirm){campConfirm=true;updateCampPanel();return;}const done=removeMassifBench(adventure);if(done.ok)cancelCamp();outcome(done,'poser');return;}
 if(!campReady())return;const r=previewRemoveMassifCamp(adventure,campKind);if(!r.ok){outcome(r);return;}if(!campConfirm){campConfirm=true;updateCampPanel();return;}const done=removeMassifCamp(adventure,campKind);if(done.ok)cancelCamp();outcome(done,'poser');};
function drawLocalBench(){const list=$('local-bench-list');list.replaceChildren();if(anchorReady())drawAnchorRecipes(list,()=>drawLocalBench(),'local-bench-note');for(const r of (localBenchSite==='chantier'?chantierRecipes(adventure):localBenchRecipes(adventure))){const card=document.createElement('article'),title=document.createElement('strong'),text=document.createElement('p'),effect=document.createElement('small'),button=document.createElement('button');title.textContent=r.recipe.name;effect.textContent=r.recipe.effect;text.textContent=r.state.parts.map(p=>`${p.have}/${p.need} ${p.key}`).join(' · ');button.type='button';button.dataset.localRecipe=r.id;button.disabled=!!r.state.why;button.textContent=r.state.why||'Fabriquer';button.onclick=()=>{if(!localBenchDialog.open||!(localBenchSite==='chantier'?chantierReady():assisesReady()))return;const result=localBenchSite==='chantier'?assembleAncienChantier(adventure,r.id):assembleMassifBench(adventure,r.id);$('local-bench-note').textContent=result.why;outcome(result,'silex');drawLocalBench();};card.append(title,effect,text,button);list.append(card);}}
function openLocalBench(site:'personnel'|'chantier'='personnel'){if(blocked()||!(site==='chantier'?chantierReady()&&atelierAncienAccessible(adventure):assisesReady()&&localBenchAccess(adventure).ok))return;localBenchSite=site;const name=site==='chantier'?'Établi de versant':'Établi du Massif';localBenchDialog.setAttribute('aria-label',name);localBenchDialog.querySelector('h2')!.textContent=name;cancelMassifPrepare();cancelCamp();lockControls();drawLocalBench();$('local-bench-note').textContent='Recettes de l’établi, ressources du sac.';localBenchDialog.showModal();$('local-bench-close').focus();hud();}
$('local-bench-close').onclick=()=>localBenchDialog.close();localBenchDialog.addEventListener('close',()=>{lockControls();hud();});
function drawChantier(){const v=chantierReady()?chantierView(adventure):null;if(!v){chantierDialog.close();return;}const repair=$<HTMLButtonElement>('chantier-repair'),remove=$<HTMLButtonElement>('chantier-remove'),bench=$<HTMLButtonElement>('chantier-bench'),personal=$<HTMLButtonElement>('chantier-personal-bench');$('chantier-detail').textContent=v.phase==='ruine'?'Deux anciennes planches et l’établi sont encore portés. Trois planches manquent.':'Les trois planches de réparation portent maintenant le passage.';repair.hidden=v.phase!=='ruine';repair.disabled=!v.repair.ok;remove.hidden=v.phase!=='restaure';remove.disabled=!v.remove.ok;remove.textContent=chantierConfirm?'Confirmer le retrait · +3 bois':'Retirer les planches ajoutées · +3 bois';$('chantier-change-why').textContent=chantierConfirm?'Seules tes trois planches seront récupérées ; l’ancien ouvrage reste.':v.phase==='ruine'?v.repair.why:v.remove.why;bench.disabled=!v.workbench;$('chantier-bench-why').textContent=v.workbench?'Établi à portée sur un appui réel.':'Approche l’établi au bon niveau, sur un appui réel.';personal.hidden=!(assisesReady()&&localBenchAccess(adventure).ok);}
function openChantier(){if(blocked()||!chantierReady()||!chantierView(adventure)?.action)return;cancelMassifPrepare();cancelCamp();lockControls();chantierConfirm=false;chantierDialog.showModal();drawChantier();$('chantier-close').focus();hud();}
$('chantier-close').onclick=()=>chantierDialog.close();chantierDialog.addEventListener('close',()=>{chantierConfirm=false;lockControls();hud();});
$('chantier-repair').onclick=()=>{if(!chantierDialog.open||!chantierReady())return;const r=reparerAncienChantier(adventure);if(r.ok)chantierDialog.close();else drawChantier();outcome(r,'poser');};
$('chantier-remove').onclick=()=>{if(!chantierDialog.open||!chantierReady()||!chantierView(adventure)?.remove.ok)return;if(!chantierConfirm){chantierConfirm=true;drawChantier();return;}const r=deposerPlanchesChantier(adventure);if(r.ok)chantierDialog.close();else drawChantier();outcome(r,'poser');};
$('chantier-bench').onclick=()=>{if(!chantierDialog.open||!chantierReady()||!atelierAncienAccessible(adventure))return;chantierDialog.close();openLocalBench('chantier');};
$('chantier-personal-bench').onclick=()=>{if(!chantierDialog.open||!assisesReady()||!localBenchAccess(adventure).ok)return;chantierDialog.close();openLocalBench();};
combeOptIn.onclick=()=>{if(menu.hidden||!combeReady())return;const r=enableCombe(adventure);outcome(r);modelStatus();};
chantierOptIn.onclick=()=>{if(menu.hidden||!chantierReady())return;const r=enableAncienChantier(adventure);outcome(r);modelStatus();};
function toggleMassifPrepare(){cancelCamp();const v=presentationMassif(adventure);if(blocked()||!massifReady()||v?.mode!=='walking'||adventure.sled?.mode!=='carried')return;massifPreparing=!massifPreparing;massifHeading=v.player.a;lockControls();hud();}
let combeNoticeLayoutKey='',combeNoticeNatural:{w:number;h:number}|null=null;
function layoutCombeNotice(target:string|undefined,refuge:P|null=null,protectRefugePlayer=false){
 const n=$('notice'),body=document.body,lift=(on:boolean)=>body.classList.toggle('massif-combe-notice-up',on);
 const entry=refuge?scene.screenOf(refuge):null;if(entry)canvas.dataset.massifRefugeTargetScreen=JSON.stringify(entry);else delete canvas.dataset.massifRefugeTargetScreen;
 if((!target&&!protectRefugePlayer)||!n.textContent||blocked()||!campPanel.hidden){lift(false);combeNoticeLayoutKey='';combeNoticeNatural=null;return;}
 const layoutKey=innerWidth+'/'+innerHeight+'/'+n.textContent;if(combeNoticeLayoutKey!==layoutKey){lift(false);combeNoticeLayoutKey=layoutKey;combeNoticeNatural=null;}
 try{const box=target?JSON.parse(canvas.dataset.massifCombeScreen??'{}')[target]:entry?{left:entry.x-10,right:entry.x+10,top:entry.y-14,bottom:entry.y+14}:null,p=JSON.parse(canvas.dataset.massifPlayerScreen??'null');if(target&&!box||!box&&!p){lift(false);return;}const r=n.getBoundingClientRect(),hintRect=hint.getBoundingClientRect(),parent=n.parentElement!.getBoundingClientRect(),nr=body.classList.contains('massif-combe-notice-up'),portrait=innerWidth<590&&innerHeight>innerWidth;
 if(!nr||!combeNoticeNatural)combeNoticeNatural={w:r.width,h:r.height};const {w,h}=combeNoticeNatural;const left=nr?(portrait?parent.left:(parent.left+parent.right-w)/2):r.left,top=nr?hintRect.top-h-4:r.top,base={left,right:left+w,top,bottom:top+h};
 const upperTop=$('hud').getBoundingClientRect().bottom+6,upperLeft=8,alt={left:upperLeft,right:upperLeft+w,top:upperTop,bottom:upperTop+h},subjects=[...(box?[box]:[]),...(p?[{left:p.x-12,right:p.x+12,top:p.y-20,bottom:p.y+20}]:[])];
 let width=w,on=alt.bottom<innerHeight&&combeNoticeShouldLift(base,alt,subjects);if(!on&&protectRefugePlayer&&portrait){const railWidth=Math.floor(Math.min(w,...subjects.map(b=>b.left-upperLeft-6))),rail={left:upperLeft,right:upperLeft+railWidth,top:upperTop,bottom:upperTop+Math.ceil(h*w/Math.max(1,railWidth))+16};if(railWidth>=104&&railWidth<w-4&&rail.bottom<innerHeight-130&&combeNoticeShouldLift(base,rail,subjects)){on=true;width=railWidth;}}if(on){n.style.setProperty('--combe-notice-top',upperTop+'px');n.style.setProperty('--combe-notice-width',width+'px');}lift(on);
 if(on&&protectRefugePlayer){const actual=n.getBoundingClientRect(),overlap=(a:DOMRect,b:DOMRect)=>Math.max(a.left,b.left)<Math.min(a.right,b.right)&&Math.max(a.top,b.top)<Math.min(a.bottom,b.bottom),other=['#hud','#pause','.cameras','#tools','#joystick'].some(q=>{const el=document.querySelector<HTMLElement>(q);return !!el&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&overlap(actual,el.getBoundingClientRect());});if(other||n.scrollHeight>n.clientHeight+1||n.scrollWidth>n.clientWidth+1||!combeNoticeShouldLift(base,actual,subjects))lift(false);}
 }catch{lift(false);}
}
function hudMassif(v:NonNullable<ReturnType<typeof presentationMassif>>){
 const cooling=massifCooling(adventure,v),gauge=$('gauge-temp');gauge.toggleAttribute('data-massif-cooling',cooling);gauge.title=cooling?'Chaleur en baisse · fais une halte':'Chaleur';
 $('watch').hidden=true;voyageBar.hidden=true;voyageExpand.hidden=true;routeExpanded=false;marker.hidden=true;objectivePoint=null;hint.hidden=false;combatCover.textContent='';
 bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':'Jour')+(isWet(s.t)?' · Pluie':''),screenOctant(0,-1,azimuth));$('objective').textContent=v.atSea?'En mer · Massif alpin':v.mode==='riding'?'Massif · traîneau':'Massif alpin · exploration';
 $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp)+(cooling?' · chaleur en baisse':'');
 for(const key of ['hp','stamina','temp'] as const){const gauge=$('gauge-'+key),value=Math.round(s.player[key]);gauge.style.setProperty('--level',value+'%');gauge.querySelector('b')!.textContent=String(value);}
 const coverMark=$('sheltered'),label=!v.atSea?(v.exposure.covered?'À couvert':v.exposure.leeward?'Sous le vent':null):null;coverMark.hidden=!label;if(label){coverMark.title=label;coverMark.querySelector('small')!.textContent=label;coverMark.querySelector('use')!.setAttribute('href',v.exposure.covered?'#act-tent':'#stat-wind');}
 const craft=$<HTMLButtonElement>('craft');craft.disabled=v.mode!=='walking'||adventure.sled?.mode!=='carried'||blocked();craft.querySelector('span')!.textContent=massifPreparing?'Annuler':'Traîneau';craft.setAttribute('aria-label',massifPreparing?'Annuler la préparation':'Préparer le traîneau');$('attack').setAttribute('disabled','');buildTool.disabled=v.mode!=='walking'||!campReady()&&!assisesReady()||blocked();buildTool.querySelector('span')!.textContent=campPanel.hidden?'Construire':'Fermer';buildTool.title=campReady()||assisesReady()?'Construire au Massif':'Modèles du camp indisponibles';if(!campPanel.hidden)updateCampPanel();
 mapButton.disabled=!adventure.massif?.seen||!massifReady();mapButton.setAttribute('aria-label','Ouvrir la carte du Massif');document.body.classList.toggle('aboard',v.atSea);document.body.classList.toggle('massif-ride',v.mode==='riding');quayLift.hidden=true;quaySail.hidden=true;cablePanel.hidden=true;
 const loading=scene.massifSceneState(),a:MassifAction=loading==='ready'?massifActionView(adventure,massifReady(),massifPreparing,massifHeading,massifControl):{kind:'none',label:'Agir',ready:false,hint:loading==='missing'?'Modèles Blender manquants · Pause et réessayer':'Chargement des refuges et balises…',target:null,targetKind:undefined},button=$<HTMLButtonElement>('gather'),resource=a.kind==='none'&&loading==='ready'?combeActionView(adventure,combeReady()):null,yard=a.kind==='none'&&!resource?.ready&&chantierReady()?chantierView(adventure):null,local=a.kind==='none'&&!resource?.ready&&assisesReady()&&localBenchAccess(adventure).ok;button.querySelector('span')!.textContent=resource?.ready?resource.label:yard?.action?'Chantier':local?'Établi':a.label;button.setAttribute('aria-label',resource?.ready?'Récolter '+resource.label.toLowerCase():yard?.action?'Utiliser l’ancien chantier':local?'Utiliser l’établi du Massif':a.label);button.removeAttribute('aria-describedby');button.removeAttribute('data-resource-target');if(resource?.ready)button.dataset.resourceTarget=resource.id;button.removeAttribute('data-local-passage');button.disabled=!(a.ready||resource?.ready||local||yard?.action)||blocked()||!campPanel.hidden;button.classList.toggle('primary',!button.disabled);
 const localYard=!!yard&&!massifPreparing&&campPanel.hidden===true;document.body.classList.toggle('massif-chantier-near',localYard);
 let below=false;if(localYard&&canvas.dataset.massifChantierScreen){try{const box=JSON.parse(canvas.dataset.massifChantierScreen) as {top:number;bottom:number};const middle=(box.top+box.bottom)/2,h=innerHeight;const previous=document.body.classList.contains('massif-chantier-below');below=middle>=h*.48+(previous?-5:5);}catch{}}
 document.body.classList.toggle('massif-chantier-below',localYard&&below);
 const anchorShown=v.mode==='riding'&&anchorReady()&&!!adventure.anchor;anchorHold.hidden=!anchorShown;anchorHold.disabled=!anchorShown||blocked();const anchorInfo=anchorShown?anchorFeedback(adventure,anchorControl(adventure,massifControl,anchorHeld(),true)):null;anchorHold.setAttribute('aria-pressed',String(anchorShown&&anchorHeld()));anchorHold.dataset.state=anchorInfo?.state??'stowed';anchorHold.querySelector('small')!.textContent=anchorInfo?.state==='engaged'?'Accroche':anchorInfo?.state==='held'?'Tenue':'Tenir + frein';
 const visible=!blocked();massifWarning=visible?a.warning??null:null;updateMassifRose(visible?a.rose:undefined,massifHeading,azimuth,!!adventure.combe);if(massifWarning)hint.dataset.pilotage=massifWarning.level;else delete hint.dataset.pilotage;
 const distance=a.target&&!v.atSea?' · '+(a.targetKind==='shelter'?'Abri ':'Quai ')+Math.round(dist(v.player,a.target))+' m':'';bearing(hint,(massifPreparing?'← → Oriente · ':massifBlockedWalk.blocked()&&visible&&v.mode==='walking'?'Passage bloqué · essaie un autre angle · ':'')+(resource?.ready?resource.hint:yard?yard.hint:local?'Établi du Massif à portée':resource?.hint??a.hint)+(anchorInfo?.state==='engaged'||anchorInfo?.state==='held'?' · '+anchorInfo.hint:'')+distance,a.target?screenOctant(a.target.x-v.player.x,a.target.z-v.player.z,azimuth):null);layoutCombeNotice(resource?.ready?resource.id:undefined,adventure.combe&&a.targetKind==='shelter'?a.target:null,!!adventure.combe&&(a.targetKind==='shelter'||v.site.exposure(v.player,'east').covered));
}
function hud(){
  syncHudInventory();const activeMassif=presentationMassif(adventure);document.body.classList.toggle('massif-field',!!activeMassif&&!activeMassif.atSea);if(activeMassif){setHalleNotice(false);hudMassif(activeMassif);return;}delete canvas.dataset.massifRefugeTargetScreen;$('gauge-temp').removeAttribute('data-massif-cooling');$('gauge-temp').title='Chaleur';document.body.classList.remove('massif-chantier-near','massif-chantier-below','massif-combe-notice-up');anchorHold.hidden=true;massifWarning=null;updateMassifRose(undefined,0,0);delete hint.dataset.pilotage;cancelCamp();document.body.classList.remove('massif-ride');const craft=$<HTMLButtonElement>('craft');craft.querySelector('span')!.textContent='Fabriquer';craft.removeAttribute('aria-label');
  const dent=presentationDent(session),trip=presentationCloches(session);
  document.body.classList.toggle('dent-field',!!dent&&!dent.atSea);
  if(dent){setHalleNotice(false);hudDent(dent);return;}
  mapButton.setAttribute('aria-label','Ouvrir la carte du rivage');mapButton.title='Carte du rivage (M)';
  setHalleNotice(!trip&&!mode&&!surveying&&!blocked()&&!s.cite&&surLeChantierCite(s));
  if(trip){
    $('watch').hidden=true;voyageBar.hidden=true;routeExpanded=false;marker.hidden=true;objectivePoint=null;hint.hidden=false;combatCover.textContent='';
    bearing($('time'),gameTime(s.t)+' · '+(isNight(s.t)?'Nuit':'Jour')+(isWet(s.t)?' · Pluie':''),screenOctant(0,-1,azimuth));
    $('objective').textContent=nomsExcursion(session)!.marker;
    $('vitals').textContent='Vie '+Math.round(s.player.hp)+' · Souffle '+Math.round(s.player.stamina)+' · Chaleur '+Math.round(s.player.temp);
    for(const key of ['hp','stamina','temp'] as const){
      const gauge=$('gauge-'+key),value=Math.round(s.player[key]);
      gauge.style.setProperty('--level',value+'%');gauge.querySelector('b')!.textContent=String(value);
    }
    const local=forgeWarmth(session),coverMark=$('sheltered');coverMark.hidden=!local.covered;
    if(local.covered){const label=local.fire?'Foyer abrité':'À couvert';coverMark.title=label;coverMark.querySelector('small')!.textContent=label;coverMark.querySelector('use')!.setAttribute('href','#act-tent');}
    for(const id of ['craft','attack'])$<HTMLButtonElement>(id).disabled=true;
    buildTool.disabled=trip.atSea||!session.arpentage;buildTool.querySelector('span')!.textContent=session.arpentage?'Arpenter':'Construire';
    mapButton.disabled=!session.seen;
    document.body.classList.toggle('aboard',trip.atSea);
    quayLift.hidden=true;quaySail.hidden=true;cablePanel.hidden=true;
    const work=!trip.atSea&&!trip.action?forgeAction(session):null,learn=!work&&!trip.atSea&&!trip.action&&chalkAvailable(session);
    const label=trip.atSea?(trip.action?'Accoster':'À la barre'):(trip.action?'Rembarquer':work?.label??(learn?'Étudier le calcaire':'Agir'));
    const actionButton=$<HTMLButtonElement>('gather');
    actionButton.querySelector('span')!.textContent=label;actionButton.setAttribute('aria-label',label);
    actionButton.removeAttribute('aria-describedby');actionButton.removeAttribute('data-resource-target');
    actionButton.disabled=trip.atSea&&!trip.action;
    actionButton.classList.toggle('primary',(trip.action||learn||!!work?.ready)&&!blocked());
    const localBar=clochesBarHint(session,matchMedia('(pointer:coarse)').matches,trip);
    bearing(hint,localBar?.text??(work?work.hint:learn?'Calcaire friable · étudie sa trace':'Au sec à terre · le canot reste au quai'),
      (localBar&&!localBar.bearing)||learn||work?null:screenOctant(trip.target.x-trip.player.x,trip.target.z-trip.player.z,azimuth));
    if(surveying&&s.player.temp>35)hint.hidden=true;
    surveyHud();return;
  }
  mapButton.disabled=false;buildTool.querySelector('span')!.textContent='Construire';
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
  $('pack-axe').hidden=!s.axe;
  $('hud').classList.toggle('night',isNight(s.t));
  const voyage=voyageStatus(s);
  const dentPassReady=!mode&&!blocked()&&dentActionView(session,dentRenderable()).kind==='pass';
  const passReady=dentPassReady||!mode&&!blocked()&&clochesPassageDisponible(session);
  const reefOnDirectRoute=voyage.atSea&&voyage.action==='none'&&reefBlocksDirectRoute(s.chart,s.player,voyage.target);
  const carrelet=worldCarreletStatus(s),cable=drawCablePanel(carrelet,voyage.action==='embark');
  const canChooseRoute=started&&!blocked()&&voyage.unlocked&&!s.cite?.auPonton&&(voyage.action!=='none'||voyage.atSea);
  const shelterAdvice=canChooseRoute&&!mode&&!voyage.atSea?quayShelterAdvice(s):null;
  // À la cale, ne pas déplier la passe parce que le panneau inerte a été retiré.
  const quietReceiverQuay=voyage.action==='embark'&&untouchedCableReceiver(cable);
  const compactRoute=canChooseRoute&&(!cablePanel.hidden||quietReceiverQuay);
  // Le mode pose masque les commandes de cale sans fermer la sélection ouverte.
  if(!mode&&!compactRoute)routeExpanded=false;
  voyageExpand.hidden=!!mode||dentPassReady||!compactRoute||routeExpanded;
  voyageBar.hidden=!!mode||dentPassReady||!canChooseRoute||(compactRoute&&!routeExpanded);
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
  for(const id of ['craft','build','attack'])($<HTMLButtonElement>(id)).disabled=voyage.atSea;
  objectivePoint=null;localSchool=false;
  const foot=!mode&&!voyage.atSea?footInteraction(s):null;
  const liftAtQuay=!blocked()&&foot?.kind==='boat'&&canLiftQuayCounterweight(s);
  const sailAtQuay=!blocked()&&foot?.kind==='boat'&&sailclothNearby(s);
  const leavingQuayAction=(!liftAtQuay&&document.activeElement===quayLift)||(!sailAtQuay&&document.activeElement===quaySail);
  quayLift.hidden=!liftAtQuay;quaySail.hidden=!sailAtQuay;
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
    if(status.textContent!==label)status.textContent=label;
    status.dataset.valid=String(check.ok);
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
  if(tick!==hintStamp){bearing(hint,dentPassReady?'Une passe s’ouvre au nord.':passReady?'Une passe s’ouvre au large.':description,passReady?null:direction);hintStamp=tick;}
  const gatherButton=$<HTMLButtonElement>('gather'),gatherLabel=gatherButton.querySelector('span')!;
  const actionLabel=dentPassReady?'Prendre la passe du nord':passReady?'Prendre la passe':voyage.atSea?(voyage.action==='return'?'Revenir au quai':voyage.action==='dock'?(voyage.pontonCite?'Accoster au ponton':'Accoster'):'À la barre'):foot?.label??'Agir';
  // L’indication distante aide à s’orienter ; le bouton reste le geste à portée.
  const namedHarvest=foot?.kind==='gather'&&otherHarvestGuide!==null&&objectivePoint===otherHarvestGuide&&direction!==null;
  const visibleActionLabel=dentPassReady?'Passe du nord':ouvrage?.label??(namedHarvest?foot.hint.replace(' ','\n'):actionLabel);
  gatherButton.toggleAttribute('data-resource-target',namedHarvest);gatherButton.toggleAttribute('data-local-passage',dentPassReady);
  if(gatherLabel.textContent!==visibleActionLabel)gatherLabel.textContent=visibleActionLabel;
  gatherButton.disabled=voyage.atSea&&!passReady&&!['return','dock'].includes(voyage.action);
  gatherButton.classList.toggle('primary',!blocked()&&(voyage.atSea?!gatherButton.disabled:foot!==null&&footActionReady(s,foot)));
  const actionName=mode?'Action : placer la pièce':ouvrage?.actionName??(foot&&foot.label!=='Agir'?foot.hint:actionLabel);
  if(gatherButton.getAttribute('aria-label')!==actionName)gatherButton.setAttribute('aria-label',actionName);
  const describedBy=gatherButton.getAttribute('aria-describedby');
  const helpId=cargoText?voyageCargo.id:ouvrage?.actionName&&!wallCover&&description===ouvrage.hint?hint.id:null;
  if(helpId&&describedBy!==helpId)gatherButton.setAttribute('aria-describedby',helpId);
  else if(!helpId&&(describedBy===voyageCargo.id||describedBy===hint.id))gatherButton.removeAttribute('aria-describedby');
  if(surveying&&!wallCover&&!threat&&!patelleThreat&&s.player.temp>35)hint.hidden=true;
  surveyHud();
}

const stopOrbit=bindOrbitDrag(canvas,()=>!blocked()&&!mode&&campPanel.hidden===true,delta=>{clearBlockedWalkForTurn();scene.dragTurn(delta);});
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
anchorHold.addEventListener('pointerdown',e=>{if(anchorHold.disabled||anchorHold.hidden||anchorPointer!==null||e.button!==0)return;e.preventDefault();e.stopPropagation();anchorPointer=e.pointerId;anchorHold.setPointerCapture(e.pointerId);hud();});
for(const event of ['pointerup','pointercancel','lostpointercapture'])anchorHold.addEventListener(event,ev=>{const e=ev as PointerEvent;if(e.pointerId!==anchorPointer)return;e.preventDefault();e.stopPropagation();anchorPointer=null;if(!anchorHeld()){clearAnchorVisual(adventure);massifControl=anchorControl(adventure,massifControl,false,false);}hud();});
anchorHold.addEventListener('keydown',e=>{if(![' ','Enter'].includes(e.key)||anchorHold.disabled)return;e.preventDefault();e.stopPropagation();anchorKeyboard=true;hud();});
anchorHold.addEventListener('keyup',e=>{if(![' ','Enter'].includes(e.key))return;e.preventDefault();e.stopPropagation();anchorKeyboard=false;if(!anchorHeld()){clearAnchorVisual(adventure);massifControl=anchorControl(adventure,massifControl,false,false);}hud();});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===joystickID)joymove(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(event,(ev)=>{
  const e=ev as PointerEvent;if(e.pointerId!==joystickID)return;
  joystickID=-1;joy={x:0,z:0};knob.style.transform='';releaseAnchorBrake();
});
function aimBuild(x:number,y:number){
  const p=scene.aim(x,y);
  if(!p)return false;
  explicitAlignment=false;placement={x:Math.round(p.x),z:Math.round(p.z)};highlightBuild();renderGhost();hud();
  return true;
}
const stopBuildTap=bindBuildTap(canvas,()=>!!mode&&!blocked()||!campPanel.hidden&&!blocked(),(x,y)=>{if(!campPanel.hidden)aimCamp(x,y);else aimBuild(x,y);});
canvas.addEventListener('pointermove',e=>{
  if(!campPanel.hidden&&e.pointerType!=='touch'&&!blocked()){aimCamp(e.clientX,e.clientY);return;}
  if(!mode||blocked()||e.pointerType==='touch')return;
  aimBuild(e.clientX,e.clientY);
});
canvas.addEventListener('pointerup',e=>{
  if(!campPanel.hidden&&e.pointerType!=='touch'&&!blocked()){aimCamp(e.clientX,e.clientY);return;}
  if(!mode||blocked()||e.pointerType==='touch')return;
  if(aimBuild(e.clientX,e.clientY)&&e.pointerType==='mouse'&&e.button===0)applyBuild();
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
  sounds.unlock();
  const seed=chosenSeed();
  if(seed===null){feedback('Choisis un nombre entier de 0 à 4 294 967 295.',false);return;}
  const free=ids.find(id=>!occupied(id));
  if(!free){openCarnets(true);return;}
  slot=slots.value=free;
  begin(seed===postcard.seed?postcard:newWorld(seed));feedback('Tu reprends pied dans les sous-bois. Trouve de quoi fabriquer une hache.');
});
$('continue').addEventListener('click',()=>{sounds.unlock();const old=getEntry();if(old?.state){begin(old.state,old.bytes,old.adventure,old.canRotate);feedback('Partie reprise, au moment exact de la sauvegarde.');}else if(old?.future||old?.divergent){showSave();openCarnets();}});
$('pause').addEventListener('click',pause);
$('resume').addEventListener('click',pause);
$('return-title').addEventListener('click',()=>{
  if(!started||menu.hidden||!canLeaveSlot())return;
  started=false;closeSurvey();cancelBuild();lockControls();
  menu.hidden=true;intro.hidden=false;document.body.classList.remove('in-game');
  marker.hidden=true;note.hidden=true;pauseNote.hidden=true;introNote.hidden=true;noteTime=0;
  sounds.update({wet:false,night:false,paused:true,shore:0},0);
  clearMassifScene();clearDentScene();dentMap.hide();massifMap.hide();cancelMassifPrepare();cancelCamp();postcard=newWorld(chosenSeed()??seedDefault);s=postcard;session=clochesSession(s);adventure=massifSession(session);setOutline();showSave();
  $('manage-saves').focus({preventScroll:true});
});
$('save').addEventListener('click',()=>save(true));
bindTouchAction($<HTMLButtonElement>('gather'),action,()=>!!adventure.massif?.trip&&adventure.sled?.mode==='riding'&&massifReady());
bindTouchAction(quaySail,()=>{
  if(quaySail.hidden||blocked()||mode||!sailclothNearby(s)||footInteraction(s).kind!=='boat')return;
  openSailcloth(quaySail);
});
bindTouchAction(quayLift,()=>{
  if(quayLift.hidden||blocked()||mode||!canLiftQuayCounterweight(s))return;
  performCarrelet('lift');
});
function strike(){
  if(session.excursion)return;
  if(blocked())return;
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
    title.textContent=buildingNames[b.kind]+(b.improved||b.braced?' II':'')+' n° '+b.id.slice(5);
    const range=document.createElement('span');
    range.textContent=distance.toFixed(1).replace('.',',')+' m';
    title.append(range);
    card.append(title);list.append(card);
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
          label.textContent=count+' '+k;actions.append(label);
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
function anchorPriceText(p:{planche:number;corde:number;pierre:number;ferrure:number}){return [p.planche&&p.planche+' planche',p.corde&&p.corde+' corde',p.pierre&&p.pierre+' pierre',p.ferrure&&p.ferrure+' paire de ferrures'].filter(Boolean).join(' + ');}
function drawAnchorRecipes(list:HTMLElement,refresh:()=>void,noteId:string){for(const r of anchorRecipeViews(adventure)){const card=document.createElement('article'),title=document.createElement('strong'),text=document.createElement('p'),effect=document.createElement('small'),button=document.createElement('button');title.textContent='Griffe de neige · '+r.method;text.textContent=(r.kind==='remove'?'Récupération : ':'Montage : ')+anchorPriceText(r.price);effect.textContent=r.kind==='remove'?'Seuls les composants montés sont rendus.':'Option de freinage sur neige · aucun bonus sans contact réel.';button.type='button';button.dataset.anchorRecipe=r.kind==='remove'?'remove':r.method;button.disabled=!r.ok;button.textContent=r.ok?r.kind==='remove'?'Démonter':'Monter':r.why;
 card.classList.add('massif-anchor-recipe');card.append(title,text,effect,button);list.append(card);button.onclick=()=>{if(!anchorReady()||!book.open&&!localBenchDialog.open)return;if(r.kind==='remove'&&button.dataset.confirm!=='yes'){button.dataset.confirm='yes';button.textContent='Confirmer le démontage';return;}const result=r.kind==='remove'?removeAnchor(adventure):installAnchor(adventure,r.method);outcome(result,'silex');refresh();$(noteId).textContent=result.why;};}}
function drawBook(campFocus?:CampFocus){
  const a=stock(s);
  $('station').textContent=workshopNear(s)?(a.bench2?'Établi II accessible':'Établi accessible'):'Travail à la main';
  const engraving=(id:string)=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    svg.setAttribute('viewBox','0 0 64 64');
    svg.setAttribute('aria-hidden','true');
    use.setAttribute('href','#woodcut-'+(({bench2:'planche',axe2:'axe',pick2:'pic',jacket2:'cape'} as Record<string,string>)[id]??id));
    svg.append(use);
    return svg;
  };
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
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===category)));
  const list=$('recipes');
  list.replaceChildren();
  if(category===3)return drawCamp(list,campFocus);
  if(category===1&&massifReady()){const card=document.createElement('article'),title=document.createElement('strong'),text=document.createElement('p'),button=document.createElement('button');title.textContent='Traîneau alpin';text.textContent='2 planches + 1 corde · à l’établi. Transporte et descends les pentes enneigées.';button.dataset.recipe='traineau';button.type='button';button.disabled=!!adventure.sled||!workshopNear(s)||a.planche<2||a.corde<1;button.textContent=adventure.sled?'Déjà transporté':!workshopNear(s)?'Établi à proximité':button.disabled?'Matériaux manquants':'Fabriquer';button.onclick=()=>{const r=craftSled(adventure);outcome(r,'silex');drawBook();$('book-note').textContent=r.why;};const info=document.createElement('div');info.append(title,text);card.append(engraving('planche'),info,button);list.append(card);}
  if(category===1&&anchorReady())drawAnchorRecipes(list,()=>drawBook(),'book-note');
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
    release.disabled=!worldCarreletStatus(s)?.atLever;
    release.textContent=release.disabled?'Relâche au levier':'Relâcher au carrelet';
    release.onclick=()=>{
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
    const {why,parts}=recipeState(s,r);
    const card=document.createElement('article');
    const title=document.createElement('strong'),effect=document.createElement('p'),price=document.createElement('div');
    title.textContent=r.name;
    effect.textContent=r.effect;
    for(const part of parts){
      const label=document.createElement('span');
      label.textContent=part.key+' '+part.have+'/'+part.need;
      label.title=part.key+' · '+part.have+' en réserve, '+part.need+' requis';
      if(part.have<part.need)label.className='short';
      price.append(label);
    }
    const button=document.createElement('button');
    button.dataset.recipe=r.id;
    button.disabled=!!why;
    button.textContent=why||(category===2?(r.id==='meal'?'Manger':r.id==='soup'?'Boire':'Soigner'):'Fabriquer');
    if(why==='Équipé')button.className='equipped';
    button.onclick=()=>{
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
  if(adventure.massif?.trip){toggleMassifPrepare();return;}
  if(session.excursion)return;
  if(blocked()||atSea(s))return;
  watching=null;lockControls();closeSurvey();cancelBuild();hud();selectTab(category);book.showModal();
}
const closeBookButton=$('close-book');
closeBookButton.onclick=()=>book.close();
book.addEventListener('close',()=>{note.hidden=true;noteTime=0;});
$('craft').onclick=openBook;
function toggleWatch(){
  if(blocked()||mode||atSea(s))return;
  if(watching){const rain=watching==='pluie';watching=null;lag=0;feedback(rain?'Attente interrompue.':'Veille interrompue.');hud();return;}
  const can=watchAvailability(s);
  if(!can.ok){feedback(can.why,false);return;}
  stopMovement();lag=0;watching=can.mode;
  feedback(watching==='pluie'?'Tu attends la fin de la pluie près du feu.':'Tu veilles près du feu. La veille s’arrête si quelque chose change.');hud();
}
watchButton.addEventListener('click',toggleWatch);
function setPassage(course:'large'|'chenal'){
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
  const r=choose(s,kind);if(r.ok)scene.gesture(s,'use',s.rack);closeSailcloth(r);
}));
document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.addEventListener('click',()=>{
  if(construction.hidden)return;
  const item=b.dataset.build;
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
  const selected=slots.value;
  if(selected===slot||!['1','2','3'].includes(selected))return;
  const existing=getEntry(selected);
  if(existing?.state){if(!canLeaveSlot()){slots.value=slot;return;}slot=selected;begin(existing.state,existing.bytes,existing.adventure,existing.canRotate);feedback('Emplacement '+slot+' repris.');}
  else if(existing?.future){slots.value=slot;feedback(newerCarnetMessage,false);}
  else if(existing?.divergent){slots.value=slot;feedback('Deux versions de ce carnet restent à préserver. Exporte-les ou copie une version dans un carnet libre depuis l’accueil.',false);}
  else if(occupied(selected)){slots.value=slot;feedback('Ce carnet est illisible. Il n’a pas été écrasé.',false);}
  else {save();slot=selected;trackSlot(emptySlot());if(save(true))feedback('Copie enregistrée dans l’emplacement '+slot+'.');}
});
$('export').addEventListener('click',()=>{
  if(started)download(saveMassifSession(adventure),'duskvarn-graine-'+s.seed);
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
  if(e.repeat||finaleDialog.open||forgeDialog.open||localBenchDialog.open||chantierDialog.open)return;
  if(book.open){if(k==='f')book.close();return;}
  if(k==='escape'&&started){
    if(watching){toggleWatch();return;}
    if(!campPanel.hidden){cancelCamp();hud();return;}
    if(massifPreparing){cancelMassifPrepare();lockControls();hud();return;}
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
    (e.target instanceof HTMLButtonElement&&(cablePanel.contains(e.target)||surveyPanel.contains(e.target)||campPanel.contains(e.target)))))return;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(k==='x'&&(!anchorReady()||adventure.sled?.mode!=='riding'||!adventure.anchor))return;
  keys.add(k);
  if(k==='x'){e.preventDefault();hud();return;}
  if(k==='e')action();
  else if(k===' ')strike();
  else if(k==='f')openBook();
  else if(k==='g'&&!adventure.massif?.trip){const r=eat(s,(presentationDent(session)??presentationCloches(session))?.atSea??atSea(s));if(r.ok&&session.excursion?.kind!=='dent')scene.gesture(s,'eat');outcome(r);}
  else if(k==='b')prepareBuild();
  else if(k==='m')openMap();
  else if(k==='t'&&!session.excursion)toggleWatch();
  else if(k==='r'&&!campPanel.hidden){rotateCamp();}
  else if(k==='r'&&mode){angle=(angle+Math.PI/4)%(2*Math.PI);renderGhost();hud();}
});
window.addEventListener('keyup',e=>{
  const k=e.key.toLowerCase();
  if(k==='enter')closingBookWithEnter=false;
  keys.delete(k);if(k==='x'&&adventure.anchor&&!anchorHeld()){clearAnchorVisual(adventure);massifControl=anchorControl(adventure,massifControl,false,false);if(started)hud();}if(k==='s'||k==='arrowdown')releaseAnchorBrake();
});
window.addEventListener('blur',()=>{stopOrbit();stopBuildTap();stopMovement();if(started&&adventure.sled?.mode==='riding'&&menu.hidden){menu.hidden=false;cancelMassifPrepare();lockControls();save();hud();}});
window.addEventListener('pagehide',()=>save());
document.addEventListener('visibilitychange',()=>{watching=null;lockControls();if(document.hidden){if(started&&adventure.sled?.mode==='riding'){menu.hidden=false;map.hidden=true;massifMap.hide();}save();}});

setOutline();
try{scene=makeRenderer(canvas);}catch{
  showIsland(true);
  $('start').setAttribute('disabled','');feedback('Ce navigateur n’arrive pas à ouvrir le rendu 3D WebGL. Essaie un navigateur récent.',false);
  throw new Error('Duskvarn ne dispose pas de WebGL.');
}
let massifAssetNotice:HTMLElement|null=null,massifAssetRetry:HTMLButtonElement|null=null;
function updateMassifAssetNotice(){if(!massifRequested||!massifAssetNotice||!massifAssetRetry)return;const status=scene?.massifAssetStatus()??'loading';massifAssetNotice.textContent=status==='ready'?'Massif laboratoire · modèles Blender disponibles':status==='missing'?'Modèles Blender indisponibles. Les carnets Massif restent protégés.':'Chargement des modèles Blender du Massif… Les carnets restent protégés.';const c=scene.campAssetStatus();massifAssetNotice.textContent+=c==='missing'?' Camp indisponible ; carnets avec camp protégés.':c==='loading'?' Camp en chargement…':'';const a=scene.assisesAssetStatus?.();if(assisesRequested)massifAssetNotice.textContent+=assisesReady()?' Terrasses disponibles.':a==='loading'?' Terrasses en chargement…':' Terrasses indisponibles ; carnets LAB102 protégés.';const y=scene.chantierAssetStatus?.();if(chantierRequested)massifAssetNotice.textContent+=chantierReady()?' Chantier disponible.':y==='loading'?' Chantier en chargement…':' Chantier indisponible ; carnets LAB103 protégés.';const b=scene.anchorAssetStatus?.();if(anchorRequested)massifAssetNotice.textContent+=anchorReady()?' Griffe disponible.':b==='loading'?' Griffe en chargement…':' Griffe indisponible ; carnets LAB104 protégés.';const c105=scene.combeAssetStatus?.();if(combeRequested)massifAssetNotice.textContent+=combeReady()?' Combe disponible.':c105==='loading'?' Combe en chargement…':' Combe indisponible ; carnets LAB105 protégés.';massifAssetRetry.hidden=(!combeRequested||c105!=='missing')&&status!=='missing'&&c!=='missing'&&(!assisesRequested||a!=='missing')&&(!chantierRequested||y!=='missing')&&(!anchorRequested||b!=='missing');}
function startMassifAssetCheck(retry=false){if(!massifRequested)return;const pending=scene.prepareMassifAssets(retry);updateMassifAssetNotice();void pending.then(()=>{updateMassifAssetNotice();if(!intro.hidden){lastMassifReady=massifReady();showSave();}else {lockControls();hud();modelStatus();}});}
if(massifRequested){massifAssetNotice=document.createElement('p');massifAssetNotice.id='massif-load-status';massifAssetNotice.setAttribute('role','status');massifAssetRetry=document.createElement('button');massifAssetRetry.type='button';massifAssetRetry.id='massif-load-retry';massifAssetRetry.textContent='Réessayer les modèles';massifAssetRetry.hidden=true;massifAssetRetry.onclick=()=>{if(scene.massifAssetStatus()==='missing')startMassifAssetCheck(true);if(scene.campAssetStatus()==='missing')startCampAssetCheck(true);if(assisesRequested&&scene.assisesAssetStatus?.()==='missing')startAssisesAssetCheck(true);if(chantierRequested&&scene.chantierAssetStatus?.()==='missing')startChantierAssetCheck(true);if(combeRequested&&scene.combeAssetStatus?.()==='missing')startCombeAssetCheck(true);if(anchorRequested&&scene.anchorAssetStatus?.()==='missing')startAnchorAssetCheck(true);};introNote.after(massifAssetNotice,massifAssetRetry);startMassifAssetCheck();startCampAssetCheck();if(assisesRequested)startAssisesAssetCheck();if(chantierRequested)startChantierAssetCheck();if(anchorRequested)startAnchorAssetCheck();if(combeRequested)startCombeAssetCheck();}
function startCampAssetCheck(retry=false){void scene.prepareCampAssets(retry).then(()=>{updateMassifAssetNotice();if(!intro.hidden)showSave();else{hud();modelStatus();}});}
function startAssisesAssetCheck(retry=false){if(!assisesRequested)return;const pending=scene.prepareAssisesAssets?.(retry);updateMassifAssetNotice();if(!pending)return;void pending.then(()=>{updateMassifAssetNotice();if(!intro.hidden)showSave();else{hud();modelStatus();}});}
function startChantierAssetCheck(retry=false){if(!chantierRequested)return;const pending=scene.prepareChantierAssets?.(retry);updateMassifAssetNotice();if(!pending)return;void pending.then(()=>{updateMassifAssetNotice();if(!intro.hidden)showSave();else{hud();modelStatus();}});}
function startCombeAssetCheck(retry=false){if(!combeRequested)return;const pending=scene.prepareCombeAssets?.(retry);updateMassifAssetNotice();if(!pending)return;void pending.then(()=>{updateMassifAssetNotice();if(!intro.hidden)showSave();else{hud();modelStatus();}});}
function startAnchorAssetCheck(retry=false){if(!anchorRequested)return;const pending=scene.prepareAnchorAssets?.(retry);updateMassifAssetNotice();if(!pending)return;void pending.then(()=>{updateMassifAssetNotice();if(!intro.hidden)showSave();else{hud();modelStatus();}});}
function suspendDentUI(){if(!started||!session.dentEngaged&&!requiresMassif(adventure))return;watching=null;cancelMassifPrepare();cancelCamp();if(!map.hidden){map.hidden=true;dentMap.hide();massifMap.hide();mapReturn=null;}if(book.open)book.close();if(localBenchDialog.open)localBenchDialog.close();if(chantierDialog.open)chantierDialog.close();if(finaleDialog.open)finaleDialog.close();if(forgeDialog.open)forgeDialog.close();choices.hidden=true;menu.hidden=false;lockControls();feedback('Affichage 3D interrompu. Ta partie est en pause.',false);$('resume').focus();hud();}
canvas.addEventListener('webglcontextlost',()=>{dentContextLost=true;if(!started)showSave();else if(dentSuspended())suspendDentUI();});
canvas.addEventListener('webglcontextrestored',()=>{dentContextLost=false;lockControls();if(!started)showSave();else hud();});
showSave();
if(seedBox.value==='')seedBox.value=String(seedDefault);
hud();
let last=0;
function frame(now:number){
  const dt=last?Math.min(.075,(now-last)/1000):0;last=now;
  const localMassifState=adventure.massif?.trip?scene.massifSceneState():'idle';if(localMassifState!==lastMassifScene){lastMassifScene=localMassifState;if(localMassifState==='missing'&&started){suspendDentUI();feedback('Modèles Blender du Massif indisponibles · réessaie dans Modèles 3D.',false);}else if(localMassifState==='ready'&&started){lockControls();hud();}}
  const liveMassif=massifReady();if(liveMassif!==lastMassifReady){if(!intro.hidden)showSave();else if(requiresMassif(adventure)){if(!liveMassif)suspendDentUI();else {lockControls();hud();}}lastMassifReady=liveMassif;}
  const liveDent=dentRenderable();if(liveDent!==lastDentReady){if(!intro.hidden)showSave();else if(session.dentEngaged){if(!liveDent)suspendDentUI();else {lockControls();hud();}}lastDentReady=liveDent;}
  if(!intro.hidden){
    if(!document.hidden&&(!openingView.dataset.presented||intro.classList.contains('survey'))&&scene.drawTitle(postcard,openingView.getBoundingClientRect())&&openingView.dataset.presented!==String(postcard.seed)){
      openingView.dataset.presented=String(postcard.seed);
    }
    requestAnimationFrame(frame);
    return;
  }
  const active=!blocked()&&!document.hidden;
  if(active){
    const x=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('q')||keys.has('arrowleft')?1:0)+joy.x;
    const z=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('z')||keys.has('arrowup')?1:0)+joy.z;
    const sin=Math.sin(azimuth),cos=Math.cos(azimuth);
    if(watching&&watchStop(s,undefined,{move:Math.hypot(x,z)>.1,mode:watching})){
      watching=null;lag=0;hud();
    }
    lag+=dt*(watching?WATCH_MULTIPLIER:1);
    let tookHit=false,tookPatelle=false,sledNotice:string|undefined,pilotageRefresh=false;const blockedWalkBefore=massifBlockedWalk.blocked();
    while(lag>=SIM_DT){
      const pre=watching?watchSnapshot(s):undefined, cableBefore=s.cable?.phase;
      previousMotion=motionPose();
      const attacker=session.excursion?.kind!=='dent'&&s.enemy?.phase==='charge'&&!s.enemy.spent?s.enemy:null, deaths=s.died,patelleImpact=s.patelleImpact,lisiereImpact=s.lisiereImpact;
      const move={x:x*cos+z*sin,z:z*cos-x*sin},helm={steer:-x,throttle:-z};
      if(adventure.massif?.trip){const ctl=anchorControl(adventure,{steer:-x,brake:z>.18},anchorHeld(),anchorReady());if(Math.abs(ctl.steer-massifControl.steer)>.08||ctl.brake!==massifControl.brake||ctl.anchor!==massifControl.anchor)pilotageRefresh=true;massifControl=ctl;const ride=adventure.sled?.mode==='riding';if(massifPreparing)massifHeading=Math.atan2(Math.sin(massifHeading-x*1.8*SIM_DT),Math.cos(massifHeading-x*1.8*SIM_DT));const footBefore=adventure.massif.trip.foot?{...adventure.massif.trip.foot}:null;const r=stepMassifSession(adventure,SIM_DT,helm,massifPreparing?{x:0,z:0}:move,massifControl);const footAfter=adventure.massif.trip.foot;if(footBefore&&footAfter)massifBlockedWalk.observe({eligible:!!adventure.combe&&adventure.massif.trip.nav.mode!=='sailing'&&!ride&&!massifPreparing&&!massifViewTurning&&campPanel.hidden&&s.died===deaths,dir:move,before:footBefore,after:footAfter,dt:SIM_DT});else massifBlockedWalk.reset();if(r.impact){tookHit=true;combatImpact.show('survivor',presentationMassif(adventure)?.player??null);save();}if(r.sledContact){sledNotice=s.died!==deaths?s.condition:r.impact?`Choc du traîneau · appui perdu ou obstacle · −${r.impact} PV. Tu reprends à pied.`:'Traîneau arrêté · appui perdu ou obstacle. Tu reprends à pied.';}if(s.died!==deaths||ride&&adventure.sled?.mode!=='riding'){cancelMassifPrepare();cancelCamp();stopMovement();previousMotion=undefined;save();hud();lag=0;break;}}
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
    if(s.condition||sledNotice){
      feedback(sledNotice??(tookHit||tookPatelle?impactLabel.survivor+'. '+s.condition:s.condition));
      s.condition='';
    }
    if(blockedWalkBefore!==massifBlockedWalk.blocked()||tookHit||tookPatelle||sledNotice||pilotageRefresh&&!!adventure.massif?.trip&&adventure.sled?.mode==='riding')hud();
    saveTime+=dt;if(saveTime>4){saveTime=0;save();}
  }
  const massif=presentationMassif(adventure),dent=presentationDent(session),trip=presentationCloches(session),activeTrip=massif??dent??trip,shelterAudio=massif?{covered:massif.exposure.covered,fire:massif.exposure.fire}:dent?{covered:dent.exposure.covered,fire:false}:trip?forgeWarmth(session):warmth(s);
  const hostile=!activeTrip&&s.enemy&&s.enemy.hp>0&&s.enemy.phase!=='fuite'&&dist(s.enemy,s.player)<15;
  sounds.update({wet:isWet(s.t),night:isNight(s.t),paused:!active,
    shore:Math.max(0,1-Math.max(0,activeTrip?activeTrip.height(activeTrip.player.x,activeTrip.player.z):worldHeight(s.seed,s.player.x,s.player.z))/5),
    warmShelter:shelterAudio.covered&&shelterAudio.fire,danger:hostile||undefined},dt);

  if(!document.hidden){tick++;hudTime+=dt;if(hudTime>.13){hudTime=0;hud();}renderGhost();
    const pose=motionPose();
    const rendered=active&&!watching?sampleMotion(previousMotion,pose,lag/SIM_DT):pose;
    scene.setChalk(massif?[]:chalkVisible(session),activeTrip?activeTrip.height:(x,z)=>constructionGround(s,x,z),`${s.seed}:${massif?'massif':dent?'dent':trip?'cloches':s.region}:${s.cite?.ouvrage??''}`);
    const wallIds=activeTrip?[]:ferrureWallIds(session),wallList=s.buildings.filter(b=>wallIds.includes(b.id));
    const ferrurePlan=!activeTrip&&mode==='mur'&&useMetalFeet?{p:getPlace(),a:angle,valid:ferrurePreviewValid}:null;
    const metalKey=JSON.stringify([s.seed,s.cite?.ouvrage,wallList.map(b=>[b.id,b.x,b.z,b.a]),ferrurePlan]);
    if(metalKey!==lastFerrureKey){
      lastFerrureKey=metalKey;const feet=wallList.flatMap(b=>{const f=ferrureSupports(s,b,b.a);return f.ok?f.feet:[];});
      const plan=ferrurePlan?ferrureSupports(s,ferrurePlan.p,ferrurePlan.a):null;
      scene.setFerrures(feet,plan?.ok?plan.feet:[],!!ferrurePlan?.valid,metalKey);
    }
    if(massif){if(massifReady())scene.drawMassif(adventure,active?dt:0,rendered,{prepareHeading:massifPreparing?massifHeading:undefined,campPreview:campPanel.hidden||campKind==='assise'||campKind==='etabli'?null:campPlacementView(adventure,campKind,campPoint,campAngle).ghost,assisesPreview:assisesReady()&&!campPanel.hidden?assisesPreview:null,campAim:!campPanel.hidden&&campKind==='feu',campEditing:!campPanel.hidden,pilotageWarning:active?massifWarning:null});}
    else if(dent){if(dentRenderable()&&scene.drawDent){scene.drawDent(s,dent,active?dt:0,rendered);dentSceneActive=true;}}
    else if(trip){clearDentScene();scene.drawCloches(s,trip,dt,rendered,chalkSite(s.seed),{sites:forgeSites(s.seed),view:forgeView(session)});}
    else {clearDentScene();scene.draw(s,dt,rendered);}
    // Movement and the compass read the angle actually shown, not the end of a button rotation.
    const drawnAzimuth=scene.viewAngle();
    massifViewTurning=Math.abs(drawnAzimuth-azimuth)>1e-8;
    if(massifViewTurning)clearBlockedWalkForTurn();
    azimuth=drawnAzimuth;
    if(active)combatImpact.draw(scene.screenOf);
    if(!menu.hidden)modelStatus();
    const showGuide=!activeTrip&&!blocked()&&!mode;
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
