/** LAB-only rigid foundation catalogue, no models, scaling or runtime integration.
 * Lengths and sockets are hypotheses for future authored modules; no structural claim. */
import {worldPoint,type Pose,type Bounds,type Terrain,type Volume} from './construction-mezzanine.ts';
export const FND=Object.freeze({base:.06,head:.04,step:.05,segments:Object.freeze([.05,.10,.20,.40,.80,1.60]),maxSegments:6,maxLength:3.25,embedMin:.02,embedMax:.09,sample:.10});
export type SocketFamily='P18'|'P28';
export type FoundationRequest={id:string;owner:string;pose:Pose;x:number;z:number;socketY:number;family:SocketFamily};
export type FoundationPart=Volume&{kind:'base'|'segment'|'head';family:SocketFamily;length:number;bottomSocket:string;topSocket:string;variant:string};
export type FoundationStack={request:FoundationRequest;bounds:Bounds;socketY:number;tipY:number;groundMin:number;groundMax:number;minLength:number;maxLength:number;length:number;embedMin:number;embedMax:number;parts:FoundationPart[]};
type Result={ok:true;stack:FoundationStack;why?:never}|{ok:false;why:string};
const eps=1e-8,finite=(...v:number[])=>v.every(Number.isFinite);
function freeze<T>(v:T):T{if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
const lengths=freeze(Array.from({length:64},(_,n)=>({length:(10+5*n)/100,segments:[...FND.segments].reverse().filter((_,i)=>n&(1<<(5-i)))})));
export function foundationLengths(){return lengths;}
function validBox(v:Volume){return finite(v.yMin,v.yMax,v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax)&&v.yMin<v.yMax&&v.bounds.xMin<v.bounds.xMax&&v.bounds.zMin<v.bounds.zMax;}
function overlap(a:Volume,b:Volume){return Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>eps&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>eps&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>eps;}
function sample(b:Bounds,fn:(x:number,z:number)=>boolean){
 const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/FND.sample)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/FND.sample));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
}
/** Choose from 64 actual discrete lengths; the terrain is immutable input.
 * The full pad is sampled, and all points must meet the embedding band. */
export function planFoundationStack(req:FoundationRequest,terrain:Terrain,obstacles:readonly Volume[]=[]):Result{
 const fail=(why:string):Result=>({ok:false,why});
 if(!req||!req.pose||typeof req.id!=='string'||!req.id||typeof req.owner!=='string'||!req.owner||!finite(req.pose.x,req.pose.z,req.pose.a,req.x,req.z,req.socketY)||!['P18','P28'].includes(req.family))return fail('request');
 if(Object.keys(req).some(k=>!['id','owner','pose','x','z','socketY','family'].includes(k))||Object.keys(req.pose).some(k=>!['x','z','a'].includes(k)))return fail('request');
 if(obstacles.some(v=>!validBox(v)))return fail('obstacle invalide');
 const half=req.family==='P18'?.09:.14;
 const bounds={xMin:req.x-half,xMax:req.x+half,zMin:req.z-half,zMax:req.z+half};
 let groundMin=Infinity,groundMax=-Infinity;
 if(!sample(bounds,(x,z)=>{const w=worldPoint(req.pose,x,z),g=terrain(w.x,w.z);if(g.dry!==true||!finite(g.y))return false;groundMin=Math.min(groundMin,g.y);groundMax=Math.max(groundMax,g.y);return true;}))return fail('pad sec');
 if(groundMax>=req.socketY-eps)return fail('terrain/socket');
 const minLength=req.socketY-groundMin+FND.embedMin,maxLength=req.socketY-groundMax+FND.embedMax;
 if(minLength>maxLength+eps)return fail('intervalle vide');
 const middle=(minLength+maxLength)/2;
 let selected:typeof lengths[number]|undefined;
 for(const l of lengths){
  if(l.length<minLength-eps||l.length>maxLength+eps)continue;
  if(!selected||Math.abs(l.length-middle)<Math.abs(selected.length-middle)-eps||Math.abs(Math.abs(l.length-middle)-Math.abs(selected.length-middle))<=eps&&l.length>selected.length)selected=l;
 }
 if(!selected)return fail('longueur indisponible');
 const length=selected.length,tipY=req.socketY-length,embedMin=groundMin-tipY,embedMax=groundMax-tipY;
 if(embedMin<FND.embedMin-eps||embedMax>FND.embedMax+eps)return fail('ancrage');
 const parts:FoundationPart[]=[],family=req.family,joint='joint:'+family;
 const sizes=[{kind:'base' as const,length:FND.base},...selected.segments.map(length=>({kind:'segment' as const,length})),{kind:'head' as const,length:FND.head}];
 let y=tipY;
 for(let i=0;i<sizes.length;i++){
  const part=sizes[i],last=i===sizes.length-1,yMax=last?req.socketY:y+part.length;
  parts.push({id:req.id+':'+i,kind:part.kind,family,length:part.length,bounds,yMin:y,yMax,bottomSocket:i===0?'terrain-anchor':joint,topSocket:last?'bearing:'+family:joint,variant:family+':'+part.kind+':'+Math.round(part.length*100)});
  y=yMax;
 }
 if(parts.some(v=>!validBox(v)||Math.abs(v.yMax-v.yMin-v.length)>eps||obstacles.some(o=>overlap(o,v))))return fail('obstacle/contact');
 const request={...req,pose:{x:req.pose.x,z:req.pose.z,a:req.pose.a}};
 return {ok:true,stack:freeze({request,bounds,socketY:req.socketY,tipY,groundMin,groundMax,minLength,maxLength,length,embedMin,embedMax,parts})};
}
export function validateFoundationStack(s:FoundationStack,request:FoundationRequest,terrain:Terrain,obstacles:readonly Volume[]=[]){
 const r=planFoundationStack(request,terrain,obstacles);
 return r.ok&&JSON.stringify(r.stack)===JSON.stringify(s);
}

