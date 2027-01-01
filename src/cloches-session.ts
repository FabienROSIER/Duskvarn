import {captureFrozenNativeFacts} from './identified-native-facts.ts';
import {parseIdentityEnvelope,encodeIdentityEnvelope,type Identity} from './adventure-identity.ts';
import {forgeAction,useForge,forgeWarmth,readFerrage,foursBlocked,METAL_CAPABILITY,type Ferrage} from './fours.ts';
export {manageClochesSession} from './fours.ts';
import {BASIC_SURVEY_CAPABILITY,chalkAvailable,learnChalk,readArpentage,type Arpentage} from './arpenteur.ts';
import {clochesApproaches} from './cloches-approaches-trial.ts';
import {BERTH_RANGE,decodeNavigation,launch,navigationPose,tryDock,landBlocksDirectRoute,reefBlocksDirectRoute,type Helm,type NavigationState,type NavPoint} from './navigation.ts';
import {WORKBENCH_LOCAL_CAPABILITY,REFUGE_SAIL_CARRY_CAPABILITY,allowsJ6Capability,isJ6Capability,futureJ6Envelope,type J6CodecOptions,CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY,CONSTRUCTION_WINDOW_CAPABILITY,CONSTRUCTION_CANOPY_CAPABILITY,CONSTRUCTION_J2_CAPABILITY,CONSTRUCTION_J3_CAPABILITY,CANOPY_SAWING_CAPABILITY,CONSTRUCTION_FLOOR_CAPABILITY,CONSTRUCTION_ANGLE_CAPABILITY,isCoastalCapability,act,atSea,boatPose,futureCarnet,isWet,restore,serialize,setFloorBearing,step,stepOffshoreClock,stepSeaThermalVitals,applyLandEndurance,applyLandThermalVitals,recoverDeathVitals,voyageStatus,worldHeight,gather,place,type Build,type State,type PlacementSurface} from './world.ts';

type ClochesWind='east'|'west';
type Excursion={nav:NavigationState;foot?:NavPoint;facing?:number;wind?:ClochesWind;rockPress?:number};
// The local breeze alternates at dawn, but never changes under an already engaged boat.
const ROCK_HINT_DELAY=.35;
const newPassWind=(s:State):ClochesWind=>(s.seed+Math.max(0,Math.floor(s.t/900)-1))%2===0?'east':'west';
export type ClochesSession={world:State;seen?:true;excursion?:Excursion;arpentage?:Arpentage;ferrage?:Ferrage};
const capability='cloches-nav.v1';
// An older v6 reader ignores unknown fields. Only a higher envelope stops it before fallback.
const CLOCHES_SAVE_VERSION=7;
const SURVEY_SAVE_VERSION=8, surveyCapability='chalk-survey.v1';
const FERRAGE_SAVE_VERSION=9;
export const clochesSession=(world:State):ClochesSession=>({world});
export type ClochesCap='goulet'|'cloches';
// A cap belongs only to the current excursion. It is not a voyage action or a save field.
const caps=new WeakMap<ClochesSession,ClochesCap>();
export function chooseClochesCap(s:ClochesSession,cap:ClochesCap):boolean{
  if(!s.seen||s.excursion?.nav.mode!=='sailing'||(cap!=='goulet'&&cap!=='cloches'))return false;
  caps.set(s,cap);return true;
}

const routes=new WeakMap<State,ReturnType<typeof clochesApproaches>>();
function route(s:State){
  const found=routes.get(s);
  if(found)return found;
  const next=clochesApproaches(s.seed,s.chart,p=>worldHeight(s.seed,p.x,p.z));
  routes.set(s,next);return next;
}

