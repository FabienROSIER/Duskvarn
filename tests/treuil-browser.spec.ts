import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
import {installArrivalClock,pauseArrivalClock,stationWinchArrival} from './stationary-arrival.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1',asset='**/treuil-rivage-*.glb';
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
async function prepared(p:Page,t:number,atQuay=true){
  // Fixture posée sur le quai avant ouverture : le choix, le temps et la récompense restent joués.
  const s=newWorld(42);s.t=t;s.axe=true;
  Object.assign(s.player,atQuay?s.rack:s.spawn,{temp:100});
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
}
test('PC : vrai treuil, retour à la même traction après rechargement et une seule caisse',async({page},info)=>{
  test.setTimeout(95000);
  await page.setViewportSize({width:1280,height:720});
  let attempts=0;const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(asset,r=>{attempts++;return r.abort();});
  await installArrivalClock(page);await prepared(page,215);
  expect(attempts).toBe(0);
  await page.locator('#continue').click();
  const view=page.locator('canvas');
  await expect(view).toHaveAttribute('data-quai-rivage','blender',{timeout:14000});
  await expect(view).toHaveAttribute('data-treuil-rivage','rivage');
  await expect.poll(()=>attempts).toBe(1);await expect(view).toHaveAttribute('data-treuil-transport','indisponible');
  await page.locator('#camera-right').click();
  await page.keyboard.press('e');
  await page.locator('[data-choice="treuil"]').click();
  const launched=await read(page);
  expect(launched.cargo).toBe('enRoute');
  await expect(view).toHaveAttribute('data-treuil-voile','tendue');
  await expect(view).not.toHaveAttribute('data-treuil-lecture','voilee');
  await expect(page.locator('.world-marker')).not.toHaveText('Caisse');
  await expect(view).toHaveAttribute('data-treuil-caisse','en-route');
  await expect(view).toHaveAttribute('data-treuil-corde','visible');
  await expect(view).toHaveAttribute('data-treuil-corde-modele','blender');
  await page.locator('#pause').click();
  const paused=await read(page);
  expect(paused.cargo).toBe('enRoute');
  await page.unroute(asset);
  await page.locator('#retry-models').click();
  await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
  expect(serialize(await read(page))).toBe(serialize(paused));
  await page.screenshot({path:info.outputPath('treuil-retry-pc.png')});
  await page.reload();await page.locator('#continue').click();
  await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
  await pauseArrivalClock(page);
  const arrived=await stationWinchArrival(page,launched);
  await expect(view).toHaveAttribute('data-treuil-caisse','livree');
  await info.attach('temps-treuil-reprise',{body:JSON.stringify({launchAt:launched.launchAt,paused:paused.t,before:arrived.before.t,delivered:arrived.delivered.t}),contentType:'application/json'});
  await expect(view).toHaveAttribute('data-treuil-corde','masquee');
  await page.keyboard.press('e');
  const opened=await read(page);
  expect(opened.launchAt).toBe(launched.launchAt);
  expect(opened.t-opened.launchAt).toBeGreaterThanOrEqual(12);
  expect(opened.cargo).toBe('pris');
  expect(opened.bag).toEqual({bois:5,pierre:3,fibre:2,baies:0});
  await waitInPlace(page,220);
  await expect(view).toHaveAttribute('data-treuil-caisse','masquee');
  await page.clock.resume();await page.reload();await page.locator('#continue').click();await page.keyboard.press('e');
  expect((await read(page)).bag).toEqual(opened.bag);
  expect((await read(page)).cargo).toBe('pris');
  expect(errors).toEqual([]);
});

