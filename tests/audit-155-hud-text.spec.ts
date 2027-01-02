import {test,expect,type Page,type Locator,type TestInfo} from '@playwright/test';
import {serialize,restore,reach,step,voyageStatus} from '../src/world.ts';
import {fastReturnToOrigin} from './audit-155-return-fixture.ts';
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
 return {text:e.textContent?.trim(),textRects:texts.map(r=>({x:r.x,y:r.y,w:r.width,h:r.height})),lineHeight:getComputedStyle(e).lineHeight,font:parseFloat(getComputedStyle(e).fontSize),x:b.x,y:b.y,w:b.width,h:b.height,clip,inside:inside(b),hit:!!hit&&(hit===e||e.contains(hit)),textInside:texts.length>0&&texts.every(r=>inside(r)&&r.left>=b.left-.5&&r.right<=b.right+.5&&r.top>=b.top-.5&&r.bottom<=b.bottom+.5),overflow:e.scrollWidth>e.clientWidth+1};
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

for(const [origin,viewport] of [['home',{width:320,height:480}],['shoal',{width:640,height:360}]] as const){
 test.describe('HUD retour réel '+origin,()=>{test.use({viewport,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 test('lire et toucher Revenir au quai à 200% avant de réellement accoster',async({page},info)=>{
   test.setTimeout(120000);
   const sea=fastReturnToOrigin(42,origin);
   for(let i=0;i<180&&voyageStatus(sea).action!=='return';i++)step(sea,1/60,{x:0,z:0},false,{steer:0,throttle:0});
   expect(voyageStatus(sea)).toMatchObject({atSea:true,action:'return'});
   const raw=serialize(sea);const t=new Date('2027-01-02T03:23:00Z');
   await page.clock.install({time:t});await page.clock.pauseAt(new Date(t.getTime()+1000));
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
   await page.goto('/');await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await realTap(page,page.locator('#continue'));
   await page.clock.runFor(190);
   await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:45000});
   await page.clock.runFor(600);
   await expect(page.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:45000});
   const label=page.locator('#gather span'),action=page.locator('#gather');
   await expect(action).toHaveAccessibleName('Revenir au quai');await expect(action).toBeEnabled();
   const base=await font(label);await zoom(page);
   const g=await geometry(label),b=await geometry(action);
   const issues=await page.locator('#hint').evaluate(e=>{
     const h=e.getBoundingClientRect();const intersects=(r:DOMRect)=>Math.min(r.right,h.right)>Math.max(r.left,h.left)&&Math.min(r.bottom,h.bottom)>Math.max(r.top,h.top);
     return {inside:h.left>=-.5&&h.top>=-.5&&h.right<=innerWidth+.5&&h.bottom<=innerHeight+.5,clipped:e.scrollWidth>e.clientWidth+1,overlap:['#map-open','#joystick','#gather','#pause'].filter(sel=>{const x=document.querySelector<HTMLElement>(sel)!;return x.checkVisibility()&&intersects(x.getBoundingClientRect());})};
   });
   const bounds=await page.locator('#hint').evaluate(e=>{
      const h=e.getBoundingClientRect(),m=e.parentElement!,r=m.getBoundingClientRect(),c=getComputedStyle(m);
      return {text:e.textContent,hint:{x:h.x,y:h.y,w:h.width,h:h.height,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth},messages:{x:r.x,y:r.y,w:r.width,h:r.height,left:c.left,right:c.right,bottom:c.bottom}};
   });
   console.log('[sea-hud-200]',JSON.stringify({origin,viewport,base,label:g,button:b,hint:issues,bounds}));
   await page.screenshot({path:info.outputPath('sea-hud-200.png')});
   expect.soft(g.font/base).toBeGreaterThanOrEqual(1.99);expect.soft(g.inside&&g.textInside&&!g.overflow).toBe(true);
   expect.soft(b.inside&&b.hit&&b.w>=44&&b.h>=44).toBe(true);expect.soft(issues).toEqual({inside:true,clipped:false,overlap:[]});
   await realTap(page,page.locator('#map-open'));await expect(page.locator('#map-panel')).toBeVisible();
   await realTap(page,page.locator('#map-close'));await expect(page.locator('#map-panel')).toBeHidden();
   await page.clock.runFor(100);await expect(action).toHaveAccessibleName('Revenir au quai');
   await realTap(page,action);await page.clock.runFor(200);
   const result=restore((await page.evaluate(k=>localStorage.getItem(k),key))!)!;
   expect(result.nav).toMatchObject({mode:'moored',dock:origin});expect(result.region).toBe(origin);
   expect(result.bag).toEqual(sea.bag);
 });
 });
}
