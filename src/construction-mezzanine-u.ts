/** J6 offset U analytic study, independent from the straight baseline.
 * All XZ boxes local; heights absolute. No visible geometry or gameplay integration. */
import {J6,sweepLevelVolumes,worldPoint,localPoint,type Pose,type Bounds,type Terrain,type Surface,type Volume,type Foot,type Walker} from './construction-mezzanine.ts';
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


export type UCrossing={id:string;from:string;to:string;axis:'x'|'z';x:number;z:number;fromY:number;toY:number};
export type USample=Walker&{y:number};
export type UWalkResult={walker:Walker;blocked:boolean;why?:string;samples:USample[];crossings:UCrossing[]};
type Point={x:number;z:number};
const other=(axis:'x'|'z')=>axis==='x'?'z':'x';
const tread=(id:string)=>id.startsWith('low:')||id.startsWith('high:');
const span=(p:UPortal,v:Point)=>v[other(p.axis)]>=p.spanMin+J6.radius-eps&&v[other(p.axis)]<=p.spanMax-J6.radius+eps;
function diskOverlaps(p:Point,b:Bounds){return Math.hypot(Math.max(b.xMin-p.x,0,p.x-b.xMax),Math.max(b.zMin-p.z,0,p.z-b.zMax))<=J6.radius+eps;}
/** Separate U study walker. All transitions are explicit oriented seams, including the transverse landing seam. */
export function advanceMezzanineU(p:UPlan,w:Walker,dx:number,dz:number,terrain:Terrain,obstacles:readonly Volume[]=[]):UWalkResult{
 let walker:Walker={x:w.x,z:w.z,surfaceId:w.surfaceId};const samples:USample[]=[],crossings:UCrossing[]=[];
 const stop=(why:string):UWalkResult=>({walker,blocked:true,why,samples,crossings});
 if('y' in w||!finite(w.x,w.z,dx,dz)||!validateMezzanineU(p,terrain))return stop('état/plan invalide');
 if(obstacles.some(v=>!finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)||v.bounds.xMin>=v.bounds.xMax||v.bounds.zMin>=v.bounds.zMax||v.yMin>=v.yMax||p.volumes.some(q=>q.id===v.id)))return stop('obstacle invalide');
 let local=localPoint(p.pose,w.x,w.z),y=surfaceHeightU(p,w,terrain);
 if(y===undefined)return stop('surface invalide');
 const solids=[...p.volumes,...obstacles];
 function contacts(id:string,a:Point,b:Point,y0:number,y1:number){
  const allow=new Set<string>(),q=p.portals.find(q=>q.from===id);
  if(q&&tread(q.to)&&span(q,a)&&span(q,b)&&q.direction*(a[q.axis]-q.at)<=eps&&q.direction*(b[q.axis]-q.at)<=eps&&q.toY-y0<=J6.maxStep+eps&&q.toY-y1<=J6.maxStep+eps&&q.toY>=Math.max(y0,y1)-eps)allow.add(q.to);
  return allow;
 }
 const hit=sweepLevelVolumes(local,local,y,y,solids,contacts(walker.surfaceId,local,local,y,y));if(hit)return stop('départ obstrué '+hit.id);
 const push=(v:Point,h:number,id:string)=>{walker={...worldPoint(p.pose,v.x,v.z),surfaceId:id};local=v;y=h;samples.push({...walker,y:h});};
 const heightAt=(v:Point,id:string)=>surfaceHeightU(p,{...worldPoint(p.pose,v.x,v.z),surfaceId:id},terrain);
 function segment(end:Point):string|undefined{
  const h=heightAt(end,walker.surfaceId);if(h===undefined||y===undefined)return 'hors surface';
  if(Math.abs(h-y)>J6.maxStep+eps)return 'marche terrain';
  const e=sweepLevelVolumes(local,end,y,h,solids,contacts(walker.surfaceId,local,end,y,h));if(e)return 'contact '+e.id;
  push(end,h,walker.surfaceId);return undefined;
 }
 function probe(end:Point,depth=0):string|undefined{
  if(depth>3)return 'portails multiples hors borne';
  const id=walker.surfaceId;
  let chosen:{q:UPortal;f:number;seam:Point;to:string}|undefined;
  for(const q of p.portals){
   const dir=q.from===id?q.direction:q.to===id?-q.direction:0;if(!dir)continue;
   const d=end[q.axis]-local[q.axis];
   if(dir*d<=eps||dir*(local[q.axis]-q.at)>eps||dir*(end[q.axis]-q.at)<-eps)continue;
   const f=Math.max(0,Math.min(1,(q.at-local[q.axis])/d)),seam={x:local.x+(end.x-local.x)*f,z:local.z+(end.z-local.z)*f};seam[q.axis]=q.at;
   if(!span(q,seam))continue;
   if(!chosen||f<chosen.f)chosen={q,f,seam,to:q.from===id?q.to:q.from};
  }
  if(!chosen)return segment(end);
  const {q,seam,to}=chosen,err=segment(seam);if(err)return err;
  const h=heightAt(seam,to);if(h===undefined||y===undefined||Math.abs(h-y)>J6.maxStep+eps)return 'portail vertical';
  const fromY=y,exempt=new Set<string>();if(tread(id))exempt.add(id);if(tread(to))exempt.add(to);
  const e=sweepLevelVolumes(seam,seam,fromY,h,solids,exempt);if(e)return 'contact portail '+e.id;
  crossings.push({id:q.id,from:id,to,axis:q.axis,x:seam.x,z:seam.z,fromY,toY:h});push(seam,h,to);
  if(Math.hypot(end.x-seam.x,end.z-seam.z)<=eps)return undefined;
  return probe(end,depth+1);
 }
 const target=localPoint(p.pose,w.x+dx,w.z+dz),origin={...local},distance=Math.hypot(target.x-origin.x,target.z-origin.z);
 if(distance>100)return stop('déplacement hors borne étude');
 const count=Math.ceil(distance/(4.7/60));
 for(let i=1;i<=count;i++){const err=probe({x:origin.x+(target.x-origin.x)*i/count,z:origin.z+(target.z-origin.z)*i/count});if(err)return stop(err);}
 return {walker,blocked:false,samples,crossings};
}
/** Probe footprint clearance for ground-only routes; no waiver at stair seam.
 * Use only genuinely walked ground probes up to approach (not a synthetic elevated walker).
 * Terrain sampling <=.10 grid plus circumference, no guarantee between samples. */
