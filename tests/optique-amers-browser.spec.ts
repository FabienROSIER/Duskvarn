import {feedbackDuration} from '../src/feedback-window.ts';
import {test,expect} from '@playwright/test';import {act,fixerClaie,islandToWorld,newWorld,restore,serialize} from '../src/world.ts';import {waitInPlace} from './stationary-clock.ts';
import {VEILLEMER_CORDAGE,PONTON_AULNAIE} from '../src/aulnaie.ts';
const key='duskvarn-v1-1';const asset=/\/assets\/optique-amers-[^?]+\.glb(?:\?.*)?$/;
for(const [seed,width,height,phase] of [[42,320,480,'jour'],[233,844,390,'nuit']] as const)test.describe('Amer réel '+phase,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('refus sans faux verre, relance en Pause, montage et lumière lisible sans modifier navigation',async({page},info)=>{
  const s=newWorld(seed);s.t=phase==='jour'?1040:1700;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,islandToWorld(seed,'shoal',VEILLEMER_CORDAGE),{temp:85});expect(act(s)).toBe('fixer-claie');expect(fixerClaie(s,'ponton').ok).toBe(true);expect(s.veillemerPonton).toBe(true);Object.assign(s.player,islandToWorld(seed,'shoal',PONTON_AULNAIE.land));
  const raw=serialize(s);expect(restore(raw)).not.toBeNull();expect(serialize(restore(raw)!)).toBe(raw);await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});let requests:string[]=[];
  await page.route(asset,r=>{requests.push(r.request().url());if(!new URL(r.request().url()).searchParams.has('retry'))return r.abort();return r.continue();});
  const t=new Date('2026-12-22T06:00:00Z');await page.clock.install({time:t});await page.clock.pauseAt(new Date(t.getTime()+1000));await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-optique-amers','erreur');await expect(scene).toHaveAttribute('data-optique-amers-visibles','0');await expect.poll(async()=>{await waitInPlace(page,100);return scene.getAttribute('data-aulnaie-ouvrages');},{timeout:12000}).toBe('blender');await expect(scene).toHaveAttribute('data-rivage','blender');await page.clock.fastForward(feedbackDuration((await page.locator('#notice').textContent())??'')+100);await waitInPlace(page,150);await page.locator('#camera-right').tap();await waitInPlace(page,550);
  await page.screenshot({path:info.outputPath('optique-absente.png')});await page.locator('#pause').tap();await waitInPlace(page,150);
  await expect(page.locator('#models-status')).toContainText('Optique des amers · Indisponible');const before=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  await page.locator('#retry-models').click();await expect.poll(async()=>{await waitInPlace(page,100);return scene.getAttribute('data-optique-amers-visibles');},{timeout:12000}).toBe('1');
  expect(requests).toHaveLength(2);expect(new URL(requests[1]).searchParams.get('retry')).toBe('2');await expect(page.locator('#models-status')).toContainText('Optique des amers · Blender');
  const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(after.bag).toEqual(before.bag);expect(after.nav).toEqual(before.nav);expect(after.veillemerPonton).toEqual(before.veillemerPonton);
  await page.locator('#resume').tap();await waitInPlace(page,150);await page.screenshot({path:info.outputPath('optique-blender.png')});
 });
});
