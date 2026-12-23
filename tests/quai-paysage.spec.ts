import {expect,test,type Page,type Locator,type TestInfo} from '@playwright/test';
import {atSea,restore} from '../src/world.ts';
import {retourFroidVoileLibre} from './quai-paysage-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';

const slot='duskvarn-v1-1';
const play=(page:Page)=>page.evaluate(key=>localStorage.getItem(key)!,slot);
const state=async(page:Page)=>restore(await play(page))!;
const endsCross=(a:{x:number;y:number;width:number;height:number},b:typeof a)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
async function position(element:Locator){await expect(element).toBeVisible();return (await element.boundingBox())!;}
async function gesture(page:Page,element:Locator,touch:boolean){
 const box=await position(element),x=box.x+box.width/2,y=box.y+box.height/2;
 expect(await element.evaluate((el,p)=>el.contains(document.elementFromPoint(p.x,p.y)),{x,y}),`centre réellement cliquable : ${(await element.getAttribute('id'))}`).toBe(true);
 if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
}
async function layout(page:Page,info:TestInfo,mark:string){
 const hints=['#notice','#hint','#quay-sail'],buttons=['#gather','#attack','#craft','#build','.cameras','#voyage-bar','#joystick'];
 const readings:Record<string,{x:number;y:number;width:number;height:number}>={};
 for(const target of hints){const el=page.locator(target);await expect(el).toBeInViewport({ratio:1});readings[target]=await position(el);}
 await page.screenshot({path:info.outputPath(mark+'.png')});
 for(const selector of buttons){const c=await page.locator(selector).boundingBox();if(!c)continue;
  for(const name of hints)expect(endsCross(readings[name],c),`${name} recouvre ${selector}`).toBe(false);
 }
 expect(endsCross(readings['#notice'],readings['#hint'])).toBe(false);
 expect(endsCross(readings['#hint'],readings['#quay-sail'])).toBe(false);
 expect(readings['#quay-sail'].height).toBeGreaterThanOrEqual(44);
 await expect(page.locator('#hint')).toContainText('Froid');
 await page.locator('#gather').focus();await expect(page.locator('#gather')).toBeFocused();
}

for(const touch of [false,true])test(`Rivage 844×390 ${touch?'tactile':'clavier/souris'} : retour froid, voile et départ cliquables sans recouvrement`,async({browser},info)=>{
 test.setTimeout(80000);
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),fixture=retourFroidVoileLibre(),now=new Date('2026-12-22T06:00:00Z');
  await page.addInitScript(({slot,raw})=>{if(!localStorage.getItem(slot))localStorage.setItem(slot,raw);},{slot,raw:fixture.avant});
  await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));await page.goto('/');
  await expect(page.locator('#continue')).toBeEnabled();await gesture(page,page.locator('#continue'),touch);await waitInPlace(page,220);
  expect(await page.evaluate(()=>matchMedia('(pointer:coarse)').matches)).toBe(touch);
  const gather=page.locator('#gather'),voile=page.locator('#quay-sail');
  await expect(gather).toHaveAccessibleName('Revenir au quai');await gesture(page,gather,touch);await waitInPlace(page,220);
  await expect(page.locator('#notice')).toHaveText(fixture.verifierNotice);
  const landed=await state(page);expect(landed.choice).toBeNull();expect(landed.player.temp).toBeLessThan(35);expect(atSea(landed)).toBe(false);
  await expect(gather).toHaveAccessibleName('Embarquer vers l’autre rive');await expect(gather).toBeEnabled();await layout(page,info,'01-arrivee');
  await expect(voile).toBeEnabled();await gesture(page,voile,touch);const dialog=page.getByRole('dialog',{name:'Le toit ou le treuil'});
  await expect(dialog).toBeVisible();await gesture(page,page.locator('#cancel-choice'),touch);
  await expect(dialog).toBeHidden();await expect(voile).toBeFocused();expect((await state(page)).choice).toBeNull();
  await page.reload();await expect(page.locator('#continue')).toBeEnabled();await gesture(page,page.locator('#continue'),touch);await waitInPlace(page,220);
  await expect(page.locator('#notice')).toContainText('Partie reprise');await expect(gather).toBeEnabled();await layout(page,info,'02-reprise');
  await expect(gather).toBeEnabled();await gesture(page,gather,touch);await waitInPlace(page,180);
  await expect(page.locator('body')).toHaveClass(/aboard/);
  const again=await state(page);expect(atSea(again)).toBe(true);expect(again.choice).toBeNull();expect(again.bag).toEqual(landed.bag);
 }finally{await context.close();}
});
