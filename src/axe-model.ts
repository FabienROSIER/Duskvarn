import {Box3,Mesh,MeshStandardMaterial,type Object3D} from 'three';
/** The authored historical GLB has one textured mesh and Grip_R-relative bounds. */
export function inspectAxeModel(root:Object3D){
  const meshes:Mesh[]=[];root.traverse(node=>{if(node instanceof Mesh)meshes.push(node);});
  if(meshes.length!==1)return false;
  const m=meshes[0],g=m.geometry;
  if(!(m.material instanceof MeshStandardMaterial)||!m.material.map||g.index?.count!==6444||g.getAttribute('position')?.count!==4020||g.getAttribute('normal')?.count!==4020||g.getAttribute('uv')?.count!==4020)return false;
  root.updateMatrixWorld(true);const box=new Box3().setFromObject(root);
  return [...box.min.toArray(),...box.max.toArray()].every((v,i)=>Math.abs(v-[-.07385393,-.439,-.092,.144,.415,.192][i])<.0001);
}
