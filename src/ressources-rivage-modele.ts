import * as T from 'three';
const forms={
 logs:{min:[-.63814,-.00587,-.30201],max:[.59289,.56325,.48715],tri:564},
 rocks:{min:[-.76990,-.19360,-.45744],max:[.68882,.92466,.58643],tri:549},
 reeds:{min:[-.70575,-.06173,-.69013],max:[.70870,1.56510,.71595],tri:476},
} as const;
export type ResourceLookKey=keyof typeof forms;
type Part=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type Look={parts:Record<ResourceLookKey,Part>;material:T.MeshStandardMaterial};

export function selectRivageResources(scene:T.Object3D):Look|null{
 const parts:Partial<Look['parts']>={};
 let material:T.MeshStandardMaterial|undefined, valid=true;
 const id=new T.Matrix4().elements;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
   if(!(o instanceof T.Mesh)||!valid)return;
   const name=o.name as ResourceLookKey,bounds=forms[name],g=o.geometry as T.BufferGeometry,m=o.material;
   const {position,normal,uv,color}=g.attributes;
   if(!Object.hasOwn(forms,name)||parts[name]||o instanceof T.SkinnedMesh||o instanceof T.InstancedMesh||
      !(m instanceof T.MeshStandardMaterial)||!m.map||m.transparent||(material&&m!==material)||
      !position||!uv||!normal||!color||g.groups.length>1||
      [normal,uv,color].some(a=>a.count!==position.count)||
      o.matrixWorld.elements.some((v,i)=>!Number.isFinite(v)||Math.abs(v-id[i])>1e-5)){
     valid=false;return;
   }
   const count=g.index?.count??position.count;
   g.computeBoundingBox();const b=g.boundingBox!;
   const off=(actual:number[],wanted:readonly number[])=>actual.some((v,i)=>!Number.isFinite(v)||Math.abs(v-wanted[i])>.015);
   if(count<3||count%3!==0||count>bounds.tri*3||off(b.min.toArray(),bounds.min)||off(b.max.toArray(),bounds.max)){
     valid=false;return;
   }
   for(let i=0;i<uv.count;i++){
     if([uv.getX(i),uv.getY(i)].some(v=>!Number.isFinite(v)||v<0||v>1)){valid=false;return;}
   }
   parts[name]=o as Part;material=m;
 });
 return valid&&material&&parts.logs&&parts.rocks&&parts.reeds?
   {parts:parts as Look['parts'],material}:null;
}
