import {test,expect,type Page,type Locator,type TestInfo} from '@playwright/test';
import {serialize,restore} from '../src/world.ts';
import {hacheEtMateriaux} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1';
const initial=serialize(hacheEtMateriaux(true));
async function start(p:Page){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:initial});
 await p.goto('/');await expect(p.locator('#continue')).toBeEnabled({timeout:45000});await p.locator('#continue').tap();
 await expect(p.locator('body')).toHaveClass(/in-game/);await expect(p.locator('#scene')).toHaveAttribute('data-rivage','blender',{timeout:45000});await expect(p.locator('#scene')).toHaveAttribute('data-hero','blender',{timeout:45000});await expect(p.locator('#scene')).toHaveAttribute('data-mur',/^(blender|rivage)$/,{timeout:45000});
}
const font=(l:Locator)=>l.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
async function zoom(p:Page){const root=await font(p.locator('html'));const before=p.viewportSize();await p.evaluate(px=>document.documentElement.style.fontSize=px*2+'px',root);expect(await font(p.locator('html'))).toBeCloseTo(root*2);expect(p.viewportSize()).toEqual(before);}
async function geometry(l:Locator){return l.evaluate(e=>{
 const b=e.getBoundingClientRect(),clip={x:0,y:0,r:innerWidth,d:innerHeight};
 for(let n=e.parentElement;n&&n!==document.documentElement;n=n.parentElement){const s=getComputedStyle(n),r=n.getBoundingClientRect();if(/^(hidden|clip|auto|scroll)$/.test(s.overflowX)){clip.x=Math.max(clip.x,r.left+n.clientLeft);clip.r=Math.min(clip.r,r.left+n.clientLeft+n.clientWidth);}if(/^(hidden|clip|auto|scroll)$/.test(s.overflowY)){clip.y=Math.max(clip.y,r.top+n.clientTop);clip.d=Math.min(clip.d,r.top+n.clientTop+n.clientHeight);}}
 const inside=(r:DOMRect)=>r.left>=clip.x-.5&&r.right<=clip.r+.5&&r.top>=clip.y-.5&&r.bottom<=clip.d+.5;
 const texts=[];const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n=walk.nextNode();n;n=walk.nextNode()){if(!n.textContent?.trim()||!n.parentElement||n.parentElement.closest('[hidden],[aria-hidden=true]'))continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width&&q.height)texts.push(q);}
 const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
 return {text:e.textContent?.trim(),font:parseFloat(getComputedStyle(e).fontSize),x:b.x,y:b.y,w:b.width,h:b.height,clip,inside:inside(b),hit:!!hit&&(hit===e||e.contains(hit)),textInside:texts.length>0&&texts.every(r=>inside(r)&&r.left>=b.left-.5&&r.right<=b.right+.5&&r.top>=b.top-.5&&r.bottom<=b.bottom+.5),overflow:e.scrollWidth>e.clientWidth+1};
});}
async function reveal(p:Page,l:Locator,scroller:Locator){
 for(let i=0;i<8;i++){const a=await geometry(l);if(a.inside)break;const box=await scroller.boundingBox();if(!box||box.height<3)break;await p.mouse.move(Math.max(2,Math.min(p.viewportSize()!.width-2,box.x+box.width/2)),Math.max(2,Math.min(p.viewportSize()!.height-2,box.y+box.height/2)));await p.mouse.wheel(0,a.y<a.clip.y?Math.min(-16,a.y-a.clip.y-6):Math.max(16,a.y+a.h-a.clip.d+6));await p.waitForTimeout(140);}
 return geometry(l);
}
for(const viewport of [{width:320,height:480},{width:640,height:360}]){
 test.describe('lecture terrain '+viewport.width,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('catalogue 200% : nom, prix, sélection et fermeture',async({page},info)=>{
   test.setTimeout(120000);await start(page);await page.locator('#build').tap();
   await expect(page.locator('#build-catalogue')).toBeVisible();
   const mur=page.locator('[data-build=mur]'),price=mur.locator('.build-card-meta'),close=page.locator('#cancel-build'),scroller=page.locator('#build-options');
   const base={name:await font(mur),price:await font(price),close:await font(close)};
   await zoom(page);const a=await reveal(page,mur,scroller),pc=await font(price),c=await geometry(close);
   console.log('[field-200]',JSON.stringify({surface:'construction',viewport,base,card:a,price:pc,close:c,scroller:await scroller.boundingBox()}));
   await page.screenshot({path:info.outputPath('catalogue-200.png')});
   expect.soft(a.font/base.name,'nom du plan grossi').toBeGreaterThanOrEqual(1.99);expect.soft(pc/base.price,'coût grossi').toBeGreaterThanOrEqual(1.99);
   expect.soft(a.inside&&a.hit&&a.textInside&&!a.overflow,'carte intégralement accessible sans défilement horizontal').toBe(true);
   expect.soft(c.inside&&c.hit&&c.textInside,'fermer accessible').toBe(true);
   if(a.inside&&a.hit){await page.touchscreen.tap(a.x+a.w/2,a.y+a.h/2);expect.soft(await page.locator('#build-selected-name').textContent()).toBe('Mur');await expect(page.locator('#scene')).toHaveAttribute('data-mur-preview',/^(blender|rivage)$/,{timeout:45000});}
   const cc=await geometry(close);if(cc.inside&&cc.hit){await page.touchscreen.tap(cc.x+cc.w/2,cc.y+cc.h/2);await expect(page.locator('#build-panel')).toBeHidden();}
 });
 test('carnet 200% : recette accessible et vraie fabrication',async({page},info)=>{
   test.setTimeout(120000);await start(page);await page.locator('#craft').tap();const book=page.locator('#workshop'),recipe=page.locator('[data-recipe=corde]'),card=page.locator('#recipes article').filter({has:recipe}),name=card.locator('strong').first(),tab=book.getByRole('button',{name:'Outils',exact:true}),close=page.locator('#close-book');
   await expect(book).toBeVisible();await expect(recipe).toBeEnabled();
   const base={name:await font(name),action:await font(recipe),tab:await font(tab)};
   const before=restore((await page.evaluate(k=>localStorage.getItem(k),key))!)!;
   await zoom(page);const a=await reveal(page,recipe,page.locator('#recipes')),n=await font(name),t=await geometry(tab),c=await geometry(close);
   console.log('[field-200]',JSON.stringify({surface:'carnet',viewport,base,action:a,name:n,tab:t,close:c,scroller:await page.locator('#recipes').boundingBox()}));
   await page.screenshot({path:info.outputPath('carnet-200.png')});
   expect.soft(n/base.name,'nom recette grossi').toBeGreaterThanOrEqual(1.99);expect.soft(a.font/base.action,'commande grossie').toBeGreaterThanOrEqual(1.99);expect.soft(t.font/base.tab,'onglet grossi').toBeGreaterThanOrEqual(1.99);
   expect.soft(a.inside&&a.hit&&a.textInside&&!a.overflow,'fabrication accessible').toBe(true);expect.soft(t.inside&&t.hit&&t.textInside,'onglet accessible').toBe(true);expect.soft(c.inside&&c.hit,'fermer accessible').toBe(true);
   if(a.inside&&a.hit){await page.touchscreen.tap(a.x+a.w/2,a.y+a.h/2);await expect.poll(async()=>restore((await page.evaluate(k=>localStorage.getItem(k),key))!)?.atelier?.corde??0).toBe((before.atelier?.corde??0)+1);}
   if(c.inside&&c.hit){await page.touchscreen.tap(c.x+c.w/2,c.y+c.h/2);await expect(book).toBeHidden();}
 });
 });
}
