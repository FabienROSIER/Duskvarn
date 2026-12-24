/** LAB only: one-way geometric witnesses on the original Mur I / DoorLeaf,
 * never a new collision, payment, save field or refusal. Unknown != clear. */
import {doorWitnessPairs} from './porte-temoins.ts';
import {contour,type Pose} from './jonctions.ts';
import {frame} from './solides.ts';
import {canPlace,constructionGround,dist,joinWall,type State,type P} from './world.ts';
type V=readonly [number,number,number];
type Triangle=readonly [V,V,V];
type Wall=Pose&{kind:'mur';braced?:true};
type Door=Pose;
export type DoorPlacementAdvice={warning:string;witness:{angle:number;distance:number};pivot:Pose|null;pivotLabel:'Pivoter 180°'|null};
const sub=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Strict segment/triangle interior crossing. Degenerate/coplanar/contact-only observations are ignored.
function segmentTriangle(from:V,to:V,[a,b,c]:Triangle):V|null{
 const d=sub(to,from),e=sub(b,a),f=sub(c,a),h=cross(d,f),det=dot(e,h);
 if(Math.abs(det)<1e-10)return null;
 const p=sub(from,a),u=dot(p,h)/det,q=cross(p,e),v=dot(d,q)/det,t=dot(f,q)/det,eps=1e-5;
 if(u<=eps||v<=eps||u+v>=1-eps||t<=eps||t>=1-eps)return null;
 return [from[0]+t*d[0],from[1]+t*d[1],from[2]+t*d[2]];
}
function hit(A:Triangle,B:Triangle,hinge:P){
 for(const [X,Y] of [[A,B],[B,A]])for(let i=0;i<3;i++){
  const q=segmentTriangle(X[i],X[(i+1)%3],Y);
  if(q){const distance=Math.hypot(q[0]-hinge.x,q[2]-hinge.z);if(distance>.65)return distance;}
 }
 return null;
}
const world=(s:State,b:Pose)=>{const h=constructionGround(s,b.x,b.z),f=frame(b,b.a);return ([x,y,z]:V):V=>{const q=f.normal(x,z);return [b.x+q.x,h+y,b.z+q.z];};};
const mapTri=(T:Triangle,fn:(v:V)=>V):Triangle=>[fn(T[0]),fn(T[1]),fn(T[2])];
function witness(s:State,door:Door,wall:Wall){
 if(wall.braced||dist(door,wall)>4.3)return null; // Wall II not calibrated in this prototype.
 const W=world(s,wall),D=world(s,door),p=D([-1.11,0,.03]),hinge={x:p[0],z:p[2]};
 for(const degree of [90,85,80,75,70,65,60,55,50,45,40,35,30,25,20,15,10,5]){
  const a=degree*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);
  for(const [wt,lt] of doorWitnessPairs){
   const A=mapTri(wt,W),B=mapTri(lt,([x,y,z])=>D([-1.11+c*x+sn*z,y,.03-sn*x+c*z]));
   const distance=hit(A,B,hinge);if(distance!==null)return {angle:degree,distance};
  }
 }
 return null;
}
// A *sufficient* condition for clearance of the entire authored quarter turn, not its collision shape.
// The maximum radius of the leaf's actual x/z extrema bounds continuous rotation including intermediate angles.
const R=Math.hypot(2.152,.108)+.001;
function sweptBounds(door:Door){const f=frame(door,door.a);return [[-1.219,.03-R],[-1.11+R,.03-R],[-1.11+R,.109],[-1.219,.109]].map(([x,z])=>{const p=f.normal(x,z);return{x:door.x+p.x,z:door.z+p.z};});}
function separate(A:P[],B:P[]){return [A,B].some(poly=>poly.some((p,i)=>{const q=poly[(i+1)%poly.length],nx=q.z-p.z,nz=p.x-q.x,len=Math.hypot(nx,nz),proj=(r:P)=>(r.x*nx+r.z*nz)/len;
 const a=A.map(proj),b=B.map(proj);return Math.max(...a)+.003<Math.min(...b)||Math.max(...b)+.003<Math.min(...a);}));}
function clearBuiltArc(s:State,door:Door){
 const A=sweptBounds(door);
 // No recommendation if the sweep is near unmodelled refuge/ruins or solid resource nodes.
 if(dist(door,s.shelter)<6||dist(door,s.ruins)<5||s.nodes.some(n=>n.left>0&&n.max>=5&&(n.kind==='bois'||n.kind==='pierre')&&dist(door,n)<4.5))return false;
 for(const b of s.buildings){
  if(dist(door,b)>5)continue;
  // The exact authored external footprints of Mur I and ordinary furniture are sufficient here.
  // Any unknown/raised fixture, other door or variant blocks the *recommendation*, not the placement.
  if(!(['mur','etabli','scierie','casier','jardin'].includes(b.kind))||b.braced||b.improved||b.batch)return false;
  if(!separate(A,contour(b)))return false;
 }
 return true;
}
/** Advice only on a proposed legal new ordinary wall or door. The engine remains unchanged.
 * An absence of a witness is NOT evidence of clearance; no generic exculpatory green badge. */
export function doorPlacementAdvice(s:State,kind:'mur'|'porte',p:Pose,allowCrate=false):DoorPlacementAdvice|null{
 if(s.region!=='home'||!Number.isFinite(p.a+p.x+p.z)||Math.abs(p.a)>100||!canPlace(s,kind,p,p.a,allowCrate).ok)return null;
 let found:null|{angle:number;distance:number}=null;
 if(kind==='porte'){
  for(const b of s.buildings)if(b.kind==='mur'&&(found=witness(s,p,{...b,kind:'mur'})))break;
 }else{
  for(const b of s.buildings)if(b.kind==='porte'&&(found=witness(s,b,{...p,kind:'mur'})))break;
 }
 if(!found)return null;
 let pivot:Pose|null=null;
 if(kind==='porte'){
  const a=((p.a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),q={x:p.x,z:p.z,a};
  if(dist(joinWall(s,q,a),q)<1e-6&&canPlace(s,kind,q,a,allowCrate).ok&&clearBuiltArc(s,q))pivot=q;
 }
 return {warning:'Le vantail rencontre la paroi pendant son ouverture.',witness:found,pivot,pivotLabel:pivot?'Pivoter 180°':null};
}
