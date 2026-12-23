import {expect,type Page} from '@playwright/test';
/** Run on actual Massif land after a normal feedback message, while it is visible.
 * 320×480, 360×640, 844×390, construction open/closed; repeat on supported Chromium and non-anchor Safari/WebKit where available.
 * Long text below is temporary UI-only test data, not a save/clock/position/action setter. */
export async function checkMassifPortraitNotice(page:Page,{longText=false,expectLegacyFallback=false}={}){
 const notice=page.locator('#notice');await expect(notice).toBeVisible();await expect(notice).toHaveAttribute('role','status');await expect(notice).toHaveAttribute('aria-live','polite');await expect(notice).toHaveAttribute('aria-atomic','true');
 const result=await page.evaluate(({longText})=>{
  const notice=document.querySelector<HTMLParagraphElement>('#notice')!,hud=document.querySelector<HTMLElement>('#hud')!,original=notice.textContent,oldScroll=notice.scrollTop,oldFocus=document.activeElement;
  const supports=CSS.supports('anchor-name','--massif-hud')&&CSS.supports('position-anchor','--massif-hud')&&CSS.supports('top','anchor(bottom)')&&CSS.supports('max-height','anchor-size(height)');
  const portrait=matchMedia('(max-width:589px) and (min-height:451px) and (orientation:portrait)').matches,land=document.body.classList.contains('massif-excursion')&&!document.body.classList.contains('aboard');
  const enhanced=supports&&portrait&&land;
  const read=()=>{
   const nr=notice.getBoundingClientRect(),hr=hud.getBoundingClientRect(),style=getComputedStyle(notice),hint=document.querySelector<HTMLElement>('#hint')!;
   const overlaps=(a:DOMRect,b:DOMRect)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const controls=Array.from(document.querySelectorAll<HTMLElement>('#joystick,#pause,#gather,#build,.cameras, .builder button')).filter(el=>{const r=el.getBoundingClientRect(),c=getComputedStyle(el);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none';}).map(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {name:el.id||el.className,occluded:overlaps(nr,r),hitNotice:!!hit&&notice.contains(hit)};});
   return {position:style.position,anchor:style.positionAnchor,pointerEvents:style.pointerEvents,overflow:style.overflowY,notice:{top:nr.top,bottom:nr.bottom,width:nr.width,height:nr.height},hudBottom:hr.bottom,cap:innerHeight*.42,hintPosition:getComputedStyle(hint).position,clientHeight:notice.clientHeight,scrollHeight:notice.scrollHeight,controls,focusUnchanged:document.activeElement===oldFocus};
  };
  try{
   const before=read();let longResult:ReturnType<typeof read>|undefined,scrolled=false;
   if(longText&&enhanced){notice.textContent=('Pluie froide : abrite-toi ou prépare un foyer couvert. Les ressources et la copie restent préservées. ').repeat(15);longResult=read();notice.scrollTop=notice.scrollHeight;scrolled=notice.scrollTop>0;}
   return {supports,portrait,land,enhanced,before,longResult,scrolled,focusUnchanged:document.activeElement===oldFocus};
  }finally{notice.textContent=original;notice.scrollTop=oldScroll;}
 },{longText});
 if(expectLegacyFallback){expect(result.supports).toBe(false);expect(result.enhanced).toBe(false);}
 if(!result.enhanced){expect(result.before.position).not.toBe('fixed');return result;}
 const check=(r:typeof result.before)=>{
  expect(r.position).toBe('fixed');expect(r.anchor).toBe('--massif-hud');expect(r.notice.top).toBeGreaterThanOrEqual(r.hudBottom+4);expect(r.notice.bottom).toBeLessThanOrEqual(r.cap+2);expect(r.notice.height).toBeGreaterThanOrEqual(24);
  expect(r.hintPosition).not.toBe('fixed');expect(r.overflow).toBe('auto');expect(r.focusUnchanged).toBe(true);expect(r.controls.filter(x=>x.occluded||x.hitNotice)).toEqual([]);
 };
 check(result.before);if(longText){expect(result.longResult).toBeDefined();check(result.longResult!);expect(result.longResult!.scrollHeight).toBeGreaterThan(result.longResult!.clientHeight);expect(result.scrolled).toBe(true);}expect(result.focusUnchanged).toBe(true);return result;
}
