import {selectPassiveNoticeSlot,type NoticeRect} from './passive-notice-slot.ts';
type Projection=Readonly<{kind:string;rect:NoticeRect}>;
type Shift={x:number;y:number;anchor?:{x:number;y:number}};
const rect=(r:DOMRect):NoticeRect=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom});
const visible=(el:HTMLElement)=>{
 const r=el.getBoundingClientRect(),style=getComputedStyle(el);
 return !el.hidden&&r.width>0&&r.height>0&&style.visibility!=='hidden'&&style.display!=='none';
};
const obstaclesSelector='#hud .quest-panel,#hud .readouts,#pause,.cameras,#joystick,#build-panel,#survey-panel,.field-tools button,#voyage-bar,#voyage-expand,#combat-impact,#aulnaie-model-repere,.messages > *';

/** Transform just the two texts, keeping their original flex slots and every
 * interactive child of .messages unchanged. No timer, focus, aria or resize. */
export function createPassiveNoticePlacement(notice:HTMLElement,hint:HTMLElement){
 const shifts=new Map<HTMLElement,Shift>();
 let canvas:HTMLCanvasElement|undefined;
 function restore(el:HTMLElement){
  if(!shifts.has(el)&&!el.dataset.passiveNoticePlacement)return;
  el.style.removeProperty('translate');delete el.dataset.passiveNoticePlacement;shifts.delete(el);
 }
 function clear(){
  restore(notice);restore(hint);
  if(canvas){delete canvas.dataset.passiveNoticeBounds;canvas=undefined;}
 }
 function natural(el:HTMLElement):NoticeRect{
  const b=el.getBoundingClientRect(),shift=shifts.get(el);
  return {left:b.left-(shift?.x??0),right:b.right-(shift?.x??0),top:b.top-(shift?.y??0),bottom:b.bottom-(shift?.y??0)};
 }
 function choose(el:HTMLElement,viewport:NoticeRect,obstacles:readonly NoticeRect[],protectedRects:readonly NoticeRect[]|null){
  const original=natural(el),w=original.right-original.left,h=original.bottom-original.top;
  const padX=(Math.max(44,w)-w)/2,padY=(Math.max(44,h)-h)/2;
  const result=selectPassiveNoticeSlot({viewport,obstacles,protectedRects,size:{width:w,height:h},
   preferred:{x:original.left-padX,y:original.top-padY},previous:shifts.get(el)?.anchor});
  if(result.kind==='no-safe'){
   restore(el);el.dataset.passiveNoticePlacement='no-safe-'+result.reason;return original;
  }
  const {rect:r}=result,x=r.left+padX-original.left,y=r.top+padY-original.top;
  const previous=shifts.get(el);
  if(!previous||previous.x!==x||previous.y!==y)el.style.setProperty('translate',x+'px '+y+'px');
  shifts.set(el,{x,y,anchor:{x:r.left,y:r.top}});el.dataset.passiveNoticePlacement='slot';
  return {left:original.left+x,right:original.right+x,top:original.top+y,bottom:original.bottom+y};
 }
 function place(projections:readonly Projection[]|null,scene:HTMLCanvasElement,calmHint:boolean){
  canvas=scene;
  if(projections)scene.dataset.passiveNoticeBounds=JSON.stringify(projections);
  else delete scene.dataset.passiveNoticeBounds;
  if(!visible(notice)){clear();return;}
  const b=scene.getBoundingClientRect(),viewport={left:Math.max(0,b.left),right:Math.min(innerWidth,b.right),top:Math.max(0,b.top),bottom:Math.min(innerHeight,b.bottom)};
  // Real visible HUD children, not the wide transparent header/toolbar.
  const obstacles=[...document.querySelectorAll<HTMLElement>(obstaclesSelector)]
   .filter(el=>el!==notice&&el!==hint&&visible(el)&&(el.tagName!=='P'||!!el.textContent?.trim())).map(el=>rect(el.getBoundingClientRect()));
  const protectedRects=projections?.map(p=>p.rect)??null;
  const hasHint=visible(hint)&&!!hint.textContent?.trim();
  if(!calmHint||!hasHint)restore(hint);
  // Reserve the historical hint first, so even a later no-safe hint can be
  // returned to its unoccluded historic position without covering the notice.
  const noteBox=choose(notice,viewport,hasHint?[...obstacles,natural(hint)]:obstacles,protectedRects);
  if(hasHint&&calmHint)choose(hint,viewport,[...obstacles,noteBox],protectedRects);
 }
 return {place,clear,active:()=>!!canvas};
}
