import type {AssemblyFailureSink} from './construction-mezzanine-assembly.ts';
/** LAB P0b only: true local D/L candidates and real cap volumes. No game records,
 * render meshes, pricing, placement authority or partial B/H construction. */
import {J6,sweepLevelVolumes,worldPoint,localPoint,type Pose,type Terrain,type Volume,type Bounds,type Surface,type Foot,type Walker} from './construction-mezzanine.ts';
import {J6Wide} from './construction-mezzanine-u-wide.ts';
import {groundRouteClearanceTerrain,type FoundationMode,type RawTerrainPlan,type UPortal,type TerrainWalkResult,type TerrainSample,type TerrainCrossing} from './construction-mezzanine-terrain.ts';
import {planFoundationStack,type FoundationStack} from './construction-foundation-stack.ts';
const eps=1e-8,box=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
const finite=(...v:number[])=>v.every(Number.isFinite);
type Result<T>={ok:true;why?:never}&T|{ok:false;why:string};
const fail=(why:string)=>({ok:false as const,why});
export type AutonomousDatum={id:string;pose:Pose;mode:FoundationMode;datum:number};
export type AutonomousOptions={obstacles?:readonly Volume[];perimeter?:'left'|'right';permitted?:(x:number,z:number)=>boolean};
type Point={x:number;z:number};
export type RouteSweep={from:TerrainSample;to:TerrainSample;radius:number;height:number};
export type AutonomousRoute={id:'x'|'z'|'perimeter-left'|'perimeter-right';samples:TerrainSample[];sweeps:RouteSweep[];clearance:ReturnType<typeof groundRouteClearanceTerrain>};
export type AutonomousPlan={reference:AutonomousDatum;kind:'D'|'L';perimeter:'left'|'right'|null;feet:Foot[];stacks:FoundationStack[];surfaces:Surface[];volumes:Volume[];portals:UPortal[];routes:AutonomousRoute[]};
type Raw=Omit<AutonomousPlan,'routes'>;
const dry=(g:{y:number;dry:boolean})=>g.dry===true&&finite(g.y);
function freeze<T>(v:T):T{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
function same(a:unknown,b:unknown):boolean{
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const aa=a as Record<string,unknown>,bb=b as Record<string,unknown>,keys=Object.keys(aa),other=Object.keys(bb);
 return keys.length===other.length&&keys.every((k,i)=>k===other[i]&&same(aa[k],bb[k]));
}
function sample(b:Bounds,fn:(x:number,z:number)=>boolean,step:number=J6.sample){const nx=Math.max(1,Math.ceil((b.xMax-b.xMin)/step)),nz=Math.max(1,Math.ceil((b.zMax-b.zMin)/step));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;return true;}
const overlap=(a:Volume,b:Volume)=>Math.min(a.bounds.xMax,b.bounds.xMax)-Math.max(a.bounds.xMin,b.bounds.xMin)>eps&&Math.min(a.bounds.zMax,b.bounds.zMax)-Math.max(a.bounds.zMin,b.bounds.zMin)>eps&&Math.min(a.yMax,b.yMax)-Math.max(a.yMin,b.yMin)>eps;
function validObstacles(o:readonly Volume[]){return new Set(o.map(v=>v.id)).size===o.length&&o.every(v=>typeof v.id==='string'&&v.id.length>0&&finite(v.bounds.xMin,v.bounds.xMax,v.bounds.zMin,v.bounds.zMax,v.yMin,v.yMax)&&v.bounds.xMin<v.bounds.xMax&&v.bounds.zMin<v.bounds.zMax&&v.yMin<v.yMax);}
/** A datum is an immutable sampled point, not a purchased object or footprint.
 * Toe mode reads only the actual threshold centre even if B is absent. No reserve,
 * fallback, smoothing or threshold approach check before B is actually purchased. */
export function createAutonomousDatum(id:string,pose:Pose,mode:FoundationMode,terrain:Terrain):Result<{reference:AutonomousDatum}>{
 if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(id)||!pose||Object.keys(pose).some(k=>!['x','z','a'].includes(k))||!finite(pose.x,pose.z,pose.a)||mode!=='fixed'&&mode!=='toe')return fail('référence invalide');
 const q=worldPoint(pose,mode==='fixed'?0:J6Wide.lowCenter,mode==='fixed'?0:J6Wide.lowEntry),g=terrain(q.x,q.z);if(!dry(g))return fail('datum sec');
 return {ok:true,reference:freeze({id,pose:{x:pose.x,z:pose.z,a:pose.a},mode,datum:g.y})};
}
function validDatum(ref:AutonomousDatum,terrain:Terrain){if(!ref)return false;const r=createAutonomousDatum(ref.id,ref.pose,ref.mode,terrain);return r.ok&&same(r.reference,ref);}
function derive(ref:AutonomousDatum,kind:'D'|'L',terrain:Terrain,options:AutonomousOptions,observe?:AssemblyFailureSink):Result<{raw:Raw}>{
 if(!validDatum(ref,terrain)||kind!=='D'&&kind!=='L')return fail('datum/mode invalide');
 if(kind==='L'&&options.perimeter!=='left'&&options.perimeter!=='right'||kind==='D'&&options.perimeter!==undefined)return fail('choisir le périmètre explicite');
 const obstacles=options.obstacles??[];if(!validObstacles(obstacles))return fail('obstacle invalide');
 const {pose,datum}=ref,feet:Foot[]=[],stacks:FoundationStack[]=[],surfaces:Surface[]=[],volumes:Volume[]=[],portals:UPortal[]=[];
 const volume=(id:string,bounds:Bounds,yMin:number,yMax:number)=>volumes.push({id,bounds,yMin,yMax});
 const rail=(id:string,b:Bounds,y:number)=>volume(id,b,y,y+J6.railHeight);
 let failedPoint:Point|undefined,failedFoot:string|undefined;
 const terrainBelow=(b:Bounds,ceiling:number)=>sample(b,(x,z)=>{const q=worldPoint(pose,x,z),g=terrain(q.x,q.z),ok=dry(g)&&g.y<ceiling-eps&&(!options.permitted||options.permitted(q.x,q.z));if(!ok&&observe)failedPoint=q;return ok;},.025);
 let footWhy='';const foot=(id:string,owner:string,x:number,z:number,socketY:number)=>{
  const r=planFoundationStack({id,owner,pose,x,z,socketY,family:'P28'},terrain,obstacles);if(!r.ok){footWhy=r.why;if(observe){failedFoot=id;failedPoint=worldPoint(pose,x,z);}return false;}const f=r.stack;
  feet.push({id,owner,x,z,bounds:f.bounds,socketY,tipY:f.tipY,embedMin:f.embedMin,embedMax:f.embedMax});stacks.push(f);volumes.push(...f.parts);return true;
 };
 if(kind==='D'){
  const top=datum+J6Wide.height,under=top-J6.deckThickness,b=box(-1.8,1.8,-1.5,1.5);
  if(!terrainBelow(b,under)){const why='terrain sous dalle / protection';observe?.({cause:'terrain',why,point:failedPoint});return fail(why);}
  for(const x of [-1.5,1.5])for(const z of [-1.2,1.2])if(!foot('deck-foot:'+x+':'+z,'deck',x,z,under)){const why='appui dalle: '+footWhy;observe?.({cause:'foot',why,point:failedPoint,memberId:failedFoot});return fail(why);}
  surfaces.push({id:'deck',bounds:b,y:top});volume('deck-slab',b,under,top);
  rail('deck-left',box(-1.8,-1.7,-1.5,1.5),top);rail('deck-right',box(1.7,1.8,-1.5,1.5),top);
  rail('deck-front-left',box(-1.7,-.25,-1.5,-1.4),top);rail('deck-front-right',box(1.55,1.7,-1.5,-1.4),top);rail('deck-back',box(-1.7,1.7,1.4,1.5),top);
  rail('deck-front-cap',box(-.25,1.55,-1.5,-1.4),top);
 }else{
  const y=datum+J6Wide.landingHeight,bottom=y-J6.deckThickness,lb=box(-2.57,-.36,-7.82,-5.42),rb=box(-.36,1.85,-7.82,-5.02),lu=box(-2.47,-.36,-7.72,-5.42),ru=box(-.36,1.75,-7.72,-5.02);
  for(const [id,b,u,x,z0,z1] of [['landing:low',lb,lu,-2.33,-7.58,-5.66],['landing:high',rb,ru,1.61,-7.58,-5.26]] as const){
   if(!terrainBelow(b,bottom)){const why='terrain palier / protection';observe?.({cause:'terrain',why,point:failedPoint});return fail(why);}surfaces.push({id,bounds:u,y});volume(id+'-slab',b,bottom,y);
   for(const z of [z0,z1])if(!foot(id+'-foot:'+z,id,x,z,bottom)){const why='appui palier: '+footWhy;observe?.({cause:'foot',why,point:failedPoint,memberId:failedFoot});return fail(why);}
  }
  rail('landing-left',box(-2.57,-2.47,-7.72,-5.42),y);rail('landing-right',box(1.75,1.85,-7.72,-5.02),y);rail('landing-back',box(-2.57,1.85,-7.82,-7.72),y);
  rail('landing-low-front',box(-.47,-.36,-5.52,-5.42),y);rail('landing-low-outside-front',box(-2.47,-2.27,-5.52,-5.42),y);rail('landing-high-front',box(-.36,-.25,-5.12,-5.02),y);rail('landing-high-outside-front',box(1.55,1.75,-5.12,-5.02),y);rail('landing-notch-rail',box(-.36,-.26,-5.42,-5.12),y);
  rail('landing-low-cap',box(-2.27,-.47,-5.52,-5.42),y);rail('landing-high-cap',box(-.25,1.55,-5.12,-5.02),y);
  portals.push({id:'seam:landing:low/landing:high',from:'landing:low',to:'landing:high',axis:'x',direction:1,at:-.36,spanMin:-7.72,spanMax:-5.52,fromY:y,toY:y});
 }
 for(let i=0;i<volumes.length;i++)for(let j=i+1;j<volumes.length;j++)if(overlap(volumes[i],volumes[j]))return fail('interpénétration '+volumes[i].id+'/'+volumes[j].id);
 if(obstacles.some(o=>volumes.some(v=>o.id===v.id||overlap(v,o))))return fail('obstacle réel');
 return {ok:true,raw:{reference:structuredClone(ref),kind,perimeter:options.perimeter??null,feet,stacks,surfaces,volumes,portals}};
}
/** LAB assembly input only: real owned D/L geometry with inactive caps.
 * No routes, external obstacle validation or assembled placement authority.
 * A caller must validate all actual volumes after resolved physical joins. */
