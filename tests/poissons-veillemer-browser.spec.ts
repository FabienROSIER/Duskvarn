import {feedbackDuration} from '../src/feedback-window.ts';
import {test,expect} from '@playwright/test';import {auxOuvrages} from './goulet-ouvrages-fixture.ts';import {serialize,restore} from '../src/world.ts';import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';const asset=/\/assets\/poisson-veillemer-[^?]+\.glb(?:\?.*)?$/;
for(const [seed,width,height,phase] of [[42,320,480,'jour'],[233,844,390,'nuit']] as const)test.describe('Banc Veillemer '+phase,()=>{
test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('Poissons Blender : absence lors du refus, reprise sur Pause, carnet et action native inchangés',async({page},info)=>{
 const {s}=auxOuvrages(seed,'digue');if(phase==='nuit')s.t=1700;const raw=serialize(s);expect(restore(raw)).not.toBeNull();let requests:string[]=[];
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.route(asset,r=>{requests.push(r.request().url());if(!new URL(r.request().url()).searchParams.has('retry'))return r.abort();return r.continue();});
 const t=new Date('2026-12-22T06:00:00Z');await page.clock.install({time:t});await page.clock.pauseAt(new Date(t.getTime()+1000));await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
 const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-poissons-veillemer','erreur');await expect(scene).toHaveAttribute('data-poissons-veillemer-visibles','0');await expect.poll(async()=>{await waitInPlace(page,100);return scene.getAttribute('data-aulnaie-ouvrages');},{timeout:12000}).toBe('blender');await page.clock.fastForward(feedbackDuration((await page.locator('#notice').textContent())??'')+100);await waitInPlace(page,150);await page.screenshot({path:info.outputPath('absence-scene.png')});await page.locator('#pause').tap();await waitInPlace(page,150);
 await expect(page.locator('#models-status')).toContainText('Poissons de Veillemer · Indisponibles');await page.screenshot({path:info.outputPath('absence.png')});
 const before=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 await page.locator('#retry-models').click();await expect.poll(async()=>{await waitInPlace(page,100);return scene.getAttribute('data-poissons-veillemer');},{timeout:12000}).toBe('blender');await expect(scene).toHaveAttribute('data-poissons-veillemer-visibles','9');
 await expect(page.locator('#models-status')).toContainText('Poissons de Veillemer · Blender');expect(requests).toHaveLength(2);expect(new URL(requests[1]).searchParams.get('retry')).toBe('2');
 const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(after.bag).toEqual(before.bag);expect(after.veillemerPassage).toBe(before.veillemerPassage);expect(after.veillemerPonton).toBe(before.veillemerPonton);expect(after.nav).toEqual(before.nav);
 await page.locator('#resume').tap();await waitInPlace(page,150);await page.screenshot({path:info.outputPath('blender.png')});await expect(page.locator('#gather')).toHaveAccessibleName('Orienter la digue vers l’oseraie');
});
});
