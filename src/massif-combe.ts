/** LAB105: fixed resource geometry, actual stock, native gather/regrowth. No visual substitute. */
import {massifBaseSite,massifActiveSite,type MassifSession} from './massif.ts';
import {validateMassifStructures} from './massif-assises.ts';
import {validateAncienChantier,massifChantierGeometry} from './ancien-chantier.ts';
import {regrowDelay,solidRadius,gatherResourceNode,resourceGatherPlan,dist,type Node} from './world.ts';
import type {MassifSite} from './massif-terrain.ts';
import type {NavPoint as P} from './navigation.ts';
import {PLAYER_CLEARANCE} from './solides.ts';
export const COMBE_CAPABILITY='massif-combe.lab1';
export type Combe={nodes:Node[]};
const no=(why:string)=>({ok:false,why}),ok=(why:string)=>({ok:true,why});
const foot=(s:MassifSession)=>s.massif?.seen&&s.massif.trip?.nav.mode==='moored'&&s.sled?.mode!=='riding'?s.massif.trip.foot:null;
export const combeRadius=solidRadius;
const geomCache=new WeakMap<MassifSite,ReturnType<typeof deriveGeometry>>();
function deriveGeometry(f:MassifSite){
 const center=f.profile==='legacy'?f.at(-48,49):f.at(-50,51);
 const at=(x:number,z:number)=>({x:center.x+x,z:center.z+z});
 const nodes:Node[]=[
  {...at(-3,0),id:'combe-bois-1',kind:'bois',max:6,left:6},
  {...at(3,0),id:'combe-bois-2',kind:'bois',max:5,left:5},
  {...at(-2,3),id:'combe-pierre-4',kind:'pierre',max:5,left:5},
  {...at(2,3),id:'combe-fibre-5',kind:'fibre',max:3,left:3}
 ];
 return Object.freeze({center:Object.freeze(center),resources:Object.freeze(nodes.map(n=>Object.freeze(n))),decorative:Object.freeze([Object.freeze({...at(0,-3),id:'combe-pin-tordu',radius:.64})]),approaches:Object.freeze([Object.freeze(at(0,8)),Object.freeze(at(6,5))]),camp:Object.freeze(at(0,6))});
}
export function combeGeometry(f:MassifSite){let g=geomCache.get(f);if(!g){g=deriveGeometry(f);geomCache.set(f,g);}return g;}
export const combeNodes=(s:MassifSession)=>s.combe?.nodes??[];
const radius=(p:Node|{radius:number})=>'radius' in p?p.radius:combeRadius(p);
function pointSegment(p:P,a:P,b:P){const vx=b.x-a.x,vz=b.z-a.z,h=vx*vx+vz*vz,t=h?Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.z-a.z)*vz)/h)):0;
 return Math.hypot(p.x-a.x-vx*t,p.z-a.z-vz*t);}
