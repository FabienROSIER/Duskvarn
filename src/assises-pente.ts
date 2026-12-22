/** Pure laboratory deck geometry. The original ground is never altered. */
import type {NavPoint as P} from './navigation.ts';
import type {State} from './world.ts';
type Bag=State['bag'];
import type {MassifSite} from './massif-terrain.ts';
export const ASSISE_CAPABILITY='massif-assises.lab1',ASSISE_LIMIT=8;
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
 geometry.cost=assemblyMaterials([geometry]);
 return {ok:true as const,geometry};
}
const pointKey=(p:V)=>[p.x,p.z,p.y].map(v=>Math.round(v*1e5)).join(':');
/** Union réelle des deux poteaux de la face adjacente, et des mêmes diagonales.
 * Coût par différence d'assemblage : retirer un module laisse ses pieds partagés aux voisins.
 * Le coût du bois est dimensionné sur sections/longueurs abstraites du jeu (pas kg).
 */
export function assemblyMaterials(gs:AssiseGeometry[]):Bag{
 let total=bag(5*gs.length,0,0);
 for(const kind of ['bois','pierre'] as const){
  const group=gs.filter(g=>g.assise.kind===kind);
  if(!group.length)continue;
  const feet=new Map<string,Foot>(),braces=new Map<string,Brace>();
  for(const g of group){
   for(const p of g.feet)feet.set(pointKey(p),p);
   for(const b of g.braces)braces.set([pointKey(b.from),pointKey(b.to)].sort().join('|'),b);
  }
  const lengths=[...feet.values()].reduce((s,p)=>s+p.length,0),diags=[...braces.values()].reduce((s,b)=>s+b.length,0);
  total=sum(total,kind==='bois'?bag(Math.ceil(lengths/2.2)+Math.ceil(diags/4),Math.ceil(feet.size/2),Math.ceil(group.length/2)+Math.ceil(braces.size/4))
    :bag(0,Math.ceil(feet.size/2)+Math.ceil(lengths/.25),Math.ceil(group.length/2)));
 }
 for(const g of gs)if(g.ramp)total=sum(total,g.ramp.cost);
 return total;
}
export function assiseBoxes(g:AssiseGeometry){return [g.box,...(g.ramp?[g.ramp.box]:[])];}
function surfaceAt(gs:AssiseGeometry[],q:P):number|null{
 let y:number|null=null;
 for(const g of gs){
  if(inside(g.box,q))y=Math.max(y??-Infinity,g.assise.top);
  const r=g.ramp;if(r&&inside(r.box,q)){
   const dx=r.outer.x-r.inner.x,dz=r.outer.z-r.inner.z,t=Math.max(0,Math.min(1,((q.x-r.inner.x)*dx+(q.z-r.inner.z)*dz)/(RAMP_LEN*RAMP_LEN)));
   y=Math.max(y??-Infinity,r.top+(r.endY-r.top)*t);
  }
 }
 return y;
}
function compose<T extends Terrain>(f:T,gs:AssiseGeometry[]){
 if(!gs.length)return f;
 const near=(q:P)=>gs.some(g=>assiseBoxes(g).some(b=>inside(b,q,.5)));
 const surface=(q:P)=>surfaceAt(gs,q),height=(p:P)=>Math.max(f.height(p),surface(p)??-Infinity);
 const standable=(p:P)=>{
  if(!f.standable(p))return false;
  if(!near(p))return true;
  const h=height(p);
  return [[PLAYER,0],[-PLAYER,0],[0,PLAYER],[0,-PLAYER]].every(([x,z])=>{
   const q={x:p.x+x,z:p.z+z};return f.standable(q)&&Math.abs(height(q)-h)<=.40;
  });
 };
 const walkable=(a:P,b:P)=>!near(a)&&!near(b)?f.walkable(a,b):standable(b)&&Math.abs(height(b)-height(a))<=.18+EPS;
 return {...f,height,standable,walkable,deckAt:(p:P)=>surface(p)!==null,snowAt:(p:P)=>surface(p)===null&&f.height(p)>=(f as Partial<MassifSite>).snowline!};
}
function attached(a:Assise,b:Assise){
 if(Math.abs(a.top-b.top)>EPS||Math.abs(norm(a.a-b.a))>EPS)return false;
 const d=local(a,b);return Math.abs(Math.abs(d.x)-ASSISE_X*2)<EPS&&Math.abs(d.z)<EPS||Math.abs(Math.abs(d.z)-ASSISE_Z*2)<EPS&&Math.abs(d.x)<EPS;
}
function traversable(site:Terrain,from:P,to:P){
 const len=dist(from,to),n=Math.max(1,Math.ceil(len/.045));if(!site.standable(from))return false;
 let p=from;for(let i=1;i<=n;i++){const q={x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n};if(!site.walkable(p,q))return false;p=q;}return true;
}
function accessible(f:Terrain,gs:AssiseGeometry[]){
 const site=compose(f,gs),reach=new Set<number>();
 for(const g of gs){
  const p=g.assise;
  const starts=g.ramp?[g.ramp.approach]:sides.map(s=>{const [u,v]=dirs[s],r=u?ASSISE_X:ASSISE_Z;return pos(p,u*(r+.42),v*(r+.42));});
  if(starts.some(q=>surfaceAt(gs,q)===null&&f.standable(q)&&traversable(site,q,p)))reach.add(p.id);
 }
 let changed=true;
 while(changed){changed=false;for(const g of gs)if(!reach.has(g.assise.id)&&gs.some(h=>reach.has(h.assise.id)&&attached(h.assise,g.assise)&&traversable(site,h.assise,g.assise))){reach.add(g.assise.id);changed=true;}}
 return reach.size===gs.length;
}
export function validateAssises(f:Terrain,ds:Assise[]):AssiseGeometry[]|null{
 if(!Array.isArray(ds)||ds.length>ASSISE_LIMIT||new Set(ds.map(d=>d.id)).size!==ds.length)return null;
 const gs:AssiseGeometry[]=[];
 for(const d of ds){
  const g=assiseGeometry(f,d);if(!g.ok)return null;
  if(gs.some(h=>assiseBoxes(h).some(a=>assiseBoxes(g.geometry).some(b=>rectsOverlap(a,b)))))return null;
  if(gs.some(h=>h.feet.some(a=>g.geometry.feet.some(b=>dist(a,b)<.22-EPS&&
   (h.assise.kind!==d.kind||Math.abs(h.assise.top-d.top)>EPS||dist(a,b)>EPS)))))return null;
  gs.push(g.geometry);
 }
 return accessible(f,gs)?gs:null;
}
export function previewAssise(f:Terrain,ds:Assise[],r:AssiseRequest){
 if(ds.length>=ASSISE_LIMIT||!finite(r)||!Number.isFinite(r.a))return no('Position, angle ou limite invalide.');
 const a=norm(r.a),id=Math.max(0,...ds.map(d=>d.id))+1,box={x:r.x,z:r.z,a,hx:ASSISE_X,hz:ASSISE_Z};
 const h=floorMax(f,box);if(h===null)return no('Sol sec et libre requis.');
 const join=ds.find(d=>d.id===r.join);
 const d:Assise={id,x:r.x,z:r.z,a,top:join?.top??h+.14,kind:r.kind,...(r.entry?{entry:r.entry}:{})};
 if(r.join!==undefined&&(!join||!attached(join,d)))return no('Accole une face entière au même niveau.');
 const g=assiseGeometry(f,d);if(!g.ok)return g;
 if(!validateAssises(f,[...ds,d]))return no('Recouvrement ou raccord réel à la terre absent.');
 return {ok:true as const,assise:d,geometry:g.geometry};
}
type Composed<T extends Terrain>=T&{deckAt?:(p:P)=>boolean;snowAt?:(p:P)=>boolean};
const cache=new WeakMap<Assise[],WeakMap<object,unknown>>();
export function withAssises<T extends Terrain>(f:T,ds?:Assise[]):Composed<T>{
 if(!ds?.length)return f;
 let sites=cache.get(ds);if(!sites){sites=new WeakMap;cache.set(ds,sites);}
 const old=sites.get(f as object);if(old)return old as Composed<T>;
 const gs=validateAssises(f,ds);if(!gs)return f;
 const site=compose(f,gs) as Composed<T>;sites.set(f as object,site);return site;
}
