/** Northwest limestone saddle, outside the Aiguilles and southern wetlands. */
export const clochesRoute=[{x:-11,z:-10},{x:-16,z:-10},{x:-18,z:-15},{x:-24,z:-15},{x:-28,z:-14},{x:-29,z:-10},{x:-25,z:-10},{x:-18,z:-10},{x:-11,z:-10}] as const;
export type ClochesPoint={x:number;z:number};
const clamp=(t:number)=>Math.max(0,Math.min(1,t));
const smooth=(t:number)=>{const a=clamp(t);return a*a*(3-2*a);};
export function clochesInset(x:number,z:number){
  return Math.min(x+33,-12-x,z+19,-7-z);
}
export function clochesHeight(x:number,z:number){
  const inset=clochesInset(x,z);
  if(inset<=0)return 0;
  // High saddle with an eastern approach and a lower return ledge on its south side.
  const west=smooth((-x-13)/13),north=smooth((-z-9)/5);
  return (1.4+west*(2.5+north*1.35))*smooth(inset/2.5);
}
export const clochesVents=[{x:-17,z:-15.7},{x:-23,z:-16.1},{x:-28,z:-15.6}] as const;
export function clochesDrift(time:number,index:number,reduced=false){
  const phase=reduced?(.3+index*.17)%1:((time*.56+index*.31)%1+1)%1;
  return {x:-1.7*phase,z:.25+phase*.6,y:.23+phase*.67,scale:.1+.19*(1-Math.abs(2*phase-1))};
}
