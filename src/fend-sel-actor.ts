import {Bone,MathUtils,Object3D,Quaternion,Vector3} from 'three';
import type {State} from './world.ts';

type Phase=NonNullable<State['enemy']>['phase'];
type Transform=readonly [number,number,number,number,number,number];
const axes=[new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)];
// Rotations in model axes: +X anatomical left, +Y up, +Z forward.
const poses:Record<Phase,Partial<Record<string,Transform>>>={
  traque:{},
  alerte:{
    Body:[0,.127,0, -.145,0,0],
    Plate_Center:[0,0,0, -.035,0,0],
    Plate_L:[.149,.066,0, -.107,0,.61],
    Plate_R:[-.149,.065,0, -.107,0,-.61],
    Arm_L:[.028,.028,.021, -.36,.36,-.038],
    Arm_R:[-.025,.032,.024, -.397,-.34,.039],
    Claw_L:[0,0,0, -.092,.030,0],
    Claw_R:[0,0,0, -.105,-.027,0],
    Jaw_L:[0,0,0, -.047,-.36,0],
    Jaw_R:[0,0,0, -.085,.34,0],
  },
  charge:{
    Body:[0,-.014,.021, .19,0,0],
    Plate_Center:[0,0,0, .008,0,0],
    Plate_L:[.099,.044,0, -.047,0,.393],
    Plate_R:[-.099,.044,0, -.047,0,-.393],
    Arm_L:[.009,.020,.020, -.137,.15,0],
    Arm_R:[-.007,.027,.022, -.176,-.137,0],
    Claw_L:[0,0,0, -.066,.009,0],
    Claw_R:[0,0,0, -.075,-.011,0],
    Jaw_L:[0,0,0, -.040,-.27,0],
    Jaw_R:[0,0,0, -.062,.25,0],
  },
  fuite:{
    Body:[0,-.037,0,.081,0,0],
    Claw_L:[0,.014,0,-.040,-.046,0],
    Claw_R:[0,.018,0,-.035,.051,0]
  },
};

export function bindFendActor(actor:Object3D){
  const vector=new Vector3(), q=new Quaternion(), actorQ=new Quaternion();
  const names=[...new Set(Object.values(poses).flatMap(Object.keys))], rest=new Map<string,{bone:Bone;rotation:Quaternion;position:Vector3}>();
  for(const name of names){
    const bone=actor.getObjectByName(name);
    if(!(bone instanceof Bone)||!bone.parent)throw Error('Articulation du Fend-Sel absente : '+name);
    rest.set(name,{bone,rotation:bone.quaternion.clone(),position:bone.position.clone()});
  }
  const walk=['FL','FR','BL','BR'].map(k=>{
    const upper=actor.getObjectByName('Leg_'+k),lower=actor.getObjectByName('Shin_'+k);
    if(!(upper instanceof Bone)||!(lower instanceof Bone))throw Error('Patte du Fend-Sel absente : '+k);
    return {upper,lower,upperRest:upper.quaternion.clone(),lowerRest:lower.quaternion.clone()};
  });
  const localX=walk.map(({upper,lower})=>{
    actor.getWorldQuaternion(actorQ);
    return [upper,lower].map(bone=>axes[0].clone().applyQuaternion(actorQ).applyQuaternion(bone.getWorldQuaternion(q).invert()).normalize());
  });
  let previous:Phase|undefined, previousMix=-1;
  const last=[0,0,0,0],idle=[0,0,0,0];
  return (phase:Phase,seconds=Infinity,reduced=false,stride:readonly number[]=idle)=>{
    const steps=phase==='alerte'||reduced?idle:stride;
    // The enemy simulation chooses the phase. Reduced motion skips the short opening, not the pose.
    const blend=reduced||phase!=='alerte'||!Number.isFinite(seconds)?1:MathUtils.smoothstep(seconds,0,.13);
    if(previous===phase&&previousMix===blend&&last.every((v,i)=>v===steps[i]))return;
    previous=phase;previousMix=blend;
    for(const {bone,rotation,position} of rest.values()){
      bone.quaternion.copy(rotation);bone.position.copy(position);
    }
    actor.updateWorldMatrix(true,true);actor.getWorldQuaternion(actorQ);
    for(const [name,v] of Object.entries(poses[phase])){
      if(!v)continue;
      const {bone}=rest.get(name)!;
      bone.parent!.getWorldQuaternion(q).invert();
      vector.set(v[0],v[1],v[2]).applyQuaternion(actorQ).applyQuaternion(q).multiplyScalar(blend);
      bone.position.add(vector);
      for(let i=0;i<3;i++){
        const angle=v[i+3]*blend;
        if(Math.abs(angle)<1e-6)continue;
        bone.getWorldQuaternion(q).invert();
        vector.copy(axes[i]).applyQuaternion(actorQ).applyQuaternion(q).normalize();
        bone.rotateOnAxis(vector,angle);
      }
    }
    for(const [i,{upper,lower,upperRest,lowerRest}] of walk.entries()){
      const swing=steps[i]??0;last[i]=swing;
      upper.quaternion.copy(upperRest);
      upper.rotateOnAxis(localX[i][0],swing);
      lower.quaternion.copy(lowerRest);lower.rotateOnAxis(localX[i][1],-swing*.78);
    }
    actor.updateWorldMatrix(true,true);
  };
}
