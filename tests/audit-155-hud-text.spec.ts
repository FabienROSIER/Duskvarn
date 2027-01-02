import {test,expect,type Page,type Locator,type TestInfo} from '@playwright/test';
import {serialize,restore,reach} from '../src/world.ts';
import {hacheEtMateriaux,marcher} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1';
const s=hacheEtMateriaux(true);marcher(s,s.nodes.find(n=>n.id==='start-1')!,2.1);if(reach(s)?.id!=='start-1')throw Error('arbre réel hors portée');const initial=serialize(s);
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

async function realTap(p:Page,l:Locator){
 const b=await l.boundingBox();expect(b).not.toBeNull();const q=b!;
 expect(q.width).toBeGreaterThanOrEqual(44);expect(q.height).toBeGreaterThanOrEqual(44);
 const hit=await l.evaluate(e=>{const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);});
 expect(hit,'centre réellement touchable').toBe(true);
 await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);
}
for(const viewport of [{width:320,height:480},{width:640,height:360}]){
 test.describe('HUD terrain '+viewport.width,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('200% avant ouverture : quatre actions, déplacement, vrais menus et récolte',async({page},info)=>{
   test.setTimeout(120000);await start(page);
   const ids=['gather','attack','craft','build'];
   await expect(page.locator('#gather span')).toHaveText('Couper');
   const base=await Promise.all(ids.map(id=>font(page.locator('#'+id+' span'))));
   await zoom(page);
   const measures=await Promise.all(ids.map(async(id,i)=>({id,base:base[i],label:await geometry(page.locator('#'+id+' span')),button:await geometry(page.locator('#'+id))})));
   const joy=await page.locator('#joystick').boundingBox();
   const joyHit=await page.locator('#joystick').evaluate(e=>{const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h===e||e.contains(h);});
   console.log('[hud-200]',JSON.stringify({viewport,measures,joy,joyHit}));
   await page.screenshot({path:info.outputPath('hud-200.png')});
   for(const a of measures){
     expect.soft(a.label.font/a.base,a.id+' taille 200%').toBeGreaterThanOrEqual(1.99);
     expect.soft(a.label.inside&&a.label.textInside&&!a.label.overflow,a.id+' texte intégral').toBe(true);
     expect.soft(a.button.inside&&a.button.hit&&a.button.w>=44&&a.button.h>=44,a.id+' commande touchable').toBe(true);
   }
   expect.soft(joyHit,'manche accessible').toBe(true);
   for(const c of await page.locator('.cameras button:visible').all()){
     const q=await geometry(c);expect.soft(q.inside&&q.hit&&q.w>=44&&q.h>=44,'caméra/carte réellement accessible '+await c.getAttribute('id')).toBe(true);
   }
   await realTap(page,page.locator('#gather'));
   await expect.poll(async()=>restore((await page.evaluate(k=>localStorage.getItem(k),key))!)?.bag.bois).toBe(s.bag.bois+1);
   await realTap(page,page.locator('#craft'));await expect(page.locator('#workshop')).toBeVisible();
   await expect(page.locator('[data-recipe=corde]')).toBeEnabled();
   await realTap(page,page.locator('#close-book'));await expect(page.locator('#workshop')).toBeHidden();
   await realTap(page,page.locator('#build'));await expect(page.locator('#build-catalogue')).toBeVisible();
   await realTap(page,page.locator('#cancel-build'));await expect(page.locator('#build-panel')).toBeHidden();
   await realTap(page,page.locator('#pause'));await expect(page.locator('#pause-panel')).toBeVisible();
   await realTap(page,page.locator('#resume'));await expect(page.locator('#pause-panel')).toBeHidden();
 });
 });
}
