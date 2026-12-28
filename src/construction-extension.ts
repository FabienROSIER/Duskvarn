/** J3 LAB pure geometry only. No world, payment, asset, save or UI integration.
 * One rear module independently supported by four 060s, at the parent datum.
 * Predicate belongs to the caller: external obstacles/reserves, excluding only
 * the exact contact with this parent. No engineering load claim. */
import {J2,validatePlatform,worldPoint,advancePlatform,footHeight,type Platform,type Ground,type Walker,type ElevationFailure,type ElevationFailureSink} from './construction-elevation.ts';
import {frame,rectangle,occupied,sweep,PLAYER_CLEARANCE,type FootPoint as P} from './solides.ts';
export const J3={offset:2*J2.half,seam:J2.half,rearCenter:2*J2.half+J2.deckCenter} as const;
export type TerraceWalker=Omit<Walker,'surface'>&{surface:Walker['surface']|'extension'};
export type ExtensionPlatform=Platform&{readonly extension:true};
type Result={ok:true;platform:ExtensionPlatform;why:''}|{ok:false;why:string};
type Opt={protectedArea?:(x:number,z:number)=>boolean};
const EPS=1e-8;
const near=(a:number,b:number)=>Number.isFinite(a+b)&&Math.abs(a-b)<=EPS;
const dry=(h:number)=>Number.isFinite(h)&&h>=.36;
const fail=(why:string):Result=>({ok:false,why});
const childHull=rectangle(-J2.half,J2.half,J3.seam,J3.offset+J2.half);
const childPose=(p:Platform)=>({...worldPoint(p.pose,0,J3.offset),a:p.pose.a});
const local=(p:Platform,w:P)=>frame(p.pose,-p.pose.a).local(w);
function grid(x0:number,x1:number,z0:number,z1:number,fn:(x:number,z:number)=>boolean){
 const nx=Math.max(1,Math.ceil((x1-x0)/.10)),nz=Math.max(1,Math.ceil((z1-z0)/.10));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(x0+(x1-x0)*i/nx,z0+(z1-z0)*j/nz))return false;
 return true;
}
/** No new datum, no independent ramp and no selectable child angle. */
export function planExtension(p:Platform,g:Ground,options:Opt={},observe?:ElevationFailureSink):Result{
 const deny=(cause:ElevationFailure['cause'],why:string,point?:P)=>{observe?.({cause,why,...(point?{point}:{})});return fail(why);};
 if('extension' in p||!validatePlatform(p,g))return deny('authority','Palier parent invalide');
 const pose=childPose(p),socketY=p.datum+J2.socket,tipY=socketY-.60,feet:Platform['feet']=[];
 const ground=(x:number,z:number)=>{const q=worldPoint(pose,x,z);return g(q.x,q.z);};
 let failedPoint:P|undefined;
 const checkedGrid=(x0:number,x1:number,z0:number,z1:number,fn:(x:number,z:number)=>boolean)=>grid(x0,x1,z0,z1,(x,z)=>{const ok=fn(x,z);if(!ok&&observe)failedPoint=worldPoint(pose,x,z);return ok;});
 for(const x of [-J2.footOffset,J2.footOffset])for(const z of [-J2.footOffset,J2.footOffset]){
  let lo=Infinity,hi=-Infinity;
  if(!checkedGrid(x-J2.footHalf,x+J2.footHalf,z-J2.footHalf,z+J2.footHalf,(u,v)=>{const h=ground(u,v);lo=Math.min(lo,h);hi=Math.max(hi,h);return dry(h);}))return deny('foot','Pied d’extension dans l’eau',failedPoint);
  const embedMin=lo-tipY,embedMax=hi-tipY;
  if(embedMin<J2.embedMin-EPS||embedMax>J2.embedMax+EPS)return deny('foot','Un des quatre pieds d’extension ne porte pas',worldPoint(pose,x,z));
  feet.push({...worldPoint(pose,x,z),variant:'Pilotis060',socketY,tipY,embedMin,embedMax});
 }
 if(!checkedGrid(-J2.half,J2.half,-J2.half,J2.half,(x,z)=>{const h=ground(x,z);return dry(h)&&h<=socketY-.02+EPS;}))return deny('terrain','Assise sous l’extension invalide',failedPoint);
 const r=PLAYER_CLEARANCE;
 if(options.protectedArea&&!checkedGrid(-J2.half-r,J2.half+r,-J2.half-r,J2.half+r,(x,z)=>{const q=worldPoint(pose,x,z);return !options.protectedArea!(q.x,q.z);}))return deny('access','Zone protégée ou accès d’extension obstrué',failedPoint);
 return {ok:true,why:'',platform:{pose,datum:p.datum,top:p.top,feet,extension:true}};
}
/** Recompute exact plan when loading or mutating a structure; traversal of
 * previously validated immutable plans uses the cheaper shape sanity check. */
