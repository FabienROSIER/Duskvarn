/** Mobile game action: a finger can leave the joystick and tap without waiting for a synthetic click. */
export function bindTouchAction(button:HTMLButtonElement,activate:()=>void){
  let press:{id:number;x:number;y:number}|undefined;
  const close=(t:Touch)=>press!==undefined&&Math.hypot(t.clientX-press.x,t.clientY-press.y)<=10;
  button.addEventListener('touchstart',ev=>{
    if(button.disabled||press)return;
    const touch=ev.changedTouches.item(0);
    if(touch)press={id:touch.identifier,x:touch.clientX,y:touch.clientY};
  },{passive:true});
  button.addEventListener('touchmove',ev=>{
    const touch=Array.from(ev.changedTouches).find(t=>t.identifier===press?.id);
    if(touch&&!close(touch))press=undefined;
  },{passive:true});
  button.addEventListener('touchcancel',ev=>{
    if(Array.from(ev.changedTouches).some(t=>t.identifier===press?.id))press=undefined;
  },{passive:true});
  button.addEventListener('touchend',ev=>{
    const t=Array.from(ev.changedTouches).find(t=>t.identifier===press?.id);
    if(!t)return;
    const valid=close(t)&&!button.disabled&&button.contains(document.elementFromPoint(t.clientX,t.clientY));
    press=undefined;
    if(!valid||!ev.cancelable)return;
    ev.preventDefault(); // suppress the compatibility click; keyboard and mouse still use click.
    activate();
  },{passive:false});
  button.addEventListener('click',activate);
  // The callable cancellation remains the only way to retire a press across
  // an owner freeze. held() is a read-only hint for passive autosave timing.
  return Object.assign(()=>{press=undefined;},{held:()=>!!press&&button.isConnected&&!button.disabled&&!button.hidden});
}

/** A passive save may wait for a genuine held native touch action. The
 * grace is measured from the first overdue frame, not from each new press:
 * repeated taps can never extend it indefinitely. Explicit saves do not use
 * this gate. No command, pointer, owner or persistence authority is kept. */
export const PASSIVE_TOUCH_SAVE_GRACE_MS=1200;
export function createPassiveTouchSaveGate(){
 let overdueSince:number|null=null;
 function reset(){overdueSince=null;}
 function due(overdue:boolean,held:boolean,now:number){
  if(!overdue){reset();return false;}
  if(!held||!Number.isFinite(now)){reset();return true;}
  if(overdueSince===null)overdueSince=now;
  if(now<overdueSince||now-overdueSince>=PASSIVE_TOUCH_SAVE_GRACE_MS){reset();return true;}
  return false;
 }
 return Object.freeze({due,reset});
}

/** Recent, genuine game-interface interaction is a read-only hint for the
 * passive save gate. It owns no command or persistence authority and never
 * delays an explicit save. The bounded overdue grace remains in the caller's
 * passive gate; repeated actions do not extend that absolute deadline. */
export const PASSIVE_UI_QUIET_MS=1500;
export function createPassiveUiActivity(){
 const presses=new Set<number|string>();
 let last:number|null=null;
 function reset(){presses.clear();last=null;}
 function observe(type:string,id:number|string|null,eligible:boolean,now:number){
  if(!Number.isFinite(now)){reset();return;}
  if(last!==null&&now<last)reset();
  if(type==='pointerdown'||type==='keydown'){
   if(!eligible)return;if(id!==null)presses.add(id);last=now;
  }else if(type==='pointerup'||type==='pointercancel'||type==='lostpointercapture'||type==='keyup'){
   if(id!==null&&presses.delete(id))last=now;
  }else if((type==='pointermove'||type==='click')&&eligible)last=now;
 }
 function active(now:number){
  if(!Number.isFinite(now)||last!==null&&now<last){reset();return false;}
  return presses.size>0||last!==null&&now-last<PASSIVE_UI_QUIET_MS;
 }
 return Object.freeze({observe,active,reset});
}
