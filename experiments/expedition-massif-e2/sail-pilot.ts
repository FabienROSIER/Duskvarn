/** Test-only touch pilot; chooses physical joystick gestures from actual navigation readback.
 * No state setters or clock changes. The destination/arrival radius and speed are unchanged. */
type Point={x:number;z:number};type Pose=Point&{heading:number;speed:number};type Helm={steer:number;throttle:number};
type Command={kind:'turn'|'drive'|'coast';ms:number;settleMs:number;helm:Helm}|{kind:'done'|'stalled'};
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function makeTouchSailPilot(target:Point){
 let ratio=1,stale=0,pulses=0,best=Infinity,noGap=0;
 function next(p:Pose):Command{
  const dx=target.x-p.x,dz=target.z-p.z,gap=Math.hypot(dx,dz),delta=wrap(Math.atan2(dx,dz)-p.heading);
  if(gap<1.35&&Math.abs(p.speed)<.48)return {kind:'done'};
  if(stale>=8||noGap>=22||pulses>=80||!Number.isFinite(gap+delta+p.speed))return {kind:'stalled'};
  if(gap<1.35)return {kind:'coast',ms:clamp(1200/ratio,650,3000),settleMs:0,helm:{steer:0,throttle:0}};
  if(Math.abs(delta)>.16){
   const strength=Math.abs(delta)<.6?.55:1,angle=Math.min(Math.abs(delta)*.85,1.05);
   return {kind:'turn',ms:clamp(angle/(1.72*strength*ratio)*1000,60,2500),settleMs:clamp(250/ratio,200,800),helm:{steer:Math.sign(delta)*strength,throttle:0}};
  }
  const strength=gap<4?.65:1,d=Math.min(12,Math.max(.4,gap-.75)),sec=(d<6.9?Math.sqrt(d/3.377):(d+1.10)/5.55)/Math.sqrt(strength);
  return {kind:'drive',ms:clamp(sec/ratio*1000,180,4000),settleMs:clamp((gap<5?1650:650)/ratio,500,2500),helm:{steer:0,throttle:strength}};
 }
 function observe(before:Pose,after:Pose,cmd:Command){
  if(cmd.kind==='done'||cmd.kind==='stalled')return;
  pulses++;const turn=Math.abs(wrap(after.heading-before.heading)),moved=Math.hypot(after.x-before.x,after.z-before.z);
  stale=moved<.025&&turn<.018&&Math.abs(after.speed-before.speed)<.03?stale+1:0;
  if(cmd.kind==='turn'&&turn>.02){const measured=clamp(turn/(1.72*Math.abs(cmd.helm.steer)*(cmd.ms/1000)),.15,1.6);ratio=ratio*.25+measured*.75;}
  const gap=Math.hypot(target.x-after.x,target.z-after.z);
  if(gap<best-.04){best=gap;noGap=0;}else noGap++;
 }
 return {next,observe,diagnostics:()=>({ratio,stale,pulses,best,noGap})};
}
