/** Isolated, unused LAB prototype. Caller provides already-derived authority
 * geometry and the actual native walking-height callback. No State mutation,
 * legacy access decision, payment, persistence, or gameplay binding. */
import {localPoint,sweepLevelVolumes,type Pose,type Volume} from './construction-mezzanine.ts';
type Point={x:number;z:number};
type Plan={pose:Pose;volumes:readonly Volume[]};
type Verdict={clear:true}|{clear:false;why:'invalid'|'hit';hit?:{id:string;segment:number;clearance:number;t:number}};
const finitePoint=(p:Point)=>Number.isFinite(p.x)&&Number.isFinite(p.z);
const invalid=():Verdict=>({clear:false,why:'invalid'});
export function checkJ6Route(plans:readonly Plan[],from:Point,to:Point,height:(p:Point)=>number,step:number):Verdict {
 if(!plans.length||!finitePoint(from)||!finitePoint(to)||!Number.isFinite(step)||step<=0||step>4.7/60+1e-9)return invalid();
 const length=Math.hypot(to.x-from.x,to.z-from.z),steps=Math.max(1,Math.ceil(length/step));
 if(!Number.isSafeInteger(steps)||steps>4096||plans.some(p=>!finitePoint(p.pose)||!Number.isFinite(p.pose.a)||!p.volumes.length))return invalid();
 try{
  let prev=from,y=height(prev);if(!Number.isFinite(y))return invalid();
  for(let i=1;i<=steps;i++){
   const q={x:from.x+(to.x-from.x)*i/steps,z:from.z+(to.z-from.z)*i/steps},ny=height(q);if(!Number.isFinite(ny))return invalid();
   for(const plan of plans){
    const a=localPoint(plan.pose,prev.x,prev.z),b=localPoint(plan.pose,q.x,q.z);
    for(const clearance of [0,.05]){const hit=sweepLevelVolumes(a,b,y+clearance,ny+clearance,plan.volumes);if(hit)return {clear:false,why:'hit',hit:{id:hit.id,segment:i,clearance,t:hit.t}};}
   }
   prev=q;y=ny;
  }
  return {clear:true};
 }catch{return invalid();}
}
