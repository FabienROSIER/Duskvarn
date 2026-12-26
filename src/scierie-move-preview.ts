import type {Material,Mesh,Object3D} from 'three';
import type {Building,BuildingMovePlan,State} from './world.ts';
import {bladeHeight} from './scierie-modele.ts';
type Part=Pick<Mesh,'geometry'|'material'>;
type Input={owner:State;source:Building;plan:BuildingMovePlan;level:boolean;part:Part;bladePart:Part;y:number};
const near=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-5;
const neutral=(o:Object3D)=>o.scale.x===1&&o.scale.y===1&&o.scale.z===1&&near(o.rotation.x,0)&&near(o.rotation.z,0);
const zero=(o:Object3D)=>near(o.position.x,0)&&near(o.position.y,0)&&near(o.position.z,0)&&near(o.rotation.y,0)&&neutral(o);
/** A transient receipt over the existing authored preview. Drawing and native
 * authority are independent: a missing draw can never approve the plan. */
export function createSawmillMoveWitness(stage:Object3D,root:Object3D,group:Object3D,base:Mesh,blade:Mesh,mat:Material){
 let current:Readonly<Input&{baseGeometry:Mesh['geometry'];bladeGeometry:Mesh['geometry']}>|undefined;
 let a=false,b=false,sealed=false,dead=false;
 const originalBase=base.onAfterRender,originalBlade=blade.onAfterRender;
 const afterBase:Mesh['onAfterRender']=function(this:Mesh,...args){if(current&&!dead)a=true;return originalBase.apply(this,args);};
 const afterBlade:Mesh['onAfterRender']=function(this:Mesh,...args){if(current&&!dead)b=true;return originalBlade.apply(this,args);};
 base.onAfterRender=afterBase;blade.onAfterRender=afterBlade;
 function clear(){current=undefined;a=b=sealed=false;}
 function begin(input:Input){clear();if(dead)return;current=Object.freeze({...input,baseGeometry:input.part.geometry,bladeGeometry:input.bladePart.geometry});}
 function matches(owner:State,plan:BuildingMovePlan){const c=current;if(!c||dead||c.owner!==owner||c.plan!==plan||owner.buildings.find(o=>o.id===plan.id)!==c.source||c.source.kind!=='scierie'||c.source.batch||!!c.source.improved!==c.level)return false;
  stage.updateWorldMatrix(true,false);
  if(stage.matrixWorld.elements.some((v,i)=>!near(v,i%5===0?1:0)))return false;
  const p=plan.pose,o=plan.origin;
  return c.source.x===o.x&&c.source.z===o.z&&c.source.a===o.a&&stage.visible&&root.visible&&root.parent===stage&&group.visible&&group.parent===root&&base.parent===group&&blade.parent===group&&base.visible&&blade.visible&&group.children.length===2&&zero(group)&&zero(base)&&neutral(root)&&neutral(blade)&&
   near(root.position.x,p.x)&&near(root.position.y,c.y)&&near(root.position.z,p.z)&&near(root.rotation.y,p.a)&&near(blade.position.x,0)&&near(blade.position.y,bladeHeight)&&near(blade.position.z,0)&&near(blade.rotation.y,0)&&
   base.geometry===c.baseGeometry&&c.part.geometry===c.baseGeometry&&blade.geometry===c.bladeGeometry&&c.bladePart.geometry===c.bladeGeometry&&base.material===mat&&blade.material===mat&&mat.visible&&mat.opacity>0&&!!base.geometry.getAttribute('position')?.count&&!!blade.geometry.getAttribute('position')?.count;
 }
 function seal(){const c=current;sealed=!!c&&a&&b&&matches(c.owner,c.plan);}
 function ready(owner:State,plan:BuildingMovePlan){return sealed&&a&&b&&matches(owner,plan);}
 function dispose(){clear();dead=true;if(base.onAfterRender===afterBase)base.onAfterRender=originalBase;if(blade.onAfterRender===afterBlade)blade.onAfterRender=originalBlade;}
 return {begin,clear,seal,ready,dispose};
}
