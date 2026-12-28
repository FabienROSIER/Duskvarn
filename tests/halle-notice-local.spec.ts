import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Page,type BrowserContext} from '@playwright/test';
import {auxOuvrages} from './goulet-ouvrages-fixture.ts';
import {restore,serialize,type P} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
const read=async(page:Page)=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
type Rect={x:number;y:number;width:number;height:number};
const overlaps=(a:Rect,b:Rect)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
async function foot(page:Page,ctx:BrowserContext,p:P){
 const input=await ctx.newCDPSession(page);
 for(let i=0;i<5;i++){
  await page.locator('#pause').tap();const s=await read(page);await page.locator('#resume').tap();
  const dx=p.x-s.player.x,dz=p.z-s.player.z,L=Math.hypot(dx,dz);if(L<.33){await waitInPlace(page,145);return;}
  const b=(await page.locator('#joystick').boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2,r=Math.min(b.width,b.height)*.34;
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+r*dx/L,y:y+r*dz/L}]});
  await holdNativeTouch(()=>waitInPlace(page,Math.round(L/4.7*1000)));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 throw Error('Appui hors de portée');
}
async function inspect(page:Page,w:number,h:number,portrait:boolean,check=true){
 const note=page.locator('#notice'),hint=page.locator('#hint');await expect(note).toBeVisible();await expect(hint).toBeVisible();
 const n=(await note.boundingBox())!,i=(await hint.boundingBox())!,hud=(await page.locator('#hud').boundingBox())!;
 const acteur={x:w/2-22,y:h/2-35,width:44,height:62};
 // Native isometric camera follows the actual player. Both visible appui forms are
 // around this projected foot-level band; preserve its entire width.
 const appuis={x:8,y:h/2-18,width:w-16,height:46};
 if(!check)return {n,i,acteur,appuis,hud};
 if(portrait){
  expect(n.y).toBeGreaterThanOrEqual(hud.y+hud.height+3);
  expect(overlaps(n,acteur),'notice masque avatar').toBe(false);
  expect(overlaps(n,appuis),'notice masque repères physiques').toBe(false);
  expect(i.y+i.height).toBeCloseTo(h-161,0);
 }else{
  expect(n.y).toBeGreaterThan(h*.7);
 }
 expect(overlaps(n,i),'notice masque indice').toBe(false);
 for(const target of ['#pause','#hud .quest-panel','#hud .readouts','.cameras','#gather','#joystick']){
  const b=await page.locator(target).boundingBox();if(b)expect(overlaps(n,b),'notice masque '+target).toBe(false);
 }
 expect(await note.evaluate(el=>el.scrollHeight-el.clientHeight),'notice réelle entièrement lisible').toBeLessThanOrEqual(1);
 return {n,i,acteur,appuis,hud};
}
for(const {seed,width,height} of [{seed:42,width:320,height:480},{seed:42,width:320,height:568},{seed:233,width:844,height:390}])test.describe('Halle notice '+width+'×'+height,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('délier, vrai essai muret, encore lisible après 5.5s puis sortir',async({page,context},info)=>{
  test.setTimeout(100000);const {s,p,site}=auxOuvrages(seed,'halle'),raw=serialize(s);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const time=new Date('2026-12-22T06:00:00Z');await page.clock.install({time});await page.clock.pauseAt(new Date(time.getTime()+1000));
  await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
  const a=page.locator('#gather'),note=page.locator('#notice');
  await expect(a).toHaveAccessibleName('Examiner le treuil');await a.tap();await waitInPlace(page,150);
  await expect(note).toContainText('Deux appuis');
  await page.screenshot({path:info.outputPath('delie.png')});
  const details=await inspect(page,width,height,width<height,false);test.info().annotations.push({type:'disposition delie',description:JSON.stringify(details)});
  await foot(page,context,p(site.appuis.terrasses.x,site.appuis.terrasses.z));
  await expect(a).toHaveAccessibleName('Aperçu des terrasses');await a.tap();await waitInPlace(page,150);
  const dialog=page.locator('#finale-dialog');await expect(dialog).toBeVisible();await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','essai-terrasses');
  await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);
  const first=(await dialog.boundingBox())!;expect(first.x).toBeGreaterThanOrEqual(0);expect(first.y).toBeGreaterThanOrEqual(0);expect(first.x+first.width).toBeLessThanOrEqual(width);expect(first.y+first.height).toBeLessThanOrEqual(height);
  await page.clock.fastForward(5500);await waitInPlace(page,90);await expect(dialog).toContainText('Les jardins des terrasses asséchées deviennent constructibles selon les règles de pose.');await expect(page.locator('#finale-fix')).toBeInViewport();await expect(page.locator('#finale-back')).toBeInViewport();expect(await dialog.boundingBox()).toEqual(first);
  await page.screenshot({path:info.outputPath('essai-5s5.png')});await page.locator('#finale-back').tap();await waitInPlace(page,100);await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','flottant');
  if(width<height){expect(overlaps(details.n,details.acteur),'lecture masque avatar').toBe(false);expect(overlaps(details.n,details.appuis),'lecture masque repères').toBe(false);}
  await foot(page,context,p(41,4.8*site.sign));
  await expect(dialog).toBeHidden();await page.screenshot({path:info.outputPath('hors-chantier.png')});
  expect((await read(page)).cite).toBeUndefined();
 });
});
