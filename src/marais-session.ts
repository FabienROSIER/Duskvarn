import {clochesSession,saveClochesSession,readClochesSession,poseClochesSession,stepClochesSession,interactClochesSession,type ClochesSession} from './cloches-session.ts';
import {decodeNavigation,launch,navigationPose,stepNavigation,tryDock,type NavigationMap,type NavigationPorts,type NavigationState,type Helm} from './navigation.ts';
import {act,atSea,boatPose,constructionGround,stepOffshoreClock,stepSeaThermalVitals,applyLandThermalVitals,recoverDeathVitals,seaWeather,voyageStatus,worldHeight,dist,type P,type State} from './world.ts';
import {maraisSite,maraisTerrainHeight,standableMarais,walkMarais} from './marais-terrain.ts';
import {initialHydraulics,readHydraulics,stepHydraulics,MAX_BASIN,MAX_DRIVE,type Hydraulics} from './marais-hydraulics.ts';

export const MARAIS_LAB_VERSION=120,MARAIS_CAPABILITY='marais-hydraulics.lab0';
const STATION_RANGE=1.5;
export const MARAIS_PUMP_COST=Object.freeze({bois:2,fibre:1});
type Excursion={nav:NavigationState;foot?:P;facing?:number};
type Marsh={seen:boolean;hydraulics:Hydraulics;excursion?:Excursion};
export type MaraisSession={core:ClochesSession;marais?:Marsh};
type Result={ok:boolean;why:string};
const ok=(why:string):Result=>({ok:true,why}),refuse=(why:string):Result=>({ok:false,why});
export const maraisSession=(core:ClochesSession):MaraisSession=>({core});

