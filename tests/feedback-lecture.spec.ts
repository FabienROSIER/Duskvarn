import {test,expect} from '@playwright/test';
import {newWorld,serialize,reach} from '../src/world.ts';
import {marcher} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1';
for(const [width,height] of [[320,480],[844,390]])test.describe('Messages '+width+'×'+height,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('une récolte reste lisible et ses messages sont relisibles en pause',async({page})=>{
  test.setTimeout(80000);const s=newWorld(42),node=s.nodes.find(n=>n.id==='start-0')!;marcher(s,node,2.1);expect(reach(s)?.id).toBe(node.id);
  const raw=serialize(s);await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const now=new Date('2026-12-22T06:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));await page.goto('/');
  await page.locator('#continue').tap();await page.clock.runFor(250);
  const act=page.locator('#gather');await expect(act).toBeEnabled();await act.tap();await page.clock.runFor(250);
  const note=page.locator('#notice'),message=(await note.textContent())!;expect(message).toMatch(/bois/i);
  await page.clock.fastForward(5500);await page.clock.runFor(50);await expect(note).toBeVisible();await expect(note).toHaveText(message);
  await expect(note).toBeInViewport({ratio:1});await expect(act).toBeInViewport({ratio:1});
  await page.clock.fastForward(5000);await page.clock.runFor(50);await expect(note).toBeHidden();
  await page.locator('#pause').tap();await page.locator('#save').tap();await expect(page.locator('#pause-feedback')).toContainText('Partie enregistrée');
  const log=page.locator('#recent-feedback');await expect(log).toBeVisible();await log.locator('summary').tap();await expect(log.locator('li').filter({hasText:message})).toBeVisible();
  await expect(log.locator('li').first()).toContainText('Partie enregistrée');
  await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();
 });
});
