import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {releaseStaticModel} from './detruire-maillage.ts';
const contract={AiguilleCalcaire:[56,[-.53693575,-.5,-.62],[.53693575,.5,.62]],LameCalcaire:[56,[-.95105652,-.5,-.80901699],[.95105652,.5,1.]]} as const;
export type CalcairePart=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export type CalcaireModel=Record<keyof typeof contract,CalcairePart>;
const close=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<2e-5;
export function selectCalcaire(scene:T.Object3D):CalcaireModel|null{
 if(scene.children.length!==2)return null;scene.updateWorldMatrix(true,true);const id=new T.Matrix4().elements,parts:Partial<CalcaireModel>={};
 for(const o of scene.children){const key=o.name as keyof typeof contract;if(!Object.hasOwn(contract,key)||parts[key]||o.children.length||!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||o.matrixWorld.elements.some((v,i)=>!close(v,id[i])))return null;
 const g=o.geometry as T.BufferGeometry,m=o.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),[tris,lo,hi]=contract[key];
 if(!(m instanceof T.MeshStandardMaterial)||!m.map||m.transparent||m.opacity!==1||m.metalness!==0||m.emissive.getHex()!==0||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||(g.index?.count??p.count)!==3*tris||Array.from(p.array).some(v=>!Number.isFinite(v))||Array.from(n.array).some(v=>!Number.isFinite(v))||Array.from(uv.array).some(v=>!Number.isFinite(v)||v<0||v>1))return null;
 g.computeBoundingBox();const {min,max}=g.boundingBox!;if(!min.toArray().every((v,i)=>close(v,lo[i]))||!max.toArray().every((v,i)=>close(v,hi[i])))return null;parts[key]=o as CalcairePart;
 }
 return parts.AiguilleCalcaire&&parts.LameCalcaire&&parts.AiguilleCalcaire.material===parts.LameCalcaire.material?parts as CalcaireModel:null;
}
export async function makeCalcaireBlender(url:string){const {scene,animations}=await new GLTFLoader().loadAsync(url),model=selectCalcaire(scene);if(!model||animations.length){releaseStaticModel(scene);throw Error('Calcaire : maillages, atlas ou pivots hors contrat.');}let disposed=false;return {model,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};}
