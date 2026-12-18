/** Read-only snapshot for presentation, independent from collision and saves. */
export type MotionPose={x:number;z:number;a:number;zone:string};

export function sampleMotion(previous:MotionPose|undefined,current:MotionPose,progress:number):MotionPose{
  // Changes of mode/shore and teleports are discontinuities, not a walk through space.
  if(!previous||previous.zone!==current.zone||Math.hypot(current.x-previous.x,current.z-previous.z)>1.05)return current;
  const t=Number.isFinite(progress)?Math.max(0,Math.min(1,progress)):1;
  if(t===1)return current;
  const turn=Math.atan2(Math.sin(current.a-previous.a),Math.cos(current.a-previous.a));
  return {x:previous.x+(current.x-previous.x)*t,z:previous.z+(current.z-previous.z)*t,a:previous.a+turn*t,zone:current.zone};
}
