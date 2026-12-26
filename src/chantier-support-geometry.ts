/** Pure laboratory deck geometry. The original ground is never altered. */
import type {NavPoint as P} from './navigation.ts';
import type {State} from './world.ts';
type Bag=State['bag'];
import type {MassifSite} from './massif-terrain.ts';
export const ASSISE_X=1.1,ASSISE_Z=.85,DECK_DEPTH=.10;
const EPS=1e-6,PLAYER=.29,RAMP_W=.90,RAMP_LEN=1.2;
type Terrain=Pick<MassifSite,'height'|'standable'|'walkable'>&Partial<Pick<MassifSite,'dock'|'shelters'>>;
export type AssiseKind='bois'|'pierre';
type Side='north'|'south'|'east'|'west';
export type Assise=P&{id:number;a:number;top:number;kind:AssiseKind;entry?:Side};
export type AssiseRequest=P&{a:number;kind:AssiseKind;entry?:Side;join?:number};
type Rect=P&{a:number,hx:number,hz:number};
type V=P&{y:number};
type Foot=V&{length:number};
type Brace={from:V;to:V;length:number};
type Ramp={box:Rect;side:Side;inner:P;outer:P;approach:P;endY:number;top:number;feet:Foot[];cost:Bag};
export type AssiseGeometry={assise:Assise;box:Rect;feet:Foot[];braces:Brace[];ramp?:Ramp;cost:Bag};
const no=(why:string)=>({ok:false as const,why});
const finite=(p:P)=>Number.isFinite(p.x)&&Number.isFinite(p.z);
const norm=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
const dist=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z);
const pos=(p:P&{a:number},u:number,v:number):P=>({x:p.x+u*Math.cos(p.a)+v*Math.sin(p.a),z:p.z-u*Math.sin(p.a)+v*Math.cos(p.a)});
const local=(p:P&{a:number},q:P)=>({x:(q.x-p.x)*Math.cos(p.a)-(q.z-p.z)*Math.sin(p.a),z:(q.x-p.x)*Math.sin(p.a)+(q.z-p.z)*Math.cos(p.a)});
const boxOf=(p:Assise):Rect=>({...p,hx:ASSISE_X,hz:ASSISE_Z});
const bag=(bois:number,pierre:number,fibre:number):Bag=>({bois,pierre,fibre,baies:0});
const sum=(a:Bag,b:Bag):Bag=>bag(a.bois+b.bois,a.pierre+b.pierre,a.fibre+b.fibre);
const sides:Side[]=['north','south','east','west'];
const dirs:Record<Side,[number,number]>={north:[0,1],south:[0,-1],east:[1,0],west:[-1,0]};
const inside=(r:Rect,q:P,radius=0)=>{const u=local(r,q);return Math.abs(u.x)<=r.hx+radius+EPS&&Math.abs(u.z)<=r.hz+radius+EPS;};
const corners=(b:Rect)=>[-b.hx,b.hx].flatMap(x=>[-b.hz,b.hz].map(z=>pos(b,x,z)));
/** Strict overlap, touching edges is allowed. SAT for arbitrary angles. */
export function rectsOverlap(a:Rect,b:Rect){
  const axes=[a.a,a.a+Math.PI/2,b.a,b.a+Math.PI/2],aa=corners(a),bb=corners(b);
  return axes.every(t=>{const proj=(p:P)=>p.x*Math.cos(t)-p.z*Math.sin(t),x=aa.map(proj),y=bb.map(proj);
    return Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y))>EPS;});
}
export function assiseRect(p:P,a:number,hx:number,hz:number):Rect{return {...p,a,hx,hz};}
const points=(r:Rect,nx=16,nz=12)=>Array.from({length:nx+1},(_,i)=>-r.hx+i*2*r.hx/nx).flatMap(u=>Array.from({length:nz+1},(_,j)=>pos(r,u,-r.hz+j*2*r.hz/nz)));
function forbidden(f:Terrain,p:P){
 return !!(f.dock&&dist(p,f.dock.land)<1.5||f.shelters?.some(s=>Math.abs(p.x-s.center.x)<=s.halfX+.35&&Math.abs(p.z-s.center.z)<=s.halfZ+.35||Math.abs(p.x-s.center.x)<=s.halfX+.35&&p.z>=s.center.z&&p.z<=s.approach.z+.45));
}
const validGround=(f:Terrain,p:P)=>finite(p)&&f.height(p)>=.36&&f.standable(p)&&!forbidden(f,p);
function foot(f:Terrain,p:P,bottom:number,kind:AssiseKind,max:number):Foot|null{
 const y=f.height(p),r=kind==='pierre'?.22:.11,h=[-r,0,r].flatMap(u=>[-r,0,r].map(v=>({x:p.x+u,z:p.z+v}))).map(q=>validGround(f,q)?f.height(q):Infinity);
 const length=bottom-y;
 if(!Number.isFinite(y+length)||length<.035-EPS||length>max+EPS||h.some(v=>!Number.isFinite(v))||Math.max(...h)-Math.min(...h)>(kind==='pierre'?.28:.30))return null;
 return {...p,y,length};
}
function bracesFor(feet:Foot[],bottom:number):Brace[]{
 const out:Brace[]=[];
 for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]]){
  const x=feet[a],z=feet[b];if(Math.max(x.length,z.length)<.60)continue;
  // A pair of braces per face, both actually start/end on a post.
  for(const [q,r] of [[x,z],[z,x]]){
   const from={x:q.x,z:q.z,y:q.y+Math.min(.16,q.length*.3)},to={x:r.x,z:r.z,y:bottom-Math.min(.12,r.length*.25)};
   out.push({from,to,length:Math.hypot(from.x-to.x,from.y-to.y,from.z-to.z)});
  }
 }
 return out;
}
function rampGeometry(f:Terrain,p:Assise):Ramp|null{
 if(!p.entry)return null;
 const [u,v]=dirs[p.entry],edge=u?ASSISE_X:ASSISE_Z,inner=pos(p,u*edge,v*edge),outer=pos(p,u*(edge+RAMP_LEN),v*(edge+RAMP_LEN));
 const yaw=norm(p.a+(u?Math.PI/2:0)),cx=(inner.x+outer.x)/2,cz=(inner.z+outer.z)/2;
 const box:Rect={x:cx,z:cz,a:yaw,hx:RAMP_W/2,hz:RAMP_LEN/2};
 const at=(d:number,c:number)=>pos(p,u*(edge+d)+v*c,v*(edge+d)-u*c);
 // End sits on the actual terrain; short inclined connector, not a snap teleport.
 const endGround=Array.from({length:5},(_,i)=>at(RAMP_LEN,-RAMP_W/2+i*RAMP_W/4));
 if(endGround.some(q=>!validGround(f,q)))return null;
 const endY=Math.max(...endGround.map(f.height))+.065;
 if(Math.abs(endY-p.top)/RAMP_LEN>.75||Math.abs(endY-f.height(outer))>.18+EPS)return null;
 const fy=(d:number)=>p.top+(endY-p.top)*d/RAMP_LEN;
 for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){
  const d=i*RAMP_LEN/12,q=at(d,-RAMP_W/2+j*RAMP_W/6);
  if(!validGround(f,q)||fy(d)-.055<f.height(q)-EPS)return null;
 }
 const feet=[.60,1.08].flatMap(d=>[-.31,.31].map(c=>foot(f,at(d,c),fy(d)-.055,'bois',1.45)));
 if(feet.some(q=>!q))return null;
 const approach=at(RAMP_LEN+.43,0);
 if(!validGround(f,approach))return null;
 return {box,side:p.entry,inner,outer,approach,endY,top:p.top,feet:feet as Foot[],cost:bag(3+Math.ceil((feet as Foot[]).reduce((s,q)=>s+q.length,0)/2),2,1)};
}
function floorMax(f:Terrain,box:Rect){const ps=points(box);return ps.every(q=>validGround(f,q))?Math.max(...ps.map(f.height)):null;}
export function assiseGeometry(f:Terrain,d:Assise){
 if(!finite(d)||!Number.isInteger(d.id)||d.id<1||d.id>1e5||!Number.isFinite(d.top)||!Number.isFinite(d.a)||Math.abs(d.a)>Math.PI+EPS||!['bois','pierre'].includes(d.kind)||d.entry!==undefined&&!sides.includes(d.entry))return no('Assise invalide.');
 const box=boxOf(d),ground=floorMax(f,box);
 if(ground===null||d.top<ground+DECK_DEPTH+.035-EPS)return no('Sol sec, libre et plancher au-dessus du terrain requis.');
 const bottom=d.top-DECK_DEPTH,max=d.kind==='bois'?2.8:1.05;
 const feet=[[-ASSISE_X,-ASSISE_Z],[-ASSISE_X,ASSISE_Z],[ASSISE_X,-ASSISE_Z],[ASSISE_X,ASSISE_Z]].map(([u,v])=>foot(f,pos(d,u,v),bottom,d.kind,max));
 if(feet.some(q=>!q))return no('Quatre appuis stables dans la course des supports requis.');
 const fs=feet as Foot[],braces=d.kind==='bois'?bracesFor(fs,bottom):[];
 const ramp=rampGeometry(f,d);
 if(d.entry&&!ramp)return no('Raccord de marche non porté ou seuil trop haut.');
 const geometry:AssiseGeometry={assise:d,box,feet:fs,braces,...(ramp?{ramp}:{}),cost:bag(0,0,0)};

 return {ok:true as const,geometry};
}

/** Inherited geometry only, not a player-placeable assise: no separate inventory or build API. */
export function previewInheritedAssise(f:Terrain,p:P){
 const a=0,box={...p,a,hx:ASSISE_X,hz:ASSISE_Z},h=floorMax(f,box);if(h===null)return no('Sol sec et libre requis.');
 return assiseGeometry(f,{...p,a,id:1,top:h+.14,kind:'bois',entry:'south'});
}
export function assiseBoxes(g:AssiseGeometry){return [g.box,...(g.ramp?[g.ramp.box]:[])];}
