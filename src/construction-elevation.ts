/** J2 LAB only: numerical contract and reference traversal. No gameplay import,
 * no serialization changes, no renderer geometry or model creation. */
import {frame,rectangle,occupied,sweep,PLAYER_CLEARANCE,type FootPoint as P} from './solides.ts';
export const J2={
  half:.75,rise:.72,socket:.54,rampLength:1.5,rampHalf:.55,
  toe:-2.25,portal:-.75,deckCenter:.37,rampCenter:.22,frontClear:-.42,
  footOffset:.56,footHalf:.11,embedMin:.02,embedMax:.09,standingHeight:2.40,
  walkSpeed:4.7,probe:4.7/60,maxRise:.13+(4.7/60)*.60,substep:.28,
} as const;
export type Ground=(x:number,z:number)=>number;
type Pose=P&{a:number};
type Variant='Pilotis050'|'Pilotis060'|'Pilotis070';
type Foot={x:number;z:number;variant:Variant;socketY:number;tipY:number;embedMin:number;embedMax:number};
export type Platform={pose:Pose;datum:number;top:number;feet:Foot[]};
type Options={allowSlope?:boolean;protectedArea?:(x:number,z:number)=>boolean};
type Result={ok:true;platform:Platform;why:''}|{ok:false;why:string};
export type ElevationFailure={cause:'pose'|'protected'|'terrain'|'foot'|'approach'|'access'|'player'|'stock'|'limit'|'authority';why:string;point?:P;buildingId?:string};
export type ElevationFailureSink=(failure:ElevationFailure)=>void;
export type Walker=P&{surface:'ground'|'ramp'|'deck'};
type PathPoint=Walker&{y:number};
const EPS=1e-8;
const variants:Readonly<Record<Variant,number>>={Pilotis050:.5,Pilotis060:.6,Pilotis070:.7};
const deckHull=rectangle(-J2.half,J2.half,-J2.half,J2.half),rampHull=rectangle(-J2.rampHalf,J2.rampHalf,J2.toe,J2.portal);
const near=(x:number,y:number)=>Number.isFinite(x+y)&&Math.abs(x-y)<=EPS;
export function worldPoint(pose:Pose,x:number,z:number):P{const q=frame(pose,-pose.a).normal(x,z);return {x:pose.x+q.x,z:pose.z+q.z};}
const localPoint=(p:Platform,q:P)=>frame(p.pose,-p.pose.a).local(q);
function grid(x0:number,x1:number,z0:number,z1:number,fn:(x:number,z:number)=>boolean){
  const nx=Math.max(1,Math.ceil((x1-x0)/.10)),nz=Math.max(1,Math.ceil((z1-z0)/.10));
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(x0+(x1-x0)*i/nx,z0+(z1-z0)*j/nz))return false;
  return true;
}
const dry=(h:number)=>Number.isFinite(h)&&h>=.36;
/** Four independent upper sockets share a level. The lower tips embed in real
 * sampled ground; arbitrary stretching and a suspended fourth foot are refused. */
