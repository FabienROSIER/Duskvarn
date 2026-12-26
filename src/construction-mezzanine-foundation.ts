/** J6 foundation ablations of the wide U study, preserving the baseline.
 * All XZ boxes local; heights absolute. No visible geometry or gameplay integration. */
import {J6,sweepLevelVolumes,worldPoint,localPoint,type Pose,type Bounds,type Terrain,type Surface,type Volume,type Foot,type Walker} from './construction-mezzanine.ts';
import {J6Wide} from './construction-mezzanine-u-wide.ts';
import {planFoundationStack,type FoundationStack} from './construction-foundation-stack.ts';
export type FoundationMode='fixed'|'toe';
export type UPortal={id:string;from:string;to:string;axis:'x'|'z';direction:1|-1;at:number;spanMin:number;spanMax:number;fromY:number;toY:number};
export type USeat={id:string;dependent:string;support:string;z:number;xMin:number;xMax:number;yMin:number;yMax:number};
export type FoundationPlan={mode:FoundationMode;stacks:FoundationStack[];pose:Pose;datum:number;top:number;feet:Foot[];surfaces:Surface[];volumes:Volume[];portals:UPortal[];seats:USeat[];reservations:Bounds[]};
type Result={ok:true;plan:FoundationPlan;why?:never}|{ok:false;why:string};
const eps=1e-8,box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
const finite=(...v:number[])=>v.every(Number.isFinite);
function sample(b:Bounds,fn:(x:number,z:number)=>boolean){
 const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/J6.sample)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/J6.sample));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
}
function overlap(a:Volume,b:Volume){return Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>eps&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>eps&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>eps;}
function freeze<T>(v:T):T{if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
export function planMezzanineFoundation(pose:Pose,terrain:Terrain,mode:FoundationMode,obstacles:readonly Volume[]=[]):Result{
 const fail=(why:string):Result=>({ok:false,why});
 if(!finite(pose.x,pose.z,pose.a)||!['fixed','toe'].includes(mode))return fail('pose/mode');
 if(obstacles.some(v=>!finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)||v.bounds.xMin>=v.bounds.xMax||v.bounds.zMin>=v.bounds.zMax||v.yMin>=v.yMax))return fail('obstacle invalide');
 const g=(x:number,z:number)=>{const w=worldPoint(pose,x,z);return terrain(w.x,w.z);};
 const dry=(t:{y:number;dry:boolean})=>t.dry===true&&finite(t.y);
 const center=mode==='fixed'?g(0,0):g(J6Wide.lowCenter,J6Wide.lowEntry);if(!dry(center))return fail('datum');
 const datum=center.y,top=datum+J6Wide.height,landingY=datum+J6Wide.landingHeight,under=top-J6.deckThickness;
 const feet:Foot[]=[],surfaces:Surface[]=[],volumes:Volume[]=[],portals:UPortal[]=[],seats:USeat[]=[],stacks:FoundationStack[]=[];
 let footWhy='';
 const volume=(id:string,bounds:Bounds,yMin:number,yMax:number)=>{volumes.push({id,bounds,yMin,yMax});};
 const surface=(id:string,bounds:Bounds,y:number)=>surfaces.push({id,bounds,y});
 const rail=(id:string,b:Bounds,y:number)=>volume(id,b,y,y+J6.railHeight);
 const terrainBelow=(b:Bounds,ceiling:number)=>sample(b,(x,z)=>{const t=g(x,z);return dry(t)&&t.y<=datum+.04+eps&&t.y<ceiling-eps;});
 const foot=(id:string,owner:string,x:number,z:number,socketY:number,half:number)=>{
  const r=planFoundationStack({id,owner,pose,x,z,socketY,family:half===.09?'P18':'P28'},terrain,obstacles);
  if(!r.ok){footWhy=r.why;return false;}const f=r.stack;
  feet.push({id,owner,x,z,bounds:f.bounds,socketY,tipY:f.tipY,embedMin:f.embedMin,embedMax:f.embedMax});
  stacks.push(f);volumes.push(...f.parts);return true;
 };
 const portal=(from:string,to:string,axis:'x'|'z',direction:1|-1,at:number,spanMin:number,spanMax:number,fromY:number,toY:number)=>portals.push({id:'seam:'+from+'/'+to,from,to,axis,direction,at,spanMin,spanMax,fromY,toY});
 const seat=(dependent:string,support:string)=>{
  const a=volumes.find(v=>v.id===dependent),b=volumes.find(v=>v.id===support);if(!a||!b)return false;
  const z=Math.abs(a.bounds.zMax-b.bounds.zMin)<eps?a.bounds.zMax:Math.abs(a.bounds.zMin-b.bounds.zMax)<eps?a.bounds.zMin:NaN;
  const s:USeat={id:'seat:'+dependent+'/'+support,dependent,support,z,xMin:Math.max(a.bounds.xMin,b.bounds.xMin),xMax:Math.min(a.bounds.xMax,b.bounds.xMax),yMin:Math.max(a.yMin,b.yMin),yMax:Math.min(a.yMax,b.yMax)};
  if(!finite(s.z)||s.xMax-s.xMin<2.0-eps||s.yMax-s.yMin<.10-eps)return false;
  seats.push(s);return true;
 };
 const deck=box(-1.8,1.8,-1.5,1.5);
 if(!terrainBelow(deck,under)||under-(datum+.04)<J6Wide.requiredHeadroom-eps)return fail('terrain sous dalle');
 for(const x of [-1.5,1.5])for(const z of [-1.2,1.2])if(!foot('deck-foot:'+x+':'+z,'deck',x,z,under,.14))return fail('appui dalle: '+footWhy);
 surface('deck',deck,top);volume('deck-slab',deck,under,top);
 rail('deck-left',box(-1.8,-1.7,-1.5,1.5),top);rail('deck-right',box(1.7,1.8,-1.5,1.5),top);
 rail('deck-front-left',box(-1.7,-.25,-1.5,-1.4),top);rail('deck-front-right',box(1.55,1.7,-1.5,-1.4),top);
 rail('deck-back',box(-1.7,1.7,1.4,1.5),top);
 // L-shaped landing: two actual nonoverlapping slabs with a common side face.
 const lb=box(-2.57,-.36,-7.82,-5.42),rb=box(-.36,1.85,-7.82,-5.02),lu=box(-2.47,-.36,-7.72,-5.42),ru=box(-.36,1.75,-7.72,-5.02);
 for(const [id,b,u,x,z0,z1] of [['landing:low',lb,lu,-2.33,-7.58,-5.66],['landing:high',rb,ru,1.61,-7.58,-5.26]] as const){
  const bottom=landingY-J6.deckThickness;
  if(!terrainBelow(b,bottom))return fail('terrain palier');
  surface(id,u,landingY);volume(id+'-slab',b,bottom,landingY);
  for(const z of [z0,z1])if(!foot(id+'-foot:'+z,id,x,z,bottom,.14))return fail('appui palier: '+footWhy);
 }
 rail('landing-left',box(-2.57,-2.47,-7.72,-5.42),landingY);
 rail('landing-right',box(1.75,1.85,-7.72,-5.02),landingY);
 rail('landing-back',box(-2.57,1.85,-7.82,-7.72),landingY);
 rail('landing-low-front',box(-.47,-.36,-5.52,-5.42),landingY);
 rail('landing-low-outside-front',box(-2.47,-2.27,-5.52,-5.42),landingY);
 rail('landing-high-front',box(-.36,-.25,-5.12,-5.02),landingY);
 rail('landing-high-outside-front',box(1.55,1.75,-5.12,-5.02),landingY);
 rail('landing-notch-rail',box(-.36,-.26,-5.42,-5.12),landingY);
 // Lower approach is reached laterally in the .40m offset (not through a deck foot).
 const toe=box(-2.27,-.47,-2.22,-1.82);
 if(!sample(toe,(x,z)=>{const t=g(x,z);return dry(t)&&Math.abs(t.y-datum)<=J6.maxStep-J6.rise+eps;}))return fail('approche basse');
 function flight(prefix:'low'|'high',count:number,c:number,start:number,dir:1|-1,base:number,first:string,last:string){
  for(let i=0;i<count;i++){
   const id=prefix+':'+(i+1),a=start+dir*i*J6.going,b=start+dir*(i+1)*J6.going,z0=Math.min(a,b),z1=Math.max(a,b),y=base+(i+1)*J6.rise,bottom=y-.10;
   const clear=box(c-.9,c+.9,z0,z1),solid=box(c-1,c+1,z0,z1);
   if(!terrainBelow(solid,bottom))return false;
   surface(id,clear,y);volume(id,solid,bottom,y);
   rail(id+'-rail-l',box(c-1,c-.9,z0,z1),y);rail(id+'-rail-r',box(c+.9,c+1,z0,z1),y);
   const feetHere=prefix==='low'?[0,4]:[0,4,8];
   if(feetHere.includes(i))for(const x of [c-.85,c+.85])if(!foot(id+'-foot:'+x,id,x,(z0+z1)/2,bottom,.09))return false;
   portal(i===0?first:prefix+':'+i,id,'z',dir,a,c-.9,c+.9,base+i*J6.rise,y);
  }
  portal(prefix+':'+count,last,'z',dir,start+dir*count*J6.going,c-.9,c+.9,base+count*J6.rise,base+count*J6.rise);
  return true;
 }
 if(!flight('low',10,J6Wide.lowCenter,J6Wide.lowEntry,-1,datum,'ground','landing:low'))return fail('volée basse/appui'+(footWhy?': '+footWhy:''));
 portal('landing:low','landing:high','x',1,-.36,-7.72,-5.52,landingY,landingY);
 if(!flight('high',11,J6Wide.highCenter,J6Wide.highStart,1,landingY,'landing:high','deck'))return fail('volée haute/appui'+(footWhy?': '+footWhy:''));
 if(!seat('low:10','landing:low-slab')||!seat('high:11','deck-slab'))return fail('assise haute/intermédiaire');
 // Distinct real volumes. Contact interfaces allowed, positive overlap forbidden.
 for(let i=0;i<volumes.length;i++)for(let j=i+1;j<volumes.length;j++)if(overlap(volumes[i],volumes[j]))return fail('interpénétration '+volumes[i].id+'/'+volumes[j].id);
 const reservations=[box(-2.09,2.09,-1.79,1.79),box(-2.86,2.14,-8.11,-1.21),
  box(-3.29,-1.08,-2.11,-1.53),box(-3.29,.29,-1.99,-1.41),box(-2.79,2.79,-.29,.29),box(-.29,.29,-1.99,2.49)];
 if(!reservations.every(b=>sample(b,(x,z)=>dry(g(x,z)))))return fail('réserve sèche');
 const reserves=reservations.map((bounds,i)=>({id:'reserve:'+i,bounds,yMin:datum-.027,yMax:datum+J6Wide.requiredHeadroom}));
 if(obstacles.some(o=>volumes.some(v=>overlap(v,o))||reserves.some(v=>overlap(v,o))))return fail('obstacle/protection');
 return {ok:true,plan:freeze({mode,stacks,pose:{x:pose.x,z:pose.z,a:pose.a},datum,top,feet,surfaces,volumes,portals,seats,reservations})};
}
export function validateMezzanineFoundation(p:FoundationPlan,terrain:Terrain,mode:FoundationMode=p?.mode,obstacles:readonly Volume[]=[]){
 if(!p||!p.pose)return false;const r=planMezzanineFoundation(p.pose,terrain,mode,obstacles);return r.ok&&JSON.stringify(r.plan)===JSON.stringify(p);
}
export function surfaceHeightFoundation(p:FoundationPlan,w:Walker,terrain:Terrain):number|undefined{
 if(!finite(w.x,w.z))return undefined;
 if(w.surfaceId==='ground'){const t=terrain(w.x,w.z);return t.dry&&finite(t.y)?t.y:undefined;}
 const q=localPoint(p.pose,w.x,w.z),s=p.surfaces.find(t=>t.id===w.surfaceId);if(!s)return undefined;
 const b=s.bounds;return q.x>=b.xMin-eps&&q.x<=b.xMax+eps&&q.z>=b.zMin-eps&&q.z<=b.zMax+eps?s.y:undefined;
}



