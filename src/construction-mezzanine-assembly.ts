/** LAB P0c assembly. Actual member-only volume derivation; no full C planner,
 * world placement, save, price, visible mesh or production integration. */
import {J6,sweepLevelVolumes,worldPoint,localPoint,type Pose,type Bounds,type Terrain,type Surface,type Volume,type Foot,type Walker} from './construction-mezzanine.ts';
import {J6Wide} from './construction-mezzanine-u-wide.ts';
import {planFoundationStack,type FoundationStack} from './construction-foundation-stack.ts';
import {surfaceHeightTerrain,groundRouteClearanceTerrain,measureRailClearanceTerrain,type RawTerrainPlan,type UPortal,type USeat,type TerrainWalkResult,type TerrainSample,type TerrainCrossing,type TerrainCertificate} from './construction-mezzanine-terrain.ts';
import {createAutonomousDatum,deriveAutonomousGeometry,type AutonomousDatum,type AutonomousOptions,type RouteSweep} from './construction-mezzanine-autonomous.ts';
export type Member='D'|'L'|'B'|'H';
export type AssemblyOptions=AutonomousOptions;
export type AssemblyRoute={id:string;samples:TerrainSample[];crossings:TerrainCrossing[];sweeps:RouteSweep[];clearance?:ReturnType<typeof groundRouteClearanceTerrain>};
export type AssemblyPlan=Omit<RawTerrainPlan,'reservations'>&{reference:AutonomousDatum;members:Member[];perimeter:'left'|'right'|null;routes:AssemblyRoute[];fullCertificate?:TerrainCertificate};
type Base=Omit<AssemblyPlan,'routes'|'fullCertificate'>;
export type AssemblyFailure={cause:'authority'|'datum'|'dependency'|'terrain'|'foot'|'collision'|'route'|'protected'|'access'|'legacy-volume'|'legacy-route';why:string;point?:{x:number;z:number};obstructionId?:string;memberId?:string;routeId?:string;referenceId?:string;segment?:{from:{x:number;z:number};to:{x:number;z:number}}};
export type AssemblyFailureSink=(failure:AssemblyFailure)=>void;
type AssemblyFailureDetail=Omit<AssemblyFailure,'cause'|'why'>;
type Result<T>={ok:true;why?:never}&T|{ok:false;why:string};
const eps=1e-8,box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
const finite=(...v:number[])=>v.every(Number.isFinite),dry=(g:{y:number;dry:boolean})=>g.dry===true&&finite(g.y);
const fail=(why:string)=>({ok:false as const,why});
const ORDER=['D','L','B','H'] as const;
function freeze<T>(v:T):T{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
function same(a:unknown,b:unknown):boolean{if(Object.is(a,b))return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const aa=a as Record<string,unknown>,bb=b as Record<string,unknown>,keys=Object.keys(aa),other=Object.keys(bb);return keys.length===other.length&&keys.every((k,i)=>k===other[i]&&same(aa[k],bb[k]));}
function sample(b:Bounds,fn:(x:number,z:number)=>boolean,step:number=J6.sample){const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/step)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/step));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;return true;}
const overlap=(a:Volume,b:Volume)=>Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>eps&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>eps&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>eps;
const validObstacles=(o:readonly Volume[])=>new Set(o.map(v=>v.id)).size===o.length&&o.every(v=>typeof v.id==='string'&&v.id.length>0&&finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)&&v.bounds.xMin<v.bounds.xMax&&v.bounds.zMin<v.bounds.zMax&&v.yMin<v.yMax);
const adapt=(p:Base):RawTerrainPlan=>({mode:p.mode,pose:p.pose,datum:p.datum,top:p.top,feet:p.feet,stacks:p.stacks,surfaces:p.surfaces,volumes:p.volumes,portals:p.portals,seats:p.seats,reservations:[]});
function derive(reference:AutonomousDatum,requested:readonly Member[],terrain:Terrain,options:AssemblyOptions,observe?:AssemblyFailureSink):Result<{base:Base}>{
 const deny=(cause:AssemblyFailure['cause'],why:string,detail?:AssemblyFailureDetail)=>{observe?.({cause,why,...detail});return fail(why);};
 if(!reference||!Array.isArray(requested)||requested.length>4||requested.some(k=>!ORDER.includes(k))||new Set(requested).size!==requested.length)return fail('membres invalides');
 const r=createAutonomousDatum(reference.id,reference.pose,reference.mode,terrain);if(!r.ok||!same(r.reference,reference))return fail('datum invalide');
 const members=ORDER.filter(k=>requested.includes(k)),has=(k:Member)=>members.includes(k);if(has('B')&&!has('L')||has('H')&&(!has('D')||!has('L')))return fail('dépendance absente');
 if((has('L')||options.perimeter!==undefined)&&options.perimeter!=='left'&&options.perimeter!=='right')return fail('périmètre explicite');
 const {pose,datum,mode}=reference,obstacles=options.obstacles??[];if(!validObstacles(obstacles))return fail('obstacle invalide');
 const feet:Foot[]=[],stacks:FoundationStack[]=[],surfaces:Surface[]=[],volumes:Volume[]=[],portals:UPortal[]=[],seats:USeat[]=[],landingPortals:UPortal[]=[];
 const volume=(id:string,bounds:Bounds,yMin:number,yMax:number)=>volumes.push({id,bounds,yMin,yMax});
 const rail=(id:string,b:Bounds,y:number)=>volume(id,b,y,y+J6.railHeight);
 const g=(x:number,z:number)=>{const q=worldPoint(pose,x,z);return terrain(q.x,q.z);};
 const permitted=(x:number,z:number)=>{const q=worldPoint(pose,x,z);return !options.permitted||options.permitted(q.x,q.z);};
 let failedDetail:AssemblyFailureDetail|undefined,failedCause:AssemblyFailure['cause']='terrain';
 const terrainBelow=(b:Bounds,ceiling:number)=>sample(b,(x,z)=>{const t=g(x,z),ok=dry(t)&&t.y<ceiling-eps&&permitted(x,z);if(!ok&&observe)failedDetail={point:worldPoint(pose,x,z)};return ok;},.025);
 for(const kind of ['D','L'] as const)if(has(kind)){
  const d=deriveAutonomousGeometry(reference,kind,terrain,{perimeter:kind==='L'?options.perimeter:undefined,permitted:options.permitted},observe);if(!d.ok)return d;const p=d.raw;
  feet.push(...p.feet);stacks.push(...p.stacks);surfaces.push(...p.surfaces);volumes.push(...p.volumes.filter(v=>!(has('B')&&v.id==='landing-low-cap')&&!(has('H')&&(v.id==='landing-high-cap'||v.id==='deck-front-cap'))));landingPortals.push(...p.portals);
 }
 let footWhy='';const foot=(id:string,owner:string,x:number,z:number,socketY:number)=>{const r=planFoundationStack({id,owner,pose,x,z,socketY,family:'P18'},terrain,obstacles);if(!r.ok){footWhy=r.why;failedCause='foot';if(observe)failedDetail={point:worldPoint(pose,x,z),memberId:id};return false;}const f=r.stack;feet.push({id,owner,x,z,bounds:f.bounds,socketY,tipY:f.tipY,embedMin:f.embedMin,embedMax:f.embedMax});stacks.push(f);volumes.push(...f.parts);return true;};
 const portal=(from:string,to:string,axis:'x'|'z',direction:1|-1,at:number,spanMin:number,spanMax:number,fromY:number,toY:number)=>portals.push({id:'seam:'+from+'/'+to,from,to,axis,direction,at,spanMin,spanMax,fromY,toY});
 const seat=(dependent:string,support:string)=>{const a=volumes.find(v=>v.id===dependent),b=volumes.find(v=>v.id===support);if(!a||!b)return false;const z=Math.abs(a.bounds.zMax-b.bounds.zMin)<eps?a.bounds.zMax:Math.abs(a.bounds.zMin-b.bounds.zMax)<eps?a.bounds.zMin:NaN;const s:USeat={id:'seat:'+dependent+'/'+support,dependent,support,z,xMin:Math.max(a.bounds.xMin,b.bounds.xMin),xMax:Math.min(a.bounds.xMax,b.bounds.xMax),yMin:Math.max(a.yMin,b.yMin),yMax:Math.min(a.yMax,b.yMax)};if(!finite(s.z)||s.xMax-s.xMin<2.0-eps||s.yMax-s.yMin<.10-eps)return false;seats.push(s);return true;};
 function flight(prefix:'low'|'high',count:number,c:number,start:number,dir:1|-1,base:number,first:string,last:string){
  for(let i=0;i<count;i++){
   const id=prefix+':'+(i+1),a=start+dir*i*J6.going,b=start+dir*(i+1)*J6.going,z0=Math.min(a,b),z1=Math.max(a,b),y=base+(i+1)*J6.rise,bottom=y-.10;
   const clear=box(c-.9,c+.9,z0,z1),solid=box(c-1,c+1,z0,z1);if(!terrainBelow(solid,bottom))return false;surfaces.push({id,bounds:clear,y});volume(id,solid,bottom,y);rail(id+'-rail-l',box(c-1,c-.9,z0,z1),y);rail(id+'-rail-r',box(c+.9,c+1,z0,z1),y);
   const feetHere=prefix==='low'?[0,4]:[0,4,8];if(feetHere.includes(i))for(const x of [c-.85,c+.85])if(!foot(id+'-foot:'+x,id,x,(z0+z1)/2,bottom))return false;
   portal(i===0?first:prefix+':'+i,id,'z',dir,a,c-.9,c+.9,base+i*J6.rise,y);
  }portal(prefix+':'+count,last,'z',dir,start+dir*count*J6.going,c-.9,c+.9,base+count*J6.rise,base+count*J6.rise);return true;
 }
 if(has('B')){const toe=box(-2.27,-.47,-2.22,-1.82);if(!sample(toe,(x,z)=>{const t=g(x,z),ok=dry(t)&&Math.abs(t.y-datum)<=J6.maxStep-J6.rise+eps&&permitted(x,z);if(!ok&&observe)failedDetail={point:worldPoint(pose,x,z)};return ok;}))return deny('route','approche basse',{...failedDetail,routeId:'approach'});if(!flight('low',10,J6Wide.lowCenter,J6Wide.lowEntry,-1,datum,'ground','landing:low'))return deny(failedCause,'volée basse '+footWhy,failedDetail);if(!seat('low:10','landing:low-slab'))return fail('assise basse');}
 portals.push(...landingPortals);
 if(has('H')){if(!flight('high',11,J6Wide.highCenter,J6Wide.highStart,1,datum+1.50,'landing:high','deck'))return deny(failedCause,'volée haute '+footWhy,failedDetail);if(!seat('high:11','deck-slab'))return fail('assise haute');}
 for(let i=0;i<volumes.length;i++)for(let j=i+1;j<volumes.length;j++)if(overlap(volumes[i],volumes[j]))return fail('interpénétration '+volumes[i].id+'/'+volumes[j].id);
 for(const o of obstacles){const v=volumes.find(v=>v.id===o.id||overlap(v,o));if(v)return deny('collision','obstacle réel',{obstructionId:o.id,memberId:v.id});}
 const ids=new Set(surfaces.map(v=>v.id));if(ids.size!==surfaces.length||portals.some(v=>v.from!=='ground'&&!ids.has(v.from)||!ids.has(v.to)))return fail('portail incohérent');
 return {ok:true,base:{reference:structuredClone(reference),mode,pose:{...pose},datum,top:datum+3.15,members,perimeter:has('L')?options.perimeter!:null,feet,stacks,surfaces,volumes,portals,seats}};
}
type Point={x:number;z:number};
const other=(axis:'x'|'z')=>axis==='x'?'z':'x';
const tread=(id:string)=>id.startsWith('low:')||id.startsWith('high:');
const span=(p:UPortal,v:Point)=>v[other(p.axis)]>=p.spanMin+J6.radius-eps&&v[other(p.axis)]<=p.spanMax-J6.radius+eps;
function diskOverlaps(p:Point,b:Bounds){return Math.hypot(Math.max(b.xMin-p.x,0,p.x-b.xMax),Math.max(b.zMin-p.z,0,p.z-b.zMax))<=J6.radius+eps;}
/** Separate U study walker. All transitions are explicit oriented seams, including the transverse landing seam. */
function walk(p:RawTerrainPlan,w:Walker,dx:number,dz:number,terrain:Terrain,obstacles:readonly Volume[]=[],margin=false,failed?:(detail:AssemblyFailureDetail)=>void):TerrainWalkResult{
 let walker:Walker={x:w.x,z:w.z,surfaceId:w.surfaceId};const samples:TerrainSample[]=[],crossings:TerrainCrossing[]=[];
 const stop=(why:string):TerrainWalkResult=>({walker,blocked:true,why,samples,crossings});
 if('y' in w||!finite(w.x,w.z,dx,dz))return stop('état/plan invalide');
 if(obstacles.some(v=>!finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)||v.bounds.xMin>=v.bounds.xMax||v.bounds.zMin>=v.bounds.zMax||v.yMin>=v.yMax||p.volumes.some(q=>q.id===v.id)))return stop('obstacle invalide');
 let local=localPoint(p.pose,w.x,w.z),y=surfaceHeightTerrain(p,w,terrain);
 if(y===undefined){failed?.({point:{x:w.x,z:w.z}});return stop('surface invalide');}
 const solids=[...p.volumes,...obstacles];
 const sweep=(a:Point,b:Point,y0:number,y1:number,allow:ReadonlySet<string>)=>sweepLevelVolumes(a,b,y0,y1,solids,allow)??(margin?sweepLevelVolumes(a,b,y0+.05,y1+.05,solids,allow):undefined);
 function contacts(id:string,a:Point,b:Point,y0:number,y1:number){
  const allow=new Set<string>(),q=p.portals.find(q=>q.from===id);
  if(q&&tread(q.to)&&span(q,a)&&span(q,b)&&q.direction*(a[q.axis]-q.at)<=eps&&q.direction*(b[q.axis]-q.at)<=eps&&q.toY-y0<=J6.maxStep+eps&&q.toY-y1<=J6.maxStep+eps&&q.toY>=Math.max(y0,y1)-eps)allow.add(q.to);
  return allow;
 }
 const hit=sweep(local,local,y,y,contacts(walker.surfaceId,local,local,y,y));if(hit){failed?.({point:{x:w.x,z:w.z},obstructionId:hit.id});return stop('départ obstrué '+hit.id);}
 const push=(v:Point,h:number,id:string)=>{walker={...worldPoint(p.pose,v.x,v.z),surfaceId:id};local=v;y=h;samples.push({...walker,y:h});};
 const heightAt=(v:Point,id:string)=>surfaceHeightTerrain(p,{...worldPoint(p.pose,v.x,v.z),surfaceId:id},terrain);
 function segment(end:Point):string|undefined{
  const h=heightAt(end,walker.surfaceId);if(h===undefined||y===undefined){failed?.({point:worldPoint(p.pose,end.x,end.z)});return 'hors surface';}
  if(Math.abs(h-y)>J6.maxStep+eps){failed?.({point:worldPoint(p.pose,end.x,end.z)});return 'marche terrain';}
  const e=sweep(local,end,y,h,contacts(walker.surfaceId,local,end,y,h));if(e){failed?.({obstructionId:e.id,point:worldPoint(p.pose,local.x+(end.x-local.x)*e.t,local.z+(end.z-local.z)*e.t)});return 'contact '+e.id;}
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
  const h=heightAt(seam,to);if(h===undefined||y===undefined||Math.abs(h-y)>J6.maxStep+eps){failed?.({point:worldPoint(p.pose,seam.x,seam.z)});return 'portail vertical';}
  const fromY=y,exempt=new Set<string>();if(tread(id))exempt.add(id);if(tread(to))exempt.add(to);
  const e=sweep(seam,seam,fromY,h,exempt);if(e){failed?.({point:worldPoint(p.pose,seam.x,seam.z),obstructionId:e.id});return 'contact portail '+e.id;}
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
function diskPermitted(p:Point,permit:((x:number,z:number)=>boolean)|undefined){if(!permit)return true;const r=J6.radius;const ok=sample(box(p.x-r,p.x+r,p.z-r,p.z+r),(x,z)=>Math.hypot(x-p.x,z-p.z)>r+eps||permit(x,z));if(!ok)return false;const n=Math.ceil(2*Math.PI*r/J6.sample);for(let i=0;i<n;i++)if(!permit(p.x+r*Math.cos(2*Math.PI*i/n),p.z+r*Math.sin(2*Math.PI*i/n)))return false;return true;}
function certify(p:Base,terrain:Terrain,options:AssemblyOptions,observe?:AssemblyFailureSink):Result<{routes:AssemblyRoute[];fullCertificate?:TerrainCertificate}>{
 const raw=adapt(p),obstacles=options.obstacles??[],routes:AssemblyRoute[]=[];
 const ground=(x:number,z:number):Walker=>({...worldPoint(p.pose,x,z),surfaceId:'ground'});
 function chain(id:string,start:Walker,targets:number[][],groundOnly=false):Result<{route:AssemblyRoute;end:Walker}>{
  let w=start;const y=surfaceHeightTerrain(raw,w,terrain);if(y===undefined){const why='surface '+id;observe?.({cause:'route',why,routeId:id,point:{x:w.x,z:w.z}});return fail(why);}const samples:TerrainSample[]=[{...w,y}],crossings:TerrainCrossing[]=[];
  for(const [x,z] of targets){const t=worldPoint(p.pose,x,z);let detail:AssemblyFailureDetail|undefined;const r=walk(raw,w,t.x-w.x,t.z-w.z,terrain,obstacles,true,observe?d=>{detail=d;}:undefined);if(r.blocked){const why='trajet '+id+' '+r.why;observe?.({cause:'route',why,routeId:id,...detail});return fail(why);}samples.push(...r.samples);crossings.push(...r.crossings);w=r.walker;}
  const sweeps=samples.slice(1).map((to,i)=>({from:samples[i],to,radius:J6.radius,height:J6Wide.requiredHeadroom}));
  if(sweeps.some(s=>Math.hypot(s.to.x-s.from.x,s.to.z-s.from.z)>J6.maxSubstep+1e-7||Math.abs(s.to.y-s.from.y)>J6.maxStep+1e-7))return fail('garde probe');
  if(samples.some(q=>!diskPermitted(q,options.permitted)))return fail('protection trajet '+id);
  if(samples.some(q=>tread(q.surfaceId)&&Math.abs(localPoint(p.pose,q.x,q.z).x-(q.surfaceId.startsWith('low:')?J6Wide.lowCenter:J6Wide.highCenter))>1e-7))return fail('trajet non centré');
  const route:AssemblyRoute={id,samples,sweeps,crossings};if(groundOnly){if(crossings.length||w.surfaceId!=='ground')return fail('transition sol');const c=groundRouteClearanceTerrain(raw,samples,terrain,obstacles);if(!c.ok)return fail('clair '+id);route.clearance=c;}routes.push(route);return {ok:true,route,end:w};
 }
 if(p.members.includes('D')){const x=chain('x',ground(-2.5,0),[[2.5,0]],true);if(!x.ok)return x;const z=chain('z',ground(-3,-1.7),[[0,-1.7],[0,2.2]],true);if(!z.ok)return z;}
 if(p.members.includes('L')){const l=p.perimeter==='left'?chain('perimeter-left',ground(-2.99,-8.24),[[-2.99,-5.0]],true):chain('perimeter-right',ground(2.27,-8.24),[[2.27,-4.60]],true);if(!l.ok)return l;}
 const hasB=p.members.includes('B'),hasH=p.members.includes('H');
 if(hasB){
  const a=chain('approach',ground(-3,-1.82),[[-1.37,-1.82]],true);if(!a.ok)return a;
  const up=chain('up',a.end,hasH?[[-1.37,-6.62],[.65,-6.62],[.65,.1]]:[[-1.37,-6.62],[.65,-6.62]]);if(!up.ok)return up;
  const down=chain('down',up.end,hasH?[[.65,-6.62],[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]:[[-1.37,-6.62],[-1.37,-1.82],[-3,-1.82]]);if(!down.ok)return down;
  const count=hasH?24:12;if(up.end.surfaceId!==(hasH?'deck':'landing:high')||down.end.surfaceId!=='ground'||up.route.crossings.length!==count||down.route.crossings.length!==count||up.route.crossings.some((q,i)=>q.to!==p.portals[i].to)||down.route.crossings.some((q,i)=>q.to!==p.portals[count-1-i].from))return fail('portails assemblage incohérents');
  if(hasH){
   if(!measureRailClearanceTerrain(raw).ok)return fail('marge rails');
   const x=routes.find(r=>r.id==='x')!,z=routes.find(r=>r.id==='z')!,cx=x.clearance!,cz=z.clearance!,cl=a.route.clearance!;
   // Preserve original C 637 probes excluding initial endpoints. Perimeter is an additional
   // actual route of L, never silently counted as a C certificate or a broad reserve.
   const fullCertificate:TerrainCertificate={upCrossings:24,downCrossings:24,probeCount:[x,z,a.route,up.route,down.route].reduce((n,r)=>n+r.samples.length-1,0),minHeadroom:Math.min(cx.minHeadroom,cz.minHeadroom,cl.minHeadroom),clearance:{x:cx,z:cz,approach:cl}};
   return {ok:true,routes,fullCertificate};
  }
 }else if(hasH){
  // An isolated elevated geometry probe is not an accessible player occupancy.
  // Public movement/transition requires graph reachability from ground.
  const start:Walker={...worldPoint(p.pose,J6Wide.highCenter,J6Wide.turnZ),surfaceId:'landing:high'};
  const up=chain('isolated-high-up',start,[[.65,.1]]);if(!up.ok)return up;const down=chain('isolated-high-down',up.end,[[.65,-6.62]]);if(!down.ok)return down;
  if(up.end.surfaceId!=='deck'||down.end.surfaceId!==start.surfaceId||up.route.crossings.length!==12||down.route.crossings.length!==12||up.route.crossings.some((q,i)=>q.to!==p.portals[i+1].to)||down.route.crossings.some((q,i)=>q.to!==p.portals[12-i].from))return fail('portails haute isolée');
 }
 return {ok:true,routes};
}
export function planAssembly(reference:AutonomousDatum,members:readonly Member[],terrain:Terrain,options:AssemblyOptions={},observe?:AssemblyFailureSink):Result<{plan:AssemblyPlan}>{const r=derive(reference,members,terrain,options,observe);if(!r.ok)return r;const c=certify(r.base,terrain,options,observe);if(!c.ok)return c;return {ok:true,plan:freeze({...r.base,routes:c.routes,...(c.fullCertificate?{fullCertificate:c.fullCertificate}:{})})};}
/** Only endpoints from the actual certified approach/up/down of a successful plan.
 * An isolated high flight has no ground exit and never receives these markers. */
export function assemblyRampMarkers(p:AssemblyPlan){
 if(!p.members.includes('B'))return undefined;
 const foot=p.routes.find(r=>r.id==='approach')?.samples.at(-1),top=p.routes.find(r=>r.id==='up')?.samples.at(-1),exit=p.routes.find(r=>r.id==='down')?.samples.at(-1);
 if(!foot||!top||!exit||foot.surfaceId!=='ground'||top.surfaceId==='ground'||exit.surfaceId!=='ground')return undefined;
 return freeze({foot:{...foot},top:{...top},exit:{...exit}});
}
export function inspectAssembly(reference:AutonomousDatum,members:readonly Member[],terrain:Terrain,options:AssemblyOptions={}){
 let failure:AssemblyFailure|undefined;const result=planAssembly(reference,members,terrain,options,d=>{failure??=d;});
 if(!result.ok)return {result,failure:failure??{cause:'authority' as const,why:result.why},ramp:undefined};
 return {result,failure:undefined,ramp:assemblyRampMarkers(result.plan)};
}
export function validateAssembly(p:AssemblyPlan,terrain:Terrain,options:AssemblyOptions={}){if(!p)return false;const r=planAssembly(p.reference,p.members,terrain,options);return r.ok&&same(r.plan,p);}
function reachable(p:Base,id:string){const seen=new Set(['ground']);let grow=true;while(grow){grow=false;for(const q of p.portals){if(seen.has(q.from)&&!seen.has(q.to)){seen.add(q.to);grow=true;}if(seen.has(q.to)&&!seen.has(q.from)){seen.add(q.from);grow=true;}}}return seen.has(id);}
function checkedWalk(p:Base,w:Walker,dx:number,dz:number,terrain:Terrain,options:AssemblyOptions){if(!reachable(p,w.surfaceId))return {walker:{x:w.x,z:w.z,surfaceId:w.surfaceId},blocked:true,why:'surface inaccessible',samples:[],crossings:[]};return walk(adapt(p),w,dx,dz,terrain,options.obstacles??[]);}
export function advanceAssembly(p:AssemblyPlan,w:Walker,dx:number,dz:number,terrain:Terrain,options:AssemblyOptions={}):TerrainWalkResult{if(!validateAssembly(p,terrain,options))return {walker:{x:w.x,z:w.z,surfaceId:w.surfaceId},blocked:true,why:'plan invalide',samples:[],crossings:[]};return checkedWalk(p,w,dx,dz,terrain,options);}
const owner=(id:string):Member|undefined=>id==='deck'||id.startsWith('deck-')?'D':id.startsWith('landing:')||id.startsWith('landing-')?'L':id.startsWith('low:')?'B':id.startsWith('high:')?'H':undefined;
/** A connected owner graph alone cannot certify the occupied point. Require
 * a real, non-teleported sweep on its current surface to a certified descent
 * sample. This is deliberately conservative, not general navigation/pathfinding. */
function occupiedExit(p:AssemblyPlan,w:Walker,terrain:Terrain,options:AssemblyOptions){
 if(w.surfaceId==='ground')return true;
 const descent=p.routes.find(r=>r.id==='down');if(!descent)return false;
 const candidates=descent.samples.filter(s=>s.surfaceId===w.surfaceId).sort((a,b)=>Math.hypot(a.x-w.x,a.z-w.z)-Math.hypot(b.x-w.x,b.z-w.z));
 for(const q of candidates){const r=walk(adapt(p),w,q.x-w.x,q.z-w.z,terrain,options.obstacles??[],true);if(!r.blocked&&r.crossings.length===0&&r.walker.surfaceId===w.surfaceId&&Math.hypot(r.walker.x-q.x,r.walker.z-q.z)<eps)return true;}
 return false;
}
/** Pure candidate transition. No mutation or teleport; never apply an intermediate closure state. */
export function transitionAssembly(current:AssemblyPlan,intent:{kind:Member;action:'add'|'remove'},w:Walker,terrain:Terrain,options:AssemblyOptions={},observe?:AssemblyFailureSink):Result<{plan:AssemblyPlan;walker:Walker}>{
 if(!validateAssembly(current,terrain,options)||!intent||!ORDER.includes(intent.kind)||intent.action!=='add'&&intent.action!=='remove')return fail('transition invalide');
 const present=current.members.includes(intent.kind);if(present===(intent.action==='add'))return fail('membre déjà présent/absent');
 if(checkedWalk(current,w,0,0,terrain,options).blocked)return fail('occupation invalide');
 if(intent.action==='remove'){const q=localPoint(current.pose,w.x,w.z);if(owner(w.surfaceId)===intent.kind||current.volumes.some(v=>owner(v.id)===intent.kind&&diskOverlaps(q,v.bounds)))return fail('occupation chantier');}
 const members=intent.action==='add'?[...current.members,intent.kind]:current.members.filter(k=>k!==intent.kind),candidate=planAssembly(current.reference,members,terrain,options,observe);if(!candidate.ok)return candidate;
 if(checkedWalk(candidate.plan,w,0,0,terrain,options).blocked||!occupiedExit(candidate.plan,w,terrain,options)){const why='occupation / dernière issue / fermeture';observe?.({cause:'access',why});return fail(why);}
 return {ok:true,plan:candidate.plan,walker:freeze({x:w.x,z:w.z,surfaceId:w.surfaceId})};
}
/** A plan is qualified once against the same authoritative terrain/options; the
 * returned traversal keeps the exact frozen plan, not caller-mutated geometry. */
export function qualifyAssemblyTraversal(p:AssemblyPlan,terrain:Terrain,options:AssemblyOptions={}){
 const opts={...options,obstacles:freeze(structuredClone(options.obstacles??[]))};
 const r=planAssembly(p.reference,p.members,terrain,opts);if(!r.ok||!same(r.plan,p))return;
 const plan=r.plan;return Object.freeze({plan,advance:(w:Walker,dx:number,dz:number)=>checkedWalk(plan,w,dx,dz,terrain,opts),
  height:(w:Walker)=>reachable(plan,w.surfaceId)?surfaceHeightTerrain(adapt(plan),w,terrain):undefined,
  occupies:(w:Walker)=>!checkedWalk(plan,w,0,0,terrain,opts).blocked&&occupiedExit(plan,w,terrain,opts)});
}
