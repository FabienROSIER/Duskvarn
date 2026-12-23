import * as T from 'three';
export const TETHER_SEGMENTS=18;
export type TetherModel=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export type TetherRoute={upper:Readonly<{x:number;y:number;z:number}>;lower:Readonly<{x:number;y:number;z:number}>};
/** Les points de l'ancien TubeGeometry utilisaient getPointAt (longueur d'arc).
 * Le segment Blender est posé par 18 matrices, sans fabrication de géométrie.
 * Jonction intérieure de 0,5 mm par extrémité pour éviter un interstice ; ancres finales exactes. */
export function tetherMatrices({upper:u,lower:l}:TetherRoute):T.Matrix4[]{
 class Sag extends T.Curve<T.Vector3>{constructor(){super();}getPoint(t:number,target=new T.Vector3()){return target.set(T.MathUtils.lerp(u.x,l.x,t),T.MathUtils.lerp(u.y,l.y,t)-1.12*t*(1-t),T.MathUtils.lerp(u.z,l.z,t));}}
 const path=new Sag(),vertical=new T.Vector3(0,1,0),out:T.Matrix4[]=[];
 for(let i=0;i<TETHER_SEGMENTS;i++){
  const a=path.getPointAt(i/TETHER_SEGMENTS),b=path.getPointAt((i+1)/TETHER_SEGMENTS),axis=b.clone().sub(a).normalize();
  if(i>0)a.addScaledVector(axis,-.0005);if(i+1<TETHER_SEGMENTS)b.addScaledVector(axis,.0005);
  out.push(new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(vertical,axis),new T.Vector3(1,a.distanceTo(b),1)));
 }
 return out;
}
/** Vraie source métrique issue du Blender post-planche. Aucun proxy toléré. */
export function selectTether(root:T.Object3D):TetherModel|null{
 let found:TetherModel|undefined,valid=true;const id=new T.Matrix4().elements,eps=.000015;
 root.updateWorldMatrix(true,true);root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!valid)return;
  const g=o.geometry as T.BufferGeometry,m=o.material,p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  if(found||o.name!=='Segment'||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||!(m instanceof T.MeshStandardMaterial)||!m.map||!p||p.itemSize!==3||!n||n.itemSize!==3||n.count!==p.count||!uv||uv.itemSize!==2||uv.count!==p.count||
    o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-id[i])>eps)||(g.index?.count??p.count)!==28*3){valid=false;return;}
  g.computeBoundingBox();const {min,max}=g.boundingBox!;
  if(Math.abs(min.y+.5)>eps||Math.abs(max.y-.5)>eps||min.x<-.023-eps||max.x>.023+eps||min.z<-.023-eps||max.z>.023+eps||max.x-min.x<.040||max.z-min.z<.040){valid=false;return;}
  for(let i=0;i<p.count;i++){
   const radius=Math.hypot(p.getX(i),p.getZ(i));if(!Number.isFinite(radius)||radius<.020||radius>.023+eps||!Number.isFinite(p.getY(i))||!Number.isFinite(n.getX(i))||!Number.isFinite(n.getY(i))||!Number.isFinite(n.getZ(i))||!Number.isFinite(uv.getX(i))||!Number.isFinite(uv.getY(i))||uv.getX(i)<-eps||uv.getX(i)>1+eps||uv.getY(i)<-eps||uv.getY(i)>1+eps){valid=false;return;}
  }
  found=o as TetherModel;
 });return valid&&found?found:null;
}
