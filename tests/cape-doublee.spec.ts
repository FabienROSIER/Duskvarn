import {expect,test} from '@playwright/test';
import {newWorld,place,restore,serialize} from '../src/world.ts';

const SAVE='duskvarn-v1-1';
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
for(const mode of ['chargée','refusée','tardive'] as const) test('Cape doublée : '+mode,async({page},info)=>{
  // Reprise du carnet atteignable documenté dans l’audit de la graine 42.
  const s=newWorld(42);
  s.t=633;s.axe=true;s.bag={bois:9,pierre:6,fibre:8,baies:0};
  Object.assign(s.player,{x:-15.420348959707251,z:40.1820339397582,a:2.420657254857891,temp:59.7});
  expect(place(s,'etabli',{x:-15,z:43},0).ok).toBe(true);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
  let requests=0,unblock=()=>{};
  const gate=new Promise<void>(resolve=>{unblock=resolve;});
  let waiting=false;
  await page.route('**/cape-doublee-*.glb',async route=>{
    requests++;
    if(mode==='refusée'){await route.abort();return;}
    if(mode==='tardive'&&!waiting){waiting=true;await gate;}
    await route.continue();
  });
  const cd=await page.context().newCDPSession(page);
  const tap=async(sel:string)=>{
    const l=page.locator(sel);await l.scrollIntoViewIfNeeded();
    const b=(await l.boundingBox())!;
    await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
    await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const scene=page.locator('#scene');
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,SAVE))!;
  const date=new Date('2026-12-20T01:39:00Z');
  await page.clock.install({time:date});await page.clock.pauseAt(new Date(date.getTime()+1000));
  const run=(ms:number)=>page.clock.runFor(ms);
  const waitRig=async()=>{
    for(let i=0;i<12&&await scene.getAttribute('data-hero')!=='blender';i++){
      await page.waitForTimeout(100);await run(60);
    }
    await expect(scene).toHaveAttribute('data-hero','blender');
  };
  const visibleCoat=async()=>{
    for(let i=0;i<14&&await scene.getAttribute('data-cape')!=='blender';i++){
      await page.waitForTimeout(100);await run(60);
    }
    await expect(scene).toHaveAttribute('data-cape','blender');
  };
  await page.emulateMedia({reducedMotion:mode==='tardive'?'reduce':'no-preference'});
  await page.goto('/');await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await waitRig();await run(60);
  // Le transport de l’établi reste réel même lorsque les frames sont pilotées.
  // Ne pas injecter le toucher brut dans le bouton encore bloqué par le garde Blender.
  await expect(scene).toHaveAttribute('data-bench','blender',{timeout:14000});
  await run(160);await expect(page.locator('#craft')).toBeEnabled();
  expect(requests).toBe(0);
  await expect(scene).toHaveAttribute('data-cape','none');
  await page.screenshot({path:info.outputPath('01-sans-cape.png')});
  await tap('#craft');await tap('[data-recipe="corde"]');await tap('[data-recipe="corde"]');
  await tap('#workshop nav button:nth-child(2)');
  await tap('[data-recipe=cape]');
  expect((await read()).atelier?.cape).toBe(true);
  await tap('#close-book');
  await run(260);
  if(mode==='tardive'||mode==='refusée'){
    await expect(scene).toHaveAttribute('data-cape','secours');
    // La cape fabriquée protège même avant toute réponse du GLB.
    const before=(await read()).player.temp;
    await run(2050);await tap('#pause');
    expect(before-(await read()).player.temp).toBeLessThan(4.5);
    expect((await read()).atelier?.cape).toBe(true);
    await tap('#resume');
    unblock();
  }
  if(mode==='refusée'){expect(requests).toBe(1);return;}
  await visibleCoat();
  expect(requests).toBe(1);
  await page.screenshot({path:info.outputPath('02-cape.png')});
  if(mode==='chargée'){
    await tap('#camera-in');await tap('#camera-in');await run(470);
    await page.screenshot({path:info.outputPath('02-cape-zoom.png')});
    const resources=(await read()).bag.fibre;
    await tap('#gather');await run(180);
    await expect(scene).toHaveAttribute('data-gesture','pluck');
    expect((await read()).bag.fibre).toBe(resources+1);
    await expect(scene).toHaveAttribute('data-cape','blender');
    await page.screenshot({path:info.outputPath('02-cape-cueillette.png')});
  }
  await tap('#pause');await page.reload();await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await waitRig();await run(60);await visibleCoat();
  expect((await read()).atelier?.cape).toBe(true);
  await tap('#camera-right');await run(480);
  const joy=(await page.locator('#joystick').boundingBox())!;
  const start=(await read()).player;
  await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:joy.x+joy.width/2-29,y:joy.y+joy.height/2}]});
  await run(430);
  await expect(scene).toHaveAttribute('data-cape','blender');
  await page.screenshot({path:info.outputPath('03-marche-cap-tourne.png')});
  await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await tap('#pause');
  const end=(await read()).player;expect(Math.hypot(end.x-start.x,end.z-start.z)).toBeGreaterThan(.8);
});

test('cape de nuit : assise et premiers coups d’aviron en vrai canot',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try{
    const p=await ctx.newPage(),error:string[]=[];
    p.on('pageerror',e=>error.push(e.message));
    const s=newWorld(42);s.t=1665;s.dawn=true;s.axe=true;s.visits.ruins=true;
    s.atelier={corde:0,planche:0,pic:false,lame:false,cape:true};
    Object.assign(s.player,s.chart.docks.home.land);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    const scene=p.locator('#scene');
    await expect(scene).toHaveAttribute('data-cape','blender');
    await p.locator('#camera-in').tap();await p.locator('#camera-in').tap();
    await p.locator('#gather').tap();
    await expect(p.locator('#objective')).toContainText('En mer');
    const before=restore(await p.evaluate(k=>localStorage.getItem(k)!,SAVE))!.player;
    const j=(await p.locator('#joystick').boundingBox())!;
    const touch=await ctx.newCDPSession(p);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:j.x+j.width/2,y:j.y+j.height/2-27,id:1}]});
    await expect(scene).toHaveAttribute('data-gesture','row');
    await p.screenshot({path:info.outputPath('04-cape-en-mer-de-nuit.png')});
    await p.waitForTimeout(730);
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.locator('#pause').tap();
    const after=restore(await p.evaluate(k=>localStorage.getItem(k)!,SAVE))!;
    expect(Math.hypot(after.player.x-before.x,after.player.z-before.z)).toBeGreaterThan(.4);
    expect(after.atelier?.cape).toBe(true);
    await expect(scene).toHaveAttribute('data-cape','blender');
    expect(error).toEqual([]);
  }finally{await ctx.close();}
});