const routes=new WeakMap<State,ReturnType<typeof makeRoute>>();
function makeRoute(w:State){
  const site=maraisSite(w.seed),origin={...w.chart.docks.shoal,island:'home' as const};
  const chart:NavigationMap={...w.chart,docks:{home:origin,shoal:site.dock},
    bounds:{...w.chart.bounds,maxX:Math.max(w.chart.bounds.maxX,site.center.x+30),maxZ:Math.max(w.chart.bounds.maxZ,site.center.z+32)}};
  // This local excursion owns the new terrain; the core world's coast and collision stay intact.
  // The actual return is revalidated by world.act (including obstruction of the historical quay).
  const ports:NavigationPorts={radiusAt:()=>0,heightAt:(_id,p)=>Math.max(0,worldHeight(w.seed,p.x,p.z),maraisTerrainHeight(w.seed,p)),
    isLand:p=>constructionGround(w,p.x,p.z)>0||site.contains(p),
    canDock:d=>d.island==='home'?constructionGround(w,d.land.x,d.land.z)>=.36:standableMarais(w.seed,initialHydraulics(),d.land)};
  return {site,origin,chart,ports};
}
function route(w:State){let r=routes.get(w);if(!r){r=makeRoute(w);routes.set(w,r);}return r;}
const initialMarsh=():Marsh=>({seen:false,hydraulics:initialHydraulics()});
function projectedPass(s:MaraisSession){
  const w=s.core.world,n=w.nav;
  if(s.core.excursion||s.marais?.excursion||!w.shoalVisited||w.region!=='shoal'||n.mode!=='sailing'||voyageStatus(w).action!=='none')return null;
  const r=route(w);
  if(dist(n,r.site.gate)>4)return null;
  return decodeNavigation(r.chart,r.ports,{...n,lastDock:'home'});
}
export const maraisPassageDisponible=(s:MaraisSession)=>projectedPass(s)!==null;
export function poseMarais(s:MaraisSession){
  return s.marais?.excursion?navigationPose(route(s.core.world).chart,s.marais.excursion.nav):poseClochesSession(s.core);
}
export function presentationMarais(s:MaraisSession){
  const e=s.marais?.excursion;if(!e)return null;
  const r=route(s.core.world),boat=navigationPose(r.chart,e.nav),atSea=e.nav.mode==='sailing';
  const player=atSea?{x:boat.x,z:boat.z,a:boat.heading}:{...e.foot!,a:e.facing??0};
  const action=atSea?tryDock(r.chart,r.ports,e.nav):launch(r.chart,r.ports,e.nav,e.foot!);
  return {player,boat,atSea,action:action.ok,site:r.site};
}
function nearControl(s:MaraisSession,control:'crank'|'lever'){
  const m=s.marais,e=m?.excursion;if(!m?.seen||e?.nav.mode!=='moored'||!e.foot)return false;
  const site=route(s.core.world).site;
  return standableMarais(s.core.world.seed,m.hydraulics,e.foot)&&dist(e.foot,site[control])<=STATION_RANGE;
}
export function installMaraisPump(s:MaraisSession):Result{
  if(!nearControl(s,'lever'))return refuse('Approche le levier de la roue.');
  const m=s.marais!,h=m.hydraulics;
  if(h.installed)return refuse('La liaison de la roue est déjà rétablie.');
  const bag=s.core.world.bag;
  if(bag.bois<MARAIS_PUMP_COST.bois||bag.fibre<MARAIS_PUMP_COST.fibre)return refuse('Liaison : 2 bois, 1 fibre.');
  bag.bois-=MARAIS_PUMP_COST.bois;bag.fibre-=MARAIS_PUMP_COST.fibre;
  m.hydraulics={...h,installed:true};
  return ok('La roue peut entraîner la pompe.');
}
export function setMaraisAuto(s:MaraisSession,enabled:boolean):Result{
  if(!nearControl(s,'lever'))return refuse('Approche le levier de la roue.');
  const h=s.marais!.hydraulics;
  if(enabled&&!h.installed)return refuse('Rétablis la liaison de la roue ou utilise la manivelle.');
  if(enabled&&(h.basin<=0||h.drive<=0))return refuse('Pas d’eau à relever ou à entraîner.');
  s.marais!.hydraulics={...h,auto:enabled};
  return ok(enabled?'Pompe entraînée par la roue.':'Roue débrayée.');
}
export function stepMarais(s:MaraisSession,dt:number,helm:Helm,dir:P={x:0,z:0},manual=false):MaraisSession{
  if(!Number.isFinite(dt)||dt<=0)return s;
  dt=Math.min(.25,dt);
  const w=s.core.world,m=s.marais,e=m?.excursion,before=w.t;
  if(!e)stepClochesSession(s.core,dt,helm,dir);
  else{
    stepOffshoreClock(w,dt);
    const r=route(w);
    if(e.nav.mode==='sailing'){
      e.nav=stepNavigation(r.chart,r.ports,e.nav,dt,helm,seaWeather(w.t));
      stepSeaThermalVitals(w,dt,r.chart,navigationPose(r.chart,e.nav));
    }else if(e.foot){
      const moving=Math.hypot(dir.x,dir.z)>.025;
      if(moving){e.facing=Math.atan2(dir.x,dir.z);e.foot=walkMarais(w.seed,m!.hydraulics,e.foot,dir,dt);}
      // The dry chamber is outdoors, not a fictional free heater.
      applyLandThermalVitals(w,dt,{covered:false,fire:false,away:true,leeward:false,deck:false});
      if(w.player.hp<=0){e.foot={...r.site.dock.land};recoverDeathVitals(w);}
    }
  }
  // Delta of the actual existing world clock, once even when the player is on another island.
  if(m)m.hydraulics=stepHydraulics(m.hydraulics,w.t-before,manual&&Math.hypot(dir.x,dir.z)<.025&&nearControl(s,'crank'));
  return s;
}
export function interactMarais(s:MaraisSession):Result{
  const w=s.core.world,m=s.marais,e=m?.excursion;
  if(!e){
    const nav=projectedPass(s);
    if(nav){const active=s.marais??(s.marais=initialMarsh());active.excursion={nav};return ok('Tu prends la passe du Marais.');}
    return interactClochesSession(s.core);
  }
  const r=route(w);
  if(e.nav.mode==='moored'){
    const result=launch(r.chart,r.ports,e.nav,e.foot!);
    if(!result.ok)return refuse('Approche le mouillage du Marais.');
    m!.excursion={nav:result.state};return ok('Tu largues l’amarre du Marais.');
  }
  const chosen=tryDock(r.chart,r.ports,e.nav);
  if(!chosen.ok)return refuse('Approche le mouillage à petite vitesse.');
  if(chosen.dock.island==='shoal'){
    m!.seen=true;m!.excursion={nav:chosen.state,foot:{...chosen.dock.land}};
    return ok('Tu accostes au Marais.');
  }
  const projected={...e.nav,lastDock:'shoal'} as const,previous={nav:w.nav,player:{...w.player}};
  w.nav=projected;Object.assign(w.player,{x:projected.x,z:projected.z,a:projected.heading});
  const result=act(w);
  if(typeof result==='string'||!result.ok){w.nav=previous.nav;Object.assign(w.player,previous.player);return typeof result==='string'?refuse(result):result;}
  delete m!.excursion;
  // A passage abandoned before finding the island leaves no discovery or needless new envelope.
  if(!m!.seen)delete s.marais;
  return result;
}
export function saveMaraisSession(s:MaraisSession):string{
  const priorRaw=saveClochesSession(s.core),m=s.marais;
  if(!m)return priorRaw;
  return JSON.stringify({version:MARAIS_LAB_VERSION,requires:[MARAIS_CAPABILITY],priorRaw,marais:{
    seen:m.seen,hydraulics:m.hydraulics,...(m.excursion?{excursion:m.excursion}:{})}});
}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(v:Record<string,unknown>,allowed:readonly string[])=>Object.keys(v).every(k=>allowed.includes(k));
const point=(p:unknown):p is P=>object(p)&&Object.keys(p).length===2&&Number.isFinite(p.x)&&Number.isFinite(p.z);
export function readMaraisSession(raw:string):MaraisSession|null{
  if(typeof raw!=='string'||raw.length>350_000)return null;
  try{
    const j:unknown=JSON.parse(raw);
    if(!object(j))return null;
    if(j.version!==MARAIS_LAB_VERSION){const core=readClochesSession(raw);return core?maraisSession(core):null;}
    if(!keys(j,['version','requires','priorRaw','marais'])||!Array.isArray(j.requires)||j.requires.length!==1||
      j.requires[0]!==MARAIS_CAPABILITY||typeof j.priorRaw!=='string'||!object(j.marais))return null;
    const core=readClochesSession(j.priorRaw),value=j.marais;
    if(!core||saveClochesSession(core)!==j.priorRaw||!core.world.shoalVisited||
      !keys(value,['seen','hydraulics','excursion'])||typeof value.seen!=='boolean')return null;
    const hydraulics=readHydraulics(value.hydraulics);
    if(!hydraulics||(!value.seen&&(!value.excursion||hydraulics.basin!==MAX_BASIN||hydraulics.drive!==MAX_DRIVE||hydraulics.installed||hydraulics.auto)))return null;
    const s:MaraisSession={core,marais:{seen:value.seen,hydraulics}};
    if(value.excursion!==undefined){
      if(!object(value.excursion)||!keys(value.excursion,['nav','foot','facing'])||core.excursion||!projectedPass(s))return null;
      const r=route(core.world),e=value.excursion;
      if(!object(e.nav))return null;
      const nav=decodeNavigation(r.chart,r.ports,e.nav);
      if(!nav||JSON.stringify(nav)!==JSON.stringify(e.nav))return null;
      if(nav.mode==='moored'){
        if(!s.marais!.seen||nav.dock!=='shoal'||!point(e.foot)||!standableMarais(core.world.seed,hydraulics,e.foot)||
          (e.facing!==undefined&&(typeof e.facing!=='number'||!Number.isFinite(e.facing)||Math.abs(e.facing)>Math.PI)))return null;
        s.marais!.excursion={nav,foot:e.foot,...(e.facing!==undefined?{facing:e.facing}:{})};
      }else{
        if(e.foot!==undefined||e.facing!==undefined||(nav.lastDock==='shoal'&&!s.marais!.seen))return null;
        s.marais!.excursion={nav};
      }
    }
    return saveMaraisSession(s)===raw?s:null;
  }catch{return null;}
}
