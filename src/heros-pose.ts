import {Bone, Quaternion, Vector3} from 'three';

/** Apply a world-space IK target through the arbitrary bind axes exported by Blender. */
export function aimLimb(bone:Bone,child:Bone){
  const bind=bone.quaternion.clone();
  const from=child.position.clone().applyQuaternion(bind).normalize();
  const target=new Vector3(), offset=new Quaternion();
  return (worldTarget:Readonly<Vector3>):boolean=>{
    target.set(worldTarget.x,worldTarget.y,worldTarget.z);
    if(bone.parent){
      bone.parent.worldToLocal(target);
    }
    target.sub(bone.position);
    if(!(target.lengthSq()>1e-10)||!Number.isFinite(target.lengthSq())||from.lengthSq()<.5)return false;
    offset.setFromUnitVectors(from,target.normalize());
    bone.quaternion.copy(offset.multiply(bind));
    bone.updateMatrix();
    return true;
  };
}
