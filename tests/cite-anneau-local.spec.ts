import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Page,type BrowserContext} from '@playwright/test';
import {auxOuvrages} from './goulet-ouvrages-fixture.ts';
import {restore,serialize,type P} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
import {feedbackDuration} from '../src/feedback-window.ts';
const key='duskvarn-v1-1';
const read=async(page:Page)=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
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
async function layout(page:Page){
 const hint=page.locator('#hint'),note=page.locator('#notice');await expect(hint).toBeInViewport({ratio:1});
 for(const mark of [hint,note]){
  const b=await mark.boundingBox();if(!b)continue;
  for(const key of ['#gather','#joystick','.cameras','#hud .quest-panel','#hud .readouts']){
   const a=await page.locator(key).boundingBox();if(a)expect(b.x<a.x+a.width&&b.x+b.width>a.x&&b.y<a.y+a.height&&b.y+b.height>a.y,`${key} recouvert`).toBe(false);
  }
 }
 await expect(hint.locator('.direction-mark')).toHaveCount(0);
}
for(const {seed,width,height} of [{seed:42,width:320,height:480},{seed:233,width:844,height:390}])test.describe('Anneau de la halle '+seed,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('délier, lire les appuis proches et reconnaître les deux vraies formes',async({page,context},info)=>{
  test.setTimeout(100000);const {s,p,site}=auxOuvrages(seed,'halle'),raw=serialize(s);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const time=new Date('2026-12-22T06:00:00Z');await page.clock.install({time});await page.clock.pauseAt(new Date(time.getTime()+1000));
  await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute('data-cite-ouvrage');},{timeout:12000}).toBe('blender');
  const a=page.locator('#gather'),hint=page.locator('#hint');
  await expect(a).toHaveAccessibleName('Examiner le treuil');
  await page.screenshot({path:info.outputPath('treuil-anneau-avant.png')});
  await foot(page,context,p(site.appuis.ponton.x,site.appuis.ponton.z));
  const before=await read(page);
  await expect(a).toHaveAccessibleName('Aperçu du ponton');await expect(a).toHaveClass(/primary/);await expect(hint).toContainText('accoster');await layout(page);
  await a.tap();await waitInPlace(page,145);await expect(page.locator('#finale-dialog')).toBeVisible();await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','essai-ponton');await page.screenshot({path:info.outputPath('anneau-lie.png')});
  await page.locator('#finale-back').tap();await waitInPlace(page,145);await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','flottant');
  await page.locator('#pause').tap();const after=await read(page);await page.locator('#resume').tap();expect(after.chantierCite).toBeUndefined();expect(after.bag).toEqual(before.bag);
  await foot(page,context,p(site.halle.x,site.halle.z));
  await expect(a).toHaveAccessibleName('Examiner le treuil');await expect(a).toHaveClass(/primary/);
  await a.tap();await waitInPlace(page,145);
  const note=await page.locator('#notice').innerText();await layout(page);
  await page.screenshot({path:info.outputPath('treuil-delie.png')});
  await page.clock.fastForward(feedbackDuration(note)+500);await waitInPlace(page,90);await expect(page.locator('#notice')).toBeHidden();
  await foot(page,context,p(39.6,site.halle.z));const entre=await hint.innerText();await layout(page);
  await page.screenshot({path:info.outputPath('entre-appuis.png')});
  await foot(page,context,p(site.appuis.ponton.x,site.appuis.ponton.z));
  await expect(a).toHaveAccessibleName('Aperçu du ponton');await layout(page);
  await page.screenshot({path:info.outputPath('anneau-vrai.png')});
  await foot(page,context,p(site.appuis.terrasses.x,site.appuis.terrasses.z));
  await expect(a).toHaveAccessibleName('Aperçu des terrasses');await layout(page);
  await page.screenshot({path:info.outputPath('muret-vrai.png')});
  await a.tap();await waitInPlace(page,145);await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','essai-terrasses');
  await page.locator('#finale-back').tap();await foot(page,context,p(site.appuis.ponton.x,site.appuis.ponton.z));
  await a.tap();await waitInPlace(page,145);
  await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','essai-ponton');await page.locator('#finale-back').tap();await page.locator('#pause').tap();const saved=await read(page);expect(saved.cite).toBeUndefined();expect(saved.bag).toEqual(s.bag);
  // Assertions after captures so the old version yields admissible RED visual witnesses.
  expect(note).toBe('Deux appuis : anneau en cuivre pour le ponton, muret pour les terrasses. Rien n’est déplacé.');
  expect(entre).toBe('Anneau près du treuil, muret bas au bout du même quai.');
 });
});