/** Authentic measured rail-band envelope constants, used for study only. This is not a
 * collision radius change, animation controller or guarantee of arbitrary edge walking.
 * Flight width uses exact rail faces; turn is an analytic radius sweep on the actual
 * full transverse path at H1.50, against above-floor solids. */
export function measureRailClearanceFoundation(p:FoundationPlan,flightOffset=0){
 let flightMinHalfClearance=Infinity,turnMinRadius=Infinity;
 for(const t of p.surfaces.filter(s=>s.id.startsWith('low:')||s.id.startsWith('high:'))){
  const c=(t.bounds.xMin+t.bounds.xMax)/2,l=p.volumes.find(v=>v.id===t.id+'-rail-l'),r=p.volumes.find(v=>v.id===t.id+'-rail-r');
  if(!l||!r)return {ok:false,flightMinHalfClearance:0,flightMargin:0,centerOffsetAllowance:0,turnMinRadius:0,turnMargin:0};
  flightMinHalfClearance=Math.min(flightMinHalfClearance,c-l.bounds.xMax,r.bounds.xMin-c);
 }
 const y=p.datum+J6Wide.landingHeight,z=J6Wide.turnZ;
 for(const v of p.volumes){
  if(v.yMax<=y+eps||v.yMin>y+1.01+eps)continue;
  const dx=Math.max(v.bounds.xMin-J6Wide.highCenter,J6Wide.lowCenter-v.bounds.xMax,0),dz=Math.max(v.bounds.zMin-z,z-v.bounds.zMax,0);
  turnMinRadius=Math.min(turnMinRadius,Math.hypot(dx,dz));
 }
 const flightMargin=flightMinHalfClearance-J6Wide.toolHalf,centerOffsetAllowance=flightMargin-J6Wide.visualMargin,turnMargin=turnMinRadius-J6Wide.turnRadius;
 return {ok:finite(flightOffset,flightMinHalfClearance,turnMinRadius)&&Math.abs(flightOffset)<=centerOffsetAllowance+eps&&turnMargin>=J6Wide.visualMargin-eps,flightMinHalfClearance,flightMargin,centerOffsetAllowance,turnMinRadius,turnMargin};
}

