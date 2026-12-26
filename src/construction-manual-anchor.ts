import {resolveCaillebotisJointCandidates,type JointResolution} from './jonctions.ts';
import {atSea,canPlace,constructionCrateText,stock,type P,type State} from './world.ts';

type Aim=Readonly<{owner:State;scope:object;raw:Readonly<P>;angle:number;crate:boolean;context:string}>;
type Ticket=Readonly<Aim&{resolution:Readonly<JointResolution>}>;
const validContext=(s:State)=>!atSea(s)&&stock(s).bench2;
function context(s:State,crate:boolean){return JSON.stringify([s.seed,s.region,s.player.x,s.player.z,s.nav.mode,s.died,s.serial,s.bag,s.cable,crate,s.buildings]);}
function seal(r:JointResolution){
 const pose=Object.freeze({...r.pose}),source=r.anchor;
 if(!source)return Object.freeze({pose});
 const ids=[...source.ids];Object.freeze(ids);
 const anchor=Object.freeze({...source,ids,point:Object.freeze({...source.point})});
 return Object.freeze({pose,anchor});
}
const same=(a:Readonly<JointResolution>,b:JointResolution)=>JSON.stringify(a)===JSON.stringify(b);
/** Manual choices are separate from automatic snapping. No debit or pose in this controller. */
export function createManualDeckAnchor(){
 let choices:Ticket[]=[],index=0,aimed:Aim|undefined;
 function clear(){choices=[];index=0;aimed=undefined;}
 function validAim(s:State,scope:object,crate:boolean){
  if(!aimed||aimed.owner!==s||aimed.scope!==scope||aimed.crate!==crate||!validContext(s)||aimed.context!==context(s,crate)){clear();return undefined;}
  return aimed;
 }
 function current(s:State,scope:object,crate:boolean){
  const a=validAim(s,scope,crate),t=choices[index];
  if(!a||!t)return undefined;
  if(!resolveCaillebotisJointCandidates(s,t.raw,t.angle).some(r=>same(t.resolution,r))||
    !canPlace(s,'caillebotis',t.resolution.pose,t.resolution.pose.a,crate).ok){clear();return undefined;}
  return t;
 }
 const candidates=(s:State,raw:P,angle:number,crate:boolean)=>resolveCaillebotisJointCandidates(s,raw,angle)
   .filter(r=>!!r.anchor&&canPlace(s,'caillebotis',r.pose,r.pose.a,crate).ok);
 function aim(s:State,scope:object,raw:P,angle:number,crate:boolean){
  clear();if(!validContext(s)||![raw.x,raw.z,angle].every(Number.isFinite))return Object.freeze([] as Ticket[]);
  aimed=Object.freeze({owner:s,scope,raw:Object.freeze({...raw}),angle,crate,context:context(s,crate)});
  const witness=aimed;
  choices=candidates(s,raw,angle,crate).map(r=>Object.freeze({...witness,resolution:seal(r)}));
  return Object.freeze([...choices]);
 }
 function crateAvailable(s:State,scope:object,crate:boolean){
  const a=validAim(s,scope,crate);if(!a)return false;
  return crate||candidates(s,a.raw,a.angle,true).some(r=>!!constructionCrateText(s,'caillebotis',r.pose));
 }
 return {
  clear,aim,current,hasAim:(s:State,scope:object,crate:boolean)=>!!validAim(s,scope,crate),crateAvailable,
  // Only a deliberate change recomputes tickets from the authenticated raw aim.
  // A stale ticket or an unaffordable preview never silently enables the crate.
  toggleCrate(s:State,scope:object,crate:boolean){
   const a=validAim(s,scope,crate);if(!a||!crateAvailable(s,scope,crate))return undefined;
   aim(s,scope,a.raw,a.angle,!crate);return !crate;
  },
  count:()=>choices.length,
  index:()=>index,
  next(s:State,scope:object,crate:boolean){
   if(!current(s,scope,crate))return undefined;
   index=(index+1)%choices.length;return current(s,scope,crate);
  },
  consume(s:State,scope:object,crate:boolean,t:Ticket){
   const active=current(s,scope,crate);clear();return active===t?active:undefined;
  }
 };
}
