import {expect,test,type BrowserContext,type Locator,type Page,type TestInfo} from '@playwright/test';
import {newWorld,restore,serialize} from '../../src/world.ts';
const key='duskvarn-v1-1', url='/?v=t9-large-text';
const regions=[{width:320,height:480},{width:640,height:360}];
const old=serialize(newWorld(233)), imported=serialize(newWorld(317));
const lx=(p:Page)=>p.locator('#intro'), manager=(p:Page)=>p.locator('#carnets');
const ids=['continue','start','manage-saves','switch-carnet-mode'] as const;
async function typedRoot(p:Page){
 const before=await p.evaluate(()=>({root:parseFloat(getComputedStyle(document.documentElement).fontSize),w:innerWidth,h:innerHeight,scale:visualViewport?.scale}));
 expect(before.root).toBeGreaterThan(0);
 await p.evaluate(px=>document.documentElement.style.fontSize=String(px*2)+'px',before.root);
 const after=await p.evaluate(()=>({root:parseFloat(getComputedStyle(document.documentElement).fontSize),w:innerWidth,h:innerHeight,scale:visualViewport?.scale}));
 expect(after.root).toBeCloseTo(before.root*2,5);expect([after.w,after.h,after.scale]).toEqual([before.w,before.h,before.scale]);
 return {before,after};
}
// Inspect the full text node rectangles, including wrapped lines. CSS scroll
// containers may be used, but a control cannot require a horizontal pan or
// remain clipped/intercepted after an actual scroll. Fractional CSS pixels
// receive only a half-pixel tolerance, not a subjective layout threshold.
async function inspect(l:Locator){
 return l.evaluate(e=>{
  const b=e.getBoundingClientRect();const clip={x:0,y:0,r:innerWidth,d:innerHeight};
  for(let n=e.parentElement;n&&n!==document.documentElement;n=n.parentElement){
   const s=getComputedStyle(n),r=n.getBoundingClientRect();
   if(/^(hidden|clip|auto|scroll)$/.test(s.overflowX)){clip.x=Math.max(clip.x,r.left+n.clientLeft);clip.r=Math.min(clip.r,r.left+n.clientLeft+n.clientWidth);}
   if(/^(hidden|clip|auto|scroll)$/.test(s.overflowY)){clip.y=Math.max(clip.y,r.top+n.clientTop);clip.d=Math.min(clip.d,r.top+n.clientTop+n.clientHeight);}
  }
  const inside=(r:DOMRect)=>r.left>=clip.x-.5&&r.right<=clip.r+.5&&r.top>=clip.y-.5&&r.bottom<=clip.d+.5;
  const texts:DOMRect[]=[];const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
  for(let n=walker.nextNode();n;n=walker.nextNode()){
   if(!n.textContent?.trim()||!n.parentElement||getComputedStyle(n.parentElement).visibility==='hidden'||n.parentElement.closest('[hidden],[aria-hidden="true"]'))continue;
   const range=document.createRange();range.selectNodeContents(n);for(const r of range.getClientRects())if(r.width&&r.height)texts.push(r);
  }
  const point=(x:number,y:number)=>{const hit=document.elementFromPoint(x,y);return !!hit&&(hit===e||e.contains(hit));};
  const cx=b.x+b.width/2,cy=b.y+b.height/2;
  return {label:e.textContent?.trim(),font:parseFloat(getComputedStyle(e).fontSize),rect:{x:b.x,y:b.y,w:b.width,h:b.height},clip,visible:inside(b),centerHit:point(cx,cy),textRects:texts.map(r=>({x:r.x,y:r.y,w:r.width,h:r.height})),textInside:texts.length>0&&texts.every(r=>inside(r)&&r.left>=b.left-.5&&r.right<=b.right+.5&&r.top>=b.top-.5&&r.bottom<=b.bottom+.5),textHit:texts.length>0&&texts.every(r=>point(r.x+r.width/2,r.y+r.height/2)),horizontalOverflow:e.scrollWidth>e.clientWidth+1};
 });
}
async function wheelReveal(p:Page,l:Locator,scroller:Locator){
 await expect(l).toBeVisible({timeout:45000});const moves=[];
 for(let i=0;i<12;i++){
  const a=await inspect(l);if(a.visible)return {result:a,moves};
  const box=await scroller.boundingBox();if(!box)throw Error('missing scroll owner');
  const scroll=await scroller.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,scrollHeight:e.scrollHeight}));
  const delta=a.rect.y<a.clip.y?Math.min(-16,a.rect.y-a.clip.y-8):Math.max(16,a.rect.y+a.rect.h-a.clip.d+8);
  const vp=p.viewportSize()!;
  // Native wheel on the real title/dialog owner, not scrollTop assignment or
  // DOM click. Its observable scroll delta is kept in the evidence.
  const x=Math.max(2,Math.min(vp.width-2,box.x+box.width/2)),y=Math.max(2,Math.min(vp.height-2,box.y+box.height/2));
  await p.mouse.move(x,y);await p.mouse.wheel(0,delta);
  await p.waitForTimeout(180);
  const next=await scroller.evaluate(e=>e.scrollTop);moves.push({before:scroll.top,after:next,delta});
  if(next===scroll.top&&i>=1)break;
 }
 return {result:await inspect(l),moves};
}
async function check(p:Page,l:Locator,scroller:Locator,baseline:number,info:TestInfo,name:string){
 const {result:a,moves}=await wheelReveal(p,l,scroller);
 console.log('[T9-200]',JSON.stringify({name,viewport:p.viewportSize(),baseline,ratio:a.font/baseline,...a,moves}));
 await p.screenshot({path:info.outputPath(name+'.png')});
 expect.soft(a.font/baseline,name+' text actually grows 2×').toBeGreaterThanOrEqual(1.99);
 expect.soft(a.rect.w,name+' touch width').toBeGreaterThanOrEqual(44);
 expect.soft(a.rect.h,name+' touch height').toBeGreaterThanOrEqual(44);
 expect.soft(a.visible,name+' complete control after real scrolling').toBe(true);
 expect.soft(a.textInside,name+' all real wrapped text inside control and visible clip').toBe(true);
 expect.soft(a.centerHit,name+' centre hit').toBe(true);
 expect.soft(a.textHit,name+' every line visible and not covered').toBe(true);
 expect.soft(a.horizontalOverflow,name+' no horizontal text overflow').toBe(false);
 return a.visible&&a.centerHit;
}
async function tap(p:Page,l:Locator,scroller:Locator){
 const {result:a}=await wheelReveal(p,l,scroller);
 // No Playwright auto-scroll/force click can turn a clipped control green.
 expect(a.visible&&a.centerHit,'native reachable control '+a.label).toBe(true);
 await p.touchscreen.tap(a.rect.x+a.rect.w/2,a.rect.y+a.rect.h/2);
}
async function newPage(c:BrowserContext){
 const p=await c.newPage();
 await p.addInitScript(({key,old})=>{if(localStorage.getItem(key)===null){localStorage.setItem(key,old);localStorage.setItem(key+'-backup',old);}},{key,old});
 await p.goto(url);await expect(lx(p)).toBeVisible();await expect(p.locator('#continue')).toBeEnabled({timeout:45000});return p;
}
async function fonts(p:Page,selectors:readonly string[]){
 const result:Record<string,number>={};
 for(const s of selectors){await expect(p.locator(s)).toBeVisible();result[s]=await p.locator(s).evaluate(e=>parseFloat(getComputedStyle(e).fontSize));}
 return result;
}
async function pair(p:Page){return p.evaluate(()=>['1','2','3'].flatMap(n=>[localStorage.getItem('duskvarn-v1-'+n),localStorage.getItem('duskvarn-v1-'+n+'-backup')]))}
async function navigateBackTitle(p:Page){await p.goto(url);await expect(lx(p)).toBeVisible();await expect(p.locator('#continue')).toBeEnabled({timeout:45000});}
for(const viewport of regions){
 test('T9 200% title Reprendre et Nouvelle partie '+viewport.width,async({browser},info)=>{
  test.setTimeout(180000);const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
   const p=await newPage(c);const normal=await fonts(p,ids.map(id=>'#'+id));console.log('[T9-root]',JSON.stringify(await typedRoot(p)));
   for(const id of ids)await check(p,p.locator('#'+id),lx(p),normal['#'+id],info,'historique-'+id);
   // Real title actions, fixture is a genuine serialized old game.
   await tap(p,p.locator('#continue'),lx(p));await expect(lx(p)).toBeHidden({timeout:60000});await expect(p.locator('body')).toHaveClass(/in-game/);expect(restore((await pair(p))[0]!)?.seed).toBe(233);
   await navigateBackTitle(p);console.log('[T9-root]',JSON.stringify(await typedRoot(p)));
   await check(p,p.locator('#start'),lx(p),normal['#start'],info,'historique-nouvelle-partie');
   await tap(p,p.locator('#start'),lx(p));await expect(lx(p)).toBeHidden({timeout:60000});await expect(p.locator('body')).toHaveClass(/in-game/);
   await expect.poll(async()=>restore((await pair(p))[2]??'')?.seed,{timeout:45000}).toBe(42);
   expect(restore((await pair(p))[0]!)?.seed).toBe(233);
   expect(await p.evaluate(()=>['1','2','3'].some(n=>localStorage.getItem('duskvarn-identity-v1-'+n)!==null))).toBe(false);
  }finally{await c.close();}
 });
 test('T9 200% gestion, véritable import et retour opt-in '+viewport.width,async({browser},info)=>{
  test.setTimeout(180000);const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
   const p=await newPage(c), normal=await fonts(p,['#manage-saves','#switch-carnet-mode','#continue']);
   // Measure actual unscaled modal labels before applying 200%.
   await p.locator('#manage-saves').tap();await expect(manager(p)).toBeVisible();const normalModal=await fonts(p,['label.carnet-import','#close-carnets']);
   await p.keyboard.press('Escape');await expect(manager(p)).toBeHidden();
   console.log('[T9-root]',JSON.stringify(await typedRoot(p)));
   await check(p,p.locator('#manage-saves'),lx(p),normal['#manage-saves'],info,'historique-gestion');
   await tap(p,p.locator('#manage-saves'),lx(p));await expect(manager(p)).toBeVisible();
   await check(p,p.locator('label.carnet-import'),manager(p),normalModal['label.carnet-import'],info,'historique-import');
   const chooser=p.waitForEvent('filechooser');await tap(p,p.locator('label.carnet-import'),manager(p));await (await chooser).setFiles({name:'t9-native-317.json',mimeType:'application/json',buffer:Buffer.from(imported)});
   await expect.poll(async()=>restore((await pair(p))[2]??'')?.seed,{timeout:45000}).toBe(317);
   expect((await pair(p)).slice(0,2)).toEqual([old,old]);
   await check(p,p.locator('#close-carnets'),manager(p),normalModal['#close-carnets'],info,'historique-fermer');
   await p.keyboard.press('Escape');await expect(manager(p)).toBeHidden();expect(await p.evaluate(()=>!document.querySelector('#carnets')!.contains(document.activeElement))).toBe(true);
   const before=await pair(p);
   await check(p,p.locator('#switch-carnet-mode'),lx(p),normal['#switch-carnet-mode'],info,'historique-vers-independant');
   await tap(p,p.locator('#switch-carnet-mode'),lx(p));await expect.poll(()=>new URL(p.url()).searchParams.get('carnets')).toBe('independants');await expect(p.locator('#switch-carnet-mode')).toHaveText('Jouer les anciens carnets');expect(new URL(p.url()).searchParams.get('v')).toBe('t9-large-text');
   expect(await pair(p)).toEqual(before);
   const independentFonts=await fonts(p,['#manage-saves','#switch-carnet-mode','#start']);
   await p.locator('#manage-saves').tap();await expect(manager(p)).toBeVisible();await expect(p.locator('label.carnet-import')).toBeVisible({timeout:45000});const independentModalFonts=await fonts(p,['label.carnet-import','#close-carnets']);await p.keyboard.press('Escape');await expect(manager(p)).toBeHidden();
   console.log('[T9-root]',JSON.stringify(await typedRoot(p)));
   for(const s of Object.keys(independentFonts))await check(p,p.locator(s),lx(p),independentFonts[s],info,'independant-'+s.slice(1));
   await tap(p,p.locator('#manage-saves'),lx(p));await expect(manager(p)).toBeVisible();await expect(p.locator('label.carnet-import')).toBeVisible({timeout:45000});
   await check(p,p.locator('label.carnet-import'),manager(p),independentModalFonts['label.carnet-import'],info,'independant-import');
   const cancelChooser=p.waitForEvent('filechooser');await tap(p,p.locator('label.carnet-import'),manager(p));await (await cancelChooser).setFiles([]);
   await check(p,p.locator('#close-carnets'),manager(p),independentModalFonts['#close-carnets'],info,'independant-fermer');
   await tap(p,p.locator('#close-carnets'),manager(p));await expect(manager(p)).toBeHidden();
   await tap(p,p.locator('#switch-carnet-mode'),lx(p));await expect.poll(()=>new URL(p.url()).searchParams.get('carnets')).toBe('historiques');await expect(p.locator('#switch-carnet-mode')).toHaveText('Aventures indépendantes');expect(new URL(p.url()).searchParams.get('v')).toBe('t9-large-text');
   expect(await pair(p)).toEqual(before);expect(await p.evaluate(()=>['1','2','3'].some(n=>localStorage.getItem('duskvarn-identity-v1-'+n)!==null))).toBe(false);
   console.log('[T9-root]',JSON.stringify(await typedRoot(p)));await check(p,p.locator('#continue'),lx(p),normal['#continue'],info,'historique-retour-reprendre');
  }finally{await c.close();}
 });
}

