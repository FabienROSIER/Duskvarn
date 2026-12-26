/** A canvas tap aims; scrolling a finger over the view never selects its release point. */
export function bindBuildTap(canvas:HTMLCanvasElement,available:()=>boolean,aim:(x:number,y:number)=>void,acceptPointer?:(e:PointerEvent)=>boolean){
  const fingers=new Set<number>();
  let start:{id:number;x:number;y:number}|null=null;
  const clear=()=>{start=null;fingers.clear();};
  const moved=(e:PointerEvent,p:{x:number;y:number})=>Math.hypot(e.clientX-p.x,e.clientY-p.y)>=8;
  canvas.addEventListener('pointerdown',e=>{
    if(!(acceptPointer?acceptPointer(e):e.pointerType==='touch')||!available())return;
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
    if(available()&&(!acceptPointer||acceptPointer(e))&&!moved(e,point))aim(e.clientX,e.clientY);
  });
  for(const name of ['pointercancel','lostpointercapture'] as const)canvas.addEventListener(name,e=>{
    fingers.delete(e.pointerId);
    if(start?.id===e.pointerId)start=null;
  });
  return clear;
}

/** Keep a series-origin mouse press retired until a genuine new down on the
 * same pointer. A reset/cancel or duplicate release cannot turn it into an
 * ordinary paid mouseup. */
export function createSeriesPressGuard(){
 const seriesPresses=new Map<number,'down'|'retired'>();
 return {
  down(id:number,series:boolean){if(series)seriesPresses.set(id,'down');else seriesPresses.delete(id);},
  blocksRelease(id:number){if(!seriesPresses.has(id))return false;seriesPresses.set(id,'retired');return true;},
  cancel(id:number){if(seriesPresses.has(id))seriesPresses.set(id,'retired');}
 };
}
