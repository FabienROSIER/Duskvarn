import {frame,PLAYER_CLEARANCE,type FootPoint as P} from './solides.ts';
import {legacyBuildingShore} from './rive-ouvrages.ts';
export const SQUARE_WALK_SURFACE={minX:-.749,maxX:.749,minZ:-.71535,maxZ:.717,y:.1124} as const;
/** Physical top faces of the eight authored slats, not the logical 1.5 m square. */
export const SLAT_BANDS=[[-.71535,-.585],[-.52935,-.399],[-.34335,-.213],[-.15735,-.027],[.02865,.159],[.21465,.345],[.40065,.531],[.58665,.717]] as const;
export type SupportBuilding=P&{id:string;kind:string;a:number;angleSol?:number;floorBearing?:true;support?:{floors:string[]}};
export type Ground=(x:number,z:number)=>number;
type Pose=P&{a:number};
const EPS=1e-8;
const world=(p:Pose,x:number,z:number):P=>{const d=frame(p,-p.a).normal(x,z);return {x:p.x+d.x,z:p.z+d.z};};
const within=(p:P,x0:number,x1:number,z0:number,z1:number)=>p.x>=x0-EPS&&p.x<=x1+EPS&&p.z>=z0-EPS&&p.z<=z1+EPS;
const square=(f:SupportBuilding)=>f.kind==='caillebotis'&&f.angleSol===undefined;
export function floorContains(f:Pose,p:P){const q=frame(f,-f.a).local(p),s=SQUARE_WALK_SURFACE;return within(q,s.minX,s.maxX,s.minZ,s.maxZ);}
export function floorSurface(f:SupportBuilding,ground:Ground,failed?:(point:P)=>void){
 if(!square(f)||!Number.isFinite(f.x+f.z+f.a))return null;
 const h=ground(f.x,f.z);if(!Number.isFinite(h)||h<.36){failed?.({x:f.x,z:f.z});return null;}
 // 0.1 m grid includes the actual external plank envelope and both shores of its edges.
 const boundX=.749+PLAYER_CLEARANCE,boundZ=.7335+PLAYER_CLEARANCE,n=22;
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
   const p=world(f,-boundX+2*boundX*i/n,-boundZ+2*boundZ*j/n),y=ground(p.x,p.z);
   if(!Number.isFinite(y)||y<.36||Math.abs(y-h)>.04+EPS){failed?.(p);return null;}
 }
 return {level:h+SQUARE_WALK_SURFACE.y};
}
/** Convex runner polygons from the 12 bottom triangles of RetreatCrate at local y=0. */
export const CRATE_RUNNERS=[[-.431,-.289],[.279,.421]].map(([lo,hi])=>[
 {x:lo,z:-.338},{x:lo+.032,z:-.37},{x:hi-.032,z:-.37},{x:hi,z:-.338},
 {x:hi,z:.338},{x:hi-.032,z:.37},{x:lo+.032,z:.37},{x:lo,z:.338}
]);
function clip(ps:P[],axis:'x'|'z',edge:number,sign:number){
 const out:P[]=[];for(let i=0;i<ps.length;i++){
  const a=ps[i],b=ps[(i+1)%ps.length],da=sign*(a[axis]-edge),db=sign*(b[axis]-edge);
  if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}
 }return out;
}
const area=(p:P[])=>Math.abs(p.reduce((a,v,i)=>a+v.x*p[(i+1)%p.length].z-v.z*p[(i+1)%p.length].x,0))/2;
export function crateContact(crate:Pose,floor:Pose){
 const local=frame(floor,-floor.a),s=SQUARE_WALK_SURFACE;
 return CRATE_RUNNERS.map(r=>{
  const polygon=r.map(p=>local.local(world(crate,p.x,p.z)));
  const contact=(poly:P[])=>SLAT_BANDS.map(([lo,hi])=>area(clip(clip(clip(clip(poly,'x',s.minX,1),'x',s.maxX,-1),'z',lo,1),'z',hi,-1)));
  const contacts=contact(polygon);
  const halves=[-1,1].map(sign=>contact(clip(r,'z',0,sign).map(p=>local.local(world(crate,p.x,p.z)))).reduce((a,b)=>a+b,0));
  return {area:contacts.reduce((a,b)=>a+b,0),bands:contacts.filter(v=>v>EPS).length,halves};
 });
}
export type SupportFailureDetail={floorId?:string;point?:P;runner?:{index:number;area:number;bands:number;halves:number[];polygon:P[]}};
export function supportFor(kind:string,p:Pose,floors:SupportBuilding[],ground:Ground,ids:string[],failed?:(detail:SupportFailureDetail)=>void):{ok:true;ids:string[];level:number}|{ok:false;why:string}{
 const fail=(why:string,detail?:SupportFailureDetail)=>{if(detail)failed?.(detail);return {ok:false as const,why};};
 if(kind!=='casier'||!Array.isArray(ids)||ids.length!==1||typeof ids[0]!=='string'||!Number.isFinite(p.x+p.z+p.a))return fail('Choisis un seul caillebotis carré pour le casier.');
 const floor=floors.find(f=>f.id===ids[0]);
 if(!floor||!square(floor)||legacyBuildingShore(p)!==legacyBuildingShore(floor))return fail('Appui carré absent sur cette rive.',floor?{floorId:floor.id}:undefined);
 let failedTerrain:P|undefined;
 const surface=floorSurface(floor,ground,point=>{failedTerrain=point;});if(!surface)return fail('Le plancher porteur exige un sol sec et plat.',{floorId:floor.id,...(failedTerrain?{point:failedTerrain}:{})});
 for(const x of [-.558,.558])for(const z of [-.37,.40556]){
  const point=world(p,x,z);if(!floorContains(floor,point))return fail('Le casier dépasse la surface haute des lattes.',{floorId:floor.id,point});
 }
 // A full runner has 0.103032 m² of contact area; require at least half per
 // runner and at least one actual slat (an angled runner may lie along one slat).
 // The polygon intersections, unlike an AABB, exclude the bevels and slat gaps.
 const contacts=crateContact(p,floor),runner=contacts.findIndex(c=>c.area<.0515||c.bands<1||c.halves.some(a=>a<.015));
 if(runner>=0)return fail('Les deux patins doivent porter sur les lattes.',{floorId:floor.id,runner:{index:runner,...contacts[runner],polygon:CRATE_RUNNERS[runner].map(q=>world(p,q.x,q.z))}});
 return {ok:true,ids:[floor.id],level:surface.level};
}
export function supportDependents(id:string,buildings:SupportBuilding[]){return buildings.filter(b=>b.support?.floors.includes(id)).map(b=>b.id).sort();}
export function validateSupportGraph(buildings:SupportBuilding[],ground:Ground){
 for(const b of buildings){
  if(b.floorBearing!==undefined&&(b.floorBearing!==true||!square(b)||b.support!==undefined||!floorSurface(b,ground)))return false;
  if(b.floorBearing!==undefined&&Object.keys(b).some(k=>!['id','kind','a','x','z','floorBearing'].includes(k)))return false;
  if(b.support!==undefined&&Object.keys(b).some(k=>!['id','kind','a','x','z','support','crate'].includes(k)))return false;
  if(b.support!==undefined){
   if(b.kind!=='casier'||!b.support||typeof b.support!=='object'||Object.keys(b.support).length!==1||!Array.isArray(b.support.floors)||b.support.floors.length!==1)return false;
   if(!buildings.some(f=>f.id===b.support!.floors[0]&&f.floorBearing===true)||!supportFor(b.kind,b,buildings,ground,b.support.floors).ok)return false;
  }
 }return true;
}
