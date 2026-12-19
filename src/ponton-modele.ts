import * as T from 'three';
import type {Dock} from './navigation.ts';

type V=[number,number,number];
const boards=['PlankA','PlankB','PlankC'] as const;
const order=[0,1,2,0,2,1,0,2,1,0,1] as const;
export const types={
  PlankA:[.57,.087,1.64],PlankB:[.57,.087,1.64],PlankC:[.57,.087,1.64],
  Stringer:[.16,1,.16],Pile:[.24,.65,.24],
} as const;
const keys=Object.keys(types) as (keyof typeof types)[];
export const boardTilt=[.015,0,.013] as const;

export function pierLayout({land,berth}:Pick<Dock,'land'|'berth'>){
  const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
  const at=(t:number,y:number,dz=0):V=>[mix(land.x,berth.x,t),y,mix(land.z,berth.z,t)+dz];
  return {
    boards:order.map((n,i)=>({part:boards[n],at:at((i+.5)/11,.42)})),
    stringers:[-.65,.65].map(z=>({from:at(0,.42,z),to:at(1,.32,z)})),
    piles:[-.65,.65].flatMap(z=>[.25,.50,.75].map(t=>({from:at(t,-.18,z),to:at(t,.47,z)}))),
  };
}

type Piece=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Parts=Record<keyof typeof types,Piece>;
export type Pier=Parts;

export function selectPier(scene:T.Object3D):Pier|null{
  const parts:Partial<Parts>={};
  let valid=true;
  const identity=new T.Matrix4().elements;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const k=Object.hasOwn(types,o.name)?o.name as keyof typeof types:undefined;
    const g=o.geometry as T.BufferGeometry, m=o.material, p=g.getAttribute('position');
    if(!k||parts[k]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
      !(m instanceof T.MeshStandardMaterial)||!m.map||!p||!g.hasAttribute('normal')||!g.hasAttribute('uv')||
      o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)){
      valid=false;return;
    }
    const n=g.index?.count??p.count;
    if(n<3||n%3!==0||n>168){valid=false;return;}
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    const size=max.clone().sub(min).toArray(),lower=min.toArray(),upper=max.toArray();
    // Aucune surface du nouveau modèle ne déborde des volumes existants, notamment sous le canot.
    valid=types[k].every((v,i)=>Number.isFinite(size[i])&&size[i]>=v*.90&&lower[i]>=-v/2-1e-5&&upper[i]<=v/2+1e-5);
    if(valid)parts[k]=o as Piece;
  });
  const a=parts.PlankA;
  if(!valid||!a||!keys.every(k=>parts[k]?.material===a.material))return null;
  const p=parts as Parts,tri=(m:Piece)=>(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3;
  const cost=order.reduce<number>((n,i)=>n+tri(p[boards[i]]),0)+2*tri(p.Stringer)+6*tri(p.Pile);
  return cost<=720?p:null;
}
