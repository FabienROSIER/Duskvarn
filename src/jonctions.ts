import type {Build,P,State} from './world.ts';
import {furnitureBody} from './solides-usage.ts';
import {frame,WALL} from './solides.ts';

export type Pose=P&{a:number;angleSol?:number;canopySocket?:string};
export type JointAnchor={kind:'extrémité'|'paroi'|'angle'|'caillebotis'|'auvent';ids:string[];point:P};
export type JointResolution={pose:Pose;anchor?:JointAnchor};
type Piece=Pose&{kind:Build};

// Deux murs en angle aigu ont leurs centres très proches. Seule la
// coïncidence des extrémités autorise ce rapprochement.
export function angleAigu(a:Pose,b:Pose){
  if(Math.abs(Math.cos(a.a-b.a))>Math.SQRT1_2+1e-6)return false;
  for(const i of [-1,1])for(const j of [-1,1]){
    const p=point(a,a.a,i*1.3,0),q=point(b,b.a,j*1.3,0);
    if(Math.hypot(p.x-q.x,p.z-q.z)<.001)return true;
  }
  return false;
}
// Enveloppes des maillages, débords compris. Le devant des meubles est en +Z.
const tailles:Partial<Record<Build,[number,number]>>={
  etabli:[1.145,.51],scierie:[1.125,.49],casier:[.56,.37],jardin:[1.09,.775],caillebotis:[.75,.75]
};
export const ajustable=(k:Build)=>!!tailles[k];
// Physical categories only: no defensive or wind-break effects follow from them.
export const paroiFixe=(k:Build)=>k==='mur'||k==='fenetre';
export const paroi=(k:Build)=>paroiFixe(k)||k==='porte';
function sameEndpoint(a:Pose,b:Pose){
  for(const i of [-1,1])for(const j of [-1,1]){
    const p=point(a,a.a,i*1.3,0),q=point(b,b.a,j*1.3,0);
    if(Math.hypot(p.x-q.x,p.z-q.z)<.001)return true;
  }
  return false;
}
function point(p:P,a:number,x:number,z:number){
  const r=frame(p,a).normal(x,z);
  return {x:p.x+r.x,z:p.z+r.z};
}
export function triangle(degres:number){
  const t=Math.tan(degres*Math.PI/360),longueur=Math.min(1.5,.75/t);
  return {demi:longueur/2,largeur:longueur*t};
}
export function contour(b:Piece){
  if(b.angleSol){
    const {demi:d,largeur:l}=triangle(b.angleSol);
    return [[0,-d],[l,d],[-l,d]].map(([x,z])=>point(b,-b.a,x,z));
  }
  const mur=paroi(b.kind), [x,z]=tailles[b.kind]??[WALL.maxX,WALL.maxZ];
  const dos=mur?WALL.minZ:-z;
  return [[-x,dos],[x,dos],[x,z],[-x,z]].map(([u,v])=>point(b,mur?b.a:-b.a,u,v));
}
// Axes séparateurs des deux polygones. Une arête commune est autorisée.
export function conflit(a:Piece,b:Piece):boolean|undefined{
  // The legacy mur/mur exception and distance fallback stay unchanged. For a
  // window pair, only the authored endpoints may overlap. Acute fixed walls and
  // collinear wall/door joints are intentional; other overlap uses their hulls.
  if(a.kind==='mur'&&b.kind==='mur'&&Math.hypot(a.x-b.x,a.z-b.z)<1.7&&angleAigu(a,b))return false;
  const windowPair=(a.kind==='fenetre'||b.kind==='fenetre')&&paroi(a.kind)&&paroi(b.kind);
  if(windowPair&&sameEndpoint(a,b)&&(Math.abs(Math.sin(a.a-b.a))<1e-6&&Math.hypot(a.x-b.x,a.z-b.z)>2.59||paroiFixe(a.kind)&&paroiFixe(b.kind)&&angleAigu(a,b)))return false;
  if(!windowPair&&!ajustable(a.kind)&&!ajustable(b.kind))return;
  if(!ajustable(a.kind)&&!paroi(a.kind)||!ajustable(b.kind)&&!paroi(b.kind))return;
  if(Math.hypot(a.x-b.x,a.z-b.z)>3)return false;
  // Deux meubles peuvent partager le débord de leur plateau. Les pieds
  // restent séparés, avec 15 mm de tolérance par rive pour les tenons.
  const meubles=furnitureBody(a.kind)&&furnitureBody(b.kind);
  function appuis(b:Piece){
    const body=meubles&&furnitureBody(b.kind);
    return body?body.edges.map(({a:[x,z]})=>point(b,-b.a,x-Math.sign(x)*.015,z)):contour(b);
  }
  const A=appuis(a),B=appuis(b);
  function separe(poly:P[]){
    return poly.some((p,i)=>{
      const q=poly[(i+1)%poly.length],proj=(r:P)=>(q.z-p.z)*r.x-(q.x-p.x)*r.z;
      const u=A.map(proj),v=B.map(proj);
      return Math.max(...u)<=Math.min(...v)+1e-6||Math.max(...v)<=Math.min(...u)+1e-6;
    });
  }
  return !separe(A)&&!separe(B);
}
function jointSolve(s:State,kind:Build,p:P,a:number,collected?:Array<{score:number;resolution:JointResolution}>):JointResolution{
  const taille=tailles[kind],libre={x:p.x,z:p.z,a};
  if(!taille)return {pose:libre};
  const murs=s.buildings.filter(b=>paroiFixe(b.kind)&&Math.hypot(p.x-b.x,p.z-b.z)<3);
  const sol=kind==='caillebotis';
  let best:Pose=libre,score=.94,anchor:JointAnchor|undefined;
  function propose(q:Pose,source:JointAnchor,priorite=0){
    const ecart=Math.hypot(p.x-q.x,p.z-q.z)-priorite;
    if(ecart>=(collected ? .94 : score))return;
    const piece={...q,kind};
    if(!s.buildings.some(b=>conflit(piece,b))){
      collected?.push({score:ecart,resolution:{pose:q,anchor:source}});
      if(ecart<score){best=q;score=ecart;anchor=source;}
    }
  }
  for(const [i,m] of murs.entries()){
    const axe=frame(m,m.a),local=axe.local(p);
    const sens=(Math.abs(local.z)<.05?axe.local(s.player).z:local.z)<0?-1:1;
    const limite=1.3-taille[0];
    const x=Math.max(-limite,Math.min(limite,local.x));
    const adosse=(u:number)=>({...point(m,m.a,u,sens*(taille[1]+(sens>0?WALL.maxZ:-WALL.minZ))),a:-m.a+(sens<0?Math.PI:0)});
    const face=(u:number):JointAnchor=>({kind:'paroi',ids:[m.id],point:point(m,m.a,u,sens*(sens>0?WALL.maxZ:-WALL.minZ))});
    propose(adosse(x),face(x));
    // Sur une rangée de parois fixes, l'atelier peut chevaucher la couture
    // du poteau commun, mais pas un vide, une porte ou deux faces différentes.
    // Tous ces meubles font moins de 2,60 m : une seule couture par pose,
    // y compris sur une rangée plus longue (paire locale, jamais une chaîne magique).
    if(!sol)for(const n of murs.slice(i+1)){
      const q=axe.local(n),delta=n.a-m.a;
      if(Math.cos(delta)<=0||Math.abs(Math.sin(delta))>1e-6||!sameEndpoint(m,n)||
         Math.abs(q.z)>=.001||Math.abs(Math.abs(q.x)-2.6)>=.001)continue;
      const lo=Math.min(-1.3,q.x-1.3)+taille[0],hi=Math.max(1.3,q.x+1.3)-taille[0];
      const u=Math.max(lo,Math.min(hi,local.x)),seam=Math.sign(q.x)*1.3;
      if(u-taille[0]>=seam-.001||u+taille[0]<=seam+.001)continue;
      propose(adosse(u),{...face(u),ids:[m.id,n.id]});
    }
    // À un retour de mur, glisser juste assez pour dégager le poteau.
    if(!sol&&murs.length>1)for(const d of [-1,1])for(const jeu of [.195,.265])
      propose(adosse(d*(limite-jeu)),face(d*(limite-jeu)));
    if(!sol)continue;
    for(const n of murs.slice(i+1))for(const u of [-1,1])for(const v of [-1,1]){
      const coin=point(m,m.a,1.3*u,0),autre=point(n,n.a,1.3*v,0);
      if(Math.hypot(coin.x-autre.x,coin.z-autre.z)>.035)continue;
      const dx=m.x+n.x-2*coin.x,dz=m.z+n.z-2*coin.z;
      const actual=360/Math.PI*Math.acos(Math.min(1,Math.hypot(dx,dz)/2.6));
      if(actual<40-1e-6||actual>140+1e-6)continue;
      // Old survey alignments can use non-integer wall bearings. Never round the
      // new triangle wider than the corner; locate its tip using the real walls.
      // The persisted whole-degree shape and the actual model stay equivalent.
      const angleSol=Math.floor(actual+1e-6);
      const yaw=Math.atan2(dx,dz),h=actual*Math.PI/360;
      const cote=(b:Pose)=>frame(b,b.a).local(point(coin,-yaw,0,1)).z>0?WALL.maxZ:-WALL.minZ;
      const left=frame(coin,-yaw).local(m).x<0;
      const l=cote(left?m:n),r=cote(left?n:m);
      const q=point(coin,-yaw,(l-r)/(2*Math.cos(h)),(l+r+.004)/(2*Math.sin(h))+triangle(angleSol).demi);
      propose({...q,a:yaw,angleSol},{kind:'angle',ids:[m.id,n.id],point:coin},.32);
    }
  }
  if(sol)for(const b of s.buildings)if(b.kind===kind&&Math.hypot(p.x-b.x,p.z-b.z)<2.6){
    if(b.angleSol){
      // Only the free base (+Z) has a centred, straight square continuation.
      // The usual polygon checks reject overhang into either wall or other floor.
      const {demi}=triangle(b.angleSol);
      if(frame(b,-b.a).local(p).z>=demi-.15)propose({...point(b,-b.a,0,demi+.75),a:b.a},{kind:'caillebotis',ids:[b.id],point:point(b,-b.a,0,demi)},.1);
      continue;
    }
    for(const [x,z] of [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]])
      propose({...point(b,-b.a,x,z),a:b.a},{kind:'caillebotis',ids:[b.id],point:point(b,-b.a,x/2,z/2)},.1);
  }
  return {pose:best,...(anchor?{anchor}:{})};
}
export function resolveJoint(s:State,kind:Build,p:P,a:number):JointResolution{return jointSolve(s,kind,p,a);}
/** Same authentic solver and tolerance; stable ties retain historical enumeration order. */
export function resolveJointCandidates(s:State,kind:Build,p:P,a:number):JointResolution[]{
 const candidates:Array<{score:number;resolution:JointResolution}>=[];
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(a))return [];
 jointSolve(s,kind,p,a,candidates);
 const seen=new Set<string>();
 return candidates.sort((u,v)=>u.score-v.score).flatMap(({resolution:r})=>{
   const key=JSON.stringify([r.pose,r.anchor?.kind,r.anchor?.ids,r.anchor?.point]);
   if(seen.has(key))return [];seen.add(key);return [r];
 });
}
export function resolveCaillebotisJointCandidates(s:State,p:P,a:number):JointResolution[]{return resolveJointCandidates(s,'caillebotis',p,a);}
export function joindre(s:State,kind:Build,p:P,a:number):Pose{return resolveJoint(s,kind,p,a).pose;}
