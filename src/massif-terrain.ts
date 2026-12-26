/** Reconstructed from surviving geometric specification. Not the lost lab's byte-identical terrain. */
import type {Dock,NavPoint} from './navigation.ts';
export type MassifProfile='legacy'|'bifurque';
export const initialMassifProfile=(seed:number):MassifProfile=>seed!==42&&seed!==233&&(seed>>>0)%3===2?'bifurque':'legacy';
const smooth=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const bell=(x:number,z:number,cx:number,cz:number,sx:number,sz:number)=>Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
export function massifIsland(seed:number,profile:MassifProfile='legacy'){
 const center={x:170+seed%2*4,z:-285},rx=100,rz=137,at=(x:number,z:number)=>({x:center.x+x,z:center.z+z}),bif=profile==='bifurque';
 const rocks=(bif?[[0,-43,7,4.2],[-24,5,4,3],[27,-18,4.4,3.2],[62,20,4.1,2.8],[-57,51,3.1,2.4]]:[[0,-25,8,4.2],[24,15,3.5,2.4],[-26,20,3.8,2.6],[57,2,3.7,2.6],[-52,43,4.1,2.4]]).map(([x,z,r,h])=>({x,z,r,h}));
 const height=(q:NavPoint)=>{const x=q.x-center.x,z=q.z-center.z,inset=(1-Math.hypot(x/rx,z/rz))*rx;if(inset<=0)return 0;const b=(cx:number,cz:number,sx:number,sz:number)=>bell(x,z,cx,cz,sx,sz);
 const rocksY=rocks.reduce((n,r)=>n+r.h*b(r.x,r.z,r.r,r.r),0);
 const h=bif?2+(z>=-75?48-.25*(z+75):48-.48*(-75-z))+12*b(-39,-69,34,41)+20*b(38,-78,29,44)-7*b(0,-44,23,66)-3*b(-41,42,30,31)+3*b(42,8,19,24)+rocksY:
 2+(z>=-75?58-.30*(z+75):58-.64*(-75-z))+3.8*b(-33,-25,26,38)-4*b(-49,36,23,29)+6.4*b(38,-42,31,34)-3.4*b(46,19,32,28)+3.4*b(0,9,16,67)+rocksY;
 return Math.max(.8,h)*smooth(inset/13);};
 const shelters=(bif?[[-65,-2],[62,-32],[-5,119]]:[[-56,-6],[55,-34],[-5,119]]).map(([x,z])=>{const c=at(x,z),halfX=1.5,halfZ=1.5,roofY=Math.max(...[-1.5,0,1.5].flatMap(dx=>[-1.5,0,1.5].map(dz=>height({x:c.x+dx,z:c.z+dz}))))+2.6;return {center:c,approach:at(x,z+2.2),halfX,halfZ,roofY,walls:[{x:c.x-1.6,z:c.z-.525,hx:.12,hz:1.025},{x:c.x+1.6,z:c.z-.525,hx:.12,hz:1.025},{x:c.x,z:c.z-1.6,hx:1.55,hz:.12}]};});
 const blocked=(p:NavPoint)=>rocks.some(r=>Math.hypot(p.x-center.x-r.x,p.z-center.z-r.z)<r.r+.29)||shelters.some(s=>s.walls.some(b=>Math.abs(p.x-b.x)<=b.hx+.29&&Math.abs(p.z-b.z)<=b.hz+.29));
 const standable=(p:NavPoint)=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&!blocked(p)&&[[0,0],[.29,0],[-.29,0],[0,.29],[0,-.29]].every(([dx,dz])=>height({x:p.x+dx,z:p.z+dz})>=.35);
 const walkable=(a:NavPoint,b:NavPoint)=>standable(b)&&Math.abs(height(b)-height(a))<=.18;
 const snowline=14,dock:Dock={island:'shoal',land:at(0,125),berth:at(0,140),departHeading:0,shoreArc:Array.from({length:7},(_,i)=>at((i-3)*2,rz*Math.sqrt(1-(((i-3)*2)/rx)**2)))};
 const exposure=(p:NavPoint,wind:'east'|'west')=>{const h=height(p);let leeward=false;for(let d=.75;d<=7;d+=.75)if(height({x:p.x+d*(wind==='east'?1:-1),z:p.z})>=h+1.15+d*.12){leeward=true;break;}const covered=shelters.some(s=>Math.abs(p.x-s.center.x)<=s.halfX&&Math.abs(p.z-s.center.z)<=s.halfZ&&h+1.55<=s.roofY);return {covered,leeward,snow:h>=snowline,coldZone:h>=snowline};};
 const outline=Array.from({length:128},(_,i)=>at(rx*Math.cos(i*Math.PI/64),rz*Math.sin(i*Math.PI/64)));
 // Witness paths, not gameplay markers or constraints.
 const west=(bif?[[-39,-69],[-43,-40],[-51,-5],[-47,30],[-34,65],[-15,96],[0,111]]:[[0,-72],[-18,-45],[-34,-11],[-40,20],[-36,52],[-17,88],[0,111]]).map(([x,z])=>at(x,z));
 const east=(bif?[[38,-72],[47,-47],[47,-12],[35,18],[43,47],[22,83],[0,111]]:[[0,-72],[19,-45],[38,-12],[42,19],[30,52],[14,86],[0,111]]).map(([x,z])=>at(x,z));
 return {center,rx,rz,at,height,standable,walkable,rocks,shelters,dock,outline,snowline,exposure,profile,west,east};
}
export type MassifSite=ReturnType<typeof massifIsland>&{deckAt?:(p:NavPoint)=>boolean;snowAt?:(p:NavPoint)=>boolean};
