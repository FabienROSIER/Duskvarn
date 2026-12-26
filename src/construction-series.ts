import type {JointAnchor,JointResolution,Pose} from './jonctions.ts';
import type {P,State} from './world.ts';

/** UI-only capability. World/session are identity witnesses, never mutated or saved. */
export type DeckSeriesAim=Readonly<{owner:State;session:object;died:number;serial:number;raw:Readonly<P>;resolution:Readonly<JointResolution>}>;
const samePoint=(a:P,b:P)=>a.x===b.x&&a.z===b.z;
const samePose=(a:Pose,b:Pose)=>samePoint(a,b)&&a.a===b.a&&a.angleSol===b.angleSol&&a.canopySocket===b.canopySocket;
function sameAnchor(a:JointAnchor|undefined,b:JointAnchor|undefined){
 return a===undefined||b===undefined?a===b:a.kind===b.kind&&samePoint(a.point,b.point)&&a.ids.length===b.ids.length&&a.ids.every((id,i)=>id===b.ids[i]);
}
const sameResolution=(a:Readonly<JointResolution>,b:JointResolution)=>samePose(a.pose,b.pose)&&sameAnchor(a.anchor,b.anchor);
function snapshot(r:JointResolution){
 const pose=Object.freeze({...r.pose});
 if(!r.anchor)return Object.freeze({pose});
 const ids=[...r.anchor.ids];Object.freeze(ids);
 const anchor=Object.freeze({...r.anchor,ids,point:Object.freeze({...r.anchor.point})});
 return Object.freeze({pose,anchor});
}

/** Only a real UI aim issues a ticket; a caller must separately revalidate and
 * invoke the actual native transaction. A clock tick has no ownership effect. */
export function createDeckSeries(){
 let owner:State|undefined,session:object|undefined,died=0;
 let aim:DeckSeriesAim|undefined,consumed:DeckSeriesAim|undefined,lastPaid:DeckSeriesAim|undefined;
 function stop(){owner=undefined;session=undefined;aim=undefined;consumed=undefined;lastPaid=undefined;}
 function owns(s:State,scope:object){return owner===s&&session===scope&&died===s.died;}
 function current(){
  if(aim&&(!owns(aim.owner,aim.session)||aim.owner.serial!==aim.serial))aim=undefined;
  return aim;
 }
 return {
  active:()=>owner!==undefined,
  start(s:State,scope:object){stop();owner=s;session=scope;died=s.died;},
  stop,
  awaitingAim:()=>owner!==undefined&&!current(),
  current,
  invalidateAim(){aim=undefined;consumed=undefined;},
  aim(s:State,scope:object,raw:P,resolution:JointResolution){
   if(consumed)return false; // the issuing transaction has not settled
   aim=undefined;
   if(!owns(s,scope)||!Number.isFinite(raw?.x)||!Number.isFinite(raw?.z)||
      !Number.isFinite(resolution?.pose?.x)||!Number.isFinite(resolution?.pose?.z)||!Number.isFinite(resolution?.pose?.a))return false;
   if(lastPaid&&(Math.hypot(raw.x-lastPaid.raw.x,raw.z-lastPaid.raw.z)<.10||samePose(resolution.pose,lastPaid.resolution.pose)))return false;
   aim=Object.freeze({owner:s,session:scope,died:s.died,serial:s.serial,raw:Object.freeze({...raw}),resolution:snapshot(resolution)});
   return true;
  },
  consume(s:State,scope:object,resolution:JointResolution){
   const ticket=current();aim=undefined;
   if(!ticket||!owns(s,scope)||!sameResolution(ticket.resolution,resolution))return undefined;
   consumed=ticket;return ticket;
  },
  paid(ticket:DeckSeriesAim){
   if(ticket!==consumed||!ticket)return false;
   consumed=undefined;
   const {owner:s,session:scope,serial,resolution}=ticket;
   // A consumed preview alone is never evidence of success. Observe the exact
   // newly paid native building; do not invent a receipt or debit materials.
   const b=s.buildings.find(o=>o.id==='pose-'+(serial+1));
   if(!owns(s,scope)||s.serial!==serial+1||b?.kind!=='caillebotis'||!samePose(b,resolution.pose))return false;
   lastPaid=ticket;return true;
  }
 };
}
