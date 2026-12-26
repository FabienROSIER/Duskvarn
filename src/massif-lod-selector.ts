/** Prospective pure visual LOD policy. No runtime caller, tile construction,
 * lease, save, physics or frame scheduler. Every metric is a caller-supplied
 * finite measured sample, not a bound over the continuous native terrain. */
import {Box3,Frustum,Matrix4,Vector3} from 'three';
export const MASSIF_LOD_MAX_TILES=2;
export const MASSIF_LOD_MAX_EXTRA_TRIANGLES=2400;
type Candidate=Readonly<{x:number;z:number;box:readonly number[];distantTriangles:number;nearTriangles:number;p95:number;nearP95:number;nearMax:number;maxSlope:number;rupture:boolean;coverage:number}>;
type Request=Readonly<{zone:string;mode:string;view:readonly number[];candidates:readonly Candidate[];previous?:readonly string[]}>;
type Result=Readonly<{tiles:readonly string[];additionalTriangles:number}>;
const finite=(...values:number[])=>values.every(Number.isFinite);
const empty=():Result=>Object.freeze({tiles:Object.freeze([]),additionalTriangles:0});
export function selectMassifOverviewLod(request:Request):Result{
 if(request.zone!=='massif'||request.mode!=='overview'||request.view.length!==16||!finite(...request.view))return empty();
 const clip=new Matrix4().fromArray(request.view);if(Math.abs(clip.determinant())<1e-12)return empty();
 const frustum=new Frustum().setFromProjectionMatrix(clip),previous=new Set(request.previous??[]),seen=new Set<string>();
 const ranked:{id:string;retained:boolean;score:number;extra:number}[]=[];
 for(const c of request.candidates){
  if(!finite(c.x,c.z))continue;const id=c.x+':'+c.z;if(seen.has(id))return empty();seen.add(id);
  if(c.box.length!==6||!finite(...c.box,c.distantTriangles,c.nearTriangles,c.p95,c.nearP95,c.nearMax,c.maxSlope,c.coverage)||!Number.isSafeInteger(c.distantTriangles)||!Number.isSafeInteger(c.nearTriangles)||c.distantTriangles<=0||c.nearTriangles<=c.distantTriangles||c.p95<=0||c.nearP95<0||c.nearMax<c.nearP95||c.maxSlope<0||c.coverage<=0)continue;
  const extra=c.nearTriangles-c.distantTriangles;if(extra>MASSIF_LOD_MAX_EXTRA_TRIANGLES||c.p95<2*c.nearP95||c.nearMax>=.15)continue;
  const [x0,y0,z0,x1,y1,z1]=c.box;if(x0>x1||y0>y1||z0>z1||x0<c.x||x1>c.x+24||z0<c.z||z1>c.z+24)continue;
  const retained=previous.has(id),box=new Box3(new Vector3(x0,y0,z0),new Vector3(x1,y1,z1));if(retained)box.expandByScalar(1);
  if(!frustum.intersectsBox(box))continue;
  if(c.p95<(retained?.10:.15)&&!(c.rupture===true&&c.maxSlope>=(retained?.75:.85)))continue;
  const score=(c.p95-c.nearP95)*c.coverage;if(!finite(score)||score<=0)continue;
  ranked.push({id,retained,score,extra});
 }
 // Keep already qualified selections inside hysteresis; never use the clock.
 ranked.sort((a,b)=>Number(b.retained)-Number(a.retained)||b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0));
 const tiles:string[]=[];let additionalTriangles=0;
 for(const c of ranked){if(tiles.length>=MASSIF_LOD_MAX_TILES)break;if(additionalTriangles+c.extra>MASSIF_LOD_MAX_EXTRA_TRIANGLES)continue;tiles.push(c.id);additionalTriangles+=c.extra;}
 return Object.freeze({tiles:Object.freeze(tiles),additionalTriangles});
}
