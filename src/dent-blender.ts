/** Exact authored Dent laboratory GLB; no procedural substitute. */
import {Mesh,MeshStandardMaterial,BufferGeometry,type Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';

const contract={
 wall:{name:'DentWallUnit',tris:704,min:[-.5,0,-.5],max:[.5,1,.5]},
 roof:{name:'DentRoofUnit',tris:452,min:[-.5,0,-.5],max:[.5,.367,.5]},
 marker:{name:'DentCoastMarker',tris:396,min:[-.310404897,0,-.22],max:[.310404897,2.339805126,.22]}
} as const;
type Unit=Mesh<BufferGeometry,MeshStandardMaterial>;
export type DentParts=Record<keyof typeof contract,Unit>;
export type DentBlender={scene:Object3D;parts:DentParts;dispose():void};
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<1e-5;
export function selectDent(scene:Object3D):DentParts|null{
 if(scene.children.length!==3)return null;
 scene.updateWorldMatrix(true,true);
 const out:Partial<DentParts>={};let shared:MeshStandardMaterial|undefined;
 for(const key of Object.keys(contract) as (keyof typeof contract)[]){
  const c=contract[key],matches=scene.children.filter(o=>o.name===c.name),m=matches[0];
  if(matches.length!==1||!(m instanceof Mesh)||m.children.length||m.matrixWorld.elements.some((v,i)=>!near(v,i%5===0?1:0)))return null;
  const g=m.geometry as BufferGeometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  const image=(mat instanceof MeshStandardMaterial?mat.map?.image:null) as {width?:number;height?:number}|null;
  if(!(mat instanceof MeshStandardMaterial)||mat.opacity!==1||mat.transparent||!mat.map||image?.width!==512||image?.height!==512||shared&&shared!==mat||p?.itemSize!==3||n?.itemSize!==3||uv?.itemSize!==2||
    p.count!==n.count||p.count!==uv.count||(g.index?.count??p.count)!==3*c.tris||
    [p,n,uv].some(a=>Array.from(a.array).some(v=>!Number.isFinite(v)))||Array.from(uv.array).some(v=>v<0||v>1)||g.index&&Array.from(g.index.array).some(v=>!Number.isInteger(v)||v<0||v>=p.count))return null;
  g.computeBoundingBox();if(!g.boundingBox!.min.toArray().every((v,i)=>near(v,c.min[i]))||!g.boundingBox!.max.toArray().every((v,i)=>near(v,c.max[i])))return null;
  shared=mat;out[key]=m as Unit;
 }
 return out as DentParts;
}
export async function makeDentBlender(url:string):Promise<DentBlender>{
 const {scene,animations}=await new GLTFLoader().loadAsync(url),parts=selectDent(scene);
 if(!parts||animations.length){releaseStaticModel(scene);throw Error('Dent : maillages, atlas ou pivots hors contrat');}
 let disposed=false;
 return {scene,parts,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
