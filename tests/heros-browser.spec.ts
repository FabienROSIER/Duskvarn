import {expect,test} from '@playwright/test';
import {act,atSea,newWorld,serialize,step} from '../src/world.ts';
const key='duskvarn-v1-1';

test('le héros Blender apparaît en jeu et le vrai manche conserve une marche fluide',async({browser},info)=>{
  test.setTimeout(75_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,deviceScaleFactor:2.5});
  try{
    const p=await c.newPage(),error:string[]=[];
    p.on('pageerror',e=>error.push(e.message));
    await p.goto('/');await p.locator('#seed').fill('42');await p.locator('#start').tap();
    const canvas=p.locator('canvas[data-hero="blender"]');
    await expect(canvas).toBeVisible({timeout:18000});
    await expect(canvas).toHaveAttribute("data-rivage","blender");
    const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key);
    const src=await read();
    const j=(await p.locator('#joystick').boundingBox())!;
    const touch=await c.newCDPSession(p);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:j.x+j.width/2-22,y:j.y+j.height/2-22,id:1}]});
    await p.waitForTimeout(1100);
    await p.screenshot({path:info.outputPath('naufrage-marche-portrait.png')});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.locator('#pause').tap();
    const next=await read();
    expect(Math.hypot(next.player.x-src.player.x,next.player.z-src.player.z)).toBeGreaterThan(1);
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('sans modèle du Naufragé, aucune partie ne démarre et le retry authentique rétablit le départ',async({browser})=>{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    const asset=/\/assets\/naufrage-[^?]+\.glb(?:\?.*)?$/;let count=0;
    await p.route(asset,r=>{count++;return r.abort();});
    await p.goto('/');
    await expect(p.locator('#scene')).toHaveAttribute('data-hero','indisponible');
    await expect(p.locator('#start')).toBeDisabled();
    await expect(p.locator('#hero-entry-status')).toContainText('indisponible');
    expect(await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual([null,null]);
    await p.unroute(asset);const response=p.waitForResponse(r=>asset.test(r.url())&&new URL(r.url()).searchParams.get('retry')==='2');
    await p.locator('#hero-entry-retry').tap();await response;
    await expect(p.locator('#scene')).toHaveAttribute('data-hero','blender');
    await p.locator('#start').tap();
    expect(count).toBe(1);await expect(p.locator('#objective')).toContainText('hache');expect(error).toEqual([]);
  }finally{await c.close();}
});

test('ancien carnet préservé pendant transport du Naufragé suspendu, retour tardif ignoré',async({page})=>{
  const source=newWorld(42),raw=serialize(source);source.t+=1;const backup=serialize(source);
  await page.addInitScript(({key,raw,backup})=>{localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',backup);},{key,raw,backup});
  const asset=/\/assets\/naufrage-[^?]+\.glb(?:\?.*)?$/;let parked:import('@playwright/test').Route|undefined;
  await page.clock.install();await page.route(asset,r=>{if(new URL(r.request().url()).searchParams.has('retry'))return r.continue();parked=r;});
  await page.goto('/');await expect.poll(()=>!!parked).toBe(true);
  await expect(page.locator('#continue')).toBeDisabled();await page.clock.fastForward(12500);
  await expect(page.locator('#scene')).toHaveAttribute('data-hero','indisponible');
  expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual([raw,backup]);
  await page.locator('#hero-entry-retry').click();await expect(page.locator('#scene')).toHaveAttribute('data-hero','blender');
  await parked!.continue();await expect(page.locator('#scene')).toHaveAttribute('data-hero','blender');
  expect(await page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual([raw,backup]);
  await page.locator('#continue').click();await expect(page.locator('#objective')).toBeVisible();
});

test('de nuit en mouvement réduit, le héros reste visible et peut reprendre avec sa hache',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),s=newWorld(42);s.t=708;s.axe=true;
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    await expect(p.locator('canvas[data-hero="blender"]')).toBeVisible({timeout:18000});
    await expect(p.locator('#inventory')).toContainText('Hache');
    await expect(p.locator('canvas')).toHaveAttribute('data-axe','blender');
    await p.screenshot({path:info.outputPath('naufrage-nuit-paysage.png')});
  }finally{await c.close();}
});

