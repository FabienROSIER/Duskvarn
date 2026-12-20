/** A canvas tap aims; scrolling a finger over the view never selects its release point. */
export function bindBuildTap(canvas:HTMLCanvasElement,available:()=>boolean,aim:(x:number,y:number)=>void){
  const fingers=new Set<number>();
  let start:{id:number;x:number;y:number}|null=null;
  const clear=()=>{start=null;fingers.clear();};
  const moved=(e:PointerEvent,p:{x:number;y:number})=>Math.hypot(e.clientX-p.x,e.clientY-p.y)>=8;
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||!available())return;
    fingers.add(e.pointerId);
    start=fingers.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  });
  canvas.addEventListener('pointermove',e=>{
    if(start?.id===e.pointerId&&(!available()||moved(e,start)))start=null;
  });
  canvas.addEventListener('pointerup',e=>{
    fingers.delete(e.pointerId);
    if(start?.id!==e.pointerId)return;
    const point=start;start=null;
    if(available()&&!moved(e,point))aim(e.clientX,e.clientY);
  });
  for(const name of ['pointercancel','lostpointercapture'] as const)canvas.addEventListener(name,e=>{
    fingers.delete(e.pointerId);
    if(start?.id===e.pointerId)start=null;
  });
  return clear;
}
