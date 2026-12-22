import {forgeAction,useForge,forgeWarmth,readFerrage,foursBlocked,METAL_CAPABILITY,type Ferrage} from './fours.ts';
export {manageClochesSession} from './fours.ts';
import {chalkAvailable,learnChalk,readArpentage,type Arpentage} from './arpenteur.ts';
import {clochesApproaches} from './cloches-approaches-trial.ts';
import {decodeNavigation,launch,navigationPose,tryDock,type Helm,type NavigationState,type NavPoint} from './navigation.ts';
import {act,atSea,boatPose,futureCarnet,restore,serialize,step,stepOffshoreClock,stepSeaThermalVitals,applyLandThermalVitals,recoverDeathVitals,voyageStatus,worldHeight,gather,place,type Build,type State} from './world.ts';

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
  const target=atSea?(e.nav.mode==='sailing'&&e.nav.lastDock==='shoal'?f.origin.berth:f.site.dock.berth):f.site.dock.land;
  const wind:ClochesWind=e.wind??'east';
  return {player,boat,atSea,action:action.ok,site:f.site,stack:f.stack,target,wind,rockAhead:atSea&&!action.ok&&(e.rockPress??0)>=ROCK_HINT_DELAY,
    height:(x:number,z:number)=>Math.max(f.site.height({x,z}),f.stack.h*Math.max(0,1-Math.hypot(x-f.stack.x,z-f.stack.z)/f.stack.r))};
}
/** Region-local nodes are intentionally empty in this vertical slice. Never infer them from x. */
export const clochesAllowsConstruction=(s:ClochesSession)=>!s.excursion;
export const clochesLocalStock=(s:ClochesSession)=>s.excursion?null:undefined;
export const harvestClochesSession=(s:ClochesSession)=>s.excursion
  ?{ok:false,why:'Aucune ressource locale dans cette tranche d’exploration.'}:gather(s.world);
export const placeClochesSession=(s:ClochesSession,kind:Build,p:NavPoint,angle=0)=>s.excursion
  ?{ok:false,why:'Cette rive d’exploration ne permet pas de bâtir.'}:place(s.world,kind,p,angle);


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
    if(nav){s.excursion={nav,wind:newPassWind(s.world)};return {ok:true,why:'Tu prends la passe.'};}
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
    s.excursion={nav:launchResult.state,wind:trip.wind};return {ok:true,why:'Tu prends la mer depuis les Cloches.'};
  }
  const chosen=tryDock(f.chart,f.ports,trip.nav);
  if(!chosen.ok)return {ok:false,why:'Approche un mouillage à petite vitesse.'};
  if(chosen.dock.island==='shoal'){
    s.seen=true;s.excursion={nav:chosen.state,foot:chosen.dock.land,wind:trip.wind};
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
  delete s.excursion;
  return result;
}

export function saveClochesSession(s:ClochesSession):string{
  const legacy=serialize(s.world);
  if(!s.excursion&&!s.seen)return legacy;
  const old=JSON.parse(legacy);
  const e=s.excursion;
  const excursion=e&&(e.nav.mode==='moored'
    ?{region:'cloches',dock:'cloches-anse',foot:e.foot,wind:e.wind??'east',...(e.facing!==undefined?{facing:e.facing}:{})}
    :{region:'sea',wind:e.wind??'east',lastDock:e.nav.lastDock==='home'?'goulet-ouest':'cloches-anse',pose:{
      x:e.nav.x,z:e.nav.z,heading:e.nav.heading,speed:e.nav.speed,
    }});
  return JSON.stringify({...old,version:s.ferrage?FERRAGE_SAVE_VERSION:s.arpentage?SURVEY_SAVE_VERSION:CLOCHES_SAVE_VERSION,
    requires:[capability,...(s.arpentage?[surveyCapability]:[]),...(s.ferrage?[METAL_CAPABILITY]:[])],
    cloches:{prior:old.version, ...(s.seen?{seen:true}:{}),...(excursion?{excursion}:{}),...(s.arpentage?{arpentage:s.arpentage}:{}),...(s.ferrage?{ferrage:s.ferrage}:{})}});
}
export function futureClochesSession(raw:string):boolean{
  try {
    const j=JSON.parse(raw);
    if(j?.version===FERRAGE_SAVE_VERSION)return Array.isArray(j.requires)&&j.requires.some((token:unknown)=>token!==capability&&token!==surveyCapability&&token!==METAL_CAPABILITY);
    return j?.version===CLOCHES_SAVE_VERSION
      ?Array.isArray(j.requires)&&j.requires.some((token:unknown)=>token!==capability)
      :j?.version===SURVEY_SAVE_VERSION?Array.isArray(j.requires)&&j.requires.some((token:unknown)=>token!==capability&&token!==surveyCapability):futureCarnet(raw);
  }catch{return false;}
}
const p=(v:unknown):v is NavPoint=>!!v&&typeof v==='object'&&'x'in v&&'z'in v&&Number.isFinite(v.x)&&Number.isFinite(v.z);
export function readClochesSession(raw:string):ClochesSession|null{
  try{
    if(raw.length>170_000||futureClochesSession(raw))return null;
    const {requires,cloches,...base}=JSON.parse(raw);
    const forge=base.version===FERRAGE_SAVE_VERSION;
    const survey=base.version===SURVEY_SAVE_VERSION||(forge&&cloches?.arpentage!==undefined);
    if(base.version!==CLOCHES_SAVE_VERSION&&!survey&&!forge){
      if(cloches!==undefined)return null; // No incompatible private v6 prototype was released.
      const world=restore(raw);return world?{world}:null;
    }
    const expected=[capability,...(survey?[surveyCapability]:[]),...(forge?[METAL_CAPABILITY]:[])];
    if(!Array.isArray(requires)||requires.length!==expected.length||expected.some((value,i)=>requires[i]!==value)||
      !cloches||typeof cloches!=='object'||![2,3,4,5,6].includes(cloches.prior)||
      (cloches.seen!==undefined&&cloches.seen!==true)||(!cloches.seen&&!cloches.excursion))return null;
    if(cloches.prior!==6&&base.baseVersion!==undefined)return null;
    base.version=cloches.prior;
    const world=restore(JSON.stringify(base));
    if(!world||!world.shoalVisited)return null;
    const s:ClochesSession={world,...(cloches.seen?{seen:true}:{})};
    if(survey){
      if(!s.seen)return null;
      const a=readArpentage(cloches.arpentage,world);if(!a)return null;s.arpentage=a;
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