test('le héros Blender embarque et reste visible pendant une vraie traversée tactile',async({browser},info)=>{
  test.setTimeout(75_000);
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    const s=newWorld(42);s.t=1480;s.dawn=true;s.axe=true;s.visits.ruins=true;
    Object.assign(s.player,s.chart.docks.home.land);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    const canvas=p.locator('canvas[data-hero="blender"]');
    await expect(canvas).toBeVisible({timeout:18000});
    await expect(canvas).toHaveAttribute("data-rivage","blender");
    await p.locator('#gather').tap();
    await expect(p.locator('#objective')).toContainText('En mer');
    const before=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)!).player,key);
    const j=(await p.locator('#joystick').boundingBox())!;
    const touch=await c.newCDPSession(p);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:j.x+j.width/2,y:j.y+j.height/2-27,id:1}]});
    await p.waitForTimeout(1230);
    await p.screenshot({path:info.outputPath('naufrage-canot-paysage.png')});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.locator('#pause').tap();
    const after=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)!).player,key);
    expect(Math.hypot(after.x-before.x,after.z-before.z)).toBeGreaterThan(.4);
    await expect(canvas).toBeVisible();
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('une partie reprise au large charge directement le héros Blender sans attendre le quai',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    p.on('pageerror',e=>error.push(e.message));
    const s=newWorld(42);s.t=1480;s.dawn=true;s.axe=true;s.visits.ruins=true;
    Object.assign(s.player,s.chart.docks.home.land);
    act(s);
    for(let i=0;i<150;i++)step(s,1/60,{x:0,z:0},false,{steer:0,throttle:1});
    expect(atSea(s)).toBe(true);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    await expect(p.locator('#objective')).toContainText('En mer');
    await expect(p.locator('canvas[data-hero="blender"]')).toBeVisible({timeout:8000});
    await expect(p.locator('#objective')).toContainText('En mer');
    await p.screenshot({path:info.outputPath('naufrage-reprise-au-large.png')});
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('le Naufragé conserve sa hache si le GLB manque',async({page})=>{
  const s=newWorld(42);s.axe=true;
  await page.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw:serialize(s)});
  await page.route('**/hache*.glb',route=>route.abort());
  const failed=page.waitForEvent('requestfailed',r=>r.url().includes('/hache'));
  await page.goto('/');
  await page.locator('#continue').click();
  await failed;
  await expect(page.locator('canvas[data-hero="blender"]')).toHaveAttribute('data-axe','secours');
});

test('le dernier coup de hache anime le pin et la frappe suivante reste disponible',async({page})=>{
  const s=newWorld(42);
  s.axe=true;
  const pin=s.nodes.find(n=>n.id==='wild-10')!;
  pin.left=1;
  Object.assign(s.player,{x:pin.x,z:pin.z-1.36,a:0});
  await page.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw:serialize(s)});
  await page.goto('/');
  await page.locator('#continue').click();
  const canvas=page.locator('#scene');
  await expect(canvas).toHaveAttribute('data-hero','blender',{timeout:18000});
  await page.evaluate(()=>{
    const scene=document.querySelector('canvas#scene')!;
    new MutationObserver(()=>scene.setAttribute('data-seen-'+scene.getAttribute('data-gesture'),'yes'))
      .observe(scene,{attributes:true,attributeFilter:['data-gesture']});
  });
  await page.locator('#gather').click();
  await expect(canvas).toHaveAttribute('data-seen-chop','yes');
  await expect(canvas).toHaveAttribute('data-gesture','none');
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).delta['wild-10'],key)).toBe(0);
  await page.keyboard.press('Space');
  await expect(canvas).toHaveAttribute('data-seen-slash','yes');
});
