import {contour} from './jonctions.ts';
import {frame,rectangle,type FootPoint, type Footprint} from './solides.ts';
import type {Build} from './world.ts';

type Pose=FootPoint&{a:number};
type Piece=Pose&{kind:Build;angleSol?:number};
type Ground=(x:number,z:number)=>number;
type Rect=readonly [number,number,number,number];
/** Exact measured authored asset contract: art/auvent-travail/README.md. */
export const CANOPY_COVER:Rect=[-2.10,2.10,-1.90,1.90];
export const CANOPY_CORRIDOR:Rect=[-.65,.65,.04,2.10];
export const CANOPY_POST_CENTRES=([-1.85,1.85] as const).flatMap(x=>([-1.60,1.60] as const).map(z=>({x,z})));
export const CANOPY_POSTS:Footprint[]=CANOPY_POST_CENTRES.map(({x,z})=>rectangle(x-.16,x+.16,z-.16,z+.16));
export const CANOPY_SOCKET={x:0,z:-.45} as const;
const MACHINE:Rect=[-1.125,1.125,-.942,.042];
export const CANOPY_POST_RADIUS=3.05;
export const canopyPoint=(p:Pose,x:number,z:number)=>{const d=frame(p,-p.a).normal(x,z);return {x:p.x+d.x,z:p.z+d.z};};
export const rectWorld=(p:Pose,[x0,x1,z0,z1]:Rect)=>[canopyPoint(p,x0,z0),canopyPoint(p,x1,z0),canopyPoint(p,x1,z1),canopyPoint(p,x0,z1)];
export function canopyAreas(p:Pose){return [rectWorld(p,CANOPY_COVER),rectWorld(p,CANOPY_CORRIDOR)];}
export function polygonsOverlap(A:FootPoint[],B:FootPoint[]){
 const separe=(poly:FootPoint[])=>poly.some((p,i)=>{
  const q=poly[(i+1)%poly.length],proj=(r:FootPoint)=>(q.z-p.z)*r.x-(q.x-p.x)*r.z;
  const u=A.map(proj),v=B.map(proj);
  return Math.max(...u)<=Math.min(...v)+1e-6||Math.max(...v)<=Math.min(...u)+1e-6;
 });
 return !separe(A)&&!separe(B);
}
export function constructionEnvelope(p:Piece):FootPoint[][]{
 if(p.kind==='auvent')return canopyAreas(p);
 if(p.kind==='toit')return [rectWorld(p,[-1.85,1.85,-1.34,1.34])]; // measured cloth
 if(p.kind==='feu')return [rectWorld(p,[-.809,.809,-.796,.796])]; // authored hearth envelope
 if(p.kind==='porte')return [rectWorld({...p,a:-p.a},[-1.385,1.385,-2.14,.265])]; // entire door swing
 return [contour(p)];
}
export function canopyGroundValid(p:Pose,ground:Ground){
 const h=ground(p.x,p.z);if(!Number.isFinite(h)||h<.36)return false;
 const supports=CANOPY_POSTS.map(f=>[f.minX,f.maxX,f.minZ,f.maxZ] as const);
 for(const [x0,x1,z0,z1] of [...supports,MACHINE,CANOPY_CORRIDOR]){
  // Sample the actual footing, installation and open front. A conservative
  // near-flat ground contract; no terrain mutation or fake walking surface.
  const nx=Math.max(1,Math.ceil((x1-x0)/.18)),nz=Math.max(1,Math.ceil((z1-z0)/.18));
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   const q=canopyPoint(p,x0+(x1-x0)*i/nx,z0+(z1-z0)*j/nz),y=ground(q.x,q.z);
   if(!Number.isFinite(y)||y<.36||Math.abs(y-h)>.15+1e-8)return false;
  }
 }
 return true;
}
export function canopySocketFits(canopy:Pose,saw:Pose,ground:Ground){
 const local=frame(canopy,-canopy.a).local(saw),yaw=Math.atan2(Math.sin(saw.a-canopy.a),Math.cos(saw.a-canopy.a));
 return Math.hypot(local.x-CANOPY_SOCKET.x,local.z-CANOPY_SOCKET.z)<=.005+1e-8&&Math.abs(yaw)<=.002+1e-8&&
 Math.abs(ground(saw.x,saw.z)-ground(canopy.x,canopy.z))<=.15+1e-8;
}
/** Only the dedicated measured I/II socket authorizes horizontal overlap.
 * Undefined means the ordinary historical collision rule applies unchanged. */
export function canopyConflict(a:Piece,b:Piece,ground:Ground):boolean|undefined{
 if(a.kind!=='auvent'&&b.kind!=='auvent')return undefined;
 const cover=a.kind==='auvent'?a:b,other=cover===a?b:a;
 if(other.kind==='scierie'&&canopySocketFits(cover,other,ground))return false;
 return constructionEnvelope(cover).some(p=>constructionEnvelope(other).some(q=>polygonsOverlap(p,q)));
}