export function whereClochesSession(s:ClochesSession){
  if(s.excursion)return s.excursion.nav.mode==='sailing'
    ?{kind:'cloches-sea',lastDock:s.excursion.nav.lastDock==='home'?'goulet-ouest':'cloches-anse'}
    :{kind:'land',region:'cloches',dock:'cloches-anse'};
  if(atSea(s.world))return {kind:'legacy-sea'};
  return {kind:'land',region:s.world.region,dock:s.world.region==='home'?'rivage':s.world.cite?.auPonton?'cite':s.world.aulnaieDocked?'aulnaie':'goulet-ouest'};
}
/** Shared player-facing names; a necessary v7 excursion envelope does not disclose its destination. */
export function nomsExcursion(s:ClochesSession){
  if(!s.excursion)return null;
  if(!s.seen)return {marker:'En mer · au large du Goulet',modeles:'Relief du large et canot'};
  return {marker:s.excursion.nav.mode==='sailing'?'En mer · Cloches creuses':'Cloches creuses · exploration',
    modeles:'Cloches creuses · relief calcaire et canot'};
}
export function poseClochesSession(s:ClochesSession){
  return s.excursion?navigationPose(route(s.world).chart,s.excursion.nav):boatPose(s.world);
}
export function presentationCloches(s:ClochesSession){
  const e=s.excursion;if(!e)return null;
  const f=route(s.world),boat=navigationPose(f.chart,e.nav),atSea=e.nav.mode==='sailing';
  const player=atSea?{x:boat.x,z:boat.z,a:boat.heading}:{...e.foot!,a:e.facing??0};
  const action=atSea?tryDock(f.chart,f.ports,e.nav):launch(f.chart,f.ports,e.nav,e.foot!);
  const cap:ClochesCap|null=e.nav.mode==='sailing'?(caps.get(s)??(e.nav.lastDock==='shoal'?'goulet':'cloches')):null;
  const target=atSea?(cap==='goulet'?f.origin.berth:f.site.dock.berth):f.site.dock.land;
  const wind:ClochesWind=e.wind??'east';
  return {player,boat,atSea,action:action.ok,site:f.site,stack:f.stack,target,cap,wind,rockAhead:atSea&&!action.ok&&(e.rockPress??0)>=ROCK_HINT_DELAY,
    height:(x:number,z:number)=>Math.max(f.site.height({x,z}),f.stack.h*Math.max(0,1-Math.hypot(x-f.stack.x,z-f.stack.z)/f.stack.r))};
}
/** Local steering explanation, never a command to the helm. Destination is the chosen bearing,
 * and no arrow is asserted at a blocked nearby line or when either dock accepts the boat. */
export function clochesBarHint(s:ClochesSession,touch:boolean,trip=presentationCloches(s)):{text:string;bearing:boolean}|null{
  if(!trip?.atSea)return null;
  if(trip.action)return {text:'Accoster',bearing:false};
  const cold=s.world.player.temp<=35;
  if(trip.rockAhead)return {text:cold?'Froid · longe le bord':'Roche · longe le bord',bearing:false};
  const name=trip.cap==='goulet'?'Goulet':s.seen?'Cloches':null;
  const f=route(s.world),p=trip.boat;
  const docking=s.excursion&&tryDock(f.chart,f.ports,s.excursion.nav);
  // Respecte la décision native de vitesse, sur l’un ou l’autre quai.
  // Une accélération normale qui s’éloigne du quai n’est pas une approche.
  if(docking&&!docking.ok&&docking.reason==='too-fast'&&[f.origin.berth,f.site.dock.berth].some(berth=>{
    const dx=berth.x-p.x,dz=berth.z-p.z;
    return Math.hypot(dx,dz)<=BERTH_RANGE&&p.speed*(dx*Math.sin(p.heading)+dz*Math.cos(p.heading))>0;
  }))return {text:cold?'Froid · ralentis pour accoster':'Ralentis pour accoster',bearing:false};
  const near=Math.min(Math.hypot(p.x-f.origin.berth.x,p.z-f.origin.berth.z),Math.hypot(p.x-f.site.dock.berth.x,p.z-f.site.dock.berth.z),Math.hypot(p.x-f.stack.x,p.z-f.stack.z))<=12;
  const local=s.seen&&near;
  const obstructed=local&&(landBlocksDirectRoute(f.ports,p,trip.target)||reefBlocksDirectRoute(f.chart,p,trip.target));
  const angle=Math.atan2(trip.target.x-p.x,trip.target.z-p.z)-p.heading;
  const misaligned=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))>Math.PI/4;
  if(cold)return {text:obstructed?'Froid · cherche un passage':name?'Froid · cap '+name:'Froid · vise un mouillage',bearing:!obstructed};
  if(local&&Math.abs(p.speed)<=.9&&misaligned)
    return {text:(obstructed?'Barre':'Cap '+name)+' · '+(touch?'pivote gauche/droite':'pivote Q/D ou ←/→'),bearing:!obstructed};
  return {text:name?'Barre · mouillage '+(name==='Goulet'?'du Goulet':'des Cloches'):'Barre · mouillage',bearing:!obstructed};
}
/** Information au sol, issue du même abri et de la même météo que les vitaux.
 * N'annonce pas un refuge inaccessible et laisse intact le geste du poste local. */
