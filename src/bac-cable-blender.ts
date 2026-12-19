import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

export const stoneParts=['Stone1','Stone2','Stone3','Stone4'] as const;
type BasketPart='Basket'|typeof stoneParts[number];
export type BasketModel=Record<BasketPart,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>>;
const bounds={
  Basket:[[-.5365,-.265,-.411],[.5365,.6984,.411]],
  Stone1:[[-.38844,-.05315,-.28030],[-.03156,.13315,.02030]],
  Stone2:[[.03409,-.05874,-.31956],[.34591,.13874,.05956]],
  Stone3:[[-.35289,-.01332,-.04139],[-.06711,.19532,.32139]],
  Stone4:[[.01286,-.01891,-.07059],[.36714,.20091,.35059]],
} as const;

export async function makeCableBasket(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const model:Partial<BasketModel>={};
  let valid=true,tris=0;
  const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<.000015;
  const identity=new T.Matrix4().elements;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const k=Object.hasOwn(bounds,o.name)?o.name as BasketPart:undefined;
    const g=o.geometry as T.BufferGeometry,m=o.material;
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!k||model[k]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
        !(m instanceof T.MeshStandardMaterial)||!m.map||
        !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
        o.matrixWorld.elements.some((v,i)=>!near(v,identity[i]))){
      valid=false;return;
    }
    const count=(g.index?.count??p.count)/3;
    if(!Number.isInteger(count)||count<=0){valid=false;return;}
    tris+=count;
    const [lo,hi]=bounds[k];
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    valid=k==='Basket'
      ? min.toArray().every((v,i)=>Number.isFinite(v)&&v>=lo[i]-.000015)&&max.toArray().every((v,i)=>Number.isFinite(v)&&v<=hi[i]+.000015)&&min.y<=-.258&&max.y>=.685
      : min.toArray().every((v,i)=>near(v,lo[i]))&&max.toArray().every((v,i)=>near(v,hi[i]));
    if(valid)model[k]=o as BasketModel[BasketPart];
  });
  const a=model.Basket;
  if(!valid||tris>832||!a||!stoneParts.every(k=>model[k]?.material===a.material)){
    releaseStaticModel(scene);throw Error('Bac du câble : géométrie, charge ou atlas hors contrat.');
  }
  a.material.flatShading=true;
  return {model:model as BasketModel,dispose:()=>releaseStaticModel(scene)};
}
