
import {shoalHeight,shoalLandmarks,type ShoalPoint} from './shoal.ts';

type Point=Readonly<ShoalPoint>;
export type PatelleSite=Readonly<{
  /** Positions dans le repère local du Goulet. Translater les deux pour les intégrer au monde. */
  origin:Point;
  relic:Point;
  /** atan2(dx, dz) : le modèle regarde +Z au repos, vers le plateau une fois placé. */
  guardHeading:number;
}>;
export type PatelleState=
  | Readonly<{phase:'calme';hp:number}>
  | Readonly<{phase:'redressement'|'souffle'|'recuperation';hp:number;heading:number;remaining:number}>
  | Readonly<{phase:'vaincue';hp:0}>;
export type PatelleTarget=Readonly<{
  /** Même repère que le site. Null signifie que le joueur a quitté l'espace de combat. */
  target:Point|null;
  /** L'écran réel coupe aujourd'hui la ligne vers le joueur. Décidé par l'appelant. */
  blocked?:boolean;
}>;
export type PatelleStrike=Readonly<{heading:number;hit:boolean}>;

export const PATELLE_HP=54;
export const PATELLE_TERRITORY=7;
export const PATELLE_TRIGGER_RANGE=4.65;
export const PATELLE_GUARD_HALF_ANGLE=Math.PI/3;
export const PATELLE_WINDUP=1.15;
export const PATELLE_STRIKE_RANGE=3.3;
export const PATELLE_STRIKE_HALF_ANGLE=Math.PI/5;
export const PATELLE_SOUFFLE=.18;
export const PATELLE_RECOVERY=1.65;
const EPS=1e-10;

const span=[-.8,-.6,-.4,-.2,0,.2,.4,.6,.8] as const;
const rounded=(n:number)=>Math.round(n*100)/100;

/** Aucune liste de sites dans les carnets : le relief canonique suffit.
 * La petite empreinte précède le versant raide ; le vestige est en biais arrière sur l'axe de la crête.
 * À résoudre une fois par graine lors de la mise en place, pas à chaque pas de simulation. */
export function createPatelleSite(seed:number):PatelleSite{
  const {ridge,plateau}=shoalLandmarks(seed);
  let origin:Point={x:ridge.x,z:ridge.z},best=-Infinity;
  for(let dx=-2;dx<=2;dx+=.25)for(let dz=-2;dz<=.25;dz+=.25){
    const x=ridge.x+dx,z=ridge.z+dz,y=rounded(shoalHeight(seed,x,z));
    if(y<8.5)continue;
    let low=Infinity,high=-Infinity;
    for(const a of span)for(const b of span){
      const h=shoalHeight(seed,x+a,z+b);
      low=Math.min(low,h);high=Math.max(high,h);
    }
    const relief=rounded(high-low);
    if(relief>.68)continue;
    const score=y-.9*relief-.05*Math.hypot(dx,dz);
    if(score>best){best=score;origin={x,z};}
  }
  const x=origin.x+3.1;
  return {origin,relic:{x,z:ridge.z+(x-ridge.x)*Math.tan(ridge.bearing)},
    guardHeading:Math.atan2(plateau.x-origin.x,plateau.z-origin.z)};
}

export function initialPatelle():PatelleState{return {phase:'calme',hp:PATELLE_HP};}

export function hurtPatelle(state:PatelleState,damage:number):PatelleState{
  if(state.phase==='vaincue'||!Number.isFinite(damage)||damage<=0)return state;
  const hp=state.hp-damage;
  return hp>0?{...state,hp}:{phase:'vaincue',hp:0};
}

function inSector(heading:number,bearing:number,halfAngle:number){
  return Math.cos(bearing-heading)>=Math.cos(halfAngle)-EPS;
}

/** Unique événement au passage au souffle : un cap engagé ne suit jamais la cible.
 * Quitter la zone annule immédiatement l'action, sans rendre de PV ni relancer sur le même pas. */
export function advancePatelle(site:PatelleSite,state:PatelleState,dt:number,input:PatelleTarget)
  :{state:PatelleState;strike:PatelleStrike|null}{
  if(state.phase==='vaincue')return {state,strike:null};
  const target=input.target;
  if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.z))
    return {state:state.phase==='calme'?state:{phase:'calme',hp:state.hp},strike:null};
  if(!Number.isFinite(dt)||dt<=0)return {state,strike:null};
  const dx=target.x-site.origin.x,dz=target.z-site.origin.z,
    distance=Math.hypot(dx,dz),bearing=Math.atan2(dx,dz);
  if(state.phase==='calme'){
    if(input.blocked||distance<=EPS||distance>PATELLE_TRIGGER_RANGE+EPS||
      !inSector(site.guardHeading,bearing,PATELLE_GUARD_HALF_ANGLE))return {state,strike:null};
    return {state:{phase:'redressement',hp:state.hp,heading:bearing,remaining:PATELLE_WINDUP},strike:null};
  }
  let elapsed=Math.min(dt,.25),next=state,strike:PatelleStrike|null=null;
  while(elapsed+EPS>=next.remaining){
    elapsed=Math.max(0,elapsed-next.remaining);
    if(next.phase==='redressement'){
      const hit=!input.blocked&&distance<=PATELLE_STRIKE_RANGE+EPS&&
        (distance<=EPS||inSector(next.heading,bearing,PATELLE_STRIKE_HALF_ANGLE));
      strike={heading:next.heading,hit};
      next={...next,phase:'souffle',remaining:PATELLE_SOUFFLE};
    }else if(next.phase==='souffle')next={...next,phase:'recuperation',remaining:PATELLE_RECOVERY};
    else return {state:{phase:'calme',hp:next.hp},strike};
  }
  return {state:elapsed>EPS?{...next,remaining:next.remaining-elapsed}:next,strike};
}