test('portrait : le choix toit enlève vraiment la voile, la hune reste sans coffre et sans corde',async({browser},info)=>{
  test.setTimeout(85000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    await prepared(p,654);
    await p.locator('#continue').tap();
    const view=p.locator('canvas');
    await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
    await expect(view).toHaveAttribute('data-treuil-voile','libre');
    await p.locator('#camera-right').tap();
    await p.locator('#gather').tap();
    await p.locator('[data-choice="toit"]').tap();
    const roof=await read(p);
    expect(roof.choice).toBe('toit');expect(roof.cargo).toBe('absent');
    expect(roof.sailCarried).toBe(true);expect(roof.buildings).toEqual([]);
    await expect(view).toHaveAttribute('data-treuil-voile','masquee');
    await expect(view).not.toHaveAttribute('data-treuil-lecture','voilee');
    await expect(view).toHaveAttribute('data-treuil-caisse','masquee');
    await expect(view).toHaveAttribute('data-treuil-corde','masquee');
    await p.screenshot({path:info.outputPath('treuil-choix-toit-portrait.png')});
    await p.reload();await p.locator('#continue').tap();
    await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
    await expect(view).toHaveAttribute('data-treuil-voile','masquee');
    await expect(view).not.toHaveAttribute('data-treuil-lecture','voilee');
    expect((await read(p)).buildings).toEqual(roof.buildings);
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('aucune requête au titre ou pendant l’ouverture de la graine loin du quai',async({page})=>{
  test.setTimeout(65000);
  let downloads=0;
  page.on('request',r=>{if(/\/treuil-rivage-.*\.glb/.test(r.url()))downloads++;});
  await prepared(page,215,false);
  await expect(page.locator('#opening-view')).toHaveAttribute('data-presented',/.+/);
  expect(downloads).toBe(0);
  await page.locator('#continue').click();
  await expect(page.locator('canvas')).toHaveAttribute('data-rivage','blender');
  expect(downloads).toBe(0);
});

test('double transport treuil : vrai Rivage synchrone, choix et traction au carnet, retard dédié puis une seule caisse',async({page},info)=>{
 test.setTimeout(110000);await page.setViewportSize({width:844,height:390});
 const now=new Date('2026-12-23T09:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 let parked:import('@playwright/test').Route|undefined;const retries:string[]=[],errors:string[]=[];let refused=0;
 page.on('pageerror',err=>errors.push(err.message));
 await page.route(/\/rivage-[^/]+\.glb$/,r=>{refused++;return r.abort();});
 await page.route(/\/treuil-rivage-[^?]+\.glb/,r=>{if(new URL(r.request().url()).searchParams.has('retry')){retries.push(r.request().url());return r.continue();}parked=r;return;});
 await page.addInitScript(()=>{
  const w=window as Window&{__treuilDraws:number[]};w.__treuilDraws=[];
  const proto=WebGL2RenderingContext.prototype,previous=proto.drawElements;
  proto.drawElements=function(mode,n,type,offset){if(mode===4&&[4014,3984,1464].includes(n)&&!w.__treuilDraws.includes(n))w.__treuilDraws.push(n);return previous.call(this,mode,n,type,offset);};
 });
 await prepared(page,215);await page.locator('#continue').click();await page.clock.runFor(150);
 const view=page.locator('#scene');await expect.poll(()=>!!parked).toBe(true);await expect.poll(()=>refused).toBe(1);
 await expect(view).toHaveAttribute('data-rivage','secours');await expect(view).toHaveAttribute('data-treuil-rivage','rivage');
 await expect(view).toHaveAttribute('data-treuil-transport','chargement');
 await page.evaluate(()=>{(window as Window&{__treuilDraws:number[]}).__treuilDraws=[];});await page.clock.runFor(100);
 await expect.poll(()=>page.evaluate(()=>(window as Window&{__treuilDraws:number[]}).__treuilDraws)).toEqual(expect.arrayContaining([4014,3984]));
 await page.locator('#gather').click();await page.locator('[data-choice="treuil"]').click();const launched=await read(page);expect(launched.cargo).toBe('enRoute');
 await page.clock.runFor(150);await expect(view).toHaveAttribute('data-treuil-caisse','en-route');
 await expect.poll(()=>page.evaluate(()=>(window as Window&{__treuilDraws:number[]}).__treuilDraws)).toContain(1464);
 await page.locator('#pause').click();const bytes=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);const before=await bytes();
 await page.clock.fastForward(12500);await page.clock.runFor(150);await expect(view).toHaveAttribute('data-treuil-rivage','rivage');await expect(view).toHaveAttribute('data-treuil-transport','indisponible');
 await expect(page.locator('#models-status')).toContainText('Treuil · Blender Rivage provisoire');expect(await bytes()).toEqual(before);
 await page.screenshot({path:info.outputPath('treuil-rivage-synchrone.png')});
 await page.locator('#retry-models').click();await expect(view).toHaveAttribute('data-treuil-transport','blender',{timeout:20000});await page.clock.runFor(150);await expect(view).toHaveAttribute('data-treuil-rivage','blender');
 expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
 const original=parked!.request().url(),responded=page.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await page.clock.runFor(150);
 expect(await bytes()).toEqual(before);expect(errors).toEqual([]);await page.locator('#resume').click();
 const arrived=await stationWinchArrival(page,launched);expect(arrived.delivered.cargo).toBe('livre');
 await page.keyboard.press('e');expect((await read(page)).bag).toEqual({bois:5,pierre:3,fibre:2,baies:0});
 await page.keyboard.press('e');expect((await read(page)).bag).toEqual({bois:5,pierre:3,fibre:2,baies:0});
});


test('la corde Blender reste au vrai treuil lorsque les deux transports sont indisponibles',async({browser},info)=>{
 const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
  await p.route('**/rivage-*.glb',r=>r.abort());await p.route(asset,r=>r.abort());
  await prepared(p,654);await expect(p.locator('#continue')).toBeEnabled();await p.locator('#continue').tap();
  const view=p.locator('canvas');
  await expect(view).toHaveAttribute('data-quai-rivage','blender',{timeout:14000});
  await expect(view).toHaveAttribute('data-treuil-rivage','rivage');
  await expect(view).toHaveAttribute('data-treuil-transport','indisponible');
  await expect(view).toHaveAttribute('data-treuil-corde-modele','blender');
  await p.locator('#gather').tap();await p.locator('[data-choice="treuil"]').tap();
  const launched=await read(p);expect(launched.cargo).toBe('enRoute');
  await expect(view).toHaveAttribute('data-treuil-corde','visible');
  await expect(view).toHaveAttribute('data-treuil-corde-modele','blender');
  await p.locator('#pause').tap();const paused=await read(p);
  expect(paused.bag).toEqual(launched.bag);expect(paused.cargo).toBe('enRoute');
  await p.screenshot({path:info.outputPath('corde-blender-transport-refuse.png')});
  await p.unroute(asset);await p.locator('#retry-models').tap();
  await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
  expect(serialize(await read(p))).toBe(serialize(paused));
  await expect(view).toHaveAttribute('data-treuil-corde-modele','blender');
  expect(error).toEqual([]);
 }finally{await c.close();}
});
