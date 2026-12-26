import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {isCanonicalLabReader,type CanonicalLabReader} from './canonical-lab-assets.ts';

const contract={
  hull:[1193,[-.806874,-.227410,-1.751114],[.806874,1.16,1.975621]],
  port:[94,[-1.56,-.196,-.137],[.34,.051360,.137]],
  starboard:[94,[-.34,-.196,-.137],[1.56,.046332,.137]],
} as const;
type PartName=keyof typeof contract;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Parts=Record<PartName,Part>;

const canonicalBoats=new WeakMap<object,CanonicalLabReader>();
export const isCanonicalLabBoat=(boat:unknown,reader:CanonicalLabReader)=>!!boat&&typeof boat==='object'&&canonicalBoats.get(boat)===reader;
export async function makeCanot(url:string,reader?:CanonicalLabReader){
  if(reader&&!isCanonicalLabReader(reader))throw Error('Lecteur canonique non émis.');
  const scene=reader?await reader.load('boat',url):(await new GLTFLoader().loadAsync(url)).scene;
  const release=()=>reader?reader.dispose(scene):releaseStaticModel(scene);
  const parts:Partial<Parts>={};
  let valid=true;
  const near=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<1e-5;
  const identity=new T.Matrix4().elements;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const k=Object.hasOwn(contract,o.name)?o.name as PartName:undefined;
    const g=o.geometry as T.BufferGeometry,m=o.material;
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!k||parts[k]||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||
        !(m instanceof T.MeshStandardMaterial)||!m.map||m.side!==T.DoubleSide||
        !p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
        o.matrixWorld.elements.some((v,i)=>!near(v,identity[i]))){
      valid=false;return;
    }
    const [tris,lo,hi]=contract[k];
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    valid=(g.index?.count??p.count)===3*tris&&min.toArray().every((v,i)=>near(v,lo[i]))&&max.toArray().every((v,i)=>near(v,hi[i]));
    if(valid)parts[k]=o as Part;
  });
  const a=parts.hull;
  if(!valid||!a||parts.port?.material!==a.material||parts.starboard?.material!==a.material){
    release();throw Error('Canot : géométrie, pivots ou atlas hors contrat');
  }
  // Conserver la lecture facettée des maillages du Rivage.
  a.material.flatShading=true;
  const model={parts:parts as Parts,source:scene,dispose:release};if(reader)canonicalBoats.set(model,reader);return model;
}
