import {Bone,MathUtils,Object3D,Quaternion,Vector3} from 'three';
import type {State} from './world.ts';
import {bindFendFeet} from './fend-sel-appuis.ts';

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
  const feet=bindFendFeet(actor);
  const phases=['traque','alerte','charge','fuite'] as const;
  const target=[0,0,0,0],weights=[0,0,0,0],before=[0,0,0,0];
  const bodyDelta=[0,0,0],lastDelta=[0,0,0],beforeDelta=[0,0,0];
  const angles=[0,0,0,0,0,0];
  let previous:Phase|undefined, recovery=0, recoveryAge=0, previousReduced=false;
  const update=(phase:Phase,seconds=Infinity,reduced=false,motion?:{dt:number;ground?:(x:number,z:number)=>number})=>{
    const dt=MathUtils.clamp(motion?.dt??0,0,.075),changed=previous!==phase;
    const footbeat=feet(phase,dt,reduced,motion?.ground);
    target.fill(0);bodyDelta.fill(0);
    target[phases.indexOf(phase)]=1;
    if(!reduced){
      if(phase==='alerte'){
        target[1]=MathUtils.smoothstep(seconds,0,.13);
        const load=MathUtils.smoothstep(seconds,.62,1.05);
        bodyDelta[0]=-.18*load;bodyDelta[1]=-.11*load;bodyDelta[2]=.235*load;
      }else if(phase==='charge'){
        const drive=MathUtils.smoothstep(seconds,0,.17);
        const thrust=MathUtils.smoothstep(seconds,.018,.13)*(1-MathUtils.smoothstep(seconds,.14,.29));
        target[1]=1-drive;target[2]=drive;
        bodyDelta[0]=-.18*(1-drive)-.028*thrust;
        bodyDelta[1]=-.11*(1-drive)+.057*thrust;
        bodyDelta[2]=.235*(1-drive)+.058*thrust;
      }
    }
    if(changed){
      recovery=!reduced&&!previousReduced&&phase==='fuite'?(previous==='charge'?.24:previous==='alerte'?.14:0):0;
      recoveryAge=0;
      if(recovery){for(let i=0;i<4;i++)before[i]=weights[i];for(let i=0;i<3;i++)beforeDelta[i]=lastDelta[i];}
    }else if(recovery){
      recoveryAge+=dt;
      if(recoveryAge>=recovery||reduced)recovery=0;
    }
    previous=phase;previousReduced=reduced;
    if(recovery){
      const release=MathUtils.smoothstep(recoveryAge,0,recovery);
      const dip=recovery===.24?MathUtils.smoothstep(recoveryAge,0,.075)*(1-MathUtils.smoothstep(recoveryAge,.075,.22)):0;
      for(let i=0;i<4;i++)target[i]=MathUtils.lerp(before[i],target[i],release);
      for(let i=0;i<3;i++)bodyDelta[i]=MathUtils.lerp(beforeDelta[i],bodyDelta[i],release);
      bodyDelta[0]-=.079*dip;
      bodyDelta[2]+=.083*dip;
    }
    // A small compression on the driven diagonal, not an idle or in-place loop.
    if(!reduced&&!recovery&&(phase==='traque'||phase==='charge'||phase==='fuite')){
      const gait=phase==='charge'?MathUtils.smoothstep(seconds,0,.17):1;
      bodyDelta[0]+=footbeat*.016*gait;
      bodyDelta[2]+=footbeat*.018*gait;
    }
    const unchanged=weights.every((x,i)=>x===target[i])&&lastDelta.every((x,i)=>x===bodyDelta[i]);
    if(unchanged&&!changed)return;
    for(let i=0;i<4;i++)weights[i]=target[i];
    for(let i=0;i<3;i++)lastDelta[i]=bodyDelta[i];
    actor.getWorldQuaternion(actorQ);
    // Each joint is updated relative to the pose imported from Blender.
    for(const [name,{bone,rotation,position}] of rest){
      bone.quaternion.copy(rotation);bone.position.copy(position);
      angles.fill(0);
      for(let i=1;i<phases.length;i++){
        const v=poses[phases[i]][name];if(!v||weights[i]===0)continue;
        for(let j=0;j<6;j++)angles[j]+=v[j]*weights[i];
      }
      if(name==='Body'){
        angles[1]+=bodyDelta[0];angles[2]+=bodyDelta[1];angles[3]+=bodyDelta[2];
      }
      bone.parent!.getWorldQuaternion(q).invert();
      vector.set(angles[0],angles[1],angles[2]).applyQuaternion(actorQ).applyQuaternion(q);
      bone.position.add(vector);
      for(let i=0;i<3;i++){
        const angle=angles[i+3];
        if(Math.abs(angle)<1e-6)continue;
        bone.getWorldQuaternion(q).invert();
        vector.copy(axes[i]).applyQuaternion(actorQ).applyQuaternion(q).normalize();
        bone.rotateOnAxis(vector,angle);
      }
    }
  };
  return Object.assign(update,{reset(){
    feet('traque',0,true,undefined);previous=undefined;recovery=0;
  }});
}
