/** Real authored visual contract only; future mount must supply actual readiness. */
import {Mesh,MeshStandardMaterial,BufferGeometry,type Object3D} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
const contract={
 cadre:{name:'VoletCadreUnit',tris:264,min:[-.1,0,-.45],max:[.1,1,.45]},
 tendu:{name:'VoletTenduUnit',tris:248,min:[-.023,.09,-.395],max:[.023,1,.395]},
 replie:{name:'VoletReplieUnit',tris:160,min:[-.04392739,.08,-.395],max:[.04392739,.25413126,.395]},
 liaison:{name:'VoletLiaisonUnit',tris:88,min:[-1.25,0,-.05],max:[1.25,.06,.05]},
 poignee:{name:'VoletPoigneeUnit',tris:132,min:[-.07,0,-.06],max:[.07,.4,.06]}
} as const;
type Unit=Mesh<BufferGeometry,MeshStandardMaterial>;export type VoletParts=Record<keyof typeof contract,Unit>;
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<1e-5;
export function selectDentVolet(scene:Object3D):VoletParts|null{
 if(scene.children.length!==5)return null;scene.updateWorldMatrix(true,true);let shared:MeshStandardMaterial|undefined;const out:Partial<VoletParts>={};
 for(const key of Object.keys(contract) as (keyof typeof contract)[]){
  const c=contract[key],matches=scene.children.filter(o=>o.name===c.name),m=matches[0];
  if(matches.length!==1||!(m instanceof Mesh)||m.children.length||m.matrixWorld.elements.some((v,i)=>!near(v,i%5===0?1:0)))return null;
  const g=m.geometry as BufferGeometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  const image=(mat instanceof MeshStandardMaterial?mat.map?.image:null) as {width?:number;height?:number}|null;
  if(!(mat instanceof MeshStandardMaterial)||!mat.map||mat.opacity!==1||mat.transparent||image?.width!==512||image?.height!==256||shared&&shared!==mat||p?.itemSize!==3||n?.itemSize!==3||uv?.itemSize!==2||p.count!==n.count||p.count!==uv.count||(g.index?.count??p.count)!==3*c.tris||
   [p,n,uv].some(a=>Array.from(a.array).some(v=>!Number.isFinite(v)))||Array.from(uv.array).some(v=>v<0||v>1)||g.index&&Array.from(g.index.array).some(v=>!Number.isInteger(v)||v<0||v>=p.count))return null;
  g.computeBoundingBox();if(!g.boundingBox!.min.toArray().every((v,i)=>near(v,c.min[i]))||!g.boundingBox!.max.toArray().every((v,i)=>near(v,c.max[i])))return null;
  out[key]=m as Unit;shared=mat;
 }
 return out as VoletParts;
}
export async function makeDentVoletBlender(url:string){
 const {scene,animations}=await new GLTFLoader().loadAsync(url),parts=selectDentVolet(scene);
 if(!parts||animations.length){releaseStaticModel(scene);throw Error('Volet Dent : atlas/maillages/pivots hors contrat.');}
 let disposed=false;return {scene,parts,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
