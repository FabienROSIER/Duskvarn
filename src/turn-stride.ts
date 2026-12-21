// Do not restart the gait on an abrupt turn: shorten the step while the visible torso catches up.
export function turnStride(visible:number,target:number){
 const alignment=Math.cos(target-visible);
 const t=Math.min(1,Math.max(0,(alignment+.15)/.80));
 return .35+.65*t*t*(3-2*t);
}