export function clochesFootHint(s:ClochesSession,actionHint?:string):string|null{
  if(s.excursion?.nav.mode!=='moored')return null;
  const {covered,fire}=forgeWarmth(s),cold=s.world.player.temp<=35,wet=isWet(s.world.t);
  const exposure=fire?'foyer abrité':covered?'à couvert':wet?'pluie · à découvert':'à découvert';
  if(cold)return 'Froid · '+exposure+' · '+(actionHint??'canot au quai');
  if(wet&&!covered)return 'Pluie · à découvert · '+(actionHint??'canot au quai');
  if(actionHint!==undefined)return actionHint;
  return (fire?'Foyer abrité':covered?'À couvert':'À terre')+' · canot au quai';
}
/** Region-local nodes are intentionally empty in this vertical slice. Never infer them from x. */
export const clochesAllowsConstruction=(s:ClochesSession)=>!s.excursion;
export const clochesLocalStock=(s:ClochesSession)=>s.excursion?null:undefined;
export const harvestClochesSession=(s:ClochesSession)=>s.excursion
  ?{ok:false,why:'Aucune ressource locale dans cette tranche d’exploration.'}:gather(s.world);
export const placeClochesSession=(s:ClochesSession,kind:Build,p:NavPoint,angle=0,surface:PlacementSurface={kind:'ground'})=>s.excursion
  ?{ok:false,why:'Cette rive d’exploration ne permet pas de bâtir.'}:place(s.world,kind,p,angle,false,false,surface);
export const setClochesFloorBearing=(s:ClochesSession,id:string,active:boolean)=>s.excursion
  ?{ok:false,why:'Aucun ouvrage de ce camp ici.'}:setFloorBearing(s.world,id,active);


export function stepClochesSession(s:ClochesSession,dt:number,helm:Helm,dir:NavPoint={x:0,z:0}):ClochesSession{
  if(!Number.isFinite(dt)||dt<=0)return s;
  if(!s.excursion){
    step(s.world,dt,dir,false,helm);
    return s;
  }
  dt=Math.min(.25,dt);
  stepOffshoreClock(s.world,dt);
  const f=route(s.world),trip=s.excursion;
  if(trip.nav.mode==='sailing'){
    const before=trip.nav;
    let landBlocked=false;
    trip.nav=f.advance(before,dt,helm,trip.wind??'east',helm.throttle>.25?()=>{landBlocked=true;}:undefined);
    // A held oar signals only a real hull stop; drift, reversing, and slow starts are not warnings.
    const stopped=trip.nav.mode==='sailing'&&trip.nav.x===before.x&&trip.nav.z===before.z;
    trip.rockPress=landBlocked&&stopped?Math.min(ROCK_HINT_DELAY,(trip.rockPress??0)+dt):0;
    stepSeaThermalVitals(s.world,dt,f.chart,navigationPose(f.chart,trip.nav));
  }
  else if(trip.foot){
    let foot:NavPoint=trip.foot;
    const L=Math.hypot(dir.x,dir.z);
    if(L>.025){
      trip.facing=Math.atan2(dir.x,dir.z);
      const move=4.7*Math.min(.25,dt)*Math.min(1,L);
      const n=Math.max(1,Math.ceil(move/.08));
      for(let i=0;i<n;i++){
        const next={x:foot.x+dir.x/L*move/n,z:foot.z+dir.z/L*move/n};
        const h=f.site.height(next);
        if(h<.35||Math.abs(h-f.site.height(foot))>.18||foursBlocked(s.world.seed,foot,next))break;
        foot=next;trip.foot=foot;
      }
    }
    applyLandEndurance(s.world,dt);
    const warmth=forgeWarmth(s);
    applyLandThermalVitals(s.world,dt,{...warmth,away:true,leeward:false,deck:false});
    if(s.world.player.hp<=0){
      // No camp can be built in this first region tranche. Use its own dry quay.
      trip.foot={...f.site.dock.land};
      recoverDeathVitals(s.world);
    }
  }
  return s;
}

