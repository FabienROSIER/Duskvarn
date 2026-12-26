import {expect,test,type Page} from '@playwright/test';
import {readClochesSession,saveClochesSession,presentationCloches,type ClochesSession} from '../src/cloches-session.ts';
import {clochesSouffleFixture} from './cloches-souffle-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
async function read(p:Page){const raw=await p.evaluate(k=>localStorage.getItem(k)!,key),s=readClochesSession(raw)!;expect(s).toBeTruthy();expect(saveClochesSession(s)).toBe(raw);return s;}
const gauge=(p:Page)=>p.locator('#gauge-stamina b');
async function activate(p:Page,selector:string,touch:boolean){const b=p.locator(selector);if(touch)await b.tap();else await b.click();}
async function boot(p:Page,raw:string,touch:boolean){
 // This is a true native journey fixture, not a crafted pose or stamina setter.
 const original=readClochesSession(raw)!;expect(original.world.player.stamina).toBeLessThan(60);expect(original.world.bag.baies).toBe(1);
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const now=new Date('2026-12-26T09:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
 await p.goto('/');expect(await p.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);await expect(p.locator('#continue')).toBeEnabled();await activate(p,'#continue',touch);await waitInPlace(p,160);
 const scene=p.locator('#scene');await expect.poll(async()=>{await waitInPlace(p,60);return scene.getAttribute('data-quai-cloches');},{timeout:20000}).toBe('blender');
 if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled();await activate(p,'#resume',touch);await waitInPlace(p,120);}
 await expect(p.locator('#gather')).toHaveAccessibleName('Rembarquer');await expect(p.locator('#objective')).toHaveText('Cloches creuses · exploration');await expect(gauge(p)).toBeVisible();
}
async function pause(p:Page,touch:boolean){await activate(p,'#pause',touch);await expect(p.locator('#resume')).toBeVisible();
 // HUD sampled at 130ms; a real paused frame refreshes it without advancing the simulation.
 await p.clock.runFor(200);const saved=await read(p);await expect(gauge(p)).toHaveText(String(Math.round(saved.world.player.stamina)));return saved;}
function onlyVitals(a:ClochesSession,b:ClochesSession){
 expect(b.world.bag).toEqual(a.world.bag);expect(b.world.buildings).toEqual(a.world.buildings);expect(b.world.serial).toBe(a.world.serial);expect(b.world.died).toBe(a.world.died);expect(b.ferrage).toEqual(a.ferrage);expect(b.arpentage).toEqual(a.arpentage);expect(presentationCloches(b)?.player).toEqual(presentationCloches(a)?.player);
}

test.describe('Souffle réel aux Cloches, portrait 320×480',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('un vrai voyage arrive essoufflé, souffle au repos à 9/s, pause sans tick puis cap 100',async({page},info)=>{
  test.setTimeout(80000);const f=clochesSouffleFixture(42);await boot(page,f.raw,true);
  const startGauge=Number(await gauge(page).textContent());expect(startGauge).toBeLessThan(70);await page.screenshot({path:info.outputPath('01-arrivee-essoufflee.png')});
  const before=await pause(page,true);expect(before.world.player.stamina).toBeLessThan(70);const paused=saveClochesSession(before);
  await waitInPlace(page,700);expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(paused);
  await page.locator('#resume').tap();await waitInPlace(page,2000);const after=await pause(page,true),dt=after.world.t-before.world.t;
  expect(dt).toBeGreaterThan(1.7);expect(dt).toBeLessThan(2.4);expect(after.world.player.stamina).toBeCloseTo(Math.min(100,before.world.player.stamina+9*dt),6);expect(after.world.player.stamina).toBeGreaterThan(before.world.player.stamina);expect(after.world.player.stamina).toBeLessThan(100);onlyVitals(before,after);
  await page.locator('#resume').tap();await waitInPlace(page,3200);await page.screenshot({path:info.outputPath('02-souffle-revenu.png')});await expect(gauge(page)).toHaveText('100');const full=await pause(page,true);expect(full.world.player.stamina).toBe(100);onlyVitals(after,full);const saved=saveClochesSession(full);
  await page.reload();await expect(page.locator('#continue')).toBeEnabled();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(saved);await page.locator('#continue').tap();await waitInPlace(page,120);await expect(gauge(page)).toHaveText('100');
 });
});

test.describe('Souffle et vraie baie aux Cloches, paysage clavier 844×390',()=>{
 test.use({viewport:{width:844,height:390},hasTouch:false,isMobile:false,reducedMotion:'reduce'});
 test('G consomme une vraie baie et accélère le souffle à 16/s, durée réelle et reprise intacte',async({page},info)=>{
  test.setTimeout(80000);const f=clochesSouffleFixture(233);await boot(page,f.raw,false);const before=await pause(page,false);expect(before.world.player.stamina).toBeLessThan(70);expect(before.world.bag.baies).toBe(1);
  // Paused virtual clock until a deliberate wait; the actual keyboard G is the existing action.
  await page.locator('#resume').click();await page.keyboard.press('g');const eaten=await read(page);
  expect(eaten.world.t).toBe(before.world.t);expect(eaten.world.meal).toBe(55);expect(eaten.world.player.stamina).toBeCloseTo(before.world.player.stamina+22,6);expect(eaten.world.bag).toEqual({...before.world.bag,baies:0});expect(eaten.world.buildings).toEqual(before.world.buildings);expect(eaten.world.serial).toBe(before.world.serial);
  await expect(page.locator('#pack-baies')).toHaveText('0');await expect(gauge(page)).toHaveText(String(Math.round(eaten.world.player.stamina)));await page.screenshot({path:info.outputPath('01-baie-vraie.png')});
  await waitInPlace(page,750);const rest=await pause(page,false),dt=rest.world.t-eaten.world.t;expect(dt).toBeGreaterThan(.55);expect(dt).toBeLessThan(1.2);
  expect(rest.world.meal).toBeCloseTo(55-dt,6);expect(rest.world.player.stamina).toBeCloseTo(Math.min(100,eaten.world.player.stamina+16*dt),6);expect(rest.world.player.stamina).toBeGreaterThan(eaten.world.player.stamina+9*dt);expect(rest.world.player.stamina).toBeLessThan(100);onlyVitals(eaten,rest);
  const raw=saveClochesSession(rest);await page.reload();await expect(page.locator('#continue')).toBeEnabled();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);await page.locator('#continue').click();await waitInPlace(page,100);await page.screenshot({path:info.outputPath('02-reprise-souffle.png')});
 });
});
