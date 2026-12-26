/** J6 real-terrain certification of wide U with modular foundations; A/B oracle unchanged.
 * All XZ boxes local; heights absolute. No visible geometry or gameplay integration. */
import {J6,sweepLevelVolumes,worldPoint,localPoint,type Pose,type Bounds,type Terrain,type Surface,type Volume,type Foot,type Walker} from './construction-mezzanine.ts';
import {J6Wide} from './construction-mezzanine-u-wide.ts';
import {planFoundationStack,type FoundationStack} from './construction-foundation-stack.ts';
export type FoundationMode='fixed'|'toe';
export type UPortal={id:string;from:string;to:string;axis:'x'|'z';direction:1|-1;at:number;spanMin:number;spanMax:number;fromY:number;toY:number};
export type USeat={id:string;dependent:string;support:string;z:number;xMin:number;xMax:number;yMin:number;yMax:number};
export type RawTerrainPlan={mode:FoundationMode;stacks:FoundationStack[];pose:Pose;datum:number;top:number;feet:Foot[];surfaces:Surface[];volumes:Volume[];portals:UPortal[];seats:USeat[];reservations:Bounds[]};
type Result={ok:true;plan:RawTerrainPlan;why?:never}|{ok:false;why:string};
const eps=1e-8,box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
const finite=(...v:number[])=>v.every(Number.isFinite);
function sample(b:Bounds,fn:(x:number,z:number)=>boolean,step:number=J6.sample){
 const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/step)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/step));
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
}
function overlap(a:Volume,b:Volume){return Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>eps&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>eps&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>eps;}
function freeze<T>(v:T):T{if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
function assembleTerrainPlan(pose:Pose,terrain:Terrain,mode:FoundationMode,obstacles:readonly Volume[]=[]):Result{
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
 const terrainBelow=(b:Bounds,ceiling:number)=>sample(b,(x,z)=>{const t=g(x,z);return dry(t)&&t.y<ceiling-eps;},.025);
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
 if(!terrainBelow(deck,under))return fail('terrain sous dalle');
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
export function surfaceHeightTerrain(p:RawTerrainPlan,w:Walker,terrain:Terrain):number|undefined{
 if(!finite(w.x,w.z))return undefined;
 if(w.surfaceId==='ground'){const t=terrain(w.x,w.z);return t.dry&&finite(t.y)?t.y:undefined;}
 const q=localPoint(p.pose,w.x,w.z),s=p.surfaces.find(t=>t.id===w.surfaceId);if(!s)return undefined;
 const b=s.bounds;return q.x>=b.xMin-eps&&q.x<=b.xMax+eps&&q.z>=b.zMin-eps&&q.z<=b.zMax+eps?s.y:undefined;
}



/** Authentic measured rail-band envelope constants, used for study only. This is not a
 * collision radius change, animation controller or guarantee of arbitrary edge walking.
 * Flight width uses exact rail faces; turn is an analytic radius sweep on the actual
 * full transverse path at H1.50, against above-floor solids. */
export function measureRailClearanceTerrain(p:RawTerrainPlan,flightOffset=0){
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

export type TerrainCrossing={id:string;from:string;to:string;axis:'x'|'z';x:number;z:number;fromY:number;toY:number};
export type TerrainSample=Walker&{y:number};
export type TerrainWalkResult={walker:Walker;blocked:boolean;why?:string;samples:TerrainSample[];crossings:TerrainCrossing[]};
type Point={x:number;z:number};
const other=(axis:'x'|'z')=>axis==='x'?'z':'x';
const tread=(id:string)=>id.startsWith('low:')||id.startsWith('high:');
const span=(p:UPortal,v:Point)=>v[other(p.axis)]>=p.spanMin+J6.radius-eps&&v[other(p.axis)]<=p.spanMax-J6.radius+eps;
function diskOverlaps(p:Point,b:Bounds){return Math.hypot(Math.max(b.xMin-p.x,0,p.x-b.xMax),Math.max(b.zMin-p.z,0,p.z-b.zMax))<=J6.radius+eps;}
/** Separate U study walker. All transitions are explicit oriented seams, including the transverse landing seam. */
function advanceCertifiedRaw(p:RawTerrainPlan,w:Walker,dx:number,dz:number,terrain:Terrain,obstacles:readonly Volume[]=[],margin=false):TerrainWalkResult{
 let walker:Walker={x:w.x,z:w.z,surfaceId:w.surfaceId};const samples:TerrainSample[]=[],crossings:TerrainCrossing[]=[];
 const stop=(why:string):TerrainWalkResult=>({walker,blocked:true,why,samples,crossings});
 if('y' in w||!finite(w.x,w.z,dx,dz))return stop('état/plan invalide');
 if(obstacles.some(v=>!finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)||v.bounds.xMin>=v.bounds.xMax||v.bounds.zMin>=v.bounds.zMax||v.yMin>=v.yMax||p.volumes.some(q=>q.id===v.id)))return stop('obstacle invalide');
 let local=localPoint(p.pose,w.x,w.z),y=surfaceHeightTerrain(p,w,terrain);
 if(y===undefined)return stop('surface invalide');
 const solids=[...p.volumes,...obstacles];
 const sweep=(a:Point,b:Point,y0:number,y1:number,allow:ReadonlySet<string>)=>sweepLevelVolumes(a,b,y0,y1,solids,allow)??(margin?sweepLevelVolumes(a,b,y0+.05,y1+.05,solids,allow):undefined);
 function contacts(id:string,a:Point,b:Point,y0:number,y1:number){
  const allow=new Set<string>(),q=p.portals.find(q=>q.from===id);
  if(q&&tread(q.to)&&span(q,a)&&span(q,b)&&q.direction*(a[q.axis]-q.at)<=eps&&q.direction*(b[q.axis]-q.at)<=eps&&q.toY-y0<=J6.maxStep+eps&&q.toY-y1<=J6.maxStep+eps&&q.toY>=Math.max(y0,y1)-eps)allow.add(q.to);
  return allow;
 }
 const hit=sweep(local,local,y,y,contacts(walker.surfaceId,local,local,y,y));if(hit)return stop('départ obstrué '+hit.id);
 const push=(v:Point,h:number,id:string)=>{walker={...worldPoint(p.pose,v.x,v.z),surfaceId:id};local=v;y=h;samples.push({...walker,y:h});};
 const heightAt=(v:Point,id:string)=>surfaceHeightTerrain(p,{...worldPoint(p.pose,v.x,v.z),surfaceId:id},terrain);
 function segment(end:Point):string|undefined{
  const h=heightAt(end,walker.surfaceId);if(h===undefined||y===undefined)return 'hors surface';
  if(Math.abs(h-y)>J6.maxStep+eps)return 'marche terrain';
  const e=sweep(local,end,y,h,contacts(walker.surfaceId,local,end,y,h));if(e)return 'contact '+e.id;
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
  const e=sweep(seam,seam,fromY,h,exempt);if(e)return 'contact portail '+e.id;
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
export function groundRouteClearanceTerrain(p:RawTerrainPlan,points:readonly Walker[],terrain:Terrain,obstacles:readonly Volume[]=[]){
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
  for(const v of [...p.volumes,...obstacles]){
   if(!diskOverlaps(q,v.bounds)||v.yMax<=highest+eps)continue;
   minHeadroom=Math.min(minHeadroom,v.yMin-highest);
  }
 }
 return {ok:minHeadroom>=J6Wide.requiredHeadroom-eps,minHeadroom,groundMin,groundMax};
}
export function canRemoveMezzanineTerrainPart(p:TerrainPlan,part:string,w:Walker,terrain:Terrain):{ok:boolean;why?:string}{
 const fail=(why:string)=>({ok:false,why});
 if(advanceMezzanineTerrain(p,w,0,0,terrain).blocked)return fail('état/plan invalide');
 if(p.feet.some(f=>f.id===part)||p.stacks.some(s=>s.parts.some(v=>v.id===part)))return fail('appui dépendant');
 if(part==='deck'||part==='landing')return fail('assise dépendante');
 if(part!=='stair')return fail('pièce invalide');
 if(w.surfaceId!=='ground')return fail('dernier accès / occupation');
 const a=localPoint(p.pose,w.x,w.z);
 if(p.volumes.some(v=>!v.id.startsWith('deck-')&&diskOverlaps(a,v.bounds)))return fail('occupation dessous escalier/palier');
 return {ok:true};
}


export type TerrainCertificate={upCrossings:number;downCrossings:number;probeCount:number;minHeadroom:number;clearance:{x:ReturnType<typeof groundRouteClearanceTerrain>;z:ReturnType<typeof groundRouteClearanceTerrain>;approach:ReturnType<typeof groundRouteClearanceTerrain>}};
export type TerrainPlan=RawTerrainPlan&{certificate:TerrainCertificate};
type CertifiedResult={ok:true;plan:TerrainPlan;why?:never}|{ok:false;why:string};
/** Certify the same full route, with +.05 margin sweep for each actual segment and
 * max sampled ground across each ground probe disk. No recursive validation. */
function certify(p:RawTerrainPlan,terrain:Terrain,obstacles:readonly Volume[]):{ok:true;certificate:TerrainCertificate}|{ok:false;why:string}{
 const fail=(why:string)=>({ok:false as const,why});
 const make=(x:number,z:number):Walker=>({...worldPoint(p.pose,x,z),surfaceId:'ground'});
 function chain(start:Walker,targets:number[][]){
  let w=start;const samples:TerrainSample[]=[],crossings:TerrainCrossing[]=[];
  for(const [x,z] of targets){
   const end=worldPoint(p.pose,x,z),r=advanceCertifiedRaw(p,w,end.x-w.x,end.z-w.z,terrain,obstacles,true);
   if(r.blocked)return {ok:false as const,why:r.why};
   let prev={...w,y:surfaceHeightTerrain(p,w,terrain)!};
   for(const q of r.samples){
    if(Math.hypot(q.x-prev.x,q.z-prev.z)>J6.maxSubstep+1e-7||Math.abs(q.y-prev.y)>J6.maxStep+1e-7)return {ok:false as const,why:'garde probe'};
    if(tread(q.surfaceId)){
     const c=q.surfaceId.startsWith('low:')?J6Wide.lowCenter:J6Wide.highCenter;
     if(Math.abs(localPoint(p.pose,q.x,q.z).x-c)>1e-7)return {ok:false as const,why:'trajet non centré'};
    }
    prev=q;
   }
   samples.push(...r.samples);crossings.push(...r.crossings);w=r.walker;
  }
  return {ok:true as const,w,samples,crossings};
 }
 const x0=make(-2.5,0),z0=make(-3,-1.7),l0=make(-3,-1.82);
 const x=chain(x0,[[2.5,0]]);if(!x.ok)return fail('trajet X '+x.why);
 const z=chain(z0,[[0,-1.7],[0,2.2]]);if(!z.ok)return fail('trajet Z '+z.why);
 const l=chain(l0,[[-1.37,-1.82]]);if(!l.ok)return fail('trajet approche '+l.why);
 if([x,z,l].some(q=>q.w.surfaceId!=='ground'||q.crossings.length!==0))return fail('transition sol incohérente');
 const cx=groundRouteClearanceTerrain(p,[x0,...x.samples],terrain,obstacles),cz=groundRouteClearanceTerrain(p,[z0,...z.samples],terrain,obstacles),cl=groundRouteClearanceTerrain(p,[l0,...l.samples],terrain,obstacles);
 if(!cx.ok||!cz.ok||!cl.ok)return fail('clair sous corps');
 const up=chain(l.w,[[-1.37,-6.62],[.65,-6.62],[.65,.1]]);if(!up.ok)return fail('trajet montée '+up.why);
 const down=chain(up.w,[[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);if(!down.ok)return fail('trajet descente '+down.why);
 if(up.w.surfaceId!=='deck'||down.w.surfaceId!=='ground'||up.crossings.length!==24||down.crossings.length!==24||up.crossings.some((q,i)=>q.to!==p.portals[i].to)||down.crossings.some((q,i)=>q.to!==p.portals[23-i].from))return fail('séquence portails');
 return {ok:true,certificate:{upCrossings:24,downCrossings:24,probeCount:x.samples.length+z.samples.length+l.samples.length+up.samples.length+down.samples.length,minHeadroom:Math.min(cx.minHeadroom,cz.minHeadroom,cl.minHeadroom),clearance:{x:cx,z:cz,approach:cl}}};
}
export function planMezzanineTerrain(pose:Pose,terrain:Terrain,mode:FoundationMode,obstacles:readonly Volume[]=[]):CertifiedResult{
 const r=assembleTerrainPlan(pose,terrain,mode,obstacles);if(!r.ok)return r;
 if(!measureRailClearanceTerrain(r.plan).ok)return {ok:false,why:'marge rails'};
 const c=certify(r.plan,terrain,obstacles);if(!c.ok)return c;
 return {ok:true,plan:freeze({...r.plan,certificate:c.certificate})};
}
function samePlanValue(a:unknown,b:unknown):boolean{
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const aa=a as Record<string,unknown>,bb=b as Record<string,unknown>,keys=Object.keys(aa),other=Object.keys(bb);
 return keys.length===other.length&&keys.every((k,i)=>k===other[i]&&samePlanValue(aa[k],bb[k]));
}
export function validateMezzanineTerrain(p:TerrainPlan,terrain:Terrain,mode:FoundationMode=p?.mode,obstacles:readonly Volume[]=[]){
 if(!p||!p.pose)return false;const r=planMezzanineTerrain(p.pose,terrain,mode,obstacles);return r.ok&&samePlanValue(r.plan,p);
}
/** Public analytic movement uses the historical body, not the optional design-margin
 * certificate's extra .05. No free passage is inferred outside a certified route. */
export function advanceMezzanineTerrain(p:TerrainPlan,w:Walker,dx:number,dz:number,terrain:Terrain,obstacles:readonly Volume[]=[]):TerrainWalkResult{
 if(!validateMezzanineTerrain(p,terrain)&&(!obstacles.length||!validateMezzanineTerrain(p,terrain,p.mode,obstacles)))return {walker:{x:w.x,z:w.z,surfaceId:w.surfaceId},blocked:true,why:'plan invalide',samples:[],crossings:[]};
 return advanceCertifiedRaw(p,w,dx,dz,terrain,obstacles,false);
}
