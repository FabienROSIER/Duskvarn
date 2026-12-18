import {Bone,Box3,Mesh,MeshStandardMaterial,Object3D,SkinnedMesh,Vector3} from 'three';

const footCodes=['FL','FR','BL','BR'] as const;
type FootCode=typeof footCodes[number];
const bonesToFind=[
  'Anchor','Body','Plate_Center','Plate_L','Plate_R',
  'Arm_L','Arm_R','Claw_L','Claw_R','Jaw_L','Jaw_R','Tip_L','Tip_R',
  'Leg_FL','Leg_FR','Leg_BL','Leg_BR','Shin_FL','Shin_FR','Shin_BL','Shin_BR',
] as const;
type Bones=Record<typeof bonesToFind[number],Bone>;
type Soles=Record<FootCode,Bone>;
type Measured={ok:true;mesh:SkinnedMesh;bones:Bones;soles:Soles;triangles:number}|{ok:false;reason:string};

/** Reject an ill-formed model without switching away from the readable built-in enemy. */
export function inspectFendSelRig(root:Object3D):Measured{
  const bad=(reason:string):Measured=>({ok:false,reason});
  const meshes:Mesh[]=[],objects:Object3D[]=[];
  root.traverse(ob=>{if(ob instanceof Mesh)meshes.push(ob);objects.push(ob);});
  const mesh=meshes[0];
  if(meshes.length!==1||!(mesh instanceof SkinnedMesh))return bad('Un seul maillage articulé est attendu.');
  const m=mesh.material;
  if(!(m instanceof MeshStandardMaterial)||!m.map)return bad('Albédo texturé absent ou plusieurs matériaux.');
  const tris=(mesh.geometry.index?.count??mesh.geometry.attributes.position?.count??0)/3;
  if(!Number.isInteger(tris)||tris<=0||tris>3600)return bad('Budget du Fend-Sel dépassé.');
  const bones={} as Bones;
  for(const name of bonesToFind){
    const hits=mesh.skeleton.bones.filter(b=>b.name===name);
    if(hits.length!==1)return bad('Articulation absente ou ambiguë : '+name);
    bones[name]=hits[0];
  }
  const parents=[['Body','Anchor'],['Plate_Center','Body'],['Plate_L','Body'],['Plate_R','Body'],
    ['Arm_L','Body'],['Arm_R','Body'],['Claw_L','Arm_L'],['Claw_R','Arm_R'],['Jaw_L','Claw_L'],['Jaw_R','Claw_R'],
    ['Tip_L','Claw_L'],['Tip_R','Claw_R']] as const;
  for(const [child,parent] of parents)if(bones[child].parent!==bones[parent])return bad('Chaîne désarticulée : '+child);
  root.updateMatrixWorld(true);
  const box=new Box3().setFromObject(mesh),sz=box.getSize(new Vector3());
  if(![sz.x,sz.y,sz.z,box.min.y].every(Number.isFinite)||sz.x<2.5||sz.x>3.6||sz.z<2.2||sz.z>3.35
    ||sz.y<.85||sz.y>2.65||Math.abs(box.min.y)>.16)return bad('Échelle ou origine incompatibles avec la collision.');
  const soles={} as Soles;
  for(const k of footCodes){
    const hits=objects.filter(o=>o.name==='Sole_'+k);
    if(hits.length!==1)return bad('Semelle absente ou ambiguë : '+k);
    const sole=hits[0],shin=bones[`Shin_${k}` as const],leg=bones[`Leg_${k}` as const];
    if(!(sole instanceof Bone)||!mesh.skeleton.bones.includes(sole)||sole.parent!==shin
      ||shin.parent!==leg||leg.parent!==bones.Anchor)return bad('Semelle détachée de la patte : '+k);
    const p=sole.getWorldPosition(new Vector3());
    if(![p.x,p.y,p.z].every(Number.isFinite)||Math.abs(p.y)>.16)return bad('Semelle hors du sol : '+k);
    soles[k]=sole;
  }
  return {ok:true,mesh,bones,soles,triangles:tris};
}
