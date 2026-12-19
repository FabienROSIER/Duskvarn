import * as T from 'three';
import type {CableState} from './cable.ts';

export const stationOrigins={
  UpperFrame:[0,0,0],UpperWheel:[0,-.04,0],
  LowerFrame:[0,0,0],LowerDrum:[0,-.04,0],LowerCrank:[.45,-.83,0],
} as const;
type Part=keyof typeof stationOrigins;
const keys=Object.keys(stationOrigins) as Part[];
type Piece=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export type StationSet=Record<Part,Piece>;
const bounds:Record<Part,{min:number[];max:number[];span:number[]}>={
  UpperFrame:{min:[-.611,-2.69,-.19],max:[.611,.215,.692],span:[1.06,2.77,.63]},
  LowerFrame:{min:[-.611,-2.189,-.19],max:[.611,.217,.692],span:[1.06,2.29,.63]},
  UpperWheel:{min:[-.285,-.182,-.182],max:[.285,.182,.182],span:[.43,.30,.31]},
  LowerDrum:{min:[-.285,-.182,-.182],max:[.285,.182,.182],span:[.34,.31,.31]},
  LowerCrank:{min:[-.050,-.131,-.130],max:[.318,.362,.130],span:[.29,.40,.18]},
};

export function selectStations(scene:T.Object3D):StationSet|null{
  const parts:Partial<StationSet>={};let valid=true,cost=0;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const k=Object.hasOwn(stationOrigins,o.name)?o.name as Part:undefined;
    const g=o.geometry as T.BufferGeometry,material=o.material,p=g.getAttribute('position');
    if(!k||parts[k]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
      !(material instanceof T.MeshStandardMaterial)||!material.map||!p||!g.hasAttribute('normal')||!g.hasAttribute('uv')){
      valid=false;return;
    }
    const [x,y,z]=stationOrigins[k],u=new T.Matrix4().makeTranslation(x,y,z).elements;
    if(o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-u[i])>1e-5)){valid=false;return;}
    const n=g.index?.count??p.count;
    cost+=n;
    if(n<3||n%3!==0||cost>3600){valid=false;return;}
    g.computeBoundingBox();const {min,max}=g.boundingBox!,b=bounds[k];
    const l=min.toArray(),h=max.toArray();
    valid=b.min.every((v,i)=>Number.isFinite(l[i])&&Number.isFinite(h[i])&&l[i]>=v&&h[i]<=b.max[i]&&h[i]-l[i]>=b.span[i]);
    if(valid)parts[k]=o as Piece;
  });
  const a=parts.UpperFrame;
  if(!valid||!a||!keys.every(k=>parts[k]?.material===a.material))return null;
  return parts as StationSet;
}

/** Le câble fige déjà sa vraie progression au frein ; aucune avance par horloge du rendu. */
export function cableMechanics(progress:number,phase:CableState['phase']|undefined,braked:boolean,reduced:boolean){
  if(reduced||!Number.isFinite(progress)||phase!=='descente'&&phase!=='retour')
    return {state:'repos',wheel:0,drum:0,crank:0} as const;
  const p=T.MathUtils.clamp(progress,0,1);
  // Démultiplication visuelle entière : pas de saut en arrivant et le retour repart dans le sens opposé.
  const turn=(ratio:number)=>((p*ratio)%1)*2*Math.PI;
  return {state:braked?'frein':phase,wheel:turn(7),drum:-turn(5),crank:-turn(3)} as const;
}
