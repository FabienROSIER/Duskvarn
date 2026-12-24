import type {BufferGeometry,Group,Material,Mesh,Object3D} from 'three';
import type {State} from './world.ts';
type Building=State['buildings'][number];
type Part={geometry:BufferGeometry;material:Material|Material[]};
type Mounted={b:Building;root:Group;atelier?:Mesh};
/** Read-only identity check: no procedural fallback, approximate pose, or stale owner. */
export function mountedSupplyPart(stage:Object3D,mounted:Mounted|undefined,b:Building|undefined,y:number,part:Part|undefined){
 if(!mounted||!b||!part||!Number.isFinite(y))return false;
 const {root,atelier:mesh}=mounted,eps=1e-5;
 const neutral=(o:Object3D)=>o.rotation.x===0&&o.rotation.z===0&&o.scale.x===1&&o.scale.y===1&&o.scale.z===1;
 return mounted.b===b&&root.parent===stage&&stage.visible&&root.visible&&!!mesh&&mesh.parent===root&&mesh.visible&&
  mesh.geometry===part.geometry&&mesh.material===part.material&&neutral(root)&&neutral(mesh)&&mesh.rotation.y===0&&mesh.position.lengthSq()===0&&
  Math.abs(root.position.x-b.x)<eps&&Math.abs(root.position.y-y)<eps&&Math.abs(root.position.z-b.z)<eps&&Math.abs(root.rotation.y-b.a)<eps;
}