export function validateExtension(p:Platform,e:Platform,g:Ground,options:Opt={}){
 const a=planExtension(p,g,options);if(!a.ok||!pairShape(p,e))return false;
 return a.platform.feet.every((f,i)=>near(f.embedMin,e.feet[i].embedMin)&&near(f.embedMax,e.feet[i].embedMax));
}
function supportShape(p:Platform){
 if(!p||!p.pose||!Number.isFinite(p.pose.x+p.pose.z+p.pose.a+p.datum)||!near(p.top,p.datum+J2.rise)||!Array.isArray(p.feet)||p.feet.length!==4)return false;
 let i=0;for(const x of [-J2.footOffset,J2.footOffset])for(const z of [-J2.footOffset,J2.footOffset]){
  const f=p.feet[i++],q=worldPoint(p.pose,x,z),socket=p.datum+J2.socket;
  if(!f||f.variant!=='Pilotis060'||!near(f.x,q.x)||!near(f.z,q.z)||!near(f.socketY,socket)||!near(f.tipY,socket-.60)||
    !Number.isFinite(f.embedMin+f.embedMax)||f.embedMin<J2.embedMin-EPS||f.embedMax>J2.embedMax+EPS||f.embedMin>f.embedMax)return false;
 }
 return true;
}
function pairShape(p:Platform,e:Platform){
 if(!supportShape(p)||!supportShape(e)||'extension' in p||!('extension' in e)||e.extension!==true)return false;
 const q=childPose(p);return near(q.x,e.pose.x)&&near(q.z,e.pose.z)&&near(q.a,e.pose.a)&&near(p.datum,e.datum)&&near(p.top,e.top);
}
const within=(n:number,a:number,b:number)=>n>=a-EPS&&n<=b+EPS;
const unionPoint=(q:P)=>within(q.x,-J2.deckCenter,J2.deckCenter)&&within(q.z,J2.portal,J3.rearCenter)&&
 (q.z>=J2.frontClear-EPS||Math.abs(q.x)<=J2.rampCenter+EPS);
const deckPart=(q:P):'deck'|'extension'=>q.z<=J3.seam+EPS?'deck':'extension';
function height(p:Platform,w:TerraceWalker,g:Ground){
 const q=local(p,w);
 if(w.surface==='deck'||w.surface==='extension')return unionPoint(q)&&deckPart(q)===w.surface?p.top:undefined;
 if(w.surface==='ground'&&occupied(childHull,q,PLAYER_CLEARANCE))return;
 return footHeight(p,{...w,surface:w.surface},g);
}
export function terraceHeight(p:Platform,e:Platform,w:TerraceWalker,g:Ground){
 return pairShape(p,e)?height(p,w,g):undefined;
}
/** The only concavity is the front wing corridor; checking endpoints alone
 * would let a diagonal cut across the rail. Seam itself has no contraction. */
function unionSegment(a:P,b:P){
 if(!unionPoint(a)||!unionPoint(b))return false;
 if(Math.min(a.z,b.z)<J2.frontClear-EPS&&Math.max(a.z,b.z)>=J2.frontClear-EPS){
  const t=Math.max(0,Math.min(1,(J2.frontClear-a.z)/(b.z-a.z)));
  if(Math.abs(a.x+(b.x-a.x)*t)>J2.rampCenter+EPS)return false;
 }
 return true;
}
type PathPoint=TerraceWalker&{y:number};
export function advanceTerrace(p:Platform,e:Platform,w:TerraceWalker,dx:number,dz:number,g:Ground):{walker:TerraceWalker;blocked:boolean;path:PathPoint[]}{
 let current={...w};const path:PathPoint[]=[];
 if(!pairShape(p,e)||!Number.isFinite(dx+dz+w.x+w.z)||height(p,w,g)===undefined)return {walker:current,blocked:true,path};
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/J2.substep));
 const stop=()=>({walker:current,blocked:true,path});
 if(n>256)return stop();
 for(let i=0;i<n;i++){
  const b={x:current.x+dx/n,z:current.z+dz/n},aLocal=local(p,current),bLocal=local(p,b),before=height(p,current,g)!;
  let next:TerraceWalker;
  if((current.surface==='deck'||current.surface==='extension')&&bLocal.z>=J2.portal-EPS){
   if(!unionSegment(aLocal,bLocal))return stop();
   next={...b,surface:deckPart(bLocal)};
  }else{
   if(current.surface==='extension')return stop();
   if(current.surface==='ground'&&(sweep(childHull,aLocal,bLocal,PLAYER_CLEARANCE)||occupied(childHull,bLocal,PLAYER_CLEARANCE)))return stop();
   if(current.surface==='deck'){
    // Prior to delegating the existing ramp portal, verify the actual swept
    // center path through the narrowed front wing, not just endpoints.
    const t=(J2.portal-aLocal.z)/(bLocal.z-aLocal.z),cross={x:aLocal.x+(bLocal.x-aLocal.x)*t,z:J2.portal};
    if(!Number.isFinite(t)||t<0||t>1||!unionSegment(aLocal,cross))return stop();
   }
   const old=advancePlatform(p,{...current,surface:current.surface},dx/n,dz/n,g);
   if(old.blocked)return stop();
   next=old.walker;
  }
  const y=height(p,next,g);
  if(y===undefined||Math.abs(y-before)>J2.maxRise+EPS)return stop();
  current=next;path.push({...current,y});
 }
 return {walker:current,blocked:false,path};
}