export function groundRouteClearanceU(p:UPlan,points:readonly Walker[],terrain:Terrain){
 let minHeadroom=Infinity,groundMin=Infinity,groundMax=-Infinity;
 const fail=()=>({ok:false,minHeadroom,groundMin,groundMax});
 if(!points.length)return fail();
 for(const w of points){
  if(w.surfaceId!=='ground'||!finite(w.x,w.z))return fail();
  const q=localPoint(p.pose,w.x,w.z);let highest=-Infinity;
  const check=(x:number,z:number)=>{
   if(Math.hypot(x-q.x,z-q.z)>J6.radius+eps)return true;
   const v=worldPoint(p.pose,x,z),t=terrain(v.x,v.z);if(t.dry!==true||!finite(t.y))return false;
   highest=Math.max(highest,t.y);groundMin=Math.min(groundMin,t.y);groundMax=Math.max(groundMax,t.y);return true;
  };
  if(!sample(box(q.x-J6.radius,q.x+J6.radius,q.z-J6.radius,q.z+J6.radius),check))return fail();
  const n=Math.ceil(2*Math.PI*J6.radius/J6.sample);
  for(let i=0;i<n;i++)if(!check(q.x+J6.radius*Math.cos(2*Math.PI*i/n),q.z+J6.radius*Math.sin(2*Math.PI*i/n)))return fail();
  for(const v of p.volumes){
   if(!diskOverlaps(q,v.bounds)||v.yMax<=highest+eps)continue;
   minHeadroom=Math.min(minHeadroom,v.yMin-highest);
  }
 }
 return {ok:minHeadroom>=J6U.requiredHeadroom-eps,minHeadroom,groundMin,groundMax};
}
export function canRemoveMezzanineUPart(p:UPlan,part:string,w:Walker,terrain:Terrain):{ok:boolean;why?:string}{
 const fail=(why:string)=>({ok:false,why});
 if(advanceMezzanineU(p,w,0,0,terrain).blocked)return fail('état/plan invalide');
 if(p.feet.some(f=>f.id===part))return fail('appui dépendant');
 if(part==='deck'||part==='landing')return fail('assise dépendante');
 if(part!=='stair')return fail('pièce invalide');
 if(w.surfaceId!=='ground')return fail('dernier accès / occupation');
 const a=localPoint(p.pose,w.x,w.z);
 if(p.volumes.some(v=>!v.id.startsWith('deck-')&&diskOverlaps(a,v.bounds)))return fail('occupation dessous escalier/palier');
 return {ok:true};
}

