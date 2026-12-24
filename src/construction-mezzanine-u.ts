/** J6 offset U analytic study, independent from the straight baseline.
 * All XZ boxes local; heights absolute. No visible geometry or gameplay integration. */
import {J6,worldPoint,localPoint,type Pose,type Bounds,type Terrain,type Surface,type Volume,type Foot,type Walker} from './construction-mezzanine.ts';
export const J6U=Object.freeze({height:3.15,lowCount:10,highCount:11,landingHeight:1.50,lowCenter:-1.02,highCenter:.60,lowEntry:-2.22,lowEnd:-5.42,highStart:-5.02,deckFront:-1.50,landingBack:-6.92,requiredHeadroom:J6.bodyHeight+.05});
export type UPortal={id:string;from:string;to:string;axis:'x'|'z';direction:1|-1;at:number;spanMin:number;spanMax:number;fromY:number;toY:number};
export type USeat={id:string;dependent:string;support:string;z:number;xMin:number;xMax:number;yMin:number;yMax:number};
export type UPlan={pose:Pose;datum:number;top:number;feet:Foot[];surfaces:Surface[];volumes:Volume[];portals:UPortal[];seats:USeat[];reservations:Bounds[]};
type Result={ok:true;plan:UPlan;why?:never}|{ok:false;why:string};
const eps=1e-8,box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
const finite=(...v:number[])=>v.every(Number.isFinite);
function sample(b:Bounds,fn:(x:number,z:number)=>boolean){
 const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/J6.sample)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/J6.sample));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
}
function overlap(a:Volume,b:Volume){return Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>eps&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>eps&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>eps;}
function freeze<T>(v:T):T{if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
export function planMezzanineU(pose:Pose,terrain:Terrain,obstacles:readonly Volume[]=[]):Result{
 const fail=(why:string):Result=>({ok:false,why});
 if(!finite(pose.x,pose.z,pose.a))return fail('pose');
 if(obstacles.some(v=>!finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)||v.bounds.xMin>=v.bounds.xMax||v.bounds.zMin>=v.bounds.zMax||v.yMin>=v.yMax))return fail('obstacle invalide');
 const g=(x:number,z:number)=>{const w=worldPoint(pose,x,z);return terrain(w.x,w.z);};
 const dry=(t:{y:number;dry:boolean})=>t.dry===true&&finite(t.y);
 const center=g(0,0);if(!dry(center))return fail('datum');
 const datum=center.y,top=datum+J6U.height,landingY=datum+J6U.landingHeight,under=top-J6.deckThickness;
 const feet:Foot[]=[],surfaces:Surface[]=[],volumes:Volume[]=[],portals:UPortal[]=[],seats:USeat[]=[];
 const volume=(id:string,bounds:Bounds,yMin:number,yMax:number)=>{volumes.push({id,bounds,yMin,yMax});};
 const surface=(id:string,bounds:Bounds,y:number)=>surfaces.push({id,bounds,y});
 const rail=(id:string,b:Bounds,y:number)=>volume(id,b,y,y+J6.railHeight);
 const terrainBelow=(b:Bounds,ceiling:number)=>sample(b,(x,z)=>{const t=g(x,z);return dry(t)&&t.y<=datum+.04+eps&&t.y<ceiling-eps;});
 const foot=(id:string,owner:string,x:number,z:number,socketY:number,half:number)=>{
  const bounds=box(x-half,x+half,z-half,z+half),tipY=datum-.06;
  let embedMin=Infinity,embedMax=-Infinity;
  if(socketY<=tipY||!sample(bounds,(a,b)=>{const t=g(a,b);if(!dry(t))return false;const e=t.y-tipY;embedMin=Math.min(e,embedMin);embedMax=Math.max(e,embedMax);return e>=.02-eps&&e<=.09+eps&&t.y<socketY-eps;}))return false;
  feet.push({id,owner,x,z,bounds,socketY,tipY,embedMin,embedMax});volume(id,bounds,tipY,socketY);return true;
 };
 const portal=(from:string,to:string,axis:'x'|'z',direction:1|-1,at:number,spanMin:number,spanMax:number,fromY:number,toY:number)=>portals.push({id:'seam:'+from+'/'+to,from,to,axis,direction,at,spanMin,spanMax,fromY,toY});
 const seat=(dependent:string,support:string)=>{
  const a=volumes.find(v=>v.id===dependent),b=volumes.find(v=>v.id===support);if(!a||!b)return false;
  const z=Math.abs(a.bounds.zMax-b.bounds.zMin)<eps?a.bounds.zMax:Math.abs(a.bounds.zMin-b.bounds.zMax)<eps?a.bounds.zMin:NaN;
  const s:USeat={id:'seat:'+dependent+'/'+support,dependent,support,z,xMin:Math.max(a.bounds.xMin,b.bounds.xMin),xMax:Math.min(a.bounds.xMax,b.bounds.xMax),yMin:Math.max(a.yMin,b.yMin),yMax:Math.min(a.yMax,b.yMax)};
  if(!finite(s.z)||s.xMax-s.xMin<1.6-eps||s.yMax-s.yMin<.10-eps)return false;
  seats.push(s);return true;
 };
 const deck=box(-1.5,1.5,-1.5,1.5);
 if(!terrainBelow(deck,under)||under-(datum+.04)<J6U.requiredHeadroom-eps)return fail('terrain sous dalle');
 for(const x of [-1.2,1.2])for(const z of [-1.2,1.2])if(!foot('deck-foot:'+x+':'+z,'deck',x,z,under,.14))return fail('appui dalle');
 surface('deck',deck,top);volume('deck-slab',deck,under,top);
 rail('deck-left',box(-1.5,-1.4,-1.5,1.5),top);rail('deck-right',box(1.4,1.5,-1.5,1.5),top);
 rail('deck-front-left',box(-1.4,-.10,-1.5,-1.4),top);rail('deck-front-right',box(1.30,1.4,-1.5,-1.4),top);
 rail('deck-back',box(-1.4,1.4,1.4,1.5),top);
 // L-shaped landing: two actual nonoverlapping slabs with a common side face.
 const lb=box(-1.82,-.21,-6.92,-5.42),rb=box(-.21,1.40,-6.92,-5.02),lu=box(-1.72,-.21,-6.82,-5.42),ru=box(-.21,1.30,-6.82,-5.02);
 for(const [id,b,u,x,z0,z1] of [['landing:low',lb,lu,-1.58,-6.68,-5.66],['landing:high',rb,ru,1.16,-6.68,-5.26]] as const){
  const bottom=landingY-J6.deckThickness;
  if(!terrainBelow(b,bottom))return fail('terrain palier');
  surface(id,u,landingY);volume(id+'-slab',b,bottom,landingY);
  for(const z of [z0,z1])if(!foot(id+'-foot:'+z,id,x,z,bottom,.14))return fail('appui palier');
 }
 rail('landing-left',box(-1.82,-1.72,-6.82,-5.42),landingY);
 rail('landing-right',box(1.30,1.40,-6.82,-5.02),landingY);
 rail('landing-back',box(-1.82,1.40,-6.92,-6.82),landingY);
 rail('landing-low-front',box(-.32,-.21,-5.52,-5.42),landingY);
 rail('landing-high-front',box(-.21,-.10,-5.12,-5.02),landingY);
 rail('landing-notch-rail',box(-.21,-.11,-5.42,-5.12),landingY);
 // Lower approach is reached laterally in the .40m offset (not through a deck foot).
 const toe=box(-1.72,-.32,-2.22,-1.82);
 if(!sample(toe,(x,z)=>{const t=g(x,z);return dry(t)&&Math.abs(t.y-datum)<=J6.maxStep-J6.rise+eps;}))return fail('approche basse');
 function flight(prefix:'low'|'high',count:number,c:number,start:number,dir:1|-1,base:number,first:string,last:string){
  for(let i=0;i<count;i++){
   const id=prefix+':'+(i+1),a=start+dir*i*J6.going,b=start+dir*(i+1)*J6.going,z0=Math.min(a,b),z1=Math.max(a,b),y=base+(i+1)*J6.rise,bottom=y-.10;
   const clear=box(c-.7,c+.7,z0,z1),solid=box(c-.8,c+.8,z0,z1);
   if(!terrainBelow(solid,bottom))return false;
   surface(id,clear,y);volume(id,solid,bottom,y);
   rail(id+'-rail-l',box(c-.8,c-.7,z0,z1),y);rail(id+'-rail-r',box(c+.7,c+.8,z0,z1),y);
   const feetHere=prefix==='low'?[0,4]:[0,4,8];
   if(feetHere.includes(i))for(const x of [c-.65,c+.65])if(!foot(id+'-foot:'+x,id,x,(z0+z1)/2,bottom,.09))return false;
   portal(i===0?first:prefix+':'+i,id,'z',dir,a,c-.7,c+.7,base+i*J6.rise,y);
  }
  portal(prefix+':'+count,last,'z',dir,start+dir*count*J6.going,c-.7,c+.7,base+count*J6.rise,base+count*J6.rise);
  return true;
 }
 if(!flight('low',10,J6U.lowCenter,J6U.lowEntry,-1,datum,'ground','landing:low'))return fail('volée basse/appui');
 portal('landing:low','landing:high','x',1,-.21,-6.82,-5.42,landingY,landingY);
 if(!flight('high',11,J6U.highCenter,J6U.highStart,1,landingY,'landing:high','deck'))return fail('volée haute/appui');
 if(!seat('low:10','landing:low-slab')||!seat('high:11','deck-slab'))return fail('assise haute/intermédiaire');
 // Distinct real volumes. Contact interfaces allowed, positive overlap forbidden.
 for(let i=0;i<volumes.length;i++)for(let j=i+1;j<volumes.length;j++)if(overlap(volumes[i],volumes[j]))return fail('interpénétration '+volumes[i].id+'/'+volumes[j].id);
 const reservations=[box(-1.79,1.79,-1.79,1.79),box(-2.11,1.69,-7.21,-1.21),
  box(-2.79,-.73,-2.11,-1.53),box(-2.79,.29,-1.99,-1.41),box(-2.49,2.49,-.29,.29),box(-.29,.29,-1.99,2.49)];
 if(!reservations.every(b=>sample(b,(x,z)=>dry(g(x,z)))))return fail('réserve sèche');
 const reserves=reservations.map((bounds,i)=>({id:'reserve:'+i,bounds,yMin:datum-.027,yMax:datum+J6U.requiredHeadroom}));
 if(obstacles.some(o=>volumes.some(v=>overlap(v,o))||reserves.some(v=>overlap(v,o))))return fail('obstacle/protection');
 return {ok:true,plan:freeze({pose:{x:pose.x,z:pose.z,a:pose.a},datum,top,feet,surfaces,volumes,portals,seats,reservations})};
}
export function validateMezzanineU(p:UPlan,terrain:Terrain,obstacles:readonly Volume[]=[]){
 if(!p||!p.pose)return false;const r=planMezzanineU(p.pose,terrain,obstacles);return r.ok&&JSON.stringify(r.plan)===JSON.stringify(p);
}
export function surfaceHeightU(p:UPlan,w:Walker,terrain:Terrain):number|undefined{
 if(!finite(w.x,w.z))return undefined;
 if(w.surfaceId==='ground'){const t=terrain(w.x,w.z);return t.dry&&finite(t.y)?t.y:undefined;}
 const q=localPoint(p.pose,w.x,w.z),s=p.surfaces.find(t=>t.id===w.surfaceId);if(!s)return undefined;
 const b=s.bounds;return q.x>=b.xMin-eps&&q.x<=b.xMax+eps&&q.z>=b.zMin-eps&&q.z<=b.zMax+eps?s.y:undefined;
}