export function planPlatform(pose:Pose,ground:Ground,options:Options={},observe?:ElevationFailureSink):Result{
  const fail=(cause:ElevationFailure['cause'],why:string,point?:P):Result=>{observe?.({cause,why,...(point?{point}:{})});return {ok:false,why};};
  if(!Number.isFinite(pose.x+pose.z+pose.a))return fail('pose','Pose invalide');
  const protectedArea=options.protectedArea??(()=>false);
  if(protectedArea(pose.x,pose.z))return fail('protected','Zone protégée',{x:pose.x,z:pose.z});
  const datum=ground(pose.x,pose.z);if(!dry(datum))return fail('terrain','Assise sèche requise',{x:pose.x,z:pose.z});
  const top=datum+J2.rise,socketY=datum+J2.socket,feet:Foot[]=[];
  const g=(x:number,z:number)=>{const p=worldPoint(pose,x,z);return ground(p.x,p.z);};
  const choices:Variant[]=options.allowSlope?['Pilotis050','Pilotis060','Pilotis070']:['Pilotis060'];
  for(const x of [-J2.footOffset,J2.footOffset])for(const z of [-J2.footOffset,J2.footOffset]){
    const heights:number[]=[];let wet:P|undefined;
    grid(x-J2.footHalf,x+J2.footHalf,z-J2.footHalf,z+J2.footHalf,(u,v)=>{const y=g(u,v);heights.push(y);if(observe&&!wet&&!dry(y))wet=worldPoint(pose,u,v);return true;});
    if(!heights.every(dry))return fail('foot','Pied dans l’eau',wet);
    const lo=Math.min(...heights),hi=Math.max(...heights);
    const variant=choices.find(v=>lo-(socketY-variants[v])>=J2.embedMin-EPS&&hi-(socketY-variants[v])<=J2.embedMax+EPS);
    if(!variant)return fail('foot','Un des quatre pieds ne porte pas',worldPoint(pose,x,z));
    const tipY=socketY-variants[variant];const pt=worldPoint(pose,x,z);
    feet.push({...pt,variant,socketY,tipY,embedMin:lo-tipY,embedMax:hi-tipY});
  }
  // Capture the first actual sampled refusal, not a second terrain search.
  let failedPoint:P|undefined;
  const checkedGrid=(x0:number,x1:number,z0:number,z1:number,fn:(x:number,z:number)=>boolean)=>grid(x0,x1,z0,z1,(x,z)=>{const ok=fn(x,z);if(!ok&&observe)failedPoint=worldPoint(pose,x,z);return ok;});
  // The actual low portal lands on native terrain, with standing clearance.
  const approach=(x:number,z:number)=>{const h=g(x,z);return dry(h)&&Math.abs(h-datum)<=.04+EPS;};
  if(!checkedGrid(-J2.rampHalf-PLAYER_CLEARANCE,J2.rampHalf+PLAYER_CLEARANCE,J2.toe-.40,J2.toe,approach))return fail('approach','Approche basse impraticable',failedPoint);
  // Dry ground under the low structure, no deck hidden below a high rock.
  if(!checkedGrid(-J2.half,J2.half,-J2.half,J2.half,(x,z)=>{const h=g(x,z);return dry(h)&&h<=socketY-.02+EPS;}))return fail('terrain','Assise sous le palier invalide',failedPoint);
  if(!checkedGrid(-J2.rampHalf,J2.rampHalf,J2.toe,J2.portal,(x,z)=>{
    const h=g(x,z),rise=(z-J2.toe)*J2.rise/J2.rampLength;
    return dry(h)&&h<=datum+rise+(z-J2.toe<=.12+EPS?.04:-.015)+EPS;
  }))return fail('terrain','Terrain traversant la rampe',failedPoint);
  // The proposed volume and its standing approaches are reserved in this
  // prototype through an injected native mission/scenery predicate, not a bypass.
  const free=(x:number,z:number)=>{const p=worldPoint(pose,x,z);return !protectedArea(p.x,p.z);};
  if(!checkedGrid(-J2.half-PLAYER_CLEARANCE,J2.half+PLAYER_CLEARANCE,-J2.half-PLAYER_CLEARANCE,J2.half+PLAYER_CLEARANCE,free)||
    !checkedGrid(-J2.rampHalf-PLAYER_CLEARANCE,J2.rampHalf+PLAYER_CLEARANCE,J2.toe-.40-PLAYER_CLEARANCE,J2.portal+PLAYER_CLEARANCE,free))return fail('access','Zone protégée ou accès obstrué',failedPoint);
  return {ok:true,why:'',platform:{pose:{x:pose.x,z:pose.z,a:pose.a},datum,top,feet}};
}
/** Reference validation deliberately recomputes exact expected supports; a saved
 * arbitrary Y, missing fourth support or substituted length cannot validate. */
export function validatePlatform(p:Platform,ground:Ground,options:Options={}){
  if(!p||!Array.isArray(p.feet)||p.feet.length!==4)return false;
  const expected=planPlatform(p.pose,ground,options);if(!expected.ok)return false;
  const v=expected.platform;
  return near(p.datum,v.datum)&&near(p.top,v.top)&&p.feet.every((f,i)=>{
    const e=v.feet[i];return !!f&&f.variant===e.variant&&near(f.x,e.x)&&near(f.z,e.z)&&near(f.socketY,e.socketY)&&near(f.tipY,e.tipY)&&near(f.embedMin,e.embedMin)&&near(f.embedMax,e.embedMax);
  });
}
const within=(n:number,min:number,max:number)=>n>=min-EPS&&n<=max+EPS;
const toeApproach=(q:P)=>Math.abs(q.x)<=J2.rampCenter+EPS&&q.z<=J2.toe+EPS;
const rampPoint=(q:P)=>within(q.x,-J2.rampCenter,J2.rampCenter)&&within(q.z,J2.toe,J2.portal);
const deckPoint=(q:P)=>within(q.x,-J2.deckCenter,J2.deckCenter)&&within(q.z,J2.portal,J2.deckCenter)&&
  (q.z>=J2.frontClear-EPS||Math.abs(q.x)<=J2.rampCenter+EPS);
