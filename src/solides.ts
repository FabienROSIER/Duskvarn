/** Empreintes au sol en mètres : aucun lien avec le chargement des maillages. */
export type FootPoint={x:number;z:number};
type Corner=readonly [x:number,z:number];
type Edge={a:Corner;ux:number;uz:number;len:number;nx:number;nz:number};
export type Footprint={edges:readonly Edge[];minX:number;maxX:number;minZ:number;maxZ:number};
export type Hit={fraction:number;nx:number;nz:number};
const EPS=1e-7;
export const PLAYER_CLEARANCE=.29, CREATURE_CLEARANCE=.31;

export function footprint(corners:readonly Corner[]):Footprint{
  // Polygone convexe et sommets en sens positif dans le plan X/Z.
  return {edges:corners.map((a,i)=>{
    const b=corners[(i+1)%corners.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    return {a,ux:dx/len,uz:dz/len,len,nx:dz/len,nz:-dx/len};
  }),minX:Math.min(...corners.map(p=>p[0])),maxX:Math.max(...corners.map(p=>p[0])),
    minZ:Math.min(...corners.map(p=>p[1])),maxZ:Math.max(...corners.map(p=>p[1]))};
}
export function rectangle(minX:number,maxX:number,minZ:number,maxZ:number){
  return footprint([[minX,minZ],[maxX,minZ],[maxX,maxZ],[minX,maxZ]]);
}
// Traverses de la palissade et poteaux : Rivage/Mur.glb et secours depuis render.ts.
export const WALL=rectangle(-1.385,1.385,-.195,.265);
// Socle du refuge : silhouettes des principaux volumes porteurs, projetées à hauteur des jambes.
// Le dos irrégulier et les deux piliers sont distincts : aucun polygone devant l'entrée (+Z).
export const REFUGE=[
  footprint([[-2.90,-1.95],[-2.52,-2.61],[-1.88,-2.82],[-1.20,-2.72],[-1.16,-2.04],[-1.57,-1.68],[-2.06,-1.38],[-2.66,-1.23],[-2.94,-1.54]]),
  footprint([[-1.43,-2.57],[-.99,-2.85],[.67,-2.96],[1.84,-2.78],[2.28,-2.49],[2.29,-1.95],[1.79,-1.80],[-1.19,-1.92],[-1.44,-2.12]]),
  footprint([[-2.67,-1.47],[-2.30,-1.80],[-1.82,-1.70],[-1.60,-1.26],[-1.64,-.96],[-2.02,-.64],[-2.35,-.61],[-2.66,-.91]]),
  footprint([[1.51,-1.38],[1.83,-1.84],[2.35,-1.82],[2.54,-1.40],[2.55,-.99],[2.27,-.63],[1.96,-.63],[1.65,-.88]]),
] as const;

export function frame(origin:FootPoint,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  return {
    local(p:FootPoint):FootPoint{
      const dx=p.x-origin.x,dz=p.z-origin.z;
      return {x:dx*c+dz*s,z:dz*c-dx*s};
    },
    normal(x:number,z:number):FootPoint{return {x:x*c-z*s,z:x*s+z*c};}
  };
}

function broad(h:Footprint,a:FootPoint,b:FootPoint,r:number){
  return !(Math.max(a.x,b.x)<h.minX-r||Math.min(a.x,b.x)>h.maxX+r||
    Math.max(a.z,b.z)<h.minZ-r||Math.min(a.z,b.z)>h.maxZ+r);
}
function surface(h:Footprint,p:FootPoint){
  let face=-Infinity,fx=0,fz=0,d2=Infinity,bx=0,bz=0;
  for(const e of h.edges){
    const x=p.x-e.a[0],z=p.z-e.a[1],side=x*e.nx+z*e.nz;
    if(side>face){face=side;fx=e.nx;fz=e.nz;}
    const v=Math.max(0,Math.min(e.len,x*e.ux+z*e.uz)),dx=x-v*e.ux,dz=z-v*e.uz,q=dx*dx+dz*dz;
    if(q<d2){d2=q;bx=dx;bz=dz;}
  }
  if(face<=0)return {distance:face,nx:fx,nz:fz};
  const d=Math.sqrt(d2);return {distance:d,nx:bx/d,nz:bz/d};
}
export function occupied(h:Footprint,p:FootPoint,r:number){
  return broad(h,p,p,r)&&surface(h,p).distance<r-EPS;
}
function segmentHull(h:Footprint,a:FootPoint,b:FootPoint){
  let lo=0,hi=1;
  for(const e of h.edges){
    const side=(a.x-e.a[0])*e.nx+(a.z-e.a[1])*e.nz;
    const run=(b.x-a.x)*e.nx+(b.z-a.z)*e.nz;
    if(Math.abs(run)<EPS){if(side>=-EPS)return false;continue;}
    const t=-side/run;
    if(run<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);
    if(lo>=hi-EPS)return false;
  }
  return true;
}
/** Segment brut, pour la vision et les coups ; pas de rayon de personnage ajouté. */
export function lineBlocked(h:Footprint,a:FootPoint,b:FootPoint){
  return broad(h,a,b,0)&&segmentHull(h,a,b);
}
/** Intersection du disque balayé avec la forme, y compris les coins arrondis par le rayon. */
function swept(h:Footprint,a:FootPoint,b:FootPoint,r:number){
  if(!broad(h,a,b,r))return false;
  if(surface(h,b).distance<r-EPS||segmentHull(h,a,b))return true;
  const dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;
  if(len2<EPS*EPS)return false;
  // Si les segments ne se croisent pas, leur distance minimale est sur au moins une extrémité.
  return h.edges.some(e=>{
    const x=e.a[0]-a.x,z=e.a[1]-a.z,t=Math.max(0,Math.min(1,(x*dx+z*dz)/len2));
    return (x-t*dx)**2+(z-t*dz)**2<(r-EPS)**2;
  });
}
export function sweep(h:Footprint,from:FootPoint,to:FootPoint,r:number):Hit|undefined{
  if(!broad(h,from,to,r))return;
  const a=surface(h,from),dx=to.x-from.x,dz=to.z-from.z;
  if(a.distance<-EPS)return; // Les positions héritées déjà dans le solide peuvent ressortir.
  if(a.distance<r-EPS){
    // Un ancien carnet à la lisière peut s'éloigner, mais pas augmenter le recouvrement.
    if(dx*a.nx+dz*a.nz>=-EPS)return;
    return {fraction:0,nx:a.nx,nz:a.nz};
  }
  if(!swept(h,from,to,r))return;
  let lo=0,hi=1;
  for(let i=0;i<10;i++){
    const half=(lo+hi)*.5,p={x:from.x+dx*half,z:from.z+dz*half};
    if(swept(h,from,p,r))hi=half;else lo=half;
  }
  const n=surface(h,{x:from.x+dx*lo,z:from.z+dz*lo});
  return {fraction:lo,nx:n.nx,nz:n.nz};
}
