/** LAB native Dent module: independent trip anchor over one public world, no private reader or UI. */
import {dentIsland} from './dent-terrain.ts';import type {ExpeditionSession} from './expedition-session.ts';
import {act,worldHeight,voyageStatus,stepOffshoreClock,stepSeaThermalVitals,applyLandThermalVitals,recoverDeathVitals,seaWeather,type State} from './world.ts';
import {approachingDockTooFast,decodeNavigation,launch,tryDock,stepNavigation,navigationPose,type NavigationMap,type NavigationPorts,type NavigationState,type Dock,type Helm,type NavPoint} from './navigation.ts';
// Explicit stable-shaped v11 module token; v10 and old private envelopes remain unsupported.
export const DENT_NATIVE_TOKEN='dent-nav.v1';type Wind='east'|'west';
export type DentModule={seen:boolean;trip?:{nav:NavigationState;foot?:NavPoint;facing?:number;wind:Wind;rockPress?:number}};const wind=(w:State):Wind=>(w.seed+Math.max(0,Math.floor(w.t/900)-1))%2===0?'east':'west';
export function dentLeg(w:State){
 const site=dentIsland(w.seed),origin:Dock={...w.chart.docks.shoal,island:'home'},chart:NavigationMap={...w.chart,centers:{home:w.chart.centers.shoal,shoal:site.center},docks:{home:origin,shoal:site.dock},bounds:{minX:Math.min(w.chart.bounds.minX,site.center.x-110),maxX:Math.max(w.chart.centers.shoal.x+54,site.center.x+55),minZ:-142,maxZ:w.chart.bounds.maxZ},allowsWater:undefined};
 const height=(p:NavPoint)=>Math.max(worldHeight(w.seed,p.x,p.z),site.height(p));
 const ports:NavigationPorts={radiusAt:()=>0,heightAt:(_id,p)=>height(p),isLand:p=>height(p)>0,canDock:dock=>dock.island==='home'?height(dock.land)>=.35:site.standable(dock.land)};
 return {site,origin,chart,ports};
}
const routes=new WeakMap<State,ReturnType<typeof dentLeg>>();function route(w:State){let r=routes.get(w);if(!r){r=dentLeg(w);routes.set(w,r);}return r;}
function projected(s:ExpeditionSession){const w=s.cloches.world,n=w.nav;if(s.cloches.excursion||s.dent?.trip||w.region!=='shoal'||!w.shoalVisited||n.mode!=='sailing'||n.lastDock!=='shoal'||n.z< -34||n.z> -26||voyageStatus(w).action!=='none')return null;const f=route(w);if(Math.abs(n.x-f.site.center.x)>18)return null;return decodeNavigation(f.chart,f.ports,{...n,lastDock:'home'});}
export const nativeDentPassage=(s:ExpeditionSession)=>projected(s)!==null;
/** Read the actual Dock accepted by the native projected navigation, never the dormant historical anchor. */
export function nativeDentDockTarget(s:ExpeditionSession):'goulet'|'dent'|null{
 const e=s.dent?.trip;if(s.massif?.trip||!e||e.nav.mode!=='sailing')return null;
 const f=route(s.cloches.world),docked=tryDock(f.chart,f.ports,e.nav);
 return docked.ok?(docked.dock.island==='home'?'goulet':'dent'):null;
}
export function interactNativeDent(s:ExpeditionSession):{ok:boolean;why:string}{
 if(s.massif?.trip)return {ok:false,why:'Trajet Massif actif.'};
 const w=s.cloches.world,f=route(w),e=s.dent?.trip;
 if(!e){if(!s.dent)return {ok:false,why:'Copie explicite requise.'};const nav=projected(s);if(!nav)return {ok:false,why:'Passe du nord hors de portée.'};s.dent={seen:s.dent?.seen??false,trip:{nav,wind:wind(w)}};return {ok:true,why:'Tu prends la passe du nord.'};}

 if(e.nav.mode==='moored'){if(!e.foot||!f.site.standable(e.foot))return {ok:false,why:'Sol impraticable.'};const launched=launch(f.chart,f.ports,e.nav,e.foot);if(!launched.ok)return {ok:false,why:'Approche le mouillage de la Dent.'};s.dent!.trip={nav:launched.state,wind:e.wind};return {ok:true,why:'Tu reprends la mer de la Dent.'};}
 const docked=tryDock(f.chart,f.ports,e.nav);if(!docked.ok)return {ok:false,why:'Approche le mouillage à petite vitesse.'};
 if(docked.dock.island==='shoal'){s.dent!.seen=true;s.dent!.trip={nav:docked.state,foot:docked.dock.land,wind:e.wind};return {ok:true,why:'Tu accostes à Dent Blanche.'};}
 const previous={nav:w.nav,player:{...w.player}},n={...e.nav,lastDock:'shoal'} as const;w.nav=n;Object.assign(w.player,{x:n.x,z:n.z,a:n.heading});const result=act(w);
 if(typeof result==='string'||!result.ok){w.nav=previous.nav;Object.assign(w.player,previous.player);return typeof result==='string'?{ok:false,why:result}:result;}
 delete s.dent!.trip;return result;
}
export function poseNativeDent(s:ExpeditionSession){const e=s.dent?.trip;if(!e)throw Error('Aucun trajet Dent');return navigationPose(route(s.cloches.world).chart,e.nav);}
export function presentationNativeDent(s:ExpeditionSession){const e=s.dent?.trip;if(s.massif?.trip||!e)return null;const f=route(s.cloches.world),boat=navigationPose(f.chart,e.nav),atSea=e.nav.mode==='sailing',player=atSea?{x:boat.x,z:boat.z,a:boat.heading}:{...e.foot!,a:e.facing??0},docking=atSea?tryDock(f.chart,f.ports,e.nav):null,action=docking?docking.ok:launch(f.chart,f.ports,e.nav,e.foot!).ok;
 return {player,boat,atSea,site:f.site,action,slowDock:!!docking&&approachingDockTooFast(f.chart,e.nav,docking),target:atSea?(e.nav.mode==='sailing'&&e.nav.lastDock==='home'?f.site.dock.berth:f.origin.berth):f.site.dock.land,exposure:f.site.exposure(player,wind(s.cloches.world)),rockAhead:atSea&&(e.rockPress??0)>=.35,height:(x:number,z:number)=>f.site.height({x,z})};
}
export function stepNativeDent(s:ExpeditionSession,dt:number,helm:Helm,dir:NavPoint={x:0,z:0}){const e=s.dent?.trip,w=s.cloches.world;if(s.massif?.trip||!e||!Number.isFinite(dt)||dt<=0)return s;const f=route(w);dt=Math.min(.25,dt);stepOffshoreClock(w,dt);
 if(e.nav.mode==='sailing'){const before=e.nav;let stopped=false;e.nav=stepNavigation(f.chart,f.ports,e.nav,dt,helm,seaWeather(w.t),f.chart.side,helm.throttle>.25?()=>{stopped=true;}:undefined);e.rockPress=stopped&&e.nav.mode==='sailing'&&e.nav.x===before.x&&e.nav.z===before.z?Math.min(.35,(e.rockPress??0)+dt):0;stepSeaThermalVitals(w,dt,f.chart,navigationPose(f.chart,e.nav));}
 else if(e.foot){let p=e.foot;const L=Math.hypot(dir.x,dir.z);if(L>.025){e.facing=Math.atan2(dir.x,dir.z);const len=4.7*dt*Math.min(1,L),n=Math.max(1,Math.ceil(len/.078));for(let i=0;i<n;i++){const q={x:p.x+dir.x/L*len/n,z:p.z+dir.z/L*len/n};if(!f.site.walkable(p,q))break;p=q;e.foot=p;}}applyLandThermalVitals(w,dt,{...f.site.exposure(p,wind(w)),away:true,fire:false,deck:false});if(w.player.hp<=0){e.foot={...f.site.dock.land};recoverDeathVitals(w);w.condition='Froid intense · '+w.condition;}}
 return s;
}
export function encodeNativeDentTrip(s:ExpeditionSession){const e=s.dent?.trip;if(!e)return undefined;return e.nav.mode==='moored'?{region:'dent',dock:'dent-anse',foot:e.foot,wind:e.wind??'east',...(e.facing!==undefined?{facing:e.facing}:{})}:{region:'sea',lastDock:e.nav.lastDock==='home'?'goulet-ouest':'dent-anse',pose:{x:e.nav.x,z:e.nav.z,heading:e.nav.heading,speed:e.nav.speed},wind:e.wind??'east'};}
const obj=(o:any,keys:string[])=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));const point=(p:any)=>obj(p,['x','z'])&&Number.isFinite(p.x)&&Number.isFinite(p.z);
export function attachNativeDentTrip(s:ExpeditionSession,e:any){const w=s.cloches.world;if(!s.dent||!w.shoalVisited||w.region!=='shoal'||w.nav.mode!=='sailing'||!e||!['east','west'].includes(e.wind))return false;const f=route(w);
 // The historical base must be an actual valid shared gate, not a local position assigned into an unrelated world.
 if(!projected(s))return false;
 if(e.region==='dent'){if(!obj(e,['region','dock','foot','wind','facing'])||!s.dent?.seen||e.dock!=='dent-anse'||!point(e.foot)||!f.site.standable(e.foot)||e.facing!==undefined&&(!Number.isFinite(e.facing)||Math.abs(e.facing)>Math.PI))return false;s.dent!.trip={nav:{version:1,mode:'moored',dock:'shoal'},foot:e.foot,wind:e.wind,...(e.facing!==undefined?{facing:e.facing}:{})};return true;}
 if(e.region!=='sea'||!obj(e,['region','lastDock','pose','wind'])||!['goulet-ouest','dent-anse'].includes(e.lastDock)||e.lastDock==='dent-anse'&&!s.dent?.seen||!obj(e.pose,['x','z','heading','speed'])||!Object.values(e.pose).every(Number.isFinite))return false;
 const nav=decodeNavigation(f.chart,f.ports,{version:1,mode:'sailing',lastDock:e.lastDock==='goulet-ouest'?'home':'shoal',x:e.pose.x,z:e.pose.z,heading:e.pose.heading,speed:e.pose.speed});if(!nav||nav.mode!=='sailing')return false;s.dent!.trip={nav,wind:e.wind};return true;
}
