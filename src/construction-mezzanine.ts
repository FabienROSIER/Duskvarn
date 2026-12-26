/** J6 study only: analytic local XZ boxes and rigid contacts. No runtime integration. */
export const J6=Object.freeze({height:3,deckThickness:.18,rise:.15,going:.32,count:20,clearWidth:1.4,railThickness:.10,railHeight:.96,radius:.29,bodyHeight:2.732,maxStep:.177,maxSubstep:.28,sample:.10});
export type Pose={x:number;z:number;a:number};
export type Bounds={xMin:number;xMax:number;zMin:number;zMax:number};
export type Terrain=(x:number,z:number)=>{y:number;dry:boolean};
export type Surface={id:string;bounds:Bounds;y:number};
export type Volume={id:string;bounds:Bounds;yMin:number;yMax:number};
export type Portal={id:string;from:string;to:string;z:number;xMin:number;xMax:number;direction:1;fromY:number;toY:number};
export type Foot={id:string;owner:string;x:number;z:number;bounds:Bounds;socketY:number;tipY:number;embedMin:number;embedMax:number};
export type Seat={id:string;dependent:string;support:string;z:number;xMin:number;xMax:number;yMin:number;yMax:number};
export type Plan={seat:Seat;pose:Pose;datum:number;top:number;feet:Foot[];surfaces:Surface[];volumes:Volume[];portals:Portal[]};
export type Walker={x:number;z:number;surfaceId:string};
type Result={ok:true;plan:Plan;why?:never}|{ok:false;why:string};
const eps=1e-8;
const bounds=(xMin:number,xMax:number,zMin:number,zMax:number):Bounds=>({xMin,xMax,zMin,zMax});
const finite=(...v:number[])=>v.every(Number.isFinite);
export function worldPoint(p:Pose,x:number,z:number){const c=Math.cos(p.a),s=Math.sin(p.a);return{x:p.x+c*x-s*z,z:p.z+s*x+c*z};}
export function localPoint(p:Pose,x:number,z:number){const c=Math.cos(p.a),s=Math.sin(p.a);return{x:c*(x-p.x)+s*(z-p.z),z:-s*(x-p.x)+c*(z-p.z)};}
function inside(b:Bounds,x:number,z:number){return x>=b.xMin-eps&&x<=b.xMax+eps&&z>=b.zMin-eps&&z<=b.zMax+eps;}
function finiteBox(b:Bounds){return finite(b.xMin,b.xMax,b.zMin,b.zMax)&&b.xMin<b.xMax&&b.zMin<b.zMax;}
function overlap(a:Volume,b:Volume){return a.bounds.xMin<b.bounds.xMax-eps&&a.bounds.xMax>b.bounds.xMin+eps&&a.bounds.zMin<b.bounds.zMax-eps&&a.bounds.zMax>b.bounds.zMin+eps&&a.yMin<b.yMax-eps&&a.yMax>b.yMin+eps;}
function sample(b:Bounds,fn:(x:number,z:number)=>boolean){
 const nx=Math.ceil((b.xMax-b.xMin)/J6.sample),nz=Math.ceil((b.zMax-b.zMin)/J6.sample);
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!fn(b.xMin+(b.xMax-b.xMin)*i/nx,b.zMin+(b.zMax-b.zMin)*j/nz))return false;
 return true;
}
function freeze<T>(v:T):T {if(v&&typeof v==='object'){for(const child of Object.values(v))freeze(child);Object.freeze(v);}return v;}
/** Obstacles already expressed in this pose's local XZ frame, absolute Y. */
export function planMezzanine(pose:Pose,terrain:Terrain,obstacles:readonly Volume[]=[]):Result {
 const fail=(why:string):Result=>({ok:false,why});
 if(!finite(pose.x,pose.z,pose.a))return fail('pose');
 if(obstacles.some(v=>!finiteBox(v.bounds)||!finite(v.yMin,v.yMax)||v.yMin>=v.yMax))return fail('obstacle invalide');
 const ground=(x:number,z:number)=>{const w=worldPoint(pose,x,z);return terrain(w.x,w.z);};
 const dry=(g:{y:number;dry:boolean})=>g.dry===true&&finite(g.y);
 const g=ground(0,0);if(!dry(g))return fail('datum');
 const datum=g.y,top=datum+J6.height;
 const feet:Foot[]=[],surfaces:Surface[]=[],volumes:Volume[]=[],portals:Portal[]=[];
 const addVolume=(id:string,b:Bounds,yMin:number,yMax:number)=>volumes.push({id,bounds:b,yMin,yMax});
 const addFoot=(id:string,owner:string,x:number,z:number,socketY:number,half:number)=>{
  const b=bounds(x-half,x+half,z-half,z+half),tipY=datum-.06;
  let embedMin=Infinity,embedMax=-Infinity;
  if(socketY<=tipY||!sample(b,(i,j)=>{const t=ground(i,j);if(!dry(t))return false;const e=t.y-tipY;embedMin=Math.min(embedMin,e);embedMax=Math.max(embedMax,e);return e>=.02-eps&&e<=.09+eps&&t.y<socketY-eps;}))return false;
  feet.push({id,owner,x,z,bounds:b,tipY,socketY,embedMin,embedMax});
  addVolume(id,b,tipY,socketY);return true;
 };
 const deck=bounds(-1.5,1.5,-1.5,1.5),underside=top-J6.deckThickness;
 // Conservative sampled headroom across the entire underside, including all four pad locations.
 if(!sample(deck,(x,z)=>{const t=ground(x,z);return dry(t)&&t.y<=datum+.04+eps&&underside-t.y>=J6.bodyHeight-eps;}))return fail('terrain sous dalle');
 for(const x of [-1.2,1.2])for(const z of [-1.2,1.2])if(!addFoot('deck-foot:'+x+':'+z,'deck',x,z,underside,.14))return fail('appui dalle');
 surfaces.push({id:'deck',bounds:deck,y:top});
 addVolume('deck-slab',deck,underside,top);
 for(const sign of [-1,1]){
  addVolume('deck-side:'+sign,bounds(sign<0?-1.5:1.4,sign<0?-1.4:1.5,-1.5,1.5),top,top+J6.railHeight);
  addVolume('deck-front:'+sign,bounds(sign<0?-1.4:.7,sign<0?-.7:1.4,-1.5,-1.4),top,top+J6.railHeight);
 }
 addVolume('deck-back',bounds(-1.4,1.4,1.4,1.5),top,top+J6.railHeight);
 const start=-1.5-J6.count*J6.going;
 const approach=bounds(-.7,.7,start-1.4,start);
 if(!sample(approach,(x,z)=>{const t=ground(x,z);return dry(t)&&Math.abs(t.y-datum)<=J6.maxStep-J6.rise+eps;}))return fail('approche basse');
 for(let i=0;i<J6.count;i++){
  const id='tread:'+(i+1),z0=start+i*J6.going,z1=start+(i+1)*J6.going,y=datum+(i+1)*J6.rise;
  const b=bounds(-.7,.7,z0,z1),solid=bounds(-.8,.8,z0,z1),bottom=y-.10;
  if(!sample(solid,(x,z)=>{const t=ground(x,z);return dry(t)&&t.y<=bottom-eps&&t.y<=datum+.04+eps;}))return fail('terrain marche');
  surfaces.push({id,bounds:b,y});
  addVolume(id,solid,bottom,y);
  // Individual step rail bounds deliberately preserve every tread's discrete upper elevation.
  for(const sign of [-1,1])addVolume('stair-rail:'+id+':'+sign,bounds(sign<0?-.8:.7,sign<0?-.7:.8,z0,z1),y,y+J6.railHeight);
  if([0,4,9,14].includes(i))for(const x of [-.65,.65])if(!addFoot('stair-foot:'+id+':'+x,id,x,(z0+z1)/2,bottom,.09))return fail('appui escalier');
  portals.push({id:'up:'+id,from:i===0?'ground':'tread:'+i,to:id,z:z0,xMin:-.7,xMax:.7,direction:1,fromY:datum+i*J6.rise,toY:y});
 }
 // The final tread directly abuts the real deck slab; not a floating support.
 const last=volumes.find(v=>v.id==='tread:20')!;
 const slab=volumes.find(v=>v.id==='deck-slab')!;
 const seat:Seat={id:'seat:tread:20/deck',dependent:last.id,support:slab.id,z:deck.zMin,xMin:Math.max(last.bounds.xMin,slab.bounds.xMin),xMax:Math.min(last.bounds.xMax,slab.bounds.xMax),yMin:Math.max(last.yMin,slab.yMin),yMax:Math.min(last.yMax,slab.yMax)};
 if(Math.abs(last.bounds.zMax-slab.bounds.zMin)>eps||seat.xMax-seat.xMin<1.6-eps||seat.yMax-seat.yMin<.10-eps)return fail('assise haute');
 portals.push({id:'up:deck',from:'tread:20',to:'deck',z:-1.5,xMin:-.7,xMax:.7,direction:1,fromY:top,toY:top});
 // A genuine walking reservation, not a solid collider.
 const reserved:Volume={id:'approche basse',bounds:approach,yMin:datum-.027,yMax:datum+J6.bodyHeight+.027};
 if(obstacles.some(o=>overlap(o,reserved)||volumes.some(v=>overlap(v,o))))return fail('obstacle/protection');
 return {ok:true,plan:freeze({seat,pose:{x:pose.x,z:pose.z,a:pose.a},datum,top,feet,surfaces,volumes,portals})};
}
export function validateMezzanine(p:Plan,terrain:Terrain,obstacles:readonly Volume[]=[]):boolean {
 if(!p||!p.pose)return false;
 const r=planMezzanine(p.pose,terrain,obstacles);
 return r.ok&&JSON.stringify(r.plan)===JSON.stringify(p);
}
/** Explicit layer query; does not decide accessibility or sweep collisions. */
export function surfaceHeight(p:Plan,w:Walker,terrain:Terrain):number|undefined {
 if(!finite(w.x,w.z))return undefined;
 if(w.surfaceId==='ground'){const t=terrain(w.x,w.z);return t.dry&&finite(t.y)?t.y:undefined;}
 const l=localPoint(p.pose,w.x,w.z),s=p.surfaces.find(s=>s.id===w.surfaceId);
 return s&&inside(s.bounds,l.x,l.z)?s.y:undefined;
}


