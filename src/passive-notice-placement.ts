import {selectPassiveNoticeSlot,type NoticeRect} from './passive-notice-slot.ts';
type Projection=Readonly<{kind:string;rect:NoticeRect}>;
type Shift={x:number;y:number;anchor?:{x:number;y:number}};
type Attempt={ok:true;box:NoticeRect}|{ok:false;reason:string};
const rect=(r:DOMRect):NoticeRect=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom});
const visible=(el:HTMLElement)=>{
 const r=el.getBoundingClientRect(),style=getComputedStyle(el);
 return !el.hidden&&r.width>0&&r.height>0&&style.visibility!=='hidden'&&style.display!=='none';
};
const hasContent=(el:HTMLElement)=>visible(el)&&(el.tagName!=='P'||!!el.textContent?.trim());
const obstaclesSelector='#hud .quest-panel,#hud .readouts,#pause,.cameras,#joystick,#build-panel,#survey-panel,.field-tools button,#voyage-bar,#voyage-expand,#combat-impact,#aulnaie-model-repere,.messages > *';
const WRAP_GAP=6, MIN_COLUMN=44;

/** A nearby neutral exploration hint may move, but the optional first-night
 * winch bearing stays anchored: only the independent passive toast can wrap.
 * All other bearings, urgent advice and action hints retain the old behavior. */
export function passiveNoticeHintPolicy(text:string,optionalWinch:boolean){
 const value=text.trim(),calm=value==='Explore le littoral et les sous-bois.';
 return {moveHint:calm,wrapNotice:calm||optionalWinch&&/^Explore le littoral et les sous-bois\. · Treuil : (?:encore )?\d+ m$/.test(value)};
}

/** Translate the original text elements. Only in the quiet small portrait
 * with no other visible message children, try up to two geometrically
 * bounded narrower widths for the notice, using its real wrapped DOM height. */
