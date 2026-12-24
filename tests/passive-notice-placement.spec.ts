import {expect,test,type Page,type Locator} from '@playwright/test';
import {newWorld,stock,discover,placeJ2Kit,attachJ2Ramp,attachJ3Extension,step,serialize,restore,playerFootHeight,type State} from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {waitRefugeReady} from './refuge-ready.ts';

const key='duskvarn-v1-1',reprise='Partie reprise, au moment exact de la sauvegarde.';
function elevatedFixture(){
 const pose={x:-18.5,z:7.5,a:0},s=newWorld(42);
 s.atelier={...stock(s),bench2:true,corde:20,planche:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);
 expect(placeJ2Kit(s,pose).ok).toBe(true);const id=s.j2!.kits[0].id;expect(attachJ2Ramp(s,id).ok).toBe(true);
 Object.assign(s.player,worldPoint(pose,1.35,.75));discover(s);
 expect(attachJ3Extension(s,id).ok).toBe(true);
 const dir=(x:number,z:number)=>worldPoint({...pose,x:0,z:0},x,z);
 for(let i=0;i<45;i++)step(s,1/60,dir(0,-1));for(let i=0;i<17;i++)step(s,1/60,dir(-1,0));for(let i=0;i<60;i++)step(s,1/60,dir(0,1));
 expect(s.j2?.on).toEqual({id,part:'extension'});expect(serialize(restore(serialize(s))!)).toBe(serialize(s));return s;
}
function ordinaryFixture(){
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.axe=true;
 s.bag={bois:2,pierre:7,fibre:0,baies:4};s.atelier={...stock(s),bench2:true};return s;
}
async function activate(el:Locator,touch:boolean){if(touch)await el.tap();else await el.click();}
async function boot(page:Page,s:State,touch:boolean){
 await page.addInitScript(({raw,key})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{raw:serialize(s),key});
 await page.goto('/');await activate(page.locator('#continue'),touch);await waitRefugeReady(page);
}
async function readLayout(page:Page,measureControls=false){
 return page.evaluate(async(measureControls)=>{
  type R={left:number;top:number;right:number;bottom:number};
  const bbox=(el:Element):R=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};};
  const visible=(el:Element)=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
  const scene=document.querySelector<HTMLCanvasElement>('#scene')!,raw=scene.dataset.passiveNoticeBounds;
  const data=raw?JSON.parse(raw) as {kind:string;rect:R}[]:[];
  const collides=(a:R,b:R)=>!(a.right<=b.left-4||a.left>=b.right+4||a.bottom<=b.top-4||a.top>=b.bottom+4);
  const obstacles=[...document.querySelectorAll('#hud .quest-panel,#hud .readouts,#pause,.cameras,#joystick,#build-panel,#survey-panel,.field-tools button')].filter(visible).map(bbox);
  const msgs=['notice','hint'].flatMap(id=>{const el=document.getElementById(id)!;if(!visible(el)||!el.textContent?.trim())return [];
   const r=bbox(el);return [{id,text:el.textContent,mode:el.dataset.passiveNoticePlacement??'',rect:r,
    full:r.left>=0&&r.top>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&el.clientHeight+1>=el.scrollHeight&&el.clientWidth+1>=el.scrollWidth,
    modelHits:data.filter(d=>collides(r,d.rect)).map(x=>x.kind),controlHits:obstacles.filter(b=>collides(r,b)).length}];
  });
  const n=document.getElementById('notice')!,h=document.getElementById('hint')!;
  const typography={noticeFont:getComputedStyle(n).fontSize,hintFont:getComputedStyle(h).fontSize,
    width:n.getBoundingClientRect().width,horizontal:n.scrollWidth<=n.clientWidth+1,vertical:n.scrollHeight<=n.clientHeight+1,
    focus:document.activeElement?.id};
  const controls=measureControls?await new Promise<{id:string;ratio:number;w:number;h:number;hit:boolean}[]>((resolve)=>{
   const nodes=['pause','camera-left','camera-right'].map(id=>document.getElementById(id)!);
   const ratios=new Map<Element,number>();
   const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)ratios.set(entry.target,entry.intersectionRatio);
    if(ratios.size!==nodes.length)return;
    observer.disconnect();resolve(nodes.map(node=>{const r=node.getBoundingClientRect();return {id:node.id,ratio:ratios.get(node)!,w:r.width,h:r.height,
     hit:[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].every(([x,y])=>node.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)))};}));
   },{threshold:[1]});for(const node of nodes)observer.observe(node);
  }):[];
  // Read notice again after the observer, so controls cannot be credited after expiry.
  return {data,msgs,focus:document.activeElement?.id,typography,controls,liveNotice:visible(n)?n.textContent:null};
 },measureControls);
}
async function hit(el:Locator){
 await expect(el).toBeInViewport({ratio:1});
 const b=await el.evaluate(node=>{const r=node.getBoundingClientRect();return {w:r.width,h:r.height,hit:[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]].every(([x,y])=>node.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)))};});
 expect(b.w).toBeGreaterThanOrEqual(44);expect(b.h).toBeGreaterThanOrEqual(44);expect(b.hit).toBe(true);
}
async function exposed(page:Page,kinds:string[],text:string){
 // Pointer-events:none means an elementFromPoint alone cannot detect an opaque
 // toast covering the real WebGL image. Inspect rectangles, not hit-test of canvas.
 await expect.poll(async()=>{const m=await readLayout(page);
  const notice=m.msgs.find(n=>n.id==='notice');
  return kinds.every(k=>m.data.some(d=>d.kind===k&&d.rect.right>d.rect.left&&d.rect.bottom>d.rect.top))&&
    notice?.text===text&&m.msgs.every(n=>n.full&&!n.modelHits.length&&!n.controlHits)&&
    (!m.msgs.some(n=>n.id==='hint')||m.msgs.every((a,i)=>m.msgs.slice(i+1).every(b=>a.rect.right<=b.rect.left||a.rect.left>=b.rect.right||a.rect.bottom<=b.rect.top||a.rect.top>=b.rect.bottom)));
 },{timeout:3000}).toBe(true);
}
test.describe('J3 reprise, 320×480, avis toujours vivant',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 test('plateau et héros réellement montés, reprise et indication calme dégagées',async({page},info)=>{
  test.setTimeout(90000);const s=elevatedFixture();await boot(page,s,true);
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-j3-rendus','8|2|1',{timeout:30000});
  const resume=page.locator('#resume');if(await resume.isVisible()){await expect(resume).toBeEnabled();await resume.tap();}
  await expect(scene).toHaveAttribute('data-j2-actor',/"part":"extension"/);
  await expect.poll(async()=>Math.abs(Number(await scene.getAttribute('data-j2-actor-render-y'))-playerFootHeight(s))).toBeLessThan(.12);
  await expect(page.locator('#notice')).toHaveText(reprise);await expect(page.locator('#notice')).toBeVisible();
  await expect(page.locator('#hint')).toContainText('Explore le littoral');
  await page.screenshot({path:info.outputPath('notice-j3-reprise-initial-320.png')});
  console.log(JSON.stringify({before:await readLayout(page)}));
  await exposed(page,['hero-root-estimate','j3-owned'],reprise);
  // One browser-side observation for the three controls, preserving the exact
  // viewport ratio, 44px and five hit points while the actual notice is live.
  const stable=await readLayout(page,true),typography=stable.typography;
  expect(stable.liveNotice).toBe(reprise);
  expect(stable.controls.map(x=>x.id)).toEqual(['pause','camera-left','camera-right']);
  for(const b of stable.controls){expect(b.ratio).toBeGreaterThan(0);expect(b.ratio).toBeGreaterThan(1-1e-9);expect(b.w).toBeGreaterThanOrEqual(44);expect(b.h).toBeGreaterThanOrEqual(44);expect(b.hit).toBe(true);}
  // The actual wrapped DOM box, not a smaller font or clipped text.
  expect(typography.noticeFont).toBe(typography.hintFont);
  expect(typography.noticeFont).toBe('13px');
  expect(typography.horizontal&&typography.vertical).toBe(true);
  await page.waitForTimeout(300);
  await exposed(page,['hero-root-estimate','j3-owned'],reprise);
  const later=await readLayout(page);
  expect(later.liveNotice).toBe(reprise);
  expect(later.focus).toBe(typography.focus);
  for(const first of stable.msgs){const next=later.msgs.find(x=>x.id===first.id)!;
   for(const k of ['left','right','top','bottom'] as const)expect(Math.abs(next.rect[k]-first.rect[k])).toBeLessThanOrEqual(2);
  }
  await page.screenshot({path:info.outputPath('notice-j3-reprise-live-320.png')});
  await expect(page.locator('#notice')).toHaveAttribute('aria-live','polite');await expect(page.locator('#notice')).toHaveAttribute('role','status');
  await page.locator('#pause').tap();
  await expect.poll(()=>page.locator('#notice').evaluate(el=>({width:el.style.width,translate:el.style.getPropertyValue('translate')}))).toEqual({width:'',translate:''});
  await expect.poll(()=>page.locator('#hint').evaluate(el=>el.style.getPropertyValue('translate'))).toBe('');
  const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(saved.j2).toEqual(s.j2);expect(saved.bag).toEqual(s.bag);
 });
});
for(const viewport of [{width:1280,height:720},{width:844,height:390}]){
 const touch=viewport.width<1000;
 test.describe(`aperçu réel et refus, ${viewport.width}×${viewport.height}`,()=>{
  test.use({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
  test('avis lisible sans masquer le mur, le HUD ni les commandes',async({page},info)=>{
   test.setTimeout(90000);const s=ordinaryFixture();await boot(page,s,touch);
   await expect(page.locator('#pause-panel')).toBeHidden();await activate(page.locator('#build'),touch);
   const options=page.locator('#build-options'),jump=page.locator('#build-family-jump');
   await jump.selectOption('parois');await expect.poll(()=>options.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
   await activate(page.locator('[data-build=mur]'),touch);
   await expect(page.locator('#scene')).toHaveAttribute('data-mur-preview',/blender|rivage/);
   await expect(page.locator('#build-placement-status')).toContainText('Il faut');
   await hit(page.locator('#place'));await activate(page.locator('#place'),touch);
   const notice=page.locator('#notice');await expect(notice).toContainText('Il faut');await expect(notice).toBeVisible();
   const text=(await notice.textContent())!,focus=await page.evaluate(()=>document.activeElement?.id);
   await page.screenshot({path:info.outputPath('notice-ghost-initial-'+viewport.width+'.png')});
   console.log(JSON.stringify({before:await readLayout(page)}));await exposed(page,['hero-root-estimate','ordinary-ghost'],text);
   expect(await page.evaluate(()=>document.activeElement?.id)).toBe(focus);
   for(const id of ['pause','cancel-build','rotate','place','camera-left','camera-right'])await hit(page.locator('#'+id));
   await page.screenshot({path:info.outputPath('notice-ghost-live-'+viewport.width+'.png')});
   await activate(page.locator('#pause'),touch);const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
   expect(saved.bag).toEqual(s.bag);expect(saved.buildings).toEqual(s.buildings);
  });
 });
}
