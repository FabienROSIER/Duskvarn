/** Reconstructed native Dent Blanche geometry, not the lost prototype's byte-identical terrain. */
import type {Dock,NavPoint} from './navigation.ts';
const smooth=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const bell=(x:number,z:number,cx:number,cz:number,sx:number,sz:number)=>Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
export function dentIsland(seed:number){
 const center={x:136+(seed%2===0?0:4),z:-92},rx=17,rz=20,at=(x:number,z:number)=>({x:center.x+x,z:center.z+z});
 const rocks=[{x:0,z:0,r:2.4,h:2.1},{x:-3,z:-13,r:2.1,h:2.2},{x:11,z:-7,r:2,h:1.9}];
 const height=(q:NavPoint)=>{const x=q.x-center.x,z=q.z-center.z,inset=(1-Math.hypot(x/rx,z/rz))*rx;if(inset<=0)return 0;
  const ridge=1.5+7.7*bell(x,z,0,-6,10,10),west=1.6*bell(x,z,-8,-2,7,9),east=2.2*bell(x,z,7,-4,6,9),rock=rocks.reduce((n,r)=>n+r.h*bell(x,z,r.x,r.z,r.r,r.r),0);
  return (ridge+west+east+rock)*smooth(inset/3.5);
 };
 const shelterCenter=at(0,-8),halfX=1.25,halfZ=1.25,roofY=Math.max(...[-1.25,0,1.25].flatMap(x=>[-1.25,0,1.25].map(z=>height({x:shelterCenter.x+x,z:shelterCenter.z+z}))))+2.55;
 const shelter={center:shelterCenter,approach:at(0,-5.8),halfX,halfZ,roofY,walls:[{x:shelterCenter.x-1.35,z:shelterCenter.z-.4,hx:.12,hz:.85},{x:shelterCenter.x+1.35,z:shelterCenter.z-.4,hx:.12,hz:.85},{x:shelterCenter.x,z:shelterCenter.z-1.35,hx:1.35,hz:.12}]};
 const blocked=(p:NavPoint)=>rocks.some(r=>Math.hypot(p.x-center.x-r.x,p.z-center.z-r.z)<r.r+.29)||shelter.walls.some(b=>Math.abs(p.x-b.x)<=b.hx+.29&&Math.abs(p.z-b.z)<=b.hz+.29);
 const standable=(p:NavPoint)=>!blocked(p)&&[[0,0],[.29,0],[-.29,0],[0,.29],[0,-.29]].every(([dx,dz])=>height({x:p.x+dx,z:p.z+dz})>=.35);
 const walkable=(a:NavPoint,b:NavPoint)=>standable(b)&&Math.abs(height(b)-height(a))<=.18;
 const snowline=3.8,land=at(0,15),berth=at(0,23.2),dock:Dock={island:'shoal',land,berth,departHeading:0,shoreArc:Array.from({length:7},(_,i)=>at((i-3)*1.5,rz*Math.sqrt(1-(((i-3)*1.5)/rx)**2)))};
 const outline=Array.from({length:96},(_,i)=>at(rx*Math.cos(i*Math.PI/48),rz*Math.sin(i*Math.PI/48)));
 // Witness routes only, never required or drawn in-game.
 const west=[land,at(-7,8),at(-9,0),at(-6,-5),shelter.approach,shelter.center];
 const east=[shelter.approach,at(7,-3),at(9,3),at(5,9),land];
 const exposure=(p:NavPoint,wind:'east'|'west')=>{let leeward=false;for(let d=.75;d<=6;d+=.75)if(height({x:p.x+d*(wind==='east'?1:-1),z:p.z})>=height(p)+1.15+d*.12){leeward=true;break;}const covered=Math.abs(p.x-shelter.center.x)<=halfX&&Math.abs(p.z-shelter.center.z)<=halfZ&&height(p)+1.55<=roofY;return {leeward,covered,snow:height(p)>=snowline,coldZone:height(p)>=snowline};};
 return {center,rx,rz,at,height,standable,walkable,rocks,shelter,shelters:[shelter],dock,outline,snowline,west,east,exposure};
}
