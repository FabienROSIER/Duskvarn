import type {Material,Mesh,Object3D} from 'three';
import type {Building,BuildingMovePlan,State} from './world.ts';
type Part=Pick<Mesh,'geometry'|'material'>;
type Input={owner:State;source:Building;plan:BuildingMovePlan;part:Part;mesh:Mesh;y:number};
const near=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-5;
const neutral=(o:Object3D)=>o.scale.x===1&&o.scale.y===1&&o.scale.z===1&&near(o.rotation.x,0)&&near(o.rotation.z,0);
const zero=(o:Object3D)=>near(o.position.x,0)&&near(o.position.y,0)&&near(o.position.z,0)&&near(o.rotation.y,0)&&neutral(o);
/** Transient receipt of the actual authored crate preview, not a native plan
 * alone. The shared mesh may be loaded after construction of the renderer. */
export function createCrateMoveWitness(stage:Object3D,root:Object3D,group:Object3D,mat:Material){
 type Receipt=Readonly<Input&{geometry:Mesh['geometry'];stock:Building['crate'];bytes:string|undefined;present:boolean;previous:Mesh['onAfterRender'];callback:Mesh['onAfterRender']}>;
 let current:Receipt|undefined,drew=false,sealed=false,dead=false;
 function clear(){const c=current;current=undefined;drew=sealed=false;if(c&&c.mesh.onAfterRender===c.callback)c.mesh.onAfterRender=c.previous;}
 function begin(input:Input){
  clear();if(dead)return;
  const previous=input.mesh.onAfterRender;
  const callback:Mesh['onAfterRender']=function(this:Mesh,...args){if(current?.callback===callback&&!dead&&this===current.mesh)drew=true;return previous.apply(this,args);};
  current=Object.freeze({...input,geometry:input.part.geometry,stock:input.source.crate,bytes:JSON.stringify(input.source.crate),present:Object.hasOwn(input.source,'crate'),previous,callback});
  input.mesh.onAfterRender=callback;
 }
 function matches(owner:State,plan:BuildingMovePlan){
  const c=current;if(!c||dead||c.owner!==owner||c.plan!==plan||owner.buildings.find(o=>o.id===plan.id)!==c.source||c.source.kind!=='casier'||c.source.support||c.source.crate!==c.stock||Object.hasOwn(c.source,'crate')!==c.present||JSON.stringify(c.source.crate)!==c.bytes)return false;
  stage.updateWorldMatrix(true,false);if(stage.matrixWorld.elements.some((v,i)=>!near(v,i%5===0?1:0)))return false;
  const p=plan.pose,o=plan.origin,m=c.mesh;
  return c.source.x===o.x&&c.source.z===o.z&&c.source.a===o.a&&stage.visible&&root.visible&&root.parent===stage&&group.visible&&group.parent===root&&m.parent===group&&m.visible&&group.children.length===1&&zero(group)&&zero(m)&&neutral(root)&&
   near(root.position.x,p.x)&&near(root.position.y,c.y)&&near(root.position.z,p.z)&&near(root.rotation.y,p.a)&&m.geometry===c.geometry&&c.part.geometry===c.geometry&&m.material===mat&&mat.visible&&mat.opacity>0&&!!m.geometry.getAttribute('position')?.count&&m.onAfterRender===c.callback;
 }
 function seal(){const c=current;sealed=!!c&&drew&&matches(c.owner,c.plan);}
 function ready(owner:State,plan:BuildingMovePlan){return sealed&&drew&&matches(owner,plan);}
 function dispose(){clear();dead=true;}
 return {begin,clear,seal,ready,dispose};
}