// Additional production regression: standard landscape labels remain entirely
// usable. At 200% the top and bottom must be reachable in both directions by
// genuine scrolling, never by programmatic scrollTop or force-click.
test('T9 landscape normal and 200% scroll origin roundtrip 640',async({browser},info)=>{
 const viewport={width:640,height:360};
 const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await newPage(c),normal=await fonts(p,ids.map(id=>'#'+id));
  const geometry=await p.locator('#intro .opening-layout').evaluate(e=>{
   const title=e.querySelector('.title-sheet')!,a=e.getBoundingClientRect(),b=title.getBoundingClientRect(),s=getComputedStyle(e);
   const available=a.height-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom);
   return {available,titleHeight:b.height,titleTop:b.top,layoutTop:a.top,paddingTop:parseFloat(s.paddingTop),align:s.alignItems};
  });
  console.log('[T9-normal-layout]',JSON.stringify(geometry));
  // Safe alignment must not alter normal centering whenever the title fits.
  if(geometry.titleHeight<=geometry.available+.5)expect(geometry.titleTop).toBeCloseTo(geometry.layoutTop+geometry.paddingTop+(geometry.available-geometry.titleHeight)/2,0);
  for(const id of ids){
   const {result:a,moves}=await wheelReveal(p,p.locator('#'+id),lx(p));
   console.log('[T9-100]',JSON.stringify({id,...a,moves}));
   expect(a.font).toBe(normal['#'+id]);expect(a.rect.w).toBeGreaterThanOrEqual(44);expect(a.rect.h).toBeGreaterThanOrEqual(44);
   expect(a.visible&&a.centerHit&&a.textHit&&a.textInside&&!a.horizontalOverflow).toBe(true);
  }
  await p.screenshot({path:info.outputPath('landscape-normal.png')});
  console.log('[T9-root]',JSON.stringify(await typedRoot(p)));
  const initial=await wheelReveal(p,p.locator('#continue'),lx(p));
  expect(initial.result.visible&&initial.result.centerHit&&initial.result.textInside&&initial.result.textHit).toBe(true);
  expect(initial.result.font/normal['#continue']).toBeCloseTo(2,5);
  const bottom=await wheelReveal(p,p.locator('#switch-carnet-mode'),lx(p));
  expect(bottom.result.visible&&bottom.result.centerHit&&bottom.result.textInside&&bottom.result.textHit).toBe(true);
  expect(bottom.moves.some(x=>x.after>x.before),'The oversized landscape title actually scrolls down').toBe(true);
  // Reprendre can already fit at the position reached by the lower button.
  // Test scrolling back independently of target visibility: wheel up through
  // the actual intro scroller until the real scroll origin is recovered.
  const scrollBefore=await lx(p).evaluate(e=>({top:e.scrollTop,max:e.scrollHeight-e.clientHeight}));
  expect(scrollBefore.max,'Oversized title has actual vertical scroll range').toBeGreaterThan(0);
  expect(scrollBefore.top,'The lower control required actual downward scroll').toBeGreaterThan(0);
  const box=await lx(p).boundingBox();if(!box)throw Error('missing title scroller');
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await p.mouse.wheel(0,-scrollBefore.top-1);
  await expect.poll(()=>lx(p).evaluate(e=>e.scrollTop)).toBe(0);
  const scrollAfter=await lx(p).evaluate(e=>e.scrollTop);
  const top=await inspect(p.locator('#continue'));
  console.log('[T9-landscape-roundtrip]',JSON.stringify({initial,bottom,scrollBefore,scrollAfter,top}));
  expect(scrollAfter).toBeLessThan(scrollBefore.top);
  expect(top.visible&&top.centerHit&&top.textInside&&top.textHit&&!top.horizontalOverflow).toBe(true);
 }finally{await c.close();}
});
