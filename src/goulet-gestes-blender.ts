import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
/** Original authored bounds and pivots, independent of world collision. */
export const gouletGestesParts={
 AiguillesLevierSocle:[104,[-.2,-.26,-.2],[.2,.79988879,.2]],
 AiguillesLevierPoignee:[76,[-.18,-.00281553,-.05],[.085,.675,.05]],
 AulnaieManivelle:[144,[-.24,0,-.24],[.24,.86,.24]],
 AulnaieBorne:[66,[-.20722283,0,-.22423342],[.23,.89,.22423342]],
 VeillemerCordage:[550,[-.265,0,-.208],[.265,.25759384,.208]]
} as const;
type Key=keyof typeof gouletGestesParts;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export type GouletGestesModel=Record<Key,Part>;
const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<2e-5;
export function selectGouletGestes(scene:T.Object3D):GouletGestesModel|null{
 if(scene.children.length!==5)return null;
 const model:Partial<GouletGestesModel>={},identity=new T.Matrix4().elements;
 scene.updateWorldMatrix(true,true);
 for(const node of scene.children){
  const k=node.name as Key;
  if(!Object.hasOwn(gouletGestesParts,k)||model[k]||node.children.length||!(node instanceof T.Mesh)||node instanceof T.InstancedMesh||node instanceof T.SkinnedMesh||node.matrixWorld.elements.some((v,i)=>!near(v,identity[i])))return null;
  const g=node.geometry as T.BufferGeometry,m=node.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),[tris,lo,hi]=gouletGestesParts[k];
  if(!(m instanceof T.MeshStandardMaterial)||!m.map||m.transparent||m.opacity!==1||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||(g.index?.count??p.count)!==3*tris||Array.from(p.array).some(v=>!Number.isFinite(v))||Array.from(uv.array).some(v=>!Number.isFinite(v)||v<0||v>1))return null;
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  if(!min.toArray().every((v,i)=>near(v,lo[i]))||!max.toArray().every((v,i)=>near(v,hi[i])))return null;
  model[k]=node as Part;
 }
 const first=model.AiguillesLevierSocle;if(!first||Object.values(model).some(p=>p.material!==first.material))return null;
 return model as GouletGestesModel;
}
export async function makeGouletGestesBlender(url:string){
 const {scene,animations}=await new GLTFLoader().loadAsync(url),model=selectGouletGestes(scene);
 if(!model||animations.length){releaseStaticModel(scene);throw Error('Gestes Goulet : pivots, maillage ou atlas hors contrat.');}
 let disposed=false;return {model,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
