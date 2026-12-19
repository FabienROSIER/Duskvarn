/** A single pointer grabs the landscape. The stick and HUD live outside the canvas. */
export function bindOrbitDrag(canvas: HTMLCanvasElement, available: () => boolean, turn: (radians: number) => void) {
  type Drag = {id:number; startX:number; startY:number; lastX:number; active:boolean; width:number};
  const fingers = new Set<number>();
  let drag: Drag|null = null;
  const clear=()=>{drag=null;fingers.clear();};
  canvas.addEventListener('pointerdown', e=>{
    if(!available())return;
    if(e.pointerType==='touch'){
      fingers.add(e.pointerId);
      // A pinch is not an orbit. Never resume halfway through a two-finger gesture.
      if(fingers.size!==1){drag=null;return;}
    }else if(e.pointerType!=='mouse'||e.button!==2||fingers.size)return;
    const width=Math.max(240,Math.min(720,canvas.clientWidth));
    drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,active:false,width};
    canvas.setPointerCapture(e.pointerId);
    if(e.pointerType==='mouse')e.preventDefault();
  });
  canvas.addEventListener('pointermove', e=>{
    const d=drag;
    if(!d||d.id!==e.pointerId)return;
    if(!available()){drag=null;return;}
    if(!d.active){
      const dx=Math.abs(e.clientX-d.startX),dy=Math.abs(e.clientY-d.startY);
      if(Math.max(dx,dy)<8)return;
      if(dx<dy*1.15){drag=null;return;}
      d.active=true;
    }
    const dx=e.clientX-d.lastX;
    if(dx){turn(-Math.PI*dx/d.width);d.lastX=e.clientX;}
    e.preventDefault();
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.addEventListener(name,e=>{
    fingers.delete(e.pointerId);
    if(drag?.id===e.pointerId)drag=null;
  });
  canvas.addEventListener('contextmenu', e=>{if(available())e.preventDefault();});
  return clear;
}
