/** Pure, conservative placement for a passive notice of known full size.
 * All rectangles use the same client-CSS-pixel reference frame. The caller
 * decides urgency, validity of projection, cadence and any no-safe fallback. */
export type NoticeRect=Readonly<{left:number;top:number;right:number;bottom:number}>;
type Anchor=Readonly<{x:number;y:number}>;
export type NoticeSlotRequest=Readonly<{
 viewport:NoticeRect;
 obstacles:readonly NoticeRect[];
 /** null = unknown projection; [] = known absence of protected geometry. */
 protectedRects:readonly NoticeRect[]|null;
 size:Readonly<{width:number;height:number}>;
 preferred?:Anchor;
 previous?:Anchor;
}>;
type NoSafeReason='unknown-projection'|'invalid-rect'|'invalid-size'|'too-many-rects'|'no-space';
export type NoticeSlotResult={kind:'slot';rect:NoticeRect}|{kind:'no-safe';reason:NoSafeReason};
const GAP=6, MIN_SLOT=44, MAX_RECTS=32;
const noSafe=(reason:NoSafeReason):NoticeSlotResult=>({kind:'no-safe',reason});
function validRect(r:NoticeRect):boolean{
 return !!r&&[r.left,r.top,r.right,r.bottom].every(Number.isFinite)&&
  r.right>r.left&&r.bottom>r.top&&Number.isFinite((r.right-r.left)+(r.bottom-r.top));
}
function validAnchor(p:Anchor|undefined):p is Anchor{
 return !!p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
}
const clamp=(x:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,x));
function clear(a:NoticeRect,b:NoticeRect,gap=GAP):boolean{
 return a.right<=b.left-gap||a.left>=b.right+gap||a.bottom<=b.top-gap||a.top>=b.bottom+gap;
}

/** Keep a previous safe anchor before trying the historical anchor; if neither
 * works, search the finite grid of separation edges (not screen pixels).
 * Never shrink the requested full-size slot or silently discard an obstacle. */
export function selectPassiveNoticeSlot(req:NoticeSlotRequest):NoticeSlotResult{
 const {viewport:v,obstacles,protectedRects,size,preferred,previous}=req;
 if(!Array.isArray(protectedRects))return noSafe('unknown-projection');
 if(!Array.isArray(obstacles)||!validRect(v))return noSafe('invalid-rect');
 if(obstacles.length+protectedRects.length>MAX_RECTS)return noSafe('too-many-rects');
 const all=[...obstacles,...protectedRects];
 if(!all.every(validRect))return noSafe('invalid-rect');
 if(!size||!Number.isFinite(size.width)||!Number.isFinite(size.height)||size.width<=0||size.height<=0)
  return noSafe('invalid-size');

 const w=Math.max(MIN_SLOT,size.width),h=Math.max(MIN_SLOT,size.height);
 const minX=v.left+GAP,minY=v.top+GAP,maxX=v.right-GAP-w,maxY=v.bottom-GAP-h;
 if(maxX<minX||maxY<minY)return noSafe('no-space');

 // A wholly external obstacle is automatically separated by the viewport
 // inset. Keep partial overlaps in their original coordinates.
 const blocked=all.filter(b=>!clear(v,b,0));
 const at=(x:number,y:number):NoticeRect=>({left:x,top:y,right:x+w,bottom:y+h});
 const safe=(r:NoticeRect)=>r.left>=minX&&r.top>=minY&&r.right<=v.right-GAP&&r.bottom<=v.bottom-GAP&&
  r.right-r.left>=MIN_SLOT&&r.bottom-r.top>=MIN_SLOT&&blocked.every(b=>clear(r,b));

 if(validAnchor(previous)){
  const r=at(previous.x,previous.y);
  if(safe(r))return {kind:'slot',rect:r};
 }
 const wish=validAnchor(preferred)?preferred:{x:minX+(maxX-minX)/2,y:maxY};
 const x0=clamp(wish.x,minX,maxX),y0=clamp(wish.y,minY,maxY);
 const first=at(x0,y0);
 if(safe(first))return {kind:'slot',rect:first};

 const xs=new Set([minX,maxX,x0]),ys=new Set([minY,maxY,y0]);
 for(const b of blocked){
  for(const x of [b.left-GAP-w,b.right+GAP])if(x>=minX&&x<=maxX)xs.add(x);
  for(const y of [b.top-GAP-h,b.bottom+GAP])if(y>=minY&&y<=maxY)ys.add(y);
 }
 let best:NoticeRect|undefined,score=Infinity;
 for(const x of xs)for(const y of ys){
  const distance=Math.abs(x-x0)+Math.abs(y-y0);
  // Explicit tie breaker avoids depending on obstacle or Set order.
  if(best&&(distance>score||distance===score&&(y<best.top||y===best.top&&x>=best.left)))continue;
  const r=at(x,y);
  if(!safe(r))continue;
  best=r;score=distance;
 }
 return best?{kind:'slot',rect:best}:noSafe('no-space');
}
