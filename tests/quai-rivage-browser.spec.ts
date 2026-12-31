import {expect,test,type Page} from '@playwright/test';
import {act,atSea,boatPose,dist,newWorld,restore,serialize,WINCH_SECONDS,type State} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1',asset=/\/assets\/quai-rivage-[^?]+\.glb(?:\?.*)?$/;
async function resume(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
const quay=(warmTime:number)=>{
  const s=newWorld(42);s.t=warmTime;s.axe=true;
  Object.assign(s.player,s.rack,{temp:100});
  return s;
};

test('au quai PC la voile domine toujours le treuil et la vraie caisse est ouverte une seule fois',async({page},info)=>{
  // Simuler le temps réel du treuil, sans dépendre de la vitesse de rendu SwiftShader.
  test.setTimeout(85000);
  await page.setViewportSize({width:1280,height:720});
  const initial=quay(216);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const base=new Date('2026-12-22T08:00:00Z');
  await page.clock.install({time:base});
  await resume(page,initial);
  await expect(page.locator('canvas')).toHaveAttribute('data-quai-rivage','blender',{timeout:14000});
  await expect(page.locator('#hint')).toContainText('voile');
  await page.locator('#gather').click();
  await expect(page.locator('#choice-panel')).toBeVisible();
  await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+1000));
  await page.locator('[data-choice="treuil"]').click();
  const enRoute=await read(page);
  expect(enRoute.choice).toBe('treuil');expect(enRoute.cargo).toBe('enRoute');
  expect(enRoute.bag).toEqual(initial.bag);
  await waitInPlace(page,220);
  await expect(page.locator('#hint')).toContainText('12 s');
  const snapshot=async()=>restore(await page.evaluate(k=>{
    // La sauvegarde native lit le monde au checkpoint, sans en modifier l'état.
    window.dispatchEvent(new Event('pagehide'));
    return localStorage.getItem(k)!;
  },key))!;
  const started=await snapshot();
  expect(started.launchAt).toBe(enRoute.launchAt);
  expect(started.cargo).toBe('enRoute');
  expect(started.bag).toEqual(initial.bag);
  await expect(page.locator('canvas')).toHaveAttribute('data-treuil-caisse','en-route');
  await waitInPlace(page,11000);
  const almost=await snapshot();
  expect(almost.t-started.t).toBeGreaterThan(10.90);
  expect(almost.t-started.t).toBeLessThan(11.10);
  expect(almost.t-almost.launchAt).toBeLessThan(WINCH_SECONDS);
  expect(almost.cargo).toBe('enRoute');
  expect(almost.bag).toEqual(initial.bag);
  expect(almost.launchAt).toBe(enRoute.launchAt);
  await expect(page.locator('#hint')).toContainText('1 s');
  const remaining=WINCH_SECONDS-(almost.t-almost.launchAt);
  await waitInPlace(page,Math.floor(remaining*1000)-120);
  const threshold=await snapshot();
  expect(threshold.t-threshold.launchAt).toBeGreaterThan(WINCH_SECONDS-.25);
  expect(threshold.t-threshold.launchAt).toBeLessThan(WINCH_SECONDS);
  expect(threshold.cargo).toBe('enRoute');
  expect(threshold.bag).toEqual(initial.bag);
  await waitInPlace(page,Math.ceil((WINCH_SECONDS-(threshold.t-threshold.launchAt))*1000)+220);
  const delivered=await snapshot();
  expect(delivered.t-delivered.launchAt).toBeGreaterThanOrEqual(WINCH_SECONDS);
  expect(delivered.t-delivered.launchAt).toBeLessThan(WINCH_SECONDS+.35);
  expect(delivered.launchAt).toBe(enRoute.launchAt);
  expect(delivered.cargo).toBe('livre');
  expect(delivered.bag).toEqual(initial.bag);
  expect(delivered.player.x).toBe(enRoute.player.x);
  expect(delivered.player.z).toBe(enRoute.player.z);
  expect(delivered.chart.docks.home).toEqual(initial.chart.docks.home);
  await expect(page.locator('#hint')).toContainText('Ouvrir la caisse');
  await expect(page.locator('canvas')).toHaveAttribute('data-treuil-caisse','livree');
  await page.locator('#gather').click();
  const opened=await read(page);
  expect(opened.cargo).toBe('pris');
  expect(opened.launchAt).toBe(enRoute.launchAt);
  expect(opened.bag).toEqual({...initial.bag,bois:initial.bag.bois+5,pierre:initial.bag.pierre+3,fibre:initial.bag.fibre+2});
  await page.locator('#gather').click();
  expect((await read(page)).bag).toEqual(opened.bag);
  expect((await read(page)).chart.docks.home).toEqual(initial.chart.docks.home);
  await waitInPlace(page,220);
  await expect(page.locator('canvas')).toHaveAttribute('data-treuil-caisse','masquee');
  await info.attach('temps-treuil', {body:JSON.stringify({enRoute:enRoute.launchAt,before:almost.t,threshold:threshold.t,delivered:delivered.t,opened:opened.t}),contentType:'application/json'});
  await page.screenshot({path:info.outputPath('01-quai-caisse-pc.png')});
  expect(errors).toEqual([]);
});

