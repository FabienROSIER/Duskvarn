import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
type Model=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Asset={model:Model,dispose():void};
type Status='attente'|'chargement'|'erreur'|'blender';
export function selectPoisson(scene:T.Object3D):Model|null{
  const node=scene.children[0];scene.updateWorldMatrix(true,true);
  if(scene.children.length!==1||!(node instanceof T.Mesh)||node instanceof T.InstancedMesh||node instanceof T.SkinnedMesh||node.name!=='PoissonVeillemer'||node.children.length||node.matrixWorld.elements.some((v,i)=>Math.abs(v-new T.Matrix4().elements[i])>1e-5))return null;
  const g=node.geometry as T.BufferGeometry,m=node.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  if(!(m instanceof T.MeshStandardMaterial)||!m.map||m.transparent||m.opacity!==1||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||(g.index?.count??p.count)!==57||Array.from(p.array).some(v=>!Number.isFinite(v))||Array.from(uv.array).some(v=>!Number.isFinite(v)||v<0||v>1))return null;
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  if(![...min.toArray(),...max.toArray()].every((v,i)=>Math.abs(v-(i<3?-.23818223178386688:.23818223178386688))<2e-5))return null;
  return node as Model;
}
export function makeBancVeillemer(model:Model,z=0){
  const banc=new T.InstancedMesh(model.geometry,model.material,9);banc.name='banc-veillemer';
  const fish=new T.Object3D();for(let i=0;i<9;i++){
    fish.position.set(-5.6+(i%3)*.65,.15,z+1.6+Math.floor(i/3)*.45);
    fish.scale.set(1.45,.38,.72);fish.rotation.y=.3*(i%3);fish.updateMatrix();banc.setMatrixAt(i,fish.matrix);
  }banc.instanceMatrix.needsUpdate=true;banc.raycast=()=>{};return banc;
}
export async function makePoissonBlender(url:string):Promise<Asset>{
  const {scene,animations}=await new GLTFLoader().loadAsync(url),model=selectPoisson(scene);
  if(!model||animations.length){releaseStaticModel(scene);throw Error('Poisson Veillemer : maillage/atlas hors contrat.');}
  let disposed=false;return {model,dispose(){if(!disposed){disposed=true;releaseStaticModel(scene);}}};
}
export function createPoissonSlot(load:(attempt:number)=>Promise<Asset>,onStatus:(status:Status)=>void=()=>{},timeout=12000){
 let status:Status='attente',asset:Asset|undefined,pending:Promise<void>|undefined,dead=false,attempt=0;
 function set(value:Status){status=value;onStatus(value);}
 function request(retry=false){if(dead||asset||pending||status==='erreur'&&!retry)return pending;set('chargement');const id=++attempt;
  pending=new Promise<Asset>((resolve,reject)=>{let expired=false;const timer=setTimeout(()=>{expired=true;reject(Error('Délai poissons dépassé.'));},timeout);void Promise.resolve().then(()=>load(id)).then(model=>{if(expired)model.dispose();else{clearTimeout(timer);resolve(model);}},error=>{clearTimeout(timer);if(!expired)reject(error);});}).then(model=>{if(dead){model.dispose();return;}asset=model;set('blender');},()=>{if(!dead)set('erreur');}).finally(()=>{pending=undefined;});return pending;
 }return {request,status:()=>status,model:()=>asset?.model,dispose(){if(dead)return;dead=true;asset?.dispose();asset=undefined;}};
}
