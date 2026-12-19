import {Bone,MathUtils,Object3D,Quaternion,Vector3} from 'three';
import {solveTwoSegments} from './hero-gait.ts';

type Phase='traque'|'alerte'|'charge'|'fuite';
type Ground=(x:number,z:number)=>number;
const codes=['FL','FR','BL','BR'] as const;
const STANCE=.59, TAU=2*Math.PI, FOOT_HOLD=.06, FOOT_SETTLE=.17;
const ease=(t:number)=>MathUtils.smoothstep(t,0,1);

/** Skeletal contacts only. Never move the gameplay root, even if a target is out of reach. */
export function bindFendFeet(actor:Object3D){
  actor.updateWorldMatrix(true,true);
  const legs=codes.map(k=>{
    const upper=actor.getObjectByName('Leg_'+k),lower=actor.getObjectByName('Shin_'+k),sole=actor.getObjectByName('Sole_'+k);
    if(!(upper instanceof Bone)||!(lower instanceof Bone)||!(sole instanceof Bone)||!upper.parent)
      throw Error('Appui du Fend-Sel absent : '+k);
    const rest=actor.worldToLocal(sole.getWorldPosition(new Vector3()));
    const pole=actor.worldToLocal(lower.getWorldPosition(new Vector3())).sub(actor.worldToLocal(upper.getWorldPosition(new Vector3())));
    return {
      upper,lower,sole,rest,pole,upperRest:upper.quaternion.clone(),lowerRest:lower.quaternion.clone(),
      soleRest:actor.getWorldQuaternion(new Quaternion()).invert().multiply(sole.getWorldQuaternion(new Quaternion())),
      upperDirection:lower.position.clone().normalize().applyQuaternion(upper.quaternion),
      lowerDirection:sole.position.clone().normalize().applyQuaternion(lower.quaternion),
      thigh:lower.position.length(),shin:sole.position.length(),
      at:new Vector3(),from:new Vector3(),anchor:new Vector3(),drawn:new Vector3(),air:false,
    };
  });
  const root=new Vector3(),last=new Vector3(),delta=new Vector3(),forward=new Vector3(),base=new Vector3(),hip=new Vector3(),
    aim=new Vector3(),d=new Vector3(),pole=new Vector3(),q=new Quaternion(),modelRotation=new Quaternion();
  const solution={knee:new Vector3(),ankle:new Vector3(),limited:false};
  let ready=false,moving=false,cycle=.04,still=0;
  function orient(bone:Bone,rest:Quaternion,from:Vector3,wanted:Vector3,joint:Vector3){
    bone.parent!.getWorldQuaternion(q).invert();
    d.copy(wanted).sub(joint).applyQuaternion(q).normalize();
    bone.quaternion.setFromUnitVectors(from,d).multiply(rest);
  }
  function apply(leg:typeof legs[number],ground:Ground|undefined){
    const {upper,lower,sole,upperRest,lowerRest,soleRest,drawn:at}=leg;
    if(!ground)return;
    const floor=ground(at.x,at.z);
    const level=Number.isFinite(floor)?MathUtils.clamp(floor,root.y-.17,root.y+.17):root.y;
    aim.set(at.x,level+.008+at.y,at.z);
    upper.getWorldPosition(hip);
    pole.copy(leg.pole).applyQuaternion(modelRotation);
    solveTwoSegments(hip,aim,pole,leg.thigh,leg.shin,solution);
    orient(upper,upperRest,leg.upperDirection,solution.knee,hip);
    orient(lower,lowerRest,leg.lowerDirection,solution.ankle,solution.knee);
    lower.getWorldQuaternion(q).invert();
    sole.quaternion.copy(q).multiply(modelRotation).multiply(soleRest);
  }
  function reset(){
    ready=false;moving=false;cycle=.04;still=0;forward.set(0,0,0);
  }
  return (phase:Phase,dt:number,reduced:boolean,ground:Ground|undefined)=>{
    if(reduced||!ground){
      if(ready)for(const leg of legs){
        leg.upper.quaternion.copy(leg.upperRest);leg.lower.quaternion.copy(leg.lowerRest);
        leg.lower.getWorldQuaternion(q).invert();
        leg.sole.quaternion.copy(q).multiply(actor.getWorldQuaternion(modelRotation)).multiply(leg.soleRest);
      }
      reset();return 0;
    }
    actor.getWorldPosition(root);
    actor.getWorldQuaternion(modelRotation);
    delta.copy(root).sub(last);delta.y=0;
    const metres=delta.length();
    const snapped=!ready||metres>1.3;
    if(snapped){reset();ready=true;}
    last.copy(root);
    const walks=!snapped&&phase!=='alerte'&&metres>1e-5;
    const stride=phase==='charge'?1.56:1.04, lift=phase==='charge'?.155:.115;
    if(walks){
      if(!moving&&still>FOOT_HOLD)cycle=.04;
      still=0;moving=true;
      cycle=(cycle+metres/stride)%1;
      forward.copy(delta).divideScalar(metres);
    }else if(!snapped){
      const initial=still;
      still+=dt;
      if(initial<FOOT_HOLD&&still>=FOOT_HOLD)for(const leg of legs)leg.from.copy(leg.at);
    }
    if(!walks&&still>=FOOT_HOLD+FOOT_SETTLE)moving=false;
    for(const [i,leg] of legs.entries()){
      base.copy(leg.rest).applyQuaternion(modelRotation).add(root);base.y=0;
      if(snapped){leg.anchor.copy(base);leg.from.copy(base);leg.at.copy(base);leg.drawn.copy(base);leg.air=false;}
      if(walks){
        const beat=(cycle+(i===1||i===2?.5:0))%1;
        if(beat>=STANCE){
          if(!leg.air)leg.from.copy(leg.at);
          const u=(beat-STANCE)/(1-STANCE);
          // Plant ahead of the hips; flight can follow a genuine curve or reversal.
          base.addScaledVector(forward,stride*(.5*STANCE+(1-u)*(1-STANCE)));
          leg.at.copy(leg.from).lerp(base,ease(u));
          leg.at.y+=lift*Math.sin(Math.PI*u)**2;
          leg.air=true;
        }else{
          if(leg.air){
            leg.anchor.copy(base).addScaledVector(forward,stride*(.5*STANCE-beat));
            leg.air=false;
          }else if(!leg.at.equals(leg.anchor)){
            // Resume a stopped gait from the most recent settled support.
            leg.anchor.copy(leg.at);leg.anchor.y=0;
          }
          leg.at.copy(leg.anchor);
        }
      }else if(still>=FOOT_HOLD){
        leg.at.copy(leg.from).lerp(base,ease((still-FOOT_HOLD)/FOOT_SETTLE));
        if(still>=FOOT_HOLD+FOOT_SETTLE){leg.anchor.copy(leg.at);leg.air=false;}
      }
      // A missed render tick or a reversal at the wall must not teleport a swing foot.
      const speedLimit=phase==='charge'?17:8.8;
      d.copy(leg.at).sub(leg.drawn).clampLength(0,dt*speedLimit);leg.drawn.add(d);
      apply(leg,ground);
    }
    return moving?Math.sin(TAU*2*cycle):0;
  };
}
