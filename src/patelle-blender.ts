import {BufferGeometry,InstancedMesh,Mesh,MeshStandardMaterial,Object3D,SkinnedMesh} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseStaticModel} from './detruire-maillage.ts';
import {patellePose,type PatellePhase,type PatellePose} from './patelle-pose.ts';

export const PATELLE_SCALE=.85;
const contract={
  Base:{pivot:[0,0,0],triangles:196},
  Coque:{pivot:[0,.27,-.97],triangles:316},
  Levre:{pivot:[0,.21,.45],triangles:228},
} as const;
type Name=keyof typeof contract;
type Part=Mesh<BufferGeometry,MeshStandardMaterial>;
type PatelleRig={root:Object3D;base:Part;shell:Part;lip:Part};

const close=(v:number,target:number)=>Number.isFinite(v)&&Math.abs(v-target)<1e-5;
function neutral(node:Object3D,at:readonly number[]){
  return node.position.toArray().every((v,i)=>close(v,at[i]))&&
    node.quaternion.toArray().every((v,i)=>close(v,i===3?1:0))&&
    node.scale.toArray().every(v=>close(v,1));
}

/** Validate the authored mesh and pivots, independent of rendering or loading transport. */
export function selectPatelleRig(scene:Object3D):PatelleRig|null{
  const [root]=scene.children;
  if(!root||root instanceof Mesh||root.name!=='PatelleRoot'||scene.children.length!==1||
    root.children.length!==3||!neutral(root,[0,0,0]))return null;
  let common:MeshStandardMaterial|undefined;
  const parts={} as Record<Name,Part>;
  for(const name of Object.keys(contract) as Name[]){
    const part=root.children.find(p=>p.name===name), spec=contract[name];
    if(!(part instanceof Mesh)||part instanceof SkinnedMesh||part instanceof InstancedMesh||
      part.children.length!==0||!neutral(part,spec.pivot))return null;
    const g=part.geometry as BufferGeometry,m=part.material;
    const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    if(!(m instanceof MeshStandardMaterial)||!m.map||m.transparent||m.opacity!==1||
      m.emissiveMap||m.emissive.r!==0||m.emissive.g!==0||m.emissive.b!==0||
      (common&&m!==common)||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||
      !uv||uv.itemSize!==2||uv.count!==p.count||(g.index?.count??p.count)!==3*spec.triangles)return null;
    common=m;parts[name]=part as Part;
  }
  parts.Base.geometry.computeBoundingBox();
  if(!close(parts.Base.geometry.boundingBox!.min.y,0))return null;
  return {root,base:parts.Base,shell:parts.Coque,lip:parts.Levre};
}

export function applyPatellePose(rig:PatelleRig,p:PatellePose){
  // +Z is forward: negative X pitch tips the front up around the authored rear hinge.
  rig.shell.rotation.x=p.shellPitch;
  rig.shell.scale.y=p.shellHeight;
  rig.shell.position.y=contract.Coque.pivot[1]+p.shellDrop;
  rig.lip.rotation.x=p.lipPitch;
  rig.lip.scale.y=p.lipHeight;
  rig.lip.position.y=contract.Levre.pivot[1]+p.lipLift;
}

export async function makePatelleBlender(url:string){
  const {scene}=await new GLTFLoader().loadAsync(url);
  const rig=selectPatelleRig(scene);
  if(!rig){releaseStaticModel(scene);throw Error('Patelle : pivots, maillage ou atlas hors contrat.');}
  // Keep the outer scene neutral; terrain tilt and azimuth belong to its caller.
  rig.root.scale.setScalar(PATELLE_SCALE);
  let disposed=false;
  return {scene,pose(phase:PatellePhase,remaining=0,reduced=false){
    if(!disposed)applyPatellePose(rig,patellePose(phase,remaining,reduced));
  },dispose(){
    if(!disposed){disposed=true;releaseStaticModel(scene);}
  }};
}