/** Local handoff in shared water, never a change of helm or an automatic change of chart. */
function projectedPass(s:ClochesSession){
  const n=s.world.nav;
  if(s.excursion||n.mode!=='sailing'||s.world.region!=='shoal'||n.z<45)return null;
  const f=route(s.world);
  if(Math.abs(n.x-f.site.center.x)>18||voyageStatus(s.world).action!=='none')return null;
  return decodeNavigation(f.chart,f.ports,{...n,lastDock:'home'});
}
export const clochesPassageDisponible=(s:ClochesSession)=>projectedPass(s)!==null;
export function interactClochesSession(s:ClochesSession):{ok:boolean;why:string}{
  if(!s.excursion){
    const nav=projectedPass(s);
    if(nav){caps.delete(s);s.excursion={nav,wind:newPassWind(s.world)};return {ok:true,why:'Tu prends la passe.'};}
    const r=act(s.world);
    return typeof r==='string'?{ok:false,why:r}:r;
  }
  const f=route(s.world),trip=s.excursion;
  if(trip.nav.mode==='moored'){
    const launchResult=launch(f.chart,f.ports,trip.nav,trip.foot!);
    if(!launchResult.ok){
      const task=forgeAction(s);if(task)return useForge(s,task.kind);
      return chalkAvailable(s)?learnChalk(s):{ok:false,why:'Approche le mouillage des Cloches.'};
    }
    caps.delete(s);s.excursion={nav:launchResult.state,wind:trip.wind};return {ok:true,why:'Tu prends la mer depuis les Cloches.'};
  }
  const chosen=tryDock(f.chart,f.ports,trip.nav);
  if(!chosen.ok)return {ok:false,why:'Approche un mouillage à petite vitesse.'};
  if(chosen.dock.island==='shoal'){
    caps.delete(s);s.seen=true;s.excursion={nav:chosen.state,foot:chosen.dock.land,wind:trip.wind};
    return {ok:true,why:'Tu accostes aux Cloches creuses.'};
  }
  // Release the projection only via the actual historical docking operation.
  const projected={...trip.nav,lastDock:'shoal'} as const;
  const previous={nav:s.world.nav,player:{...s.world.player}};
  s.world.nav=projected;
  Object.assign(s.world.player,{x:projected.x,z:projected.z,a:projected.heading});
  const result=act(s.world);
  if(typeof result==='string'||!result.ok){
    s.world.nav=previous.nav;Object.assign(s.world.player,previous.player);
    return typeof result==='string'?{ok:false,why:result}:result;
  }
  caps.delete(s);delete s.excursion;
  return result;
}

