import {frame,lineBlocked,occupied,WALL,type FootPoint} from './solides.ts';
type Ecran = FootPoint & { a: number };
const portée=3.2;
const incidence=.58;

export function courantCoupe(abrité:FootPoint,ventDe:FootPoint,ecrans:readonly Ecran[],sol:(p:FootPoint)=>number):boolean{
  const norme=Math.hypot(ventDe.x,ventDe.z),haut=sol(abrité);
  if(!Number.isFinite(norme+haut)||norme<.001)return false;
  const dx=ventDe.x/norme,dz=ventDe.z/norme;
  const amont={x:abrité.x+portée*dx,z:abrité.z+portée*dz};
  return ecrans.some(e=>{
    if(Math.hypot(e.x-abrité.x,e.z-abrité.z)>portée+1.4||!Number.isFinite(e.a))return false;
    const paroi=frame(e,e.a),normal=paroi.normal(0,1);
    // A palisade parallel to the gust does not shelter a strip.
    if(Math.abs(normal.x*dx+normal.z*dz)<incidence)return false;
    const de=paroi.local(abrité),vers=paroi.local(amont);
    if(occupied(WALL,de,0)||!lineBlocked(WALL,de,vers))return false;
    const ecart=sol(e)-haut;
    return Number.isFinite(ecart)&&ecart>=-.7&&ecart<=.8;
  });
}
