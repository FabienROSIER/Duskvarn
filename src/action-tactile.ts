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
  return ()=>{press=undefined;}; // Retire a press crossing an exclusive owner freeze.
}
