/** Route-only native Massif LAB. No private LAB reader, inventory, secondary clock, UI or model. */
import type {ExpeditionSession} from './expedition-session.ts';
import {massifIsland,initialMassifProfile,type MassifProfile} from './massif-terrain.ts';
import {nativeCampSite,nativeCampExposure,enableNativeCombe} from './expedition-massif-camp.ts';
import {dentLeg,interactNativeDent} from './expedition-dent.ts';
import {worldHeight,stepOffshoreClock,stepSeaThermalVitals,seaWeather,recoverDeathVitals,landHealthRate,isWet,isNight,type State} from './world.ts';
import {approachingDockTooFast,decodeNavigation,launch,tryDock,stepNavigation,navigationPose,type NavigationMap,type NavigationPorts,type NavigationState,type Dock,type Helm,type NavPoint} from './navigation.ts';
export const MASSIF_NATIVE_TOKEN='massif-nav.v1';
type Wind='east'|'west';
type Trip={nav:NavigationState;foot?:NavPoint;facing?:number;wind:Wind};
export type MassifModule={profile:MassifProfile;seen:boolean;trip?:Trip};
export function massifLeg(w:State,profile:MassifProfile){
 const dent=dentLeg(w),site=massifIsland(w.seed,profile),origin:Dock={...dent.site.dock,island:'home'},chart:NavigationMap={...dent.chart,centers:{home:dent.site.center,shoal:site.center},docks:{home:origin,shoal:site.dock},bounds:{minX:Math.min(dent.site.center.x-110,site.center.x-120),maxX:site.center.x+site.rx+20,minZ:site.center.z-site.rz-10,maxZ:-60},allowsWater:undefined};
 const height=(p:NavPoint)=>Math.max(worldHeight(w.seed,p.x,p.z),dent.site.height(p),site.height(p));
 const ports:NavigationPorts={radiusAt:()=>0,heightAt:(_id,p)=>height(p),isLand:p=>height(p)>0,canDock:dock=>dock.island==='home'?dent.site.standable(dock.land):site.standable(dock.land)};
 return {site,dent:dent.site,origin,chart,ports};
}
const routes=new WeakMap<State,Map<MassifProfile,ReturnType<typeof massifLeg>>>();
function route(s:ExpeditionSession){
 const w=s.cloches.world,profile=s.massif?.profile??initialMassifProfile(w.seed);let cache=routes.get(w);
 if(!cache){cache=new Map;routes.set(w,cache);}let f=cache.get(profile);
 if(!f){f=massifLeg(w,profile);cache.set(profile,f);}return f;
}
function projected(s:ExpeditionSession){
 const w=s.cloches.world,e=s.dent?.trip,n=e?.nav;
 if(s.massif&&s.massif.profile!==initialMassifProfile(w.seed)||s.cloches.excursion||!w.shoalVisited||w.region!=='shoal'||w.nav.mode!=='sailing'||!s.dent?.seen||n?.mode!=='sailing'||n.lastDock!=='shoal'||n.z< -134||n.z> -122)return null;
 const f=route(s),x=n.x-f.dent.center.x;if(x<20||x>36)return null;
 const d=dentLeg(w);if(!decodeNavigation(d.chart,d.ports,n))return null;
 return decodeNavigation(f.chart,f.ports,{...n,lastDock:'home'});
}
export const nativeMassifPassage=(s:ExpeditionSession)=>!s.massif?.trip&&projected(s)!==null;
/** Actual selected berth, used only by the future asset gate before the native docking transaction. */
export function nativeMassifDockTarget(s:ExpeditionSession):'dent'|'massif'|null{
 const e=s.massif?.trip;if(!e||e.nav.mode!=='sailing'||!projected(s))return null;
 const f=route(s),docked=tryDock(f.chart,f.ports,e.nav);return docked.ok?(docked.dock.island==='home'?'dent':'massif'):null;
}
const ok=(why:string)=>({ok:true,why}),no=(why:string)=>({ok:false,why});
export function interactNativeMassif(s:ExpeditionSession){
 const m=s.massif,e=m?.trip,w=s.cloches.world,f=route(s);
 if(!m)return no('Copie Massif explicite requise.');
 if(!projected(s))return no('Passe alpine hors de portée.');
 if(!e){const nav=projected(s)!;m.trip={nav,wind:s.dent!.trip!.wind};return ok('Tu prends la passe alpine.');}
 if(e.nav.mode==='moored'){
  const launched=e.foot&&nativeCampSite(s,f.site).standable(e.foot)?launch(f.chart,f.ports,e.nav,e.foot):null;
  if(!launched?.ok)return no('Approche le mouillage du Massif.');
  m.trip={nav:launched.state,wind:e.wind};return ok('Tu reprends la mer.');
 }
 const docked=tryDock(f.chart,f.ports,e.nav);
 if(!docked.ok)return no('Approche le mouillage à petite vitesse.');
 if(docked.dock.island==='shoal'){const seen=m.seen,camp=s.massifCamp;m.seen=true;m.trip={nav:docked.state,foot:docked.dock.land,wind:e.wind};if(camp&&!camp.nodes){const arrival=enableNativeCombe(s,true);if(!arrival.ok){m.seen=seen;m.trip=e;s.massifCamp=camp;return arrival;}}return ok('Tu accostes au Massif.');}
 // Real shared Dent berth: the Massif dock AND the native Dent dock must accept this actual hull pose.
 const previous=s.dent!,oldTrip=previous.trip!,d=dentLeg(w),nav={...e.nav,lastDock:'shoal'} as const;
 const check=tryDock(d.chart,d.ports,nav);
 if(!check.ok||check.dock.island!=='shoal'||!decodeNavigation(d.chart,d.ports,nav))return no('Retour Dent impossible.');
 // The existing Dent interaction owns docking at its genuine shore. No teleport, no world-clock step.
 // Temporarily switch the active anchor only inside this synchronous transaction; restore on rejection.
 s.dent={...previous,trip:{nav,wind:oldTrip.wind}};delete m.trip;
 try{const result=interactNativeDent(s);if(result.ok)return result;s.dent=previous;m.trip=e;return result;}
 catch{s.dent=previous;m.trip=e;return no('Retour Dent impossible.');}
}
export function poseNativeMassif(s:ExpeditionSession){const e=s.massif?.trip;if(!e)throw Error('Aucun trajet Massif');return navigationPose(route(s).chart,e.nav);}
export function massifThermalRate(w:State,e:{covered:boolean;leeward:boolean;snow:boolean;fire?:boolean}){
 const wet=isWet(w.t),night=isNight(w.t),base=e.fire?14:e.covered?2.8:wet?(e.leeward?-.68:-3.6*.4):night?(e.leeward?-.22:-1.6):e.snow?(e.leeward?-.15:-.75):.95;
 return base*(base<0&&w.atelier?.cape?(wet&&w.atelier.jacket2?.3:.5):1);
}
export function presentationNativeMassif(s:ExpeditionSession){
 const e=s.massif?.trip;if(!e)return null;const f=route(s),boat=navigationPose(f.chart,e.nav),atSea=e.nav.mode==='sailing';
 const player=atSea?{x:boat.x,z:boat.z,a:boat.heading}:{...e.foot!,a:e.facing??0},exposure=s.massifCamp?nativeCampExposure(s,f.site,player,e.wind):f.site.exposure(player,e.wind);
 const effective=nativeCampSite(s,f.site),docking=atSea?tryDock(f.chart,f.ports,e.nav):null;
 return {site:effective,dent:f.dent,player,boat,atSea,exposure,action:docking?docking.ok:launch(f.chart,f.ports,e.nav,e.foot!).ok,slowDock:!!docking&&approachingDockTooFast(f.chart,e.nav,docking),
  thermalRate:atSea?null:massifThermalRate(s.cloches.world,exposure),target:atSea?(e.nav.mode==='sailing'&&e.nav.lastDock==='home'?f.site.dock.berth:f.origin.berth):f.site.dock.land,height:(x:number,z:number)=>effective.height({x,z})};
}
const limit=(v:number)=>Math.max(0,Math.min(100,v));
/** Active route only. Never delegate or tick the dormant Dent/historical world a second time. */
export function stepNativeMassif(s:ExpeditionSession,dt:number,helm:Helm,dir:NavPoint={x:0,z:0}){
 const e=s.massif?.trip,w=s.cloches.world;if(!e||!Number.isFinite(dt)||dt<=0||!projected(s))return s;
 const f=route(s),site=nativeCampSite(s,f.site);dt=Math.min(.25,dt);const n=Math.ceil(dt*60);
 for(let i=0;i<n;i++){
  const h=dt/n;stepOffshoreClock(w,h);
  if(e.nav.mode==='sailing'){e.nav=stepNavigation(f.chart,f.ports,e.nav,h,helm,seaWeather(w.t),f.chart.side);stepSeaThermalVitals(w,h,f.chart,navigationPose(f.chart,e.nav));continue;}
  if(!e.foot)break;
  if(s.massifCamp?.nodes)w.player.stamina=limit(w.player.stamina+h*(w.meal>0?16:9));
  const L=Math.hypot(dir.x,dir.z);if(L>.025){const a=Math.atan2(dir.x,dir.z),len=4.7*h*Math.min(1,L),q={x:e.foot.x+Math.sin(a)*len,z:e.foot.z+Math.cos(a)*len};e.facing=a;if(site.walkable(e.foot,q))e.foot=q;}
  const exposure=s.massifCamp?nativeCampExposure(s,f.site,e.foot,e.wind):site.exposure(e.foot,e.wind);w.player.temp=limit(w.player.temp+h*massifThermalRate(w,exposure));w.player.hp=limit(w.player.hp+h*landHealthRate(w.player.temp,'fire' in exposure&&exposure.fire===true));
  if(w.player.hp<=0){e.foot={...site.dock.land};recoverDeathVitals(w);w.condition='Froid intense · '+w.condition;break;}
 }
 return s;
}
export function encodeNativeMassifTrip(s:ExpeditionSession){
 const e=s.massif?.trip;if(!e)return undefined;
 return e.nav.mode==='moored'?{region:'massif',dock:'massif-anse',foot:e.foot,wind:e.wind,...(e.facing!==undefined?{facing:e.facing}:{})}:
 {region:'sea',lastDock:e.nav.lastDock==='home'?'dent-anse':'massif-anse',pose:{x:e.nav.x,z:e.nav.z,heading:e.nav.heading,speed:e.nav.speed},wind:e.wind};
}
const obj=(o:any,keys:string[])=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
const exact=(o:any,keys:string[])=>obj(o,keys)&&Object.keys(o).length===keys.length;
const point=(p:any)=>exact(p,['x','z'])&&Number.isFinite(p.x)&&Number.isFinite(p.z);
export function attachNativeMassifTrip(s:ExpeditionSession,e:any){
 if(!s.massif||!s.dent?.seen||!projected(s)||!e||!['east','west'].includes(e.wind))return false;
 const f=route(s);
 if(e.region==='massif'){
  if(!obj(e,['region','dock','foot','wind','facing'])||!s.massif.seen||e.dock!=='massif-anse'||!point(e.foot)||!nativeCampSite(s,f.site).standable(e.foot)||e.facing!==undefined&&(!Number.isFinite(e.facing)||Math.abs(e.facing)>Math.PI))return false;
  s.massif.trip={nav:{version:1,mode:'moored',dock:'shoal'},foot:e.foot,wind:e.wind,...(e.facing!==undefined?{facing:e.facing}:{})};return true;
 }
 if(e.region!=='sea'||!exact(e,['region','lastDock','pose','wind'])||!['dent-anse','massif-anse'].includes(e.lastDock)||e.lastDock==='massif-anse'&&!s.massif.seen||!exact(e.pose,['x','z','heading','speed'])||!Object.values(e.pose).every(Number.isFinite))return false;
 const nav=decodeNavigation(f.chart,f.ports,{version:1,mode:'sailing',lastDock:e.lastDock==='dent-anse'?'home':'shoal',...e.pose});
 if(!nav||nav.mode!=='sailing')return false;s.massif.trip={nav,wind:e.wind};return true;
}