export type FoundationCrossing={id:string;from:string;to:string;axis:'x'|'z';x:number;z:number;fromY:number;toY:number};
export type FoundationSample=Walker&{y:number};
export type FoundationWalkResult={walker:Walker;blocked:boolean;why?:string;samples:FoundationSample[];crossings:FoundationCrossing[]};
type Point={x:number;z:number};
const other=(axis:'x'|'z')=>axis==='x'?'z':'x';
const tread=(id:string)=>id.startsWith('low:')||id.startsWith('high:');
const span=(p:UPortal,v:Point)=>v[other(p.axis)]>=p.spanMin+J6.radius-eps&&v[other(p.axis)]<=p.spanMax-J6.radius+eps;
function diskOverlaps(p:Point,b:Bounds){return Math.hypot(Math.max(b.xMin-p.x,0,p.x-b.xMax),Math.max(b.zMin-p.z,0,p.z-b.zMax))<=J6.radius+eps;}
/** Separate U study walker. All transitions are explicit oriented seams, including the transverse landing seam. */
export function advanceMezzanineFoundation(p:FoundationPlan,w:Walker,dx:number,dz:number,terrain:Terrain,obstacles:readonly Volume[]=[]):FoundationWalkResult{
 let walker:Walker={x:w.x,z:w.z,surfaceId:w.surfaceId};const samples:FoundationSample[]=[],crossings:FoundationCrossing[]=[];
 const stop=(why:string):FoundationWalkResult=>({walker,blocked:true,why,samples,crossings});
 if('y' in w||!finite(w.x,w.z,dx,dz)||!validateMezzanineFoundation(p,terrain))return stop('état/plan invalide');
 if(obstacles.some(v=>!finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)||v.bounds.xMin>=v.bounds.xMax||v.bounds.zMin>=v.bounds.zMax||v.yMin>=v.yMax||p.volumes.some(q=>q.id===v.id)))return stop('obstacle invalide');
 let local=localPoint(p.pose,w.x,w.z),y=surfaceHeightFoundation(p,w,terrain);
 if(y===undefined)return stop('surface invalide');
 const solids=[...p.volumes,...obstacles];
 function contacts(id:string,a:Point,b:Point,y0:number,y1:number){
  const allow=new Set<string>(),q=p.portals.find(q=>q.from===id);
  if(q&&tread(q.to)&&span(q,a)&&span(q,b)&&q.direction*(a[q.axis]-q.at)<=eps&&q.direction*(b[q.axis]-q.at)<=eps&&q.toY-y0<=J6.maxStep+eps&&q.toY-y1<=J6.maxStep+eps&&q.toY>=Math.max(y0,y1)-eps)allow.add(q.to);
  return allow;
 }
 const hit=sweepLevelVolumes(local,local,y,y,solids,contacts(walker.surfaceId,local,local,y,y));if(hit)return stop('départ obstrué '+hit.id);
 const push=(v:Point,h:number,id:string)=>{walker={...worldPoint(p.pose,v.x,v.z),surfaceId:id};local=v;y=h;samples.push({...walker,y:h});};
 const heightAt=(v:Point,id:string)=>surfaceHeightFoundation(p,{...worldPoint(p.pose,v.x,v.z),surfaceId:id},terrain);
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
export function groundRouteClearanceFoundation(p:FoundationPlan,points:readonly Walker[],terrain:Terrain){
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
 return {ok:minHeadroom>=J6Wide.requiredHeadroom-eps,minHeadroom,groundMin,groundMax};
}
export function canRemoveMezzanineFoundationPart(p:FoundationPlan,part:string,w:Walker,terrain:Terrain):{ok:boolean;why?:string}{
 const fail=(why:string)=>({ok:false,why});
 if(advanceMezzanineFoundation(p,w,0,0,terrain).blocked)return fail('état/plan invalide');
 if(p.feet.some(f=>f.id===part)||p.stacks.some(s=>s.parts.some(v=>v.id===part)))return fail('appui dépendant');
 if(part==='deck'||part==='landing')return fail('assise dépendante');
 if(part!=='stair')return fail('pièce invalide');
 if(w.surfaceId!=='ground')return fail('dernier accès / occupation');
 const a=localPoint(p.pose,w.x,w.z);
 if(p.volumes.some(v=>!v.id.startsWith('deck-')&&diskOverlaps(a,v.bounds)))return fail('occupation dessous escalier/palier');
 return {ok:true};
}

