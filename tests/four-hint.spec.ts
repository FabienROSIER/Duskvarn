import {expect,test} from '@playwright/test';
import {saveClochesSession,readClochesSession} from '../src/cloches-session.ts';
import {forgeAction} from '../src/fours.ts';
import {fourSansPreparation} from './four-hint-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
const local='Four · prépare le fer tordu au sol.';
for(const {seed,width,height} of [{seed:42,width:320,height:480},{seed:233,width:844,height:390}])test.describe('Aide four sans préparation '+width+'×'+height,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('lire le geste, bouton grisé et vrai refus sans changer le carnet',async({page},info)=>{
  const raw=saveClochesSession(fourSansPreparation(seed));await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const now=new Date('2026-12-22T13:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
  await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
  const a=page.locator('#gather'),hint=page.locator('#hint'),scene=page.locator('#scene');
  // The clock is deliberately frozen; the real GLB loads asynchronously and
  // the renderer publishes its readiness at sync. Keep advancing only until
  // the authentic model and HUD are ready, not until the recipe becomes valid.
  await expect.poll(async()=>{await waitInPlace(page,60);return scene.getAttribute('data-fours-modele');}).toBe('blender');
  await waitInPlace(page,120);await expect(a).toBeEnabled();
  await expect(a).toHaveAccessibleName('Chauffer');await expect(a).not.toHaveClass(/primary/);
  await expect(hint).toHaveText(local);await expect(hint).toBeInViewport({ratio:1});
  async function noOverlap(sel:string){
   const b=await page.locator(sel).boundingBox();if(!b)return;
   for(const id of ['#gather','#joystick','.cameras','#hud .quest-panel','#hud .readouts']){
    const q=await page.locator(id).boundingBox();if(q)expect(b.x<q.x+q.width&&b.x+b.width>q.x&&b.y<q.y+q.height&&b.y+b.height>q.y,sel+' recouvre '+id).toBe(false);
   }
  }
  await noOverlap('#hint');await page.screenshot({path:info.outputPath('four-froid.png')});
  await a.tap();await waitInPlace(page,145);
  await expect(page.locator('#notice')).toHaveText(local);await expect(a).not.toHaveClass(/primary/);
  await noOverlap('#notice');await page.screenshot({path:info.outputPath('refus-four.png')});
  await page.locator('#pause').tap();
  const after=readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(after.world.bag).toEqual(fourSansPreparation(seed).world.bag);expect(after.ferrage).toBeUndefined();expect(forgeAction(after)?.ready).toBe(false);
 });
});