function baseHeight(p:Platform,q:P,surface:Walker['surface'],ground:Ground):number|undefined{
  if(surface==='ramp')return rampPoint(q)?p.datum+(q.z-J2.toe)*J2.rise/J2.rampLength:undefined;
  if(surface==='deck')return deckPoint(q)?p.top:undefined;
  if(surface!=='ground')return;
  const w=worldPoint(p.pose,q.x,q.z),y=ground(w.x,w.z);
  if(!Number.isFinite(y)||y<.30)return;
  // Low underside intersects the standing volume. An actor outside a portal
  // cannot use the deck's high height as an automatic elevator.
  if(y<p.top-EPS&&y+J2.standingHeight>p.datum+J2.socket+EPS&&occupied(deckHull,q,PLAYER_CLEARANCE))return;
  if(occupied(rampHull,q,PLAYER_CLEARANCE)&&!toeApproach(q))return;
  return y;
}
export function footHeight(p:Platform,w:Walker,ground:Ground):number|undefined{return baseHeight(p,localPoint(p,w),w.surface,ground);}
function groundSegment(p:Platform,a:P,b:P,ground:Ground){
  if(baseHeight(p,b,'ground',ground)===undefined)return false;
  if(sweep(deckHull,a,b,PLAYER_CLEARANCE))return false;
  if(sweep(rampHull,a,b,PLAYER_CLEARANCE)&&!(toeApproach(a)&&toeApproach(b)))return false;
  const d=Math.hypot(b.x-a.x,b.z-a.z);if(d<EPS)return true;
  const aw=worldPoint(p.pose,a.x,a.z),probe=worldPoint(p.pose,a.x+(b.x-a.x)*J2.probe/d,a.z+(b.z-a.z)*J2.probe/d);
  const h=ground(aw.x,aw.z),ahead=ground(probe.x,probe.z);return Number.isFinite(h+ahead)&&Math.abs(ahead-h)<=J2.maxRise+EPS;
}
function portalCross(a:P,b:P,z:number){const d=b.z-a.z;if(Math.abs(d)<EPS)return null;
 const t=(z-a.z)/d;if(t< -EPS||t>1+EPS)return null;return {x:a.x+(b.x-a.x)*t,z};}
/** Resolve exactly one native-size reference substep. The portal crossing,
 * corridor and old terrain probe have to succeed before changing surface. */
function nextStep(p:Platform,w:Walker,b:P,ground:Ground):Walker['surface']|undefined{
  const a=localPoint(p,w),base=baseHeight(p,a,w.surface,ground);if(base===undefined)return;
  let next=w.surface;
  if(w.surface==='ground'){
    if(a.z<=J2.toe+EPS&&b.z>J2.toe+EPS){
      const q=portalCross(a,b,J2.toe);
      if(!q||!toeApproach(a)||!toeApproach(q)||!groundSegment(p,a,q,ground)||!rampPoint(b))return;
      next='ramp';
    }else if(!groundSegment(p,a,b,ground))return;
  }else if(w.surface==='ramp'){
    if(b.z>J2.portal+EPS){const q=portalCross(a,b,J2.portal);if(!q||!rampPoint(q)||!deckPoint(q)||!deckPoint(b))return;next='deck';}
    else if(b.z<J2.toe-EPS){const q=portalCross(a,b,J2.toe);if(!q||!rampPoint(q)||!toeApproach(q)||!groundSegment(p,q,b,ground))return;next='ground';}
    else if(!rampPoint(b))return;
  }else if(w.surface==='deck'){
    if(b.z<J2.portal-EPS){const q=portalCross(a,b,J2.portal);if(!q||!deckPoint(q)||!rampPoint(q)||!rampPoint(b))return;next='ramp';}
    else if(!deckPoint(b))return;
  }else return;
  const h=baseHeight(p,b,next,ground);if(h===undefined||Math.abs(h-base)>J2.maxRise+EPS)return;
  return next;
}
/** Reference traversal over a previously validated plan. Uses native .28 m
 * substeps and terrain probe. No legacy movement/gait integration is claimed;
 * here a blocked step simply stops, with no tangent-slide or new world state. */
export function advancePlatform(p:Platform,w:Walker,dx:number,dz:number,ground:Ground):{walker:Walker;blocked:boolean;path:PathPoint[]}{
  let current={...w};const path:PathPoint[]=[];
  if(p.feet.length!==4||!near(p.top,p.datum+J2.rise)||!Number.isFinite(dx+dz+w.x+w.z)||footHeight(p,w,ground)===undefined)return {walker:current,blocked:true,path};
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/J2.substep));if(n>256)return {walker:current,blocked:true,path};
  for(let i=0;i<n;i++){
    const b={x:current.x+dx/n,z:current.z+dz/n};const surface=nextStep(p,current,localPoint(p,b),ground);
    if(!surface)return {walker:current,blocked:true,path};
    current={...b,surface};path.push({...current,y:footHeight(p,current,ground)!});
  }
  return {walker:current,blocked:false,path};
}
