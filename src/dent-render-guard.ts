/** Explicit opt-in LAB gate; no import by main/render and no mutation outside native owner. */
import {dentIsland} from './dent-terrain.ts';
import {interactNativeDent,nativeDentDockTarget} from './expedition-dent.ts';
import {stepExpeditionSession,type ExpeditionSession} from './expedition-session.ts';
import type {Helm} from './navigation.ts';
import type {P} from './world.ts';
export type DentAssetStatus={seed:number;model:'attente'|'chargement'|'indisponible'|'blender'};
/** Native collision extends to ~1.76m from center; the 7m local buffer covers
 * .25s clamp * 4.7m/s (1.175m), even before an invisible wall/couvert.
 * At sea and on the real quay there is only native terrain; the amer is
 * non-interactive and its absence must not strand the navigator.
 */
export function dentAssetBarrier(s:ExpeditionSession,status:DentAssetStatus){
 const e=s.dent?.trip;if(!e||e.nav.mode!=='moored'||!e.foot)return false;
 const seed=s.cloches.world.seed;if(status.seed===seed&&status.model==='blender')return false;
 const shelter=dentIsland(seed).shelter;
 return Math.hypot(e.foot.x-shelter.center.x,e.foot.z-shelter.center.z)<=7;
}
/** Future host uses this instead of, never in addition to, the native owner.
 * Block before any native dt (thus no PV, production, or carnet mutation).
 */
export function guardedDentFrame(s:ExpeditionSession,status:DentAssetStatus,dt:number,helm:Helm,dir:P={x:0,z:0},sprint=false){
 return dentAssetBarrier(s,status)?s:stepExpeditionSession(s,dt,helm,dir,sprint);
}
export function guardedDentAction(s:ExpeditionSession,status:DentAssetStatus){
 return dentAssetBarrier(s,status)?{ok:false,why:status.model==='indisponible'?'Refuge Dent indisponible · Réessaie les modèles avant de reprendre.':'Refuge Dent en chargement · Attends le vrai modèle.'}:interactNativeDent(s);
}

/** .120 native return uses the real Goulet pier, not a missing Dent refuge asset or stale base pose. */
export const dentGouletPontonBlocked=(s:ExpeditionSession,ready:boolean)=>ready!==true&&nativeDentDockTarget(s)==='goulet';
