export const TOUCH_DEAD_ZONE=0.125;

/** Preserve direction and remap the travel outside the untouched center to 0–1. */
export function shapeTouchStick(x:number,z:number){
  const radius=Math.hypot(x,z);
  if(!Number.isFinite(radius)||radius<=TOUCH_DEAD_ZONE)return {x:0,z:0};
  const amplitude=Math.min(1,(radius-TOUCH_DEAD_ZONE)/(1-TOUCH_DEAD_ZONE));
  const scale=amplitude/radius;
  return {x:x*scale,z:z*scale};
}