const siteCache=new WeakMap<Combe,WeakMap<MassifSite,MassifSite>>();
export function withMassifCombe(s:MassifSession,f:MassifSite):MassifSite{
 if(!s.combe)return f;
 let sites=siteCache.get(s.combe);if(!sites){sites=new WeakMap;siteCache.set(s.combe,sites);}
 const old=sites.get(f);if(old)return old;
 // Closures consult live nodes, not a copied snapshot; depletion and repousse are immediately physical.
 const bodies=[...s.combe.nodes,...combeGeometry(f).decorative];
 const solid=(p:P)=>bodies.some(n=>radius(n)>0&&dist(n,p)<radius(n)+PLAYER_CLEARANCE-1e-8);
 const standable=(p:P)=>f.standable(p)&&!solid(p);
 const walkable=(a:P,b:P)=>f.walkable(a,b)&&standable(b)&&!bodies.some(n=>radius(n)>0&&pointSegment(n,a,b)<radius(n)+PLAYER_CLEARANCE-1e-8);
 const site={...f,standable,walkable};sites.set(f,site);return site;
}
export function enableCombe(s:MassifSession){
 const p=foot(s),f=massifBaseSite(s);
 if(s.combe||!p||dist(p,f.dock.land)>3||!f.standable(p))return no('Activation technique seulement au quai sûr.');
 const g=combeGeometry(f);if([...g.resources,...g.decorative].some(n=>!f.standable(n)))return no('Ressources hors sol exploitable.');
 const next={...s,combe:{nodes:g.resources.map(n=>({...n}))}};
 if(!validateMassifStructures(next)||!validateAncienChantier(next)||!massifActiveSite(next).standable(p))return no('Un ouvrage existant occupe la combe.');
 s.combe=next.combe;return ok('Combe présente sur le versant.');
}
function reachable(s:MassifSession,p:P,n:Node){
 if(n.left<=0||dist(n,p)>2.65)return false;
 const f=massifActiveSite(s),g=massifBaseSite(s);
 if(!f.standable(p)||Math.abs(f.height(p)-g.height(n))>.9)return false;
 const len=dist(p,n),end=combeRadius(n)+PLAYER_CLEARANCE+.04,d=Math.max(0,len-end),steps=Math.max(1,Math.ceil(d/.05));
 let last=p;
 for(let i=1;i<=steps;i++){const t=len?d*i/(len*steps):0;const q={x:p.x+(n.x-p.x)*t,z:p.z+(n.z-p.z)*t};if(!f.walkable(last,q))return false;last=q;}
 return true;
}
export function reachCombe(s:MassifSession){const p=foot(s);
 return p?combeNodes(s).filter(n=>reachable(s,p,n)).sort((a,b)=>dist(a,p)-dist(b,p))[0]:undefined;
}
export function combeActionReady(s:MassifSession){const n=reachCombe(s);return !!n&&resourceGatherPlan(s.core.world,n).ok;}
export function presentationCombe(s:MassifSession){
 if(!s.combe)return null;
 const f=massifBaseSite(s),g=combeGeometry(f),target=reachCombe(s);
 return {center:g.center,resources:s.combe.nodes.map(n=>({...n,y:f.height(n),radius:combeRadius(n)})),
  decorative:g.decorative.map(n=>({...n,y:f.height(n)})),targetId:target?.id??null,ready:!!target&&resourceGatherPlan(s.core.world,target).ok};
}
export function gatherCombe(s:MassifSession,id?:string){
 const n=reachCombe(s);if(!n||id!==undefined&&n.id!==id)return no('Approche une ressource récoltable de la combe à pied.');
 return gatherResourceNode(s.core.world,n);
}
function blockedByWork(s:MassifSession,n:Node){
 const points:P[]=[...(s.assises?.decks??[]),...(s.assises?.bench?[s.assises.bench]:[]),...(s.camp?.roof?[s.camp.roof]:[]),...(s.camp?.fire?[s.camp.fire]:[])];
 const old=massifChantierGeometry(s);if(old)points.push(old.full.assise);
 return points.some(p=>dist(p,n)<4);
}
export function advanceCombe(s:MassifSession){
 if(!s.combe)return;
 const t=s.core.world.t,p=foot(s)??(s.massif?.trip?.nav.mode==='moored'?s.massif.trip.foot:undefined);
 for(const n of s.combe.nodes){
  if(n.left!==0)continue;const delay=regrowDelay(n);if(!delay)continue;
  n.regrowAt??=t+delay;
  if(n.regrowAt>t||p&&dist(p,n)<2||blockedByWork(s,n))continue;
  // Native 4m centre rule plus actual support safety (e.g. the end of a narrow ramp).
  n.left=n.max;
  if(!validateMassifStructures(s)){n.left=0;continue;}
  delete n.regrowAt;
 }
}
export function saveCombe(s:MassifSession){
 const fixed=combeGeometry(massifBaseSite(s)).resources,nodes=combeNodes(s);
 if(!s.massif?.seen||nodes.length!==fixed.length||fixed.some((f,i)=>{
  const n=nodes[i],delay=regrowDelay(f);
  return !n||n.id!==f.id||n.kind!==f.kind||n.x!==f.x||n.z!==f.z||n.max!==f.max||
   !Number.isInteger(n.left)||n.left<0||n.left>f.max||
   (n.left===0&&delay?typeof n.regrowAt!=='number'||!Number.isFinite(n.regrowAt)||n.regrowAt<delay||n.regrowAt>s.core.world.t+delay+1e-8:n.regrowAt!==undefined);
 }))return {invalid:true}; // Keep capability envelope, reject corrupt runtime rather than reconstruct free nodes.
 return Object.fromEntries(nodes.filter(n=>n.left!==n.max).map(n=>[n.id,{left:n.left,...(n.regrowAt!==undefined?{regrowAt:n.regrowAt}:{})}]));
}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function readCombe(s:MassifSession,raw:unknown){
 if(!s.massif?.seen||!record(raw))return false;
 const fixed=combeGeometry(massifBaseSite(s)).resources;
 if(Object.keys(raw).some(k=>!fixed.some(n=>n.id===k)))return false;
 const nodes:Node[]=[];
 for(const n of fixed){
  if(!Object.hasOwn(raw,n.id)){nodes.push({...n});continue;}
  const d=raw[n.id];if(!record(d)||Object.keys(d).some(k=>k!=='left'&&k!=='regrowAt')||typeof d.left!=='number'||!Number.isInteger(d.left)||d.left<0||d.left>=n.max)return false;
  const left=d.left,delay=regrowDelay(n),at=d.regrowAt;
  if(left===0&&delay){if(typeof at!=='number'||!Number.isFinite(at)||at<delay||at>s.core.world.t+delay+1e-8)return false;}
  else if(at!==undefined)return false;
  nodes.push({...n,left,...(typeof at==='number'?{regrowAt:at}:{})});
 }
 s.combe={nodes};return true;
}
