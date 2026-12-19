import * as T from 'three';

type Workbench=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;

/** Les données de l’aperçu et du modèle fini partagent le même point zéro. */
export function selectWorkbench(scene:T.Object3D):Workbench|null{
  const parts:T.Mesh[]=[];
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{if(o instanceof T.Mesh)parts.push(o);});
  const m=parts[0];
  if(parts.length!==1||m.name!=='Workbench'||!(m.material instanceof T.MeshStandardMaterial)||
    !m.material.map||m instanceof T.SkinnedMesh||m instanceof T.InstancedMesh)return null;
  const e=m.matrixWorld.elements, identity=new T.Matrix4().elements;
  if(e.some((v,i)=>!Number.isFinite(v)||Math.abs(v-identity[i])>1e-5))return null;
  const g=m.geometry, p=g.getAttribute('position');
  if(!p||!g.hasAttribute('uv')||!g.hasAttribute('normal')||(g.index?.count??p.count)>5700)return null;
  g.computeBoundingBox();
  const b=g.boundingBox!;
  const size=b.getSize(new T.Vector3()), center=b.getCenter(new T.Vector3());
  if(![...b.min.toArray(),...b.max.toArray()].every(Number.isFinite)||
    size.x<1.80||size.x>2.31||size.z<.80||size.z>1.22||
    b.min.y<-.31||b.min.y>.035||b.max.y<1.12||b.max.y>1.53||
    Math.abs(center.x)>.16||Math.abs(center.z)>.14)return null;
  return m as Workbench;
}
