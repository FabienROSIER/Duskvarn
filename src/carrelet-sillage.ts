/** A small school crosses the square net from the sea, not the docking alley.
 * Cues are visual only: the simulation owns the catch window and its outcome. */
type Point=Readonly<{x:number;z:number}>;
type School=null|'approche'|'sur-filet'|'éloigné';

export function sillageCarrelet(levier:Point,filet:Point,elapsed:number,school:School,reduced:boolean){
  if(!school||school==='éloigné'||!Number.isFinite(elapsed))return null;
  const dx=filet.x-levier.x,dz=filet.z-levier.z,len=Math.hypot(dx,dz);
  if(!Number.isFinite(len)||len<.01)return null;
  const onNet=school==='sur-filet';
  const t=onNet?Math.max(0,Math.min(1,(elapsed-3.5)/3)):Math.max(0,Math.min(1,elapsed/3.5));
  const offshore=reduced?(onNet?0:1.75):onNet?.42-.84*t:2.7-2.28*t;
  const crossing=reduced?0:(onNet?.24*Math.sin(t*Math.PI):.23*(1-t));
  return {x:filet.x+(dx*offshore+dz*crossing)/len,z:filet.z+(dz*offshore-dx*crossing)/len,
    angle:Math.atan2(-dx,-dz),onNet};
}

/** Pose locale commune aux deux paumes et au GLB du bloc (en mètres). */
export const BLOC_PORTE={bottom:.84,forward:.54,palmY:1.04,palmX:.29} as const;
