import * as T from 'three';
type Piece=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Parts={base:Piece;blade:Piece;stack:Piece};
const roles={Sawmill:'base',Cutter:'blade',Lumber:'stack'} as const;
export const bladeHeight=1.55;

export function selectSawmill(scene:T.Object3D):(Parts&{stackFloor:number})|null{
  const parts:Partial<Parts>={};let valid=true,cost=0;
  scene.updateWorldMatrix(true,true);
  scene.traverse(o=>{
    if(!(o instanceof T.Mesh)||!valid)return;
    const role=Object.hasOwn(roles,o.name)?roles[o.name as keyof typeof roles]:undefined;
    const g=o.geometry as T.BufferGeometry, mat=o.material,p=g.getAttribute('position');
    const expected=new T.Matrix4().makeTranslation(0,role==='blade'?bladeHeight:0,0).elements;
    if(!role||parts[role]||o instanceof T.SkinnedMesh||o instanceof T.InstancedMesh||
      !(mat instanceof T.MeshStandardMaterial)||!mat.map||!p||!g.hasAttribute('normal')||!g.hasAttribute('uv')||
      o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-expected[i])>1e-5)){
      valid=false;return;
    }
    const indices=g.index?.count??p.count;
    cost+=indices;
    if(indices<3||indices%3!==0||cost>5400){valid=false;return;}
    g.computeBoundingBox();const {min,max}=g.boundingBox!;
    const size=max.clone().sub(min),center=min.clone().add(max).multiplyScalar(.5);
    valid=[...min.toArray(),...max.toArray()].every(Number.isFinite)&&Math.abs(center.x)<=.075&&Math.abs(center.z)<=.07;
    if(role==='base'){
      valid=valid&&size.x>=2.1&&size.x<=2.34&&size.z>=.83&&size.z<=1.05&&min.y>=-.15&&min.y<=.03&&max.y>=2.05&&max.y<=2.26;
    }else if(role==='blade'){
      valid=valid&&Math.abs(center.x)<=.035&&Math.abs(center.y)<=.035&&Math.abs(center.z)<=.035&&
        size.x>=.79&&size.x<=.91&&size.y>=.79&&size.y<=.91&&size.z>=.09&&size.z<=.23;
    }else{
      valid=valid&&size.x>=1.55&&size.x<=2.06&&size.z>=.40&&size.z<=.63&&min.y>=.27&&min.y<=.33&&max.y>=.60&&max.y<=.80;
    }
    if(valid)parts[role]=o as Piece;
  });
  const {base,blade,stack}=parts;
  if(!valid||!base||!blade||!stack||base.material!==blade.material||base.material!==stack.material)return null;
  return {base,blade,stack,stackFloor:stack.geometry.boundingBox!.min.y};
}

export function sawPose(batch:{start:number;remaining:number}|undefined,time:number,reduced:boolean){
  if(reduced||!batch||batch.remaining<=0)return {angle:0,moving:false};
  const elapsed=Math.max(0,time-batch.start),total=elapsed+batch.remaining;
  // Un nombre entier de tours laisse la lame revenir à sa pose de repos sans saut à maturité.
  const turns=Math.max(1,Math.round(total*.72));
  return {angle:((elapsed/total)*turns%1)*2*Math.PI,moving:true};
}
export function sawStockY(floor:number,scale:number){return floor*(1-scale);}