export function saveClochesPayload(s:ClochesSession):string{
  const legacy=serialize(s.world);
  if(!s.excursion&&!s.seen&&!s.arpentage?.basic)return legacy;
  const old=JSON.parse(legacy);
  const e=s.excursion;
  const excursion=e&&(e.nav.mode==='moored'
    ?{region:'cloches',dock:'cloches-anse',foot:e.foot,wind:e.wind??'east',...(e.facing!==undefined?{facing:e.facing}:{})}
    :{region:'sea',wind:e.wind??'east',lastDock:e.nav.lastDock==='home'?'goulet-ouest':'cloches-anse',pose:{
      x:e.nav.x,z:e.nav.z,heading:e.nav.heading,speed:e.nav.speed,
    }});
  return JSON.stringify({...old,version:s.ferrage?FERRAGE_SAVE_VERSION:s.arpentage?SURVEY_SAVE_VERSION:CLOCHES_SAVE_VERSION,
    requires:[capability,...(s.arpentage?[surveyCapability]:[]),...(s.ferrage?[METAL_CAPABILITY]:[]),...(s.arpentage?.basic?[BASIC_SURVEY_CAPABILITY]:[]),...(old.requires??[])],
    cloches:{prior:old.version, ...(s.seen?{seen:true}:{}),...(excursion?{excursion}:{}),...(s.arpentage?{arpentage:s.arpentage}:{}),...(s.ferrage?{ferrage:s.ferrage}:{})}});
}
export function futureClochesSession(raw:string,options:J6CodecOptions={}):boolean{
  try {
    const j=JSON.parse(raw);
    if(futureJ6Envelope(j,options))return true;
    if(j?.version===FERRAGE_SAVE_VERSION)return Array.isArray(j.requires)&&j.requires.some((token:unknown)=>token!==capability&&token!==surveyCapability&&token!==BASIC_SURVEY_CAPABILITY&&token!==METAL_CAPABILITY&&token!==CONSTRUCTION_ANGLE_CAPABILITY&&token!==CONSTRUCTION_FLOOR_CAPABILITY&&token!==CONSTRUCTION_CANOPY_CAPABILITY&&token!==CONSTRUCTION_J2_CAPABILITY&&token!==CONSTRUCTION_J3_CAPABILITY&&token!==CANOPY_SAWING_CAPABILITY&&token!==CONSTRUCTION_WINDOW_CAPABILITY&&token!==CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY&&token!==REFUGE_SAIL_CARRY_CAPABILITY&&token!==WORKBENCH_LOCAL_CAPABILITY&&!allowsJ6Capability(token,options)&&!isCoastalCapability(token));
    return j?.version===CLOCHES_SAVE_VERSION
      ?Array.isArray(j.requires)&&j.requires.some((token:unknown)=>token!==capability&&token!==CONSTRUCTION_ANGLE_CAPABILITY&&token!==CONSTRUCTION_FLOOR_CAPABILITY&&token!==CONSTRUCTION_CANOPY_CAPABILITY&&token!==CONSTRUCTION_J2_CAPABILITY&&token!==CONSTRUCTION_J3_CAPABILITY&&token!==CANOPY_SAWING_CAPABILITY&&token!==CONSTRUCTION_WINDOW_CAPABILITY&&token!==CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY&&token!==REFUGE_SAIL_CARRY_CAPABILITY&&token!==WORKBENCH_LOCAL_CAPABILITY&&!allowsJ6Capability(token,options)&&!isCoastalCapability(token))
      :j?.version===SURVEY_SAVE_VERSION?Array.isArray(j.requires)&&j.requires.some((token:unknown)=>token!==capability&&token!==surveyCapability&&token!==BASIC_SURVEY_CAPABILITY&&token!==CONSTRUCTION_ANGLE_CAPABILITY&&token!==CONSTRUCTION_FLOOR_CAPABILITY&&token!==CONSTRUCTION_CANOPY_CAPABILITY&&token!==CONSTRUCTION_J2_CAPABILITY&&token!==CONSTRUCTION_J3_CAPABILITY&&token!==CANOPY_SAWING_CAPABILITY&&token!==CONSTRUCTION_WINDOW_CAPABILITY&&token!==CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY&&token!==REFUGE_SAIL_CARRY_CAPABILITY&&token!==WORKBENCH_LOCAL_CAPABILITY&&!allowsJ6Capability(token,options)&&!isCoastalCapability(token)):futureCarnet(raw,options);
  }catch{return false;}
}
const p=(v:unknown):v is NavPoint=>!!v&&typeof v==='object'&&'x'in v&&'z'in v&&Number.isFinite(v.x)&&Number.isFinite(v.z);
export function readClochesSession(raw:string,options:J6CodecOptions={}):ClochesSession|null{
  try{
    if(raw.length>170_000||futureClochesSession(raw,options))return null;
    const {requires,cloches,...base}=JSON.parse(raw);
    const forge=base.version===FERRAGE_SAVE_VERSION;
    const survey=base.version===SURVEY_SAVE_VERSION||(forge&&cloches?.arpentage!==undefined);
    if(base.version!==CLOCHES_SAVE_VERSION&&!survey&&!forge){
      if(cloches!==undefined)return null; // No incompatible private v6 prototype was released.
      const world=restore(raw,options);return world?{world}:null;
    }
    const coastal=Array.isArray(requires)?requires.find(isCoastalCapability):undefined;
    const angle=Array.isArray(requires)&&requires.includes(CONSTRUCTION_ANGLE_CAPABILITY);
    const floor=Array.isArray(requires)&&requires.includes(CONSTRUCTION_FLOOR_CAPABILITY);
    const canopy=Array.isArray(requires)&&requires.includes(CONSTRUCTION_CANOPY_CAPABILITY);
    const j2=Array.isArray(requires)&&requires.includes(CONSTRUCTION_J2_CAPABILITY);
    const j3=Array.isArray(requires)&&requires.includes(CONSTRUCTION_J3_CAPABILITY);
    const coveredLot=Array.isArray(requires)&&requires.includes(CANOPY_SAWING_CAPABILITY);
    const windowWall=Array.isArray(requires)&&requires.includes(CONSTRUCTION_WINDOW_CAPABILITY);
    const windowShutters=Array.isArray(requires)&&requires.includes(CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY);
    const j6Token=Array.isArray(requires)?requires.find(isJ6Capability):undefined;
    const worldRequires=[...(coastal?[coastal]:[]),...(angle?[CONSTRUCTION_ANGLE_CAPABILITY]:[]),...(floor?[CONSTRUCTION_FLOOR_CAPABILITY]:[]),...(canopy?[CONSTRUCTION_CANOPY_CAPABILITY]:[]),...(j2?[CONSTRUCTION_J2_CAPABILITY]:[]),...(j3?[CONSTRUCTION_J3_CAPABILITY]:[]),...(coveredLot?[CANOPY_SAWING_CAPABILITY]:[]),...(windowWall?[CONSTRUCTION_WINDOW_CAPABILITY]:[]),...(windowShutters?[CONSTRUCTION_WINDOW_SHUTTERS_CAPABILITY]:[]),...(j6Token&&allowsJ6Capability(j6Token,options)?[j6Token]:[]),...(Array.isArray(requires)&&requires.includes(REFUGE_SAIL_CARRY_CAPABILITY)?[REFUGE_SAIL_CARRY_CAPABILITY]:[]),...(Array.isArray(requires)&&requires.includes(WORKBENCH_LOCAL_CAPABILITY)?[WORKBENCH_LOCAL_CAPABILITY]:[])];
    const basic=Array.isArray(requires)&&requires.includes(BASIC_SURVEY_CAPABILITY);
    const expected=[capability,...(survey?[surveyCapability]:[]),...(forge?[METAL_CAPABILITY]:[]),...(survey&&basic?[BASIC_SURVEY_CAPABILITY]:[]),...worldRequires];
    if(!Array.isArray(requires)||requires.length!==expected.length||expected.some((value,i)=>requires[i]!==value)||
      !cloches||typeof cloches!=='object'||!(basic?[1,2,3,4,5,6]:[2,3,4,5,6]).includes(cloches.prior)||
      (cloches.seen!==undefined&&cloches.seen!==true)||(!cloches.seen&&!cloches.excursion&&!basic))return null;
    if(cloches.prior!==6&&(base.baseVersion!==undefined||worldRequires.length))return null;
    base.version=cloches.prior;
    const world=restore(JSON.stringify({...base,...(worldRequires.length?{requires:worldRequires}:{})}),options);
    if(!world||!world.shoalVisited&&(!basic||cloches.seen||cloches.excursion))return null;
    const s:ClochesSession={world,...(cloches.seen?{seen:true}:{})};
    if(survey){
      if(!s.seen&&!basic||basic&&Object.keys(cloches).some(k=>!['prior','seen','excursion','arpentage','ferrage'].includes(k)))return null;
      const a=readArpentage(cloches.arpentage,world);if(!a||!!a.basic!==basic)return null;s.arpentage=a;
    }else if(cloches.arpentage!==undefined)return null;
    if(forge){
      if(!s.seen||Object.keys(cloches).some(k=>!['prior','seen','excursion','arpentage','ferrage'].includes(k)))return null;
      const f=readFerrage(cloches.ferrage,world);if(!f)return null;s.ferrage=f;
    }else if(cloches.ferrage!==undefined)return null;
    if(cloches.excursion){
      // Base remains the last validated historical state, not the current expedition pose.
      if(world.region!=='shoal'||world.nav.mode!=='sailing')return null;
      const f=route(world),e=cloches.excursion;
      if(e.wind!=='east'&&e.wind!=='west')return null;
      if(e.region==='cloches'){
        if(!s.seen||e.dock!=='cloches-anse'||!p(e.foot)||f.site.height(e.foot)<.35||
          (e.facing!==undefined&&(!Number.isFinite(e.facing)||Math.abs(e.facing)>Math.PI))||
          Object.keys(e).some(k=>!['region','dock','foot','facing','wind'].includes(k)))return null;
        s.excursion={nav:{version:1,mode:'moored',dock:'shoal'},foot:e.foot,wind:e.wind,...(e.facing!==undefined?{facing:e.facing}:{})};
      }else if(e.region==='sea'){
        if((e.lastDock!=='goulet-ouest'&&e.lastDock!=='cloches-anse')||(e.lastDock==='cloches-anse'&&!s.seen)||
          Object.keys(e).some(k=>!['region','lastDock','pose','wind'].includes(k))||!p(e.pose))return null;
        const nav=decodeNavigation(f.chart,f.ports,{x:e.pose.x,z:e.pose.z,heading:e.pose.heading,speed:e.pose.speed,
          version:1,mode:'sailing',lastDock:e.lastDock==='goulet-ouest'?'home':'shoal'});
        if(!nav)return null;
        s.excursion={nav,wind:e.wind};
      }else return null;
    }
    return s;
  }catch{return null;}
}

