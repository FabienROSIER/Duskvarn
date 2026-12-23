import * as T from 'three';import type {CalcairePart} from './calcaire-blender.ts';
import {shoalWorldHeight} from './shoal.ts';
export const aiguillesCalcaireName='Aiguilles blanches · bord extérieur de la corniche';
export const lameCalcaireName='Lames calcaires · Blender';
export function aiguillesMatrices(seed:number){const side=(seed>>>0)%2===0?1:-1;const shape=new T.Object3D();return [[19,-5.7,2.4],[32,-7.2,3.8],[36,-7.2,2.85]].map(([x,z,h],i)=>{shape.position.set(x,shoalWorldHeight(seed,x,z*side)+h/2-.2,z*side);shape.scale.set(1,h,1);shape.rotation.z=(i-1)*.11;shape.updateMatrix();return shape.matrix.clone();});}
/** The GLB owner retains geometry/material/texture. The view owns only instance data. */
export function mountCalcaire(parent:T.Object3D,part:CalcairePart,name:string,matrices:readonly T.Matrix4[],colors?:readonly T.Color[]){const existing=parent.getObjectByName(name);if(existing instanceof T.InstancedMesh){if(existing.geometry!==part.geometry||existing.material!==part.material)throw Error('Calcaire : propriétaire incohérent');return existing;}
 const batch=new T.InstancedMesh(part.geometry,part.material,matrices.length);batch.name=name;batch.raycast=()=>{};matrices.forEach((m,i)=>{batch.setMatrixAt(i,m);if(colors)batch.setColorAt(i,colors[i%colors.length]);});batch.computeBoundingSphere();parent.add(batch);return batch;}
export function detachCalcaire(parent:T.Object3D,name:string){const existing=parent.getObjectByName(name);if(existing instanceof T.InstancedMesh){existing.removeFromParent();existing.dispose();}}
export function mountAiguilles(parent:T.Object3D,part:CalcairePart,seed:number){return mountCalcaire(parent,part,aiguillesCalcaireName,aiguillesMatrices(seed));}
