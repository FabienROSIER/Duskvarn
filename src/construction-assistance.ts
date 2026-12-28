import {ajustable,paroi,resolveJoint,resolveJointCandidates,type JointResolution} from './jonctions.ts';
import {snapCanopySocket} from './auvent-display.ts';
import {inspectConstruction,resolveWallJoint,type Build,type ConstructionInspection,type P,type State} from './world.ts';

type Choice=Readonly<{resolution:Readonly<JointResolution>;inspection:Readonly<ConstructionInspection>}>;
type Survey=Readonly<{primary:Choice;alternatives:readonly Choice[]}>;
export type ConstructionAssistanceIntent=Readonly<{kind:Build;raw:Readonly<P>;angle:number;linked:boolean}>;
const freeze=<T>(v:T):T=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const child of Object.values(v))freeze(child);Object.freeze(v);}return v;};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const poseKey=(q:JointResolution)=>JSON.stringify([q.pose.x,q.pose.z,q.pose.a,q.pose.angleSol??null,q.pose.canopySocket??null]);
const choice=(s:State,kind:Build,resolution:JointResolution,crate:boolean):Choice=>{
 const r=structuredClone(resolution);
 return freeze({resolution:r,inspection:inspectConstruction(s,kind,r.pose,r.pose.a,crate)});
};
/** Same ground-mode anchor priority, no new geometry. A failed closest anchor
 * stays primary; a further candidate is an explicit optional choice, not a fallback.
 * Only the existing adjustable solver contributes alternatives. Floor/metal,
 * movement, series and elevated construction retain their separate authority. */
export function inspectConstructionAssistance(s:State,kind:Build,raw:P,angle:number,linked:boolean,crate=false):Survey{
 const free={pose:{x:raw.x,z:raw.z,a:angle}};
 if(!linked||![raw.x,raw.z,angle].every(Number.isFinite))return freeze({primary:choice(s,kind,free,crate),alternatives:[]});
 const socket=snapCanopySocket(s,kind,raw,angle);
 if(socket)return freeze({primary:choice(s,kind,{pose:socket,anchor:{kind:'auvent',ids:[socket.canopySocket],point:socket}},crate),alternatives:[]});
 if(!ajustable(kind)){
  const primary=paroi(kind)?resolveWallJoint(s,raw,angle):free;
  return freeze({primary:choice(s,kind,primary,crate),alternatives:[]});
 }
 const resolved=resolveJoint(s,kind,raw,angle),primary=choice(s,kind,resolved,crate),seen=new Set([poseKey(resolved)]),alternatives:Choice[]=[];
 for(const r of resolveJointCandidates(s,kind,raw,angle)){
  const key=poseKey(r);if(!r.anchor||seen.has(key))continue;seen.add(key);
  const candidate=choice(s,kind,r,crate);if(candidate.inspection.result.ok)alternatives.push(candidate);
 }
 return freeze({primary,alternatives});
}
/** Optional explicit alternate only. No placement/payment/model authority here:
 * caller must still validate actual drawn model and exact native action at confirmation. */
export const constructionAssistanceContext=(s:State)=>JSON.stringify([s.seed,s.region,s.player.x,s.player.z,s.nav.mode,s.died,s.serial,s.bag,s.atelier,s.cable,s.buildings,s.j2,s.j6,s.choice,s.sailCarried,s.cite,s.carrelet,s.veillemerPonton]);
export function createConstructionAssistance(){
 type Aim=Readonly<{owner:State;scope:object;kind:Build;raw:Readonly<P>;angle:number;linked:boolean;crate:boolean;context:string;survey:Survey}>;
 let aimed:Aim|undefined,selected:Choice|undefined,selectedKind:'primary'|'alternative'|undefined;
 const key=constructionAssistanceContext;
 function clear(){aimed=undefined;selected=undefined;selectedKind=undefined;}
 function aim(s:State,scope:object,kind:Build,raw:P,angle:number,linked:boolean,crate:boolean){
  clear();const survey=inspectConstructionAssistance(s,kind,raw,angle,linked,crate);
  aimed=Object.freeze({owner:s,scope,kind,raw:Object.freeze({...raw}),angle,linked,crate,context:key(s),survey});return survey;
 }
 function fresh(s:State,scope:object,crate:boolean,intent?:ConstructionAssistanceIntent){
  const a=aimed;if(!a||a.owner!==s||a.scope!==scope||a.crate!==crate||a.context!==key(s)||intent&&(intent.kind!==a.kind||intent.raw.x!==a.raw.x||intent.raw.z!==a.raw.z||intent.angle!==a.angle||intent.linked!==a.linked)){clear();return undefined;}
  return inspectConstructionAssistance(s,a.kind,a.raw,a.angle,a.linked,crate);
 }
 function current(s:State,scope:object,crate:boolean,intent?:ConstructionAssistanceIntent){
  if(!selected)return undefined;const now=fresh(s,scope,crate,intent);
  if(!now||(selectedKind==='primary'?!same(now.primary,selected):!now.alternatives.some(c=>same(c,selected)))){clear();return undefined;}
  return selected;
 }
 // Capture the already shown native primary, never switch it to an alternate.
 // The UI must additionally certify the actual GLB frame before payment.
 function showPrimary(s:State,scope:object,crate:boolean){
  const before=aimed,now=fresh(s,scope,crate);
  if(!before||!now||!before.survey.primary.inspection.result.ok||!same(before.survey.primary,now.primary)){clear();return undefined;}
  selectedKind='primary';return selected=before.survey.primary;
 }
 function choose(s:State,scope:object,crate:boolean,index:number){
  const before=aimed,now=fresh(s,scope,crate);
  if(!before||!now||!Number.isSafeInteger(index)){clear();return undefined;}
  const candidate=before.survey.alternatives[index];
  if(!candidate||!now.alternatives.some(c=>same(c,candidate))){clear();return undefined;}
  selectedKind='alternative';return selected=candidate;
 }
 function consume(s:State,scope:object,crate:boolean,ticket:Choice,intent?:ConstructionAssistanceIntent){
  const active=current(s,scope,crate,intent);clear();return active===ticket?active:undefined;
 }
 return {aim,choose,showPrimary,current,consume,clear};
}