/** Identified persistence is opt-in. The map contains qualified metadata, not
 * a stage/owner claim, nor verified provenance. Never attach arbitrary metadata. */
const identifiedCloches=new WeakMap<ClochesSession,{identity:Identity;raw:string;canonical:string;world:State;seed:number}>();
export const clochesIdentityOf=(s:ClochesSession):Identity|null=>identifiedCloches.get(s)?.identity??null;
export function saveClochesSession(s:ClochesSession):string{
 if(identifiedCloches.has(s))throw Error('Carnet identifié : codec de sauvegarde requis.');
 return saveClochesPayload(s);
}
const liveOptions=(options:J6CodecOptions):J6CodecOptions=>options.j6LiveLabCodec===true?{j6LiveLabCodec:true}:{};
export function readIdentifiedClochesSession(raw:string,options:J6CodecOptions={}):ClochesSession|null{
 const parsed=parseIdentityEnvelope(raw,'ordinary');if(parsed.kind!=='identified')return null;
 try{
  const s=readClochesSession(parsed.payload,liveOptions(options));if(!s)return null;
  identifiedCloches.set(s,{identity:parsed.identity,raw,canonical:saveClochesPayload(s),world:s.world,seed:s.world.seed});return s;
 }catch{return null;}
}
/** Caller must supply the live renderer's current options at persistence time.
 * No readiness snapshot survives a decode; default denies identified paid J6. */
