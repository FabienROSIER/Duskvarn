import {resolveCaillebotisJointCandidates,type JointResolution} from './jonctions.ts';
import {atSea,canPlace,stock,type P,type State} from './world.ts';

type Ticket=Readonly<{owner:State;scope:object;raw:Readonly<P>;angle:number;crate:boolean;resolution:Readonly<JointResolution>;context:string}>;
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
 let choices:Ticket[]=[],index=0;
 function clear(){choices=[];index=0;}
 function current(s:State,scope:object,crate:boolean){
  const t=choices[index];
  if(!t||t.owner!==s||t.scope!==scope||t.crate!==crate||!validContext(s)||t.context!==context(s,crate)||
    !resolveCaillebotisJointCandidates(s,t.raw,t.angle).some(r=>same(t.resolution,r))||
    !canPlace(s,'caillebotis',t.resolution.pose,t.resolution.pose.a,crate).ok){clear();return undefined;}
  return t;
 }
 return {
  clear,
  aim(s:State,scope:object,raw:P,angle:number,crate:boolean){
   clear();if(!validContext(s)||![raw.x,raw.z,angle].every(Number.isFinite))return Object.freeze([] as Ticket[]);
   const witness=context(s,crate);
   choices=resolveCaillebotisJointCandidates(s,raw,angle)
    .filter(r=>!!r.anchor&&canPlace(s,'caillebotis',r.pose,r.pose.a,crate).ok)
    .map(r=>Object.freeze({owner:s,scope,raw:Object.freeze({...raw}),angle,crate,resolution:seal(r),context:witness}));
   return Object.freeze([...choices]);
  },
  current,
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
