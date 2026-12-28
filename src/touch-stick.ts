export const TOUCH_DEAD_ZONE=0.125;

/** Preserve direction and remap the travel outside the untouched center to 0–1. */
export function shapeTouchStick(x:number,z:number){
  const radius=Math.hypot(x,z);
  if(!Number.isFinite(radius)||radius<=TOUCH_DEAD_ZONE)return {x:0,z:0};
  const amplitude=Math.min(1,(radius-TOUCH_DEAD_ZONE)/(1-TOUCH_DEAD_ZONE));
  const scale=amplitude/radius;
  return {x:x*scale,z:z*scale};
}

type Mode='stick'|'buttons';type Direction='up'|'down'|'left'|'right';type Capture=Pick<Element,'setPointerCapture'|'releasePointerCapture'|'hasPointerCapture'>;
let mode:Mode='stick';
export function touchMode(){return mode;}
export function toggleTouchMode(){mode=mode==='stick'?'buttons':'stick';return mode;}
/** A gesture belongs to one local input owner. Clear deletes the receipt before
 * releasing capture (lostpointercapture may be synchronous). */
export function createTouchOwner(){
 let value={x:0,z:0};const held=new Map<number,{target:Capture;kind:Direction|'stick'}>();
 function end(id:number){const r=held.get(id);if(!r)return;held.delete(id);if(r.kind==='stick')value={x:0,z:0};try{if(r.target.hasPointerCapture(id))r.target.releasePointerCapture(id);}catch{}}
 return {begin(id:number,target:Capture,kind:Direction|'stick'){if(held.has(id)||[...held.values()].some(r=>r.kind==='stick'||kind==='stick'))return false;try{target.setPointerCapture(id);}catch{return false;}held.set(id,{target,kind});return true;},move(id:number,x:number,z:number){if(held.get(id)?.kind==='stick')value=shapeTouchStick(x,z);},end,clear(){for(const id of [...held.keys()])end(id);},vector(){let x=value.x,z=value.z;const dirs=new Set([...held.values()].map(r=>r.kind));x+=Number(dirs.has('right'))-Number(dirs.has('left'));z+=Number(dirs.has('down'))-Number(dirs.has('up'));return {x,z};}};
}
/** Shared DOM joystick geometry; no event listener or simulation owner here.
 * The owning input route calls handle, including capture-phase Alpine. */
export function createTouchMovement(root:HTMLElement,stick:HTMLElement,knob:HTMLElement,buttons:readonly HTMLButtonElement[]){
 const owner=createTouchOwner();let current:Mode|undefined,enabled=false;
 function clear(){owner.clear();knob.style.transform='';}
 function reflect(allowed:boolean){const next=touchMode();if(current!==next||enabled&&!allowed)clear();current=next;enabled=allowed;if(stick.hidden!==(next!=='stick'))stick.hidden=next!=='stick';for(const b of buttons){if(b.hidden!==(next!=='buttons'))b.hidden=next!=='buttons';if(b.disabled===allowed)b.disabled=!allowed;}if(root.dataset.touchMode!==next)root.dataset.touchMode=next;}
 function handle(e:PointerEvent){if(['pointerup','pointercancel','lostpointercapture'].includes(e.type)){owner.end(e.pointerId);const v=owner.vector();if(!v.x&&!v.z)knob.style.transform='';return;}if(!enabled)return;
 const target=e.target instanceof Element?e.target:null;const button=buttons.find(b=>target&&b.contains(target));
 if(e.type==='pointerdown'&&e.button===0){if(current==='stick'&&target&&stick.contains(target)){if(!owner.begin(e.pointerId,stick,'stick'))return;}else if(current==='buttons'&&button&&!button.disabled){owner.begin(e.pointerId,button,button.dataset.direction as Direction);return;}else return;}
 if((e.type==='pointerdown'||e.type==='pointermove')&&current==='stick'){const b=stick.getBoundingClientRect(),r=Math.max(22,Math.min(b.width,b.height)*.34);owner.move(e.pointerId,(e.clientX-b.left-b.width/2)/r,(e.clientY-b.top-b.height/2)/r);const v=owner.vector();knob.style.transform=`translate(${v.x*r}px,${v.z*r}px)`;}}
 return {handle,reflect,clear,vector:owner.vector};
}
