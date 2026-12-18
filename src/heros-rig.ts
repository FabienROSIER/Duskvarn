import { Bone, Box3, Mesh, MeshStandardMaterial, Object3D, SkinnedMesh, Vector3 } from 'three';

const joints=['Hips','Spine','Cape','UpperArm_L','UpperArm_R','ForeArm_L','ForeArm_R','Hand_L','Hand_R',
  'Thigh_L','Thigh_R','Shin_L','Shin_R','Foot_L','Foot_R'] as const;
const anchors={Sole_L:'Foot_L',Sole_R:'Foot_R',Grip_R:'Hand_R'} as const;
type Bones=Record<typeof joints[number],Bone>;
type Markers=Record<keyof typeof anchors,Object3D>;
type RigCheck={ok:true;bones:Bones;markers:Markers;triangles:number}|{ok:false;reason:string};

export function inspectHeroRig(root:Object3D):RigCheck{
  const reject=(reason:string):RigCheck=>({ok:false,reason});
  const meshes:SkinnedMesh[]=[], visual:Mesh[]=[];
  root.traverse(ob=>{if(ob instanceof Mesh)visual.push(ob);if(ob instanceof SkinnedMesh)meshes.push(ob);});
  if(!meshes.length)return reject('Modèle sans maillage articulé.');
  const skeletonBones=new Set(meshes.flatMap(m=>m.skeleton.bones));
  const bones={} as Bones;
  for(const name of joints){
    const matches=[...skeletonBones].filter(b=>b.name===name);
    if(matches.length!==1)return reject('Articulation absente ou ambiguë : '+name);
    bones[name]=matches[0];
  }
  const markers={} as Markers;
  for(const name of Object.keys(anchors) as (keyof Markers)[]){
    const marker=root.getObjectByName(name);
    let branch=marker?.parent;
    while(branch&&branch!==bones[anchors[name]])branch=branch.parent;
    if(!marker||!branch)return reject('Repère non rattaché à son articulation : '+name);
    markers[name]=marker;
  }
  const materials=new Set(visual.flatMap(m=>Array.isArray(m.material)?m.material:[m.material]));
  const triangles=visual.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
  if(!Number.isFinite(triangles)||triangles>5000||materials.size>2
    ||![...materials].some(m=>m instanceof MeshStandardMaterial&&m.map)){
    return reject('Texture absente ou budget graphique dépassé.');
  }
  root.updateMatrixWorld(true);
  const box=new Box3();
  for(const mesh of meshes)box.union(new Box3().setFromObject(mesh));
  const h=box.max.y-box.min.y;
  if(!Number.isFinite(h)||h<2.1||h>2.6||Math.abs(box.min.y)>.16)return reject('Échelle ou origine du modèle incorrecte.');
  for(const marker of [markers.Sole_L,markers.Sole_R]){
    const p=marker.getWorldPosition(new Vector3());
    if(!Number.isFinite(p.y)||Math.abs(p.y)>.16)return reject('Repère de semelle hors du sol.');
  }
  return {ok:true,bones,markers,triangles};
}