export function createPassiveNoticePlacement(notice:HTMLElement,hint:HTMLElement){
 const shifts=new Map<HTMLElement,Shift>();
 const ownedWidths=new Map<HTMLElement,{value:string;priority:string}>();
 let canvas:HTMLCanvasElement|undefined,lastFailedWrap='';
 function restoreWidth(el:HTMLElement){
  const old=ownedWidths.get(el);if(!old)return;
  if(old.value)el.style.setProperty('width',old.value,old.priority);
  else el.style.removeProperty('width');
  ownedWidths.delete(el);
 }
 function wrapWidth(el:HTMLElement,width:number){
  if(!ownedWidths.has(el))ownedWidths.set(el,{value:el.style.getPropertyValue('width'),priority:el.style.getPropertyPriority('width')});
  el.style.setProperty('width',width+'px');
 }
 function restore(el:HTMLElement){
  restoreWidth(el);
  if(!shifts.has(el)&&!el.dataset.passiveNoticePlacement)return;
  el.style.removeProperty('translate');delete el.dataset.passiveNoticePlacement;shifts.delete(el);
 }
 function clear(){
  restore(notice);restore(hint);lastFailedWrap='';
  if(canvas){delete canvas.dataset.passiveNoticeBounds;canvas=undefined;}
 }
 function natural(el:HTMLElement):NoticeRect{
  const b=el.getBoundingClientRect(),shift=shifts.get(el);
  return {left:b.left-(shift?.x??0),right:b.right-(shift?.x??0),top:b.top-(shift?.y??0),bottom:b.bottom-(shift?.y??0)};
 }
 function attempt(el:HTMLElement,viewport:NoticeRect,obstacles:readonly NoticeRect[],protectedRects:readonly NoticeRect[]|null):Attempt{
  const original=natural(el),w=original.right-original.left,h=original.bottom-original.top;
  const padX=(Math.max(44,w)-w)/2,padY=(Math.max(44,h)-h)/2;
  // Actual text box at the current width, never estimate its line count.
  if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)return {ok:false,reason:'text-overflow'};
  const result=selectPassiveNoticeSlot({viewport,obstacles,protectedRects,size:{width:w,height:h},
   preferred:{x:original.left-padX,y:original.top-padY},previous:shifts.get(el)?.anchor});
  if(result.kind==='no-safe')return {ok:false,reason:result.reason};
  const {rect:r}=result,x=r.left+padX-original.left,y=r.top+padY-original.top;
  const previous=shifts.get(el);
  if(!previous||previous.x!==x||previous.y!==y)el.style.setProperty('translate',x+'px '+y+'px');
  shifts.set(el,{x,y,anchor:{x:r.left,y:r.top}});
  el.dataset.passiveNoticePlacement=ownedWidths.has(el)?'slot-wrap':'slot';
  return {ok:true,box:{left:original.left+x,right:original.right+x,top:original.top+y,bottom:original.bottom+y}};
 }
 function choose(el:HTMLElement,viewport:NoticeRect,obstacles:readonly NoticeRect[],protectedRects:readonly NoticeRect[]|null,allowWrap=false):NoticeRect{
  if(!allowWrap)restoreWidth(el);
  let result=attempt(el,viewport,obstacles,protectedRects);
  if(result.ok)return result.box; // Keep a safe previous wrapped width; no reflow.
  if(ownedWidths.has(el)){
   restoreWidth(el);
   result=attempt(el,viewport,obstacles,protectedRects);
   if(result.ok)return result.box;
  }
  const reason=result.reason;
  if(allowWrap&&protectedRects?.length&&(reason==='no-space'||reason==='text-overflow')){
   const original=natural(el),w=original.right-original.left;
   // Columns before/after the union of the actual protected projections.
   // The pure selector still checks EVERY real model/control rectangle and
   // the measured full height. No assumption that either column is safe.
   const left=Math.min(...protectedRects.map(r=>r.left)),right=Math.max(...protectedRects.map(r=>r.right));
   const widths=[...new Set([
    Math.floor(left-viewport.left-2*WRAP_GAP),
    Math.floor(viewport.right-right-2*WRAP_GAP)
   ])].filter(n=>Number.isFinite(n)&&n>=MIN_COLUMN&&n<w-1).sort((a,b)=>b-a);
   // A failed search is not repeated for a stationary sub-pixel frame. Exact
   // rectangles, not rounded coordinates, are always used for acceptance.
   const stamp=JSON.stringify([el.textContent,Math.round(w),Math.round(original.bottom-original.top),widths,
    ...[viewport,...obstacles,...protectedRects].map(r=>[r.left,r.top,r.right,r.bottom].map(Math.round))]);
   if(stamp!==lastFailedWrap){
    for(const width of widths){
     wrapWidth(el,width);
     const trial=attempt(el,viewport,obstacles,protectedRects);
     if(trial.ok){lastFailedWrap='';return trial.box;}
     restoreWidth(el);
    }
    lastFailedWrap=stamp;
   }
  }
  restore(el);el.dataset.passiveNoticePlacement='no-safe-'+reason;return natural(el);
 }
 function place(projections:readonly Projection[]|null,scene:HTMLCanvasElement,calmHint:boolean,wrapNotice=calmHint){
  canvas=scene;
  if(projections)scene.dataset.passiveNoticeBounds=JSON.stringify(projections);
  else delete scene.dataset.passiveNoticeBounds;
  if(!visible(notice)){clear();return;}
  const b=scene.getBoundingClientRect(),viewport={left:Math.max(0,b.left),right:Math.min(innerWidth,b.right),top:Math.max(0,b.top),bottom:Math.min(innerHeight,b.bottom)};
  const obstacles=[...document.querySelectorAll<HTMLElement>(obstaclesSelector)]
   .filter(el=>el!==notice&&el!==hint&&hasContent(el)).map(el=>rect(el.getBoundingClientRect()));
  const protectedRects=projections?.map(p=>p.rect)??null;
  const hasHint=visible(hint)&&!!hint.textContent?.trim();
  if(!calmHint||!hasHint)restore(hint);
  const width=viewport.right-viewport.left,height=viewport.bottom-viewport.top;
  const children=notice.parentElement===hint.parentElement?notice.parentElement?.children:undefined;
  // In the two-text, bottom-anchored stack, only changing the first item's
  // height leaves the last hint's natural bottom unchanged. Never wrap the
  // hint or alter any visible command's flex layout.
  const lonePair=!!children&&children[0]===notice&&children[1]===hint&&
   ![...children].some(el=>el!==notice&&el!==hint&&el instanceof HTMLElement&&hasContent(el));
  const wrap=wrapNotice&&hasHint&&lonePair&&width<=380&&height<=520&&height>width&&!!protectedRects?.length;
  if(!wrap){restoreWidth(notice);lastFailedWrap='';}
  // Reserve the historical hint first, so even a later no-safe hint can be
  // returned to its original position without covering the notice.
  const noteBox=choose(notice,viewport,hasHint?[...obstacles,natural(hint)]:obstacles,protectedRects,wrap);
  if(hasHint&&calmHint)choose(hint,viewport,[...obstacles,noteBox],protectedRects);
 }
 return {place,clear,active:()=>!!canvas};
}
