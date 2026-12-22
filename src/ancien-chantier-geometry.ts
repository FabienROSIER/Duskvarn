/** Laboratory authored reuse site. Not a route marker; fixed local references
 * from the two dry geometry pre-audits. No changes to the natural height field. */
import {assiseBoxes,previewAssise,rectsOverlap,type AssiseGeometry} from './assises-pente.ts';
import {furnitureBody} from './solides-usage.ts';
import {frame,occupied,sweep,PLAYER_CLEARANCE} from './solides.ts';
import type {MassifSite} from './massif-terrain.ts';
import type {NavPoint as P} from './navigation.ts';
export type ChantierPhase='ruine'|'restaure';
const refs={
 legacy:{center:[-36.002014098818535,20.126920187339067],observers:[[-40.06346009366953,21.99899295059072],[-39.93653990633047,18.00100704940928]]},
 bifurque:{center:[31.0091611915293,17.72943465705282],observers:[[34.86471732852641,19.99541940423535],[35.13528267147359,16.00458059576465]]},
} as const;
type Plank={x:number;z:number;hx:number;hz:number;wood:1};
export type AncienChantierGeometry={full:AssiseGeometry;bench:P&{a:number};retainedPlanks:Plank[];missingPlanks:Plank[];repairCost:3;sight:{x:number;z:number;distance:number;visible:boolean}[]};
const body=furnitureBody('etabli')!,eps=1e-6,R=PLAYER_CLEARANCE;
const distance=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z);
const cache=new WeakMap<MassifSite,AncienChantierGeometry|null>();
const sight=(f:MassifSite,o:P,b:P,y:number)=>{
 const n=Math.max(1,Math.ceil(distance(o,b)/.2)),h=f.height(o)+1.55;
 if(!f.standable(o))return false;
 for(let i=1;i<n;i++){const t=i/n;if(f.height({x:o.x+(b.x-o.x)*t,z:o.z+(b.z-o.z)*t})>h+(y-h)*t-.1)return false;}
 return true;
};
export function ancienChantierGeometry(f:MassifSite):AncienChantierGeometry|null{
 if(cache.has(f))return cache.get(f)!;
 const ref=refs[f.profile],p=f.at(ref.center[0],ref.center[1]),r=previewAssise(f,[],{...p,a:0,kind:'bois',entry:'south'});
 if(!r.ok||!r.geometry.ramp){cache.set(f,null);return null;}
 const full=r.geometry;
 // Two surviving wide boards and three narrower missing boards: material count
 // is the five native floor units, not an engineering weight/volume simulation.
 const planks=(start:number,total:number,count:number)=>Array.from({length:count},(_,i):Plank=>({x:p.x,z:p.z+start+(i+.5)*total/count,hx:1.1,hz:total/(count*2),wood:1}));
 const bench={x:p.x,z:p.z+.425,a:0},retainedPlanks=planks(0,.85,2),missingPlanks=planks(-.85,.85,3);
 const views=ref.observers.map(([x,z])=>f.at(x,z)).map(q=>({...q,distance:distance(q,p),visible:sight(f,q,p,full.assise.top+.65)}));
 if(!views.every(o=>o.visible&&o.distance<=8)){cache.set(f,null);return null;}
 const g:AncienChantierGeometry={full,bench,retainedPlanks,missingPlanks,repairCost:3,sight:views};
 cache.set(f,g);return g;
}
export function chantierFloorAt(g:AncienChantierGeometry,phase:ChantierPhase,p:P):number|null{
 const a=g.full.assise,r=g.full.ramp!,x=p.x-a.x,z=p.z-a.z;
 if(Math.abs(x)<=1.1+eps&&z<=.85+eps&&z>=-(phase==='restaure'?.85:0)-eps)return a.top;
 if(Math.abs(x)<=.45+eps&&z>=-2.05-eps&&z<=-.85+eps){
   const t=Math.max(0,Math.min(1,(-z-.85)/1.2));return a.top+(r.endY-a.top)*t;
 }
 return null;
}
export const chantierBoxes=(g:AncienChantierGeometry)=>assiseBoxes(g.full);
export function chantierOverlaps(g:AncienChantierGeometry|undefined|null,p:P,a:number,hx:number,hz:number){
 return !!g&&chantierBoxes(g).some(b=>rectsOverlap(b,{...p,a,hx,hz}));
}
export const chantierMissingOverlaps=(g:AncienChantierGeometry,p:P,r=0)=>Math.abs(p.x-g.full.assise.x)<=1.1+r&&p.z>=g.full.assise.z-.85-r&&p.z<=g.full.assise.z+r;
type Composed<T extends MassifSite>=T&{deckAt?:(p:P)=>boolean;snowAt?:(p:P)=>boolean};
const siteCache=new WeakMap<object,WeakMap<object,Map<ChantierPhase,unknown>>>();
export function ancienChantierSite<T extends MassifSite>(f:T,g:AncienChantierGeometry,phase:ChantierPhase):Composed<T>{
 let gs=siteCache.get(f);if(!gs){gs=new WeakMap;siteCache.set(f,gs);}
 let states=gs.get(g);if(!states){states=new Map;gs.set(g,states);}
 const old=states.get(phase);if(old)return old as Composed<T>;
 const a=g.full.assise,r=g.full.ramp!,tr=frame(g.bench,0);
 const src=(q:P)=>chantierFloorAt(g,phase,q);
 const height=(q:P)=>Math.max(f.height(q),src(q)??-Infinity);
 const near=(q:P)=>Math.abs(q.x-a.x)<1.1+.65&&q.z>=a.z-2.05-.65&&q.z<=a.z+.85+.65;
 const deckAt=(q:P)=>src(q)!==null||!!f.deckAt?.(q);
 const snowAt=(q:P)=>src(q)===null&&(f.snowAt?.(q)??f.height(q)>=f.snowline);
 // Physical vertical members below floor: only obstruct the actual body height,
 // never the missing board region as a fictitious solid horizontal deck.
 const hitsSupports=(q:P)=>{
  const y=height(q),head=y+1.6;
  for(const p of [...g.full.feet,...r.feet])if(distance(p,q)<.11+R&&y+.18<p.y+p.length-eps&&head>p.y)return true;
  for(const b of g.full.braces){
   const dx=b.to.x-b.from.x,dz=b.to.z-b.from.z,d2=dx*dx+dz*dz;
   const t=d2>0?Math.max(0,Math.min(1,((q.x-b.from.x)*dx+(q.z-b.from.z)*dz)/d2)):0;
   const at={x:b.from.x+t*dx,z:b.from.z+t*dz};
   const by=b.from.y+t*(b.to.y-b.from.y);
   if(distance(at,q)<.055+R&&by+.055>y+.18&&by-.055<head)return true;
  }
  return false;
 };
 const standable=(q:P)=>{
   if(!f.standable(q))return false;
   if(!near(q))return true;
   const y=height(q);
   if(hitsSupports(q)||Math.abs(y-a.top)<=.35&&occupied(body,tr.local(q),R))return false;
   return [[R,0],[-R,0],[0,R],[0,-R]].every(([dx,dz])=>{const p={x:q.x+dx,z:q.z+dz};return f.standable(p)&&Math.abs(height(p)-y)<=.40;});
 };
 const walkable=(p:P,q:P)=>{
   if(!near(p)&&!near(q))return f.walkable(p,q);
   if(!standable(q)||Math.abs(height(q)-height(p))>.18+eps)return false;
   return !((Math.abs(height(p)-a.top)<=.35||Math.abs(height(q)-a.top)<=.35)&&sweep(body,tr.local(p),tr.local(q),R));
 };
 const value={...f,height,standable,walkable,deckAt,snowAt};states.set(phase,value);return value;
}
/** Access is physical, not a phase/quest flag. Same table range and vertical guard as
 * local bench; reach a valid work stance through genuine support, from either side. */
export function chantierMayUseBench(f:MassifSite,g:AncienChantierGeometry,p:P){
 const b=g.bench,top=g.full.assise.top;
 if(distance(b,p)>3.5||!f.standable(p)||Math.abs(f.height(p)-top)>.35)return false;
 const stances=[[-1.015-R-.04,0],[1.015+R+.04,0],[-.65,-.415-R-.04],[0,-.415-R-.04],[.65,-.415-R-.04],
  [-.65,.415+R+.04],[0,.415+R+.04],[.65,.415+R+.04]].map(([x,z])=>({x:b.x+x,z:b.z+z}));
 return stances.some(q=>{
  if(!f.standable(q)||Math.abs(f.height(q)-top)>.35)return false;
  const n=Math.max(1,Math.ceil(distance(p,q)/.05));let a=p;
  for(let i=1;i<=n;i++){const at={x:p.x+(q.x-p.x)*i/n,z:p.z+(q.z-p.z)*i/n};if(!f.walkable(a,at))return false;a=at;}
  return true;
 });
}
