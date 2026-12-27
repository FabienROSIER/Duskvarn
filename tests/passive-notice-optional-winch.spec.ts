import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore,firstNightPreparation,footInteraction,dist} from '../src/world.ts';
const key='duskvarn-v1-1',reprise='Partie reprise, au moment exact de la sauvegarde.';
const point={x:7.639811354346833,z:-6.444244226279313};
test.use({viewport:{width:320,height:480},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('lot6 reprise Hache II : toast entier sur colonne libre, repère Treuil intact, héros et commandes visibles',async({page},info)=>{
 test.setTimeout(90000);
 // Same native-valid controlled fixture as the paired DA audit, not an acquisition claim.
 const s=newWorld(42);s.t=450;s.axe=true;s.atelier={...stock(s),lame:true,axe2:true,bench2:true};Object.assign(s.player,{...point,a:Math.PI});
 expect(firstNightPreparation(s)).toBe('voile');expect(footInteraction(s).kind).toBe('none');expect(Math.round(dist(s.rack,s.player))).toBe(56);
 const raw=serialize(s);expect(serialize(restore(raw)!)).toBe(raw);
 await page.addInitScript(({raw,key})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{raw,key});
 await page.goto('/');await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap();
 const scene=page.locator('#scene'),notice=page.locator('#notice'),hint=page.locator('#hint');
 await expect(scene).toHaveAttribute('data-hero','blender');await expect(scene).toHaveAttribute('data-hero-upgrades','blender');await expect(scene).toHaveAttribute('data-axe-version','Hache2');
 // No sleep and no clock trick: the original live notice must still be visible.
 await expect(notice).toHaveText(reprise);await expect(notice).toBeVisible();await expect(hint).toContainText('Explore le littoral et les sous-bois. · Treuil : 56 m');
 const measure=()=>page.evaluate(()=>{
  const scene=document.querySelector<HTMLCanvasElement>('#scene')!,n=document.querySelector<HTMLElement>('#notice')!,h=document.querySelector<HTMLElement>('#hint')!;
  const rect=(e:Element)=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,w:b.width,h:b.height};};
  const a=rect(n),b=rect(h),visible=(e:Element)=>{const r=rect(e),css=getComputedStyle(e);return r.w>0&&r.h>0&&css.visibility!=='hidden'&&css.display!=='none';};
  const gap=(x:{left:number;right:number;top:number;bottom:number},y:{left:number;right:number;top:number;bottom:number},m=6)=>x.right<=y.left-m+.01||x.left>=y.right+m-.01||x.bottom<=y.top-m+.01||x.top>=y.bottom+m-.01;
  const projections=JSON.parse(scene.dataset.passiveNoticeBounds??'[]') as {kind:string;rect:typeof a}[];
  const controls=[...document.querySelectorAll<HTMLElement>('#pause,.cameras button,#joystick,.field-tools button')].filter(visible).map(el=>{const r=rect(el);return {id:el.id,...r,hit:[[.25,.25],[.5,.5],[.75,.75]].every(([x,y])=>el.contains(document.elementFromPoint(r.left+r.w*x,r.top+r.h*y)))};});
  const obstacles=[...document.querySelectorAll('#hud .quest-panel,#hud .readouts,#pause,.cameras,#joystick,.field-tools button')].filter(visible).map(rect);
  const range=document.createRange();range.selectNodeContents(n);const allGlyphs=[...range.getClientRects()].every(r=>r.left>=a.left-.5&&r.right<=a.right+.5&&r.top>=a.top-.5&&r.bottom<=a.bottom+.5);
  return {notice:n.textContent,hint:h.textContent,visible:visible(n)&&visible(h),mode:n.dataset.passiveNoticePlacement,hintTranslate:h.style.getPropertyValue('translate'),hintWidth:h.style.width,noticeFont:getComputedStyle(n).fontSize,hintFont:getComputedStyle(h).fontSize,a,b,allGlyphs,full:n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1,projections,heroSafe:projections.length>0&&projections.every(p=>gap(a,p.rect)&&gap(b,p.rect,4)),controlsSafe:obstacles.every(r=>gap(a,r)&&gap(b,r,4)),separate:gap(a,b),viewport:a.left>=0&&a.top>=0&&a.right<=innerWidth&&a.bottom<=innerHeight,controls};
 });
 await expect.poll(async()=>{const m=await measure();return m.mode==='slot-wrap'&&m.visible&&m.notice===reprise&&m.heroSafe&&m.controlsSafe&&m.separate&&m.viewport&&m.allGlyphs&&m.full;},{timeout:3000}).toBe(true);
 const m=await measure();expect(m.notice).toBe(reprise);expect(m.hint).toContain('Treuil : 56 m');expect(m.hintTranslate).toBe('');expect(m.hintWidth).toBe('');expect(m.noticeFont).toBe('13px');expect(m.hintFont).toBe('13px');
 expect(m.a.w).toBeGreaterThanOrEqual(44);expect(m.projections.some(x=>x.kind==='hero-root-estimate')).toBe(true);
 for(const c of m.controls){expect(c.w,c.id).toBeGreaterThanOrEqual(44);expect(c.h,c.id).toBeGreaterThanOrEqual(44);expect(c.hit,c.id).toBe(true);expect(c.left>=0&&c.top>=0&&c.right<=320&&c.bottom<=480,c.id).toBe(true);}
 console.log(JSON.stringify(m));await page.screenshot({path:info.outputPath('resume-winch-hero-visible.png')});
 await page.locator('#pause').tap();await expect.poll(()=>notice.evaluate(e=>({width:e.style.width,translate:e.style.getPropertyValue('translate')}))).toEqual({width:'',translate:''});
 const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(after.bag).toEqual(s.bag);expect(after.atelier).toEqual(s.atelier);expect(after.player.x).toBe(s.player.x);expect(after.player.z).toBe(s.player.z);
});
