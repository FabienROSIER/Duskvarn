/** J6 study only: analytic local XZ boxes and rigid contacts. No runtime integration. */
export const J6=Object.freeze({height:3,deckThickness:.18,rise:.15,going:.32,count:20,clearWidth:1.4,railThickness:.10,railHeight:.96,radius:.29,bodyHeight:2.732,maxStep:.177,maxSubstep:.28,sample:.10});
export type Pose={x:number;z:number;a:number};
export type Bounds={xMin:number;xMax:number;zMin:number;zMax:number};
export type Terrain=(x:number,z:number)=>{y:number;dry:boolean};
export type Surface={id:string;bounds:Bounds;y:number};
export type Volume={id:string;bounds:Bounds;yMin:number;yMax:number};
export type Portal={id:string;from:string;to:string;z:number;xMin:number;xMax:number;direction:1;fromY:number;toY:number};
export type Foot={id:string;owner:string;x:number;z:number;bounds:Bounds;socketY:number;tipY:number;embedMin:number;embedMax:number};
export type Plan={pose:Pose;datum:number;top:number;feet:Foot[];surfaces:Surface[];volumes:Volume[];portals:Portal[]};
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
  if([0,4,9,14,19].includes(i))for(const x of [-.65,.65])if(!addFoot('stair-foot:'+id+':'+x,id,x,(z0+z1)/2,bottom,.09))return fail('appui escalier');
  portals.push({id:'up:'+id,from:i===0?'ground':'tread:'+i,to:id,z:z0,xMin:-.7,xMax:.7,direction:1,fromY:datum+i*J6.rise,toY:y});
 }
 portals.push({id:'up:deck',from:'tread:20',to:'deck',z:-1.5,xMin:-.7,xMax:.7,direction:1,fromY:top,toY:top});
 // A genuine walking reservation, not a solid collider.
 const reserved:Volume={id:'approche basse',bounds:approach,yMin:datum-.027,yMax:datum+J6.bodyHeight+.027};
 if(obstacles.some(o=>overlap(o,reserved)||volumes.some(v=>overlap(v,o))))return fail('obstacle/protection');
 return {ok:true,plan:freeze({pose:{x:pose.x,z:pose.z,a:pose.a},datum,top,feet,surfaces,volumes,portals})};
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

