import {Box3,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,SkinnedMesh,type Object3D} from 'three';
/** Board-authored .121 GLB: one textured mesh, exact Grip_R-relative historical bounds. */
export function inspectAxeModel(root:Object3D){
  const meshes:Mesh[]=[];root.traverse(node=>{if(node instanceof Mesh)meshes.push(node);});
  if(meshes.length!==1||root.children.length!==1||root.children[0]!==meshes[0])return false;
  const m=meshes[0],g=m.geometry,mat=m.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  if(m.name!=='Hache_de_silex'||m.children.length||m instanceof SkinnedMesh||m instanceof InstancedMesh||m.morphTargetInfluences?.length||
      !(mat instanceof MeshStandardMaterial)||!mat.map||mat.transparent||mat.opacity!==1||mat.emissiveMap||mat.emissive.r||mat.emissive.g||mat.emissive.b||
      g.index?.count!==1392||p?.count!==964||p.itemSize!==3||n?.count!==964||n.itemSize!==3||uv?.count!==964||uv.itemSize!==2||
      ![p,n,uv].every(a=>Array.from(a.array).every(Number.isFinite))||Array.from(uv.array).some(v=>v<0||v>1)||
      Array.from(g.index.array).some(v=>!Number.isInteger(v)||v<0||v>=p.count))return false;
  root.updateMatrixWorld(true);const identity=new Matrix4().elements;
  if([root,m].some(o=>o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5)))return false;
  const box=new Box3().setFromObject(root);
  return [...box.min.toArray(),...box.max.toArray()].every((v,i)=>Math.abs(v-[-.07385393,-.439,-.092,.144,.415,.192][i])<.0001);
}