test('en portrait le quai absent interdit un départ invisible ; retry puis vrai aller-retour du canot',async({browser},info)=>{
  test.setTimeout(55000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];const canvas=p.locator('canvas');let requests=0;
    p.on('pageerror',err=>error.push(err.message));await p.route(asset,r=>{requests++;return r.abort();});
    const initial=quay(1140);initial.dawn=true;initial.visits.ruins=true;initial.choice='treuil';initial.cargo='pris';
    await resume(p,initial);await expect.poll(()=>requests).toBe(1);
    await expect(canvas).toHaveAttribute('data-quai-rivage','indisponible');await expect(canvas).toHaveAttribute('data-rivage','blender');
    await expect(p.locator('#gather > span')).toHaveText('Embarquer');
    await expect(p.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');await expect(p.locator('#gather')).toBeDisabled();
    await expect(p.locator('#quay-model-local')).toContainText('indisponible');
    await p.keyboard.press('e');const denied=await read(p);
    expect(atSea(denied)).toBe(false);expect(denied.player.x).toBe(initial.player.x);expect(denied.player.z).toBe(initial.player.z);expect(denied.bag).toEqual(initial.bag);
    expect(denied.chart.docks.home).toEqual(initial.chart.docks.home);await p.screenshot({path:info.outputPath('01-quai-absent.png')});
    await p.locator('#pause').tap();await expect(p.locator('#models-status')).toContainText('Quai de départ · indisponible');
    const paused=await read(p);await p.unroute(asset);
    const response=p.waitForResponse(r=>asset.test(r.url())&&new URL(r.url()).searchParams.get('retry')==='2');
    await p.locator('#retry-models').tap();await response;
    await expect(p.locator('#models-status')).toContainText('Quai de départ · Blender',{timeout:14000});
    const after=await read(p);expect(after.chart.docks.home).toEqual(initial.chart.docks.home);expect(serialize(after)).toBe(serialize(paused));
    expect(boatPose(after)).toEqual(boatPose(paused));
    await p.locator('#resume').tap();await expect(canvas).toHaveAttribute('data-quai-rivage-seed','42');
    await expect(p.locator('#quay-model-local')).toBeHidden();await p.screenshot({path:info.outputPath('02-quai-canot-portrait.png')});
    await p.locator('#gather').tap();const aboard=await read(p);expect(atSea(aboard)).toBe(true);expect(dist(boatPose(aboard),initial.chart.docks.home.berth)).toBeLessThan(1e-6);
    await expect(p.locator('#route-picks')).toBeHidden();await expect(p.locator('#voyage-info')).toContainText('Large ·');
    await expect(p.locator('#gather')).toHaveAccessibleName('Revenir au quai');await p.locator('#gather').tap();
    const landed=await read(p);expect(atSea(landed)).toBe(false);expect(landed.region).toBe('home');expect(dist(landed.player,initial.chart.docks.home.land)).toBeLessThan(2.8);
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('ancien carnet en mer : retour de sécurité via le vrai mouillage natif malgré quai absent',async({page},info)=>{
 const s=quay(1140);s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='pris';
 expect(act(s)).toMatchObject({ok:true});expect(atSea(s)).toBe(true);
 await page.route(asset,r=>r.abort());await resume(page,s);const canvas=page.locator('canvas');await expect(canvas).toHaveAttribute('data-quai-rivage','indisponible');
 await expect(page.locator('#quay-model-local')).toHaveText('Le quai ne s’affiche pas, mais tu peux accoster.');
 await expect(page.locator('#gather')).toHaveAccessibleName('Revenir au quai');await expect(page.locator('#gather')).toBeEnabled();await page.locator('#gather').click();
 await expect(page.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');await expect(page.locator('#gather')).toBeDisabled();
 const landed=await read(page);expect(atSea(landed)).toBe(false);expect(landed.region).toBe('home');expect(landed.chart.docks.home).toEqual(s.chart.docks.home);expect(landed.bag).toEqual(s.bag);
 await page.screenshot({path:info.outputPath('retour-natif-quai-absent.png')});
});

test('caisse vraie au quai sans bois : aucun crédit avant retry, une seule ouverture ensuite',async({page})=>{
 const s=quay(1140);s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='livre';s.launchAt=900;
 await page.route(asset,r=>r.abort());await resume(page,s);const canvas=page.locator('canvas');await expect(canvas).toHaveAttribute('data-quai-rivage','indisponible');
 await expect(page.locator('#gather')).toHaveAccessibleName('Ouvrir la caisse du quai');await expect(page.locator('#gather')).toBeDisabled();
 await page.keyboard.press('e');expect((await read(page)).cargo).toBe('livre');expect((await read(page)).bag).toEqual(s.bag);
 await page.locator('#pause').click();await page.unroute(asset);await page.locator('#retry-models').click();await expect(canvas).toHaveAttribute('data-quai-rivage-seed','42');
 await page.locator('#resume').click();await page.locator('#gather').click();const paid=await read(page);expect(paid.cargo).toBe('pris');expect(paid.bag).toEqual({bois:5,pierre:3,fibre:2,baies:0});
});