export function saveIdentifiedClochesSession(s:ClochesSession,currentOptions:()=>J6CodecOptions=()=>({})):string{
 const bound=identifiedCloches.get(s);if(!bound||bound.world!==s.world||bound.seed!==s.world.seed)throw Error('Carnet identifié requis.');
 // Freeze the exact native snapshot before invoking caller/model callbacks.
 // A replaced core or a changed payload during qualification is not a save.
 const facts=s.world.j6?.version===2?captureFrozenNativeFacts(s):null;
 const canonical=saveClochesPayload(s);
 const check=()=>{
  if(identifiedCloches.get(s)!==bound||bound.world!==s.world||bound.seed!==s.world.seed||saveClochesPayload(s)!==canonical)throw Error('Carnet identifié modifié pendant la sauvegarde.');
 };
 const first=liveOptions(currentOptions());check();
 const raw=bound.canonical===canonical?bound.raw:encodeIdentityEnvelope(bound.identity,canonical);
 const parsed=parseIdentityEnvelope(raw,'ordinary');
 if(parsed.kind!=='identified'||!readClochesSession(parsed.payload,first))throw Error('Carnet identifié incohérent ou modèles non admis.');
 const last=liveOptions(currentOptions());
 // No provider callback follows. The intermediate equality observation
 // can use the exact paid native graph; the final full canonical check below
 // still revalidates geometry under the last provider's actual options.
 if(facts){if(identifiedCloches.get(s)!==bound||bound.world!==s.world||bound.seed!==s.world.seed||!facts())throw Error('Carnet identifié modifié pendant la sauvegarde.');}else check();
 if(futureClochesSession(parsed.payload,last)||s.world.j6?.version===2&&!last.j6LiveLabCodec)throw Error('Modèles Mezzanine non admis : carnet préservé.');
 // No provider callback after this final observation.
 check();if(facts&&(!facts()||identifiedCloches.get(s)!==bound||bound.world!==s.world||bound.seed!==s.world.seed))throw Error('Carnet identifié modifié pendant la sauvegarde.');return raw;
}