// Pure local-coordinate swept cylinder. Rounded-rectangle Minkowski sum, not an inflated square.
type Point={x:number;z:number};
type Interval=[number,number];
function intervalAxis(start:number,delta:number,min:number,max:number):Interval|undefined{
 if(Math.abs(delta)<eps)return start>=min&&start<=max?[0,1]:undefined;
 const a=(min-start)/delta,b=(max-start)/delta,lo=Math.max(0,Math.min(a,b)),hi=Math.min(1,Math.max(a,b));
 return lo<=hi?[lo,hi]:undefined;
}
function intersect(a:Interval|undefined,b:Interval|undefined):Interval|undefined{
 if(!a||!b)return undefined;const lo=Math.max(a[0],b[0]),hi=Math.min(a[1],b[1]);return lo<=hi?[lo,hi]:undefined;
}
function rectInterval(a:Point,b:Point,r:Bounds):Interval|undefined{
 return intersect(intervalAxis(a.x,b.x-a.x,r.xMin,r.xMax),intervalAxis(a.z,b.z-a.z,r.zMin,r.zMax));
}
function circleInterval(a:Point,b:Point,x:number,z:number,r:number):Interval|undefined{
 const dx=b.x-a.x,dz=b.z-a.z,ox=a.x-x,oz=a.z-z,A=dx*dx+dz*dz,C=ox*ox+oz*oz-r*r;
 if(A<eps*eps)return C<=0?[0,1]:undefined;
 const B=2*(ox*dx+oz*dz),det=B*B-4*A*C;if(det<0)return undefined;
 const t0=(-B-Math.sqrt(det))/(2*A),t1=(-B+Math.sqrt(det))/(2*A);
 return intersect([t0,t1],[0,1]);
}
function horizontalIntervals(a:Point,b:Point,r:Bounds,rad:number=J6.radius):Interval[]{
 const hits=[rectInterval(a,b,bounds(r.xMin-rad,r.xMax+rad,r.zMin,r.zMax)),rectInterval(a,b,bounds(r.xMin,r.xMax,r.zMin-rad,r.zMax+rad))];
 for(const x of [r.xMin,r.xMax])for(const z of [r.zMin,r.zMax])hits.push(circleInterval(a,b,x,z,rad));
 return hits.filter((i):i is Interval=>i!==undefined);
}
/** First continuous contact: simultaneous local XZ cylinder and Y interval. Support/head touch is not penetration. */
export function sweepLevelVolumes(a:Point,b:Point,y0:number,y1:number,volumes:readonly Volume[],exempt:ReadonlySet<string>=new Set()):{id:string;t:number}|undefined{return sweepLevelVolumesForBody(a,b,y0,y1,volumes,J6.radius,J6.bodyHeight,exempt);}
export function sweepLevelVolumesForBody(a:Point,b:Point,y0:number,y1:number,volumes:readonly Volume[],radius:number,height:number,exempt:ReadonlySet<string>=new Set()):{id:string;t:number}|undefined{
 let first:{id:string;t:number}|undefined;
 for(const v of volumes){
  if(exempt.has(v.id))continue;
  const yi=intervalAxis(y0,y1-y0,v.yMin-height+eps,v.yMax-eps);
  if(!yi)continue;
  for(const xi of horizontalIntervals(a,b,v.bounds,radius)){
   const hit=intersect(xi,yi);if(hit&&(!first||hit[0]<first.t))first={id:v.id,t:hit[0]};
  }
 }
 return first;
}
export type WalkSample=Walker&{y:number};
export type Crossing={id:string;from:string;to:string;z:number;x:number;fromY:number;toY:number};
export type WalkResult={walker:Walker;blocked:boolean;why?:string;samples:WalkSample[];crossings:Crossing[]};
/** Movement is pure and does not choose an elevation from XZ. One probe is at most .0783m.
 * At a valid facing seam, the next tread's .15m riser is the only prospective contact exemption.
 * Non-adjacent volumes, all rails/posts and external obstacles remain collision-tested. */
