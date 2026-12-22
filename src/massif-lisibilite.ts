/** UI-only observation of a commanded native walking step. No collision, movement or persisted state. */
export type WalkPoint={x:number;z:number};
export type WalkSample={eligible:boolean;dir:WalkPoint;before:WalkPoint;after:WalkPoint;dt:number};
const walkThreshold=.4, releaseHold=1.9, epsilon=1e-9;
export function makeBlockedWalk(){
 let seconds=0,remaining=0,last:WalkPoint|null=null;
 function reset(){seconds=0;remaining=0;last=null;}
 return {reset,blocked:()=>remaining>epsilon,observe(s:WalkSample){
  const n=Math.hypot(s.dir.x,s.dir.z), moved=Math.hypot(s.after.x-s.before.x,s.after.z-s.before.z);
  if(!s.eligible||!Number.isFinite(s.dt)||s.dt<=0||s.dt>.075||!Number.isFinite(n)||!Number.isFinite(moved)||moved>1e-8){
   reset();return;
  }
  if(n<.25){
   seconds=0;
   remaining=Math.max(0,remaining-s.dt);
   if(remaining<=epsilon)last=null;
   return;
  }
  const dir={x:s.dir.x/n,z:s.dir.z/n};
  if(last&&last.x*dir.x+last.z*dir.z<.98)reset();
  last=dir;
  seconds+=s.dt;
  if(seconds>=walkThreshold-epsilon)remaining=releaseHold;
  else remaining=Math.max(0,remaining-s.dt);
 }};
}
import * as T from 'three';
/** Author atlas rows 0 (wood 0–3), 1 (foliage 4–7), see art/massif-combe/construire.py B.sweep/B.tier. A draw partition, not altered geometry. */
export function partitionCanopy(src:T.BufferGeometry){const uv=src.attributes.uv,idx=src.index;if(!uv||!idx||idx.count%3!==0)return null;const rows:number[][]=[[],[]];for(let i=0;i<idx.count;i+=3){const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],r=Math.floor(uv.getY(tri[0])*4);if(r!==0&&r!==1||tri.some(x=>Math.floor(uv.getY(x)*4)!==r))return null;rows[r].push(...tri);}if(rows.some(r=>!r.length))return null;const g=src.clone();g.setIndex([...rows[0],...rows[1]]);g.clearGroups();g.addGroup(0,rows[0].length,0);g.addGroup(rows[0].length,rows[1].length,1);return g;}
export type MapAnchor=WalkPoint&{kind:string;a?:number};
export function layoutMassifMarkers(frame:{x:number;z:number;maxX:number;maxZ:number},anchors:MapAnchor[],width:number,height:number){const scale=Math.min(width/(frame.maxX-frame.x),height/(frame.maxZ-frame.z));if(!Number.isFinite(scale)||scale<=0)return [];const size=9/scale,candidates=[{x:0,z:0},...Array.from({length:3},(_,i)=>Array.from({length:8},(_,j)=>({x:Math.cos(j*Math.PI/4)*(20+i*11)/scale,z:Math.sin(j*Math.PI/4)*(20+i*11)/scale}))).flat()],result:{anchor:MapAnchor;x:number;z:number;size:number;scale:number}[]=[];for(const anchor of anchors){const points=candidates.map(d=>({x:Math.max(frame.x+size,Math.min(frame.maxX-size,anchor.x+d.x)),z:Math.max(frame.z+size,Math.min(frame.maxZ-size,anchor.z+d.z))}));const choose=points.find(p=>result.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=19/scale))??points[0];result.push({anchor,...choose,size,scale});}return result;}