export function deriveAutonomousGeometry(ref:AutonomousDatum,kind:'D'|'L',terrain:Terrain,options:Pick<AutonomousOptions,'perimeter'|'permitted'>={},observe?:AssemblyFailureSink){
 return derive(ref,kind,terrain,{perimeter:options.perimeter,permitted:options.permitted},observe);
}
function height(p:Raw,w:Walker,terrain:Terrain){
 if(!finite(w.x,w.z))return undefined;if(w.surfaceId==='ground'){const g=terrain(w.x,w.z);return dry(g)?g.y:undefined;}
 const q=localPoint(p.reference.pose,w.x,w.z),s=p.surfaces.find(v=>v.id===w.surfaceId);if(!s)return undefined;const b=s.bounds;
 return q.x>=b.xMin-eps&&q.x<=b.xMax+eps&&q.z>=b.zMin-eps&&q.z<=b.zMax+eps?s.y:undefined;
}
/** True continuous historical body sweep, no tread exemptions (D/L only).
 * The sole L same-height internal seam is exact. Ground never switches to high. */
function walk(p:Raw,w:Walker,dx:number,dz:number,terrain:Terrain,obstacles:readonly Volume[],margin=false):TerrainWalkResult{
 let walker={x:w.x,z:w.z,surfaceId:w.surfaceId};const samples:TerrainSample[]=[],crossings:TerrainCrossing[]=[];
 const stop=(why:string)=>({walker,blocked:true,why,samples,crossings});if('y' in w||!finite(w.x,w.z,dx,dz))return stop('état invalide');
 const pose=p.reference.pose,solids=[...p.volumes,...obstacles];let local=localPoint(pose,w.x,w.z),y=height(p,w,terrain);if(y===undefined)return stop('surface invalide');
 const sweep=(a:Point,b:Point,y0:number,y1:number)=>sweepLevelVolumes(a,b,y0,y1,solids)??(margin?sweepLevelVolumes(a,b,y0+.05,y1+.05,solids):undefined);
 const hit=sweep(local,local,y,y);if(hit)return stop('départ obstrué '+hit.id);
 const at=(v:Point,id:string)=>height(p,{...worldPoint(pose,v.x,v.z),surfaceId:id},terrain);
 const push=(v:Point,h:number,id:string)=>{walker={...worldPoint(pose,v.x,v.z),surfaceId:id};local=v;y=h;samples.push({...walker,y:h});};
 function segment(end:Point){const h=at(end,walker.surfaceId);if(h===undefined||y===undefined)return 'hors surface';if(Math.abs(h-y)>J6.maxStep+eps)return 'marche terrain';const e=sweep(local,end,y,h);if(e)return 'contact '+e.id;push(end,h,walker.surfaceId);return undefined;}
 function probe(end:Point){
  const id=walker.surfaceId,q=p.portals[0];if(!q||id!==q.from&&id!==q.to)return segment(end);
  const dir=id===q.from?1:-1,d=end.x-local.x;if(dir*d<=eps||dir*(local.x-q.at)>eps||dir*(end.x-q.at)<-eps)return segment(end);
  const f=Math.max(0,Math.min(1,(q.at-local.x)/d)),seam={x:q.at,z:local.z+(end.z-local.z)*f};if(seam.z<q.spanMin+J6.radius-eps||seam.z>q.spanMax-J6.radius+eps)return segment(end);
  const err=segment(seam);if(err)return err;const to=id===q.from?q.to:q.from,h=at(seam,to);if(h===undefined||y===undefined||Math.abs(h-y)>eps)return 'joint invalide';
  const e=sweep(seam,seam,y,h);if(e)return 'contact portail '+e.id;crossings.push({id:q.id,from:id,to,x:seam.x,z:seam.z,axis:'x',fromY:y,toY:h});push(seam,h,to);return Math.hypot(end.x-seam.x,end.z-seam.z)<=eps?undefined:segment(end);
 }
 const target=localPoint(pose,w.x+dx,w.z+dz),origin={...local},dist=Math.hypot(target.x-origin.x,target.z-origin.z);if(dist>100)return stop('déplacement hors borne');
 const n=Math.ceil(dist/(4.7/60));for(let i=1;i<=n;i++){const e=probe({x:origin.x+(target.x-origin.x)*i/n,z:origin.z+(target.z-origin.z)*i/n});if(e)return stop(e);}
 return {walker,blocked:false,samples,crossings};
}
function diskPermitted(p:Point,permit:((x:number,z:number)=>boolean)|undefined){if(!permit)return true;const r=J6.radius;const ok=sample(box(p.x-r,p.x+r,p.z-r,p.z+r),(x,z)=>Math.hypot(x-p.x,z-p.z)>r+eps||permit(x,z));if(!ok)return false;const n=Math.ceil(2*Math.PI*r/J6.sample);for(let i=0;i<n;i++)if(!permit(p.x+r*Math.cos(2*Math.PI*i/n),p.z+r*Math.sin(2*Math.PI*i/n)))return false;return true;}
function certify(p:Raw,terrain:Terrain,options:AutonomousOptions):Result<{routes:AutonomousRoute[]}>{
 const {pose,datum,mode}=p.reference,obstacles=options.obstacles??[],routes:AutonomousRoute[]=[];
 const entries:{id:AutonomousRoute['id'];points:number[][]}[]=p.kind==='D'?[{id:'x',points:[[-2.5,0],[2.5,0]]},{id:'z',points:[[-3,-1.7],[0,-1.7],[0,2.2]]}]:p.perimeter==='left'?[{id:'perimeter-left',points:[[-2.99,-8.24],[-2.99,-5.0]]}]:[{id:'perimeter-right',points:[[2.27,-8.24],[2.27,-4.60]]}];
 // Adapter ONLY the actual owned volumes and paths to the C disk clearance primitive.
 const raw:RawTerrainPlan={mode,pose,datum,top:datum+(p.kind==='D'?3.15:1.50),stacks:p.stacks,feet:p.feet,surfaces:p.surfaces,volumes:p.volumes,portals:p.portals,seats:[],reservations:[]};
 for(const {id,points} of entries){
  const [x,z]=points[0];let w:Walker={...worldPoint(pose,x,z),surfaceId:'ground'};const y=height(p,w,terrain);if(y===undefined)return fail('trajet '+id+' terrain');const samples:TerrainSample[]=[{...w,y}];
  for(const [tx,tz] of points.slice(1)){const to=worldPoint(pose,tx,tz),r=walk(p,w,to.x-w.x,to.z-w.z,terrain,obstacles,true);if(r.blocked||r.crossings.length||r.walker.surfaceId!=='ground')return fail('trajet '+id+' '+(r.why??'transition'));samples.push(...r.samples);w=r.walker;}
  const clearance=groundRouteClearanceTerrain(raw,samples,terrain,obstacles);if(!clearance.ok)return fail('clair '+id);
  if(samples.some(q=>!diskPermitted(q,options.permitted)))return fail('protection trajet '+id);
  const sweeps=samples.slice(1).map((to,i)=>({from:samples[i],to,radius:J6.radius,height:J6Wide.requiredHeadroom}));if(sweeps.some(s=>Math.hypot(s.to.x-s.from.x,s.to.z-s.from.z)>J6.maxSubstep+1e-7||Math.abs(s.to.y-s.from.y)>J6.maxStep+1e-7))return fail('garde probe');
  routes.push({id,samples,sweeps,clearance});
 }
 return {ok:true,routes};
}
export function planAutonomousUnit(ref:AutonomousDatum,kind:'D'|'L',terrain:Terrain,options:AutonomousOptions={}):Result<{plan:AutonomousPlan}>{
 const r=derive(ref,kind,terrain,options);if(!r.ok)return r;const c=certify(r.raw,terrain,options);if(!c.ok)return c;return {ok:true,plan:freeze({...r.raw,routes:c.routes})};
}
export function validateAutonomousUnit(p:AutonomousPlan,terrain:Terrain,options:AutonomousOptions={}){if(!p)return false;const r=planAutonomousUnit(p.reference,p.kind,terrain,options);return r.ok&&same(r.plan,p);}
export function advanceAutonomousUnit(p:AutonomousPlan,w:Walker,dx:number,dz:number,terrain:Terrain,options:AutonomousOptions={}):TerrainWalkResult{
 if(!validateAutonomousUnit(p,terrain,options))return {walker:{x:w.x,z:w.z,surfaceId:w.surfaceId},blocked:true,why:'plan invalide',samples:[],crossings:[]};return walk(p,w,dx,dz,terrain,options.obstacles??[]);
}