export function advanceMezzanine(p:Plan,w:Walker,dx:number,dz:number,terrain:Terrain,obstacles:readonly Volume[]=[]):WalkResult{
 let walker:Walker={x:w.x,z:w.z,surfaceId:w.surfaceId};
 const samples:WalkSample[]=[],crossings:Crossing[]=[];
 const stop=(why:string):WalkResult=>({walker,blocked:true,why,samples,crossings});
 if('y' in w||!finite(w.x,w.z,dx,dz)||!validateMezzanine(p,terrain))return stop('état/plan invalide');
 if(obstacles.some(v=>!finiteBox(v.bounds)||!finite(v.yMin,v.yMax)||v.yMin>=v.yMax||p.volumes.some(q=>q.id===v.id)))return stop('obstacle invalide');
 let local=localPoint(p.pose,w.x,w.z),y=surfaceHeight(p,w,terrain);
 if(y===undefined)return stop('surface invalide');
 const solids=[...p.volumes,...obstacles];
 const corridor=(x:number)=>Math.abs(x)<=J6.clearWidth/2-J6.radius+eps;
 const nextPortal=(id:string)=>p.portals.find(q=>q.from===id);
 // Exempt only the next upward tread while a valid contact corridor is occupied
 // from the lower side. This also permits retreat from a stopped riser contact.
 function contacts(id:string,a:Point,b:Point,y0:number,y1:number){
  const q=nextPortal(id),allow=new Set<string>();
  if(q&&q.to.startsWith('tread:')&&corridor(a.x)&&corridor(b.x)&&a.z<=q.z+eps&&b.z<=q.z+eps&&q.toY-y0<=J6.maxStep+eps&&q.toY-y1<=J6.maxStep+eps&&q.toY>=Math.max(y0,y1)-eps)allow.add(q.to);
  return allow;
 }
 const startHit=sweepLevelVolumes(local,local,y,y,solids,contacts(walker.surfaceId,local,local,y,y));
 if(startHit)return stop('départ obstrué '+startHit.id);
 const push=(v:Point,h:number,id:string)=>{
  const q=worldPoint(p.pose,v.x,v.z);walker={...q,surfaceId:id};local=v;y=h;samples.push({...walker,y:h});
 };
 function heightAt(v:Point,id:string){return surfaceHeight(p,{...worldPoint(p.pose,v.x,v.z),surfaceId:id},terrain);}
 function segment(end:Point):string|undefined{
  const h=heightAt(end,walker.surfaceId);
  if(h===undefined||y===undefined)return 'hors surface';
  if(Math.abs(h-y)>J6.maxStep+eps)return 'marche terrain';
  const hit=sweepLevelVolumes(local,end,y,h,solids,contacts(walker.surfaceId,local,end,y,h));
  if(hit)return 'contact '+hit.id;
  push(end,h,walker.surfaceId);return undefined;
 }
 const target=localPoint(p.pose,w.x+dx,w.z+dz),origin={...local};
 const distance=Math.hypot(target.x-origin.x,target.z-origin.z);
 if(distance>100)return stop('déplacement hors borne étude');
 const count=Math.ceil(distance/(4.7/60));
 for(let i=1;i<=count;i++){
  const end={x:origin.x+(target.x-origin.x)*i/count,z:origin.z+(target.z-origin.z)*i/count};
  const id=walker.surfaceId;
  const delta=end.z-local.z;
  // At most one seam per probe: .0783 < .32. Crossing on the boundary belongs to destination.
  const q=p.portals.find(q=>delta>eps&&q.from===id&&local.z<=q.z+eps&&end.z>=q.z-eps||delta<-eps&&q.to===id&&local.z>=q.z-eps&&end.z<=q.z+eps);
  if(q){
   const f=Math.max(0,Math.min(1,(q.z-local.z)/delta));
   const seam={x:local.x+(end.x-local.x)*f,z:q.z};
   if(corridor(seam.x)&&seam.x>=q.xMin+J6.radius-eps&&seam.x<=q.xMax-J6.radius+eps){
    const to=delta>0?q.to:q.from;
    const err=segment(seam);if(err)return stop(err);
    const h=heightAt(seam,to);if(h===undefined||y===undefined||Math.abs(h-y)>J6.maxStep+eps)return stop('portail vertical');
    const fromY=y,exempt=new Set<string>();
    // Only actual adjacent load-bearing tread faces at a crossed seam.
    if(id.startsWith('tread:'))exempt.add(id);
    if(to.startsWith('tread:'))exempt.add(to);
    const hit=sweepLevelVolumes(seam,seam,fromY,h,solids,exempt);
    if(hit)return stop('contact portail '+hit.id);
    crossings.push({id:q.id,from:id,to,z:q.z,x:seam.x,fromY,toY:h});
    push(seam,h,to);
    const remain=segment(end);if(remain)return stop(remain);
    continue;
   }
  }
  const err=segment(end);if(err)return stop(err);
 }
 return {walker,blocked:false,samples,crossings};
}


/** Guard only for the complete straight study plan; no mutation or post-removal plan.
 * A deck-only plan would require its own explicit contract, not a missing stair in this one. */
export function canRemoveMezzaninePart(p:Plan,part:string,w:Walker,terrain:Terrain):{ok:boolean;why?:string}{
 const fail=(why:string)=>({ok:false,why});
 if(advanceMezzanine(p,w,0,0,terrain).blocked)return fail('état/plan invalide');
 if(p.feet.some(f=>f.id===part))return fail('appui dépendant');
 if(part==='deck')return fail('assise haute dépendante');
 if(part!=='stair')return fail('pièce invalide');
 if(w.surfaceId!=='ground')return fail('dernier accès / occupation');
 const a=localPoint(p.pose,w.x,w.z);
 if(horizontalIntervals(a,a,bounds(-.8,.8,-1.5-J6.count*J6.going,-1.5)).length)return fail('occupation dessous escalier');
 return {ok:true};
}
