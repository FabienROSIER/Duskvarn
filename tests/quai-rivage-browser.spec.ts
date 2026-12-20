import {expect,test,type Page} from '@playwright/test';
import {atSea,boatPose,dist,newWorld,restore,serialize,type State} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/quai-rivage-*.glb';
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
  // Le scénario attend la remontée réelle de la caisse puis capture le rendu WebGL sous SwiftShader.
  test.setTimeout(85000);
  await page.setViewportSize({width:1280,height:720});
  const initial=quay(216);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await resume(page,initial);
  await expect(page.locator('canvas')).toHaveAttribute('data-quai-rivage','blender',{timeout:14000});
  await expect(page.locator('#hint')).toContainText('voile');
  await page.locator('#gather').click();
  await expect(page.locator('#choice-panel')).toBeVisible();
  await page.locator('[data-choice="treuil"]').click();
  const enRoute=await read(page);
  expect(enRoute.choice).toBe('treuil');expect(enRoute.cargo).toBe('enRoute');
  expect(enRoute.bag).toEqual(initial.bag);
  await expect(page.locator('#hint')).toContainText('Ouvrir la caisse',{timeout:40000});
  await page.locator('#gather').click();
  const opened=await read(page);
  expect(opened.cargo).toBe('pris');
  expect(opened.bag).toEqual({...initial.bag,bois:initial.bag.bois+5,pierre:initial.bag.pierre+3,fibre:initial.bag.fibre+2});
  await page.locator('#gather').click();
  expect((await read(page)).bag).toEqual(opened.bag);
  expect((await read(page)).chart.docks.home).toEqual(initial.chart.docks.home);
  await page.screenshot({path:info.outputPath('01-quai-caisse-pc.png')});
  expect(errors).toEqual([]);
});

test('en portrait le secours garde les ancrages et permet un vrai aller-retour du canot avant retry',async({browser},info)=>{
  test.setTimeout(55000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');let requests=0;
    p.on('pageerror',err=>error.push(err.message));
    await p.route(asset,r=>{requests++;return r.abort();});
    const initial=quay(1140);
    initial.dawn=true;initial.visits.ruins=true;initial.choice='treuil';initial.cargo='pris';
    await resume(p,initial);
    await expect.poll(()=>requests).toBe(1);
    await expect(canvas).toHaveAttribute('data-quai-rivage','secours');
    await expect(canvas).toHaveAttribute('data-rivage','blender');
    // La bulle conseille le repli ; le bouton indique toujours l’embarquement.
    await expect(p.locator('#gather > span')).toHaveText('Embarquer');
    await expect(p.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');
    await expect(p.locator('#voyage-info')).toHaveText('Sans pluie · large conseillé');
    await p.locator('#gather').tap();
    const aboard=await read(p);
    expect(atSea(aboard)).toBe(true);
    expect(dist(boatPose(aboard),initial.chart.docks.home.berth)).toBeLessThan(1e-6);
    await expect(p.locator('#route-picks')).toBeHidden();
    await expect(p.locator('#voyage-info')).toContainText('Large ·');
    await expect(p.locator('#gather')).toHaveAccessibleName('Revenir au quai');
    await p.locator('#gather').tap();
    const landed=await read(p);
    expect(atSea(landed)).toBe(false);expect(landed.region).toBe('home');
    expect(dist(landed.player,initial.chart.docks.home.land)).toBeLessThan(2.8);
    await p.locator('#pause').tap();
    await expect(p.locator('#models-status')).toContainText('Quai de départ · secours');
    const paused=await read(p); // En quittant l'eau, le joueur se réchauffe jusqu'à la vraie pause.
    await p.unroute(asset);await p.locator('#retry-models').tap();
    await expect(p.locator('#models-status')).toContainText('Quai de départ · Blender',{timeout:14000});
    const after=await read(p);
    expect(after.chart.docks.home).toEqual(initial.chart.docks.home);
    expect(serialize(after)).toBe(serialize(paused));
    expect(boatPose(after)).toEqual(boatPose(landed));
    await p.locator('#resume').tap();
    await expect(canvas).toHaveAttribute('data-quai-rivage','blender');
    await p.screenshot({path:info.outputPath('02-quai-canot-portrait.png')});
    await p.locator('#gather').tap();
    expect(atSea(await read(p))).toBe(true);
    await expect(p.locator('#gather')).toHaveAccessibleName('Revenir au quai');
    await p.locator('#gather').tap();
    expect(atSea(await read(p))).toBe(false);
    expect(error).toEqual([]);
  }finally{await c.close();}
});
