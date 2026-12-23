/** LAB opt-in local environmental device. Not mounted by the app. */
import {dentIsland} from './dent-terrain.ts';
import type {ExpeditionSession} from './expedition-session.ts';
import type {State} from './world.ts';
import type {NavPoint} from './navigation.ts';
export const DENT_VOLET_TOKEN='dent-volet.v1';
export type DentVoletWind='east'|'west';
export type DentVoletOrientation='replie'|DentVoletWind;
export type DentVoletModule={orientation:DentVoletOrientation};
export type DentVoletStatus={seed:number;model:'attente'|'chargement'|'indisponible'|'blender'};
type Site=ReturnType<typeof dentIsland>;
export const validVoletOrientation=(o:unknown):o is DentVoletOrientation=>o==='replie'||o==='east'||o==='west';
export const dentVoletWind=(w:Pick<State,'seed'|'t'>):DentVoletWind=>(w.seed+Math.max(0,Math.floor(w.t/900)-1))%2===0?'east':'west';
export function dentVoletSite(site:Site){
 const anchor=site.at(0,1.9),top=site.height(anchor)+.8;
 return {anchor,top,handles:[-1.25,1.25].map(x=>{const p=site.at(x,1.9);return {...p,y:site.height(p)+.4};})};
}
/** Actual same native lee threshold += only the physically taut panel height
 * intersecting the wind ray. No modification of height(), standable(), weather,
 * covered or thermal constants. Authored canvas Z±.395, top exact. */
export function voletLeeward(site:Site,p:NavPoint,wind:DentVoletWind,orientation:DentVoletOrientation){
 if(orientation!==wind||!site.standable(p))return false;
 const v=dentVoletSite(site),dx=p.x-v.anchor.x,d=Math.abs(dx);
 if(Math.abs(p.z-v.anchor.z)>.395||d>6||d<=0||(wind==='east'?dx>=0:dx<=0))return false;
 return v.top>=site.height(p)+1.15+d*.12;
}
export function voletReady(s:ExpeditionSession,status?:DentVoletStatus){return status?.model==='blender'&&status.seed===s.cloches.world.seed;}
/** Close to a real handle, actual local terrain LOS. No remote or paid action. */
export function voletReach(s:ExpeditionSession){
 const d=s.dent,e=d?.trip;if(!d?.seen||!e||e.nav.mode!=='moored'||!e.foot)return false;
 const site=dentIsland(s.cloches.world.seed),p=e.foot;if(!site.standable(p))return false;
 const g=site.height(p);
 return dentVoletSite(site).handles.some(h=>{
  if(Math.hypot(p.x-h.x,p.z-h.z)>1.4||Math.abs(h.y-g)>.9)return false;
  for(let i=1;i<20;i++){const t=i/20,q={x:p.x+(h.x-p.x)*t,z:p.z+(h.z-p.z)*t},y=g+1.55+(h.y-g-1.55)*t;if(y<site.height(q)+.01)return false;}
  return true;
 });
}
export function interactDentVolet(s:ExpeditionSession,orientation:unknown,status?:DentVoletStatus){
 if(!s.dentVolet||!validVoletOrientation(s.dentVolet.orientation))return {ok:false,why:'Copie explicite du volet requise.'};
 if(!validVoletOrientation(orientation)||!voletReach(s))return {ok:false,why:'Approche une des deux poignées accessibles.'};
 if(!voletReady(s,status))return {ok:false,why:'Volet Blender indisponible ou en chargement.'};
 if(s.dentVolet.orientation===orientation)return {ok:false,why:'Le volet est déjà dans cette position.'};
 s.dentVolet={orientation};
 return {ok:true,why:orientation==='replie'?'Tu replies le volet.':'Tu orientes la toile vers le vent '+(orientation==='east'?'d’est.':'d’ouest.')};
}
/** The sole local missing-asset gate is only for deployed screen, potentially
 * protected leeward band. Native clamp .25*4.7=1.175m, test next wind tick too.
 * Folded/sailing/remote state remains native; no invisible thermal bonus. */
export function dentVoletBarrier(s:ExpeditionSession,status?:DentVoletStatus){
 const e=s.dent?.trip,orientation=s.dentVolet?.orientation;
 if(voletReady(s,status)||!e||e.nav.mode!=='moored'||!e.foot||!orientation||orientation==='replie')return false;
 const w=s.cloches.world,now=dentVoletWind(w),next=dentVoletWind({seed:w.seed,t:w.t+.25});if(orientation!==now&&orientation!==next)return false;
 const {anchor}=dentVoletSite(dentIsland(w.seed)),dx=e.foot.x-anchor.x,dz=e.foot.z-anchor.z,reach=1.175;
 return Math.abs(dz)<=.395+reach&&Math.abs(dx)<=6+reach&&(orientation==='east'?dx<reach:dx>-reach);
}
export function dentVoletExposure(s:ExpeditionSession,site:Site,p:NavPoint,wind:DentVoletWind,status?:DentVoletStatus){
 const native=site.exposure(p,wind);
 return native.leeward||!s.dentVolet||!voletReady(s,status)?native:{...native,leeward:voletLeeward(site,p,wind,s.dentVolet.orientation)};
}
