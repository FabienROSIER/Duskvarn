import {installAtRefuge} from './sail-browser-fixture.ts';
import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize,choose,place,warmth,dist,type P,type State} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/voile-refuge-*.glb';
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
for(const [seed,t] of [[42,558],[77,647]] as const) test('du quai à la voile du refuge, graine '+seed,async({page},info)=>{
  test.setTimeout(110_000);
  const s=newWorld(seed);s.t=t;s.axe=true;s.bag={bois:8,pierre:5,fibre:4,baies:0};
  Object.assign(s.player,{x:s.rack.x,z:s.rack.z-3.1,temp:100,a:0});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  let calls=0;
  page.on('request',req=>{if(/voile-refuge-.+\.glb/.test(req.url()))calls++;});
  const input=await page.context().newCDPSession(page);
  const press=async(sel:string)=>{
    const l=page.locator(sel);await l.scrollIntoViewIfNeeded();
    const b=(await l.boundingBox())!;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const time=new Date('2026-12-20T01:39:00Z');
  await page.clock.install({time});await page.clock.pauseAt(new Date(time.getTime()+1000));
  const run=(n:number)=>page.clock.runFor(n);
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  const checkpoint=async()=>{
    await press('#pause');const w=await read();if(await scene.getAttribute('data-refuge-transport')==='chargement')await waitRefugeReady(page,true);await press('#resume');return w;
  };
  const scene=page.locator('#scene');
  async function walk(w:State,p:P,tolerance:number):Promise<State>{
    let probes=0;
    for(let i=0;i<24&&dist(w.player,p)>tolerance;i++){
      const before=dist(w.player,p),a=Math.atan2(p.x-w.player.x,p.z-w.player.z);
      const direction=a+[0,.50,-.50,.95,-.95,1.34,-1.34][probes%7];
      const b=(await page.locator('#joystick').boundingBox())!;
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2+34*Math.sin(direction),y:b.y+b.height/2+34*Math.cos(direction),id:1}]});
      await run(Math.round(Math.min(probes?1.1:3.0,Math.max(.09,(before-tolerance*.39)/4.7))*1000));
      await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      w=await checkpoint();probes=dist(w.player,p)<before-.18?0:probes+1;
    }
    expect(dist(w.player,p)).toBeLessThanOrEqual(tolerance);
    return w;
  }
  await page.goto('/');await expect(page.locator('#continue')).toBeEnabled();await press('#continue');await run(250);
  expect(calls).toBe(0);
  await expect(scene).toHaveAttribute('data-rivage','blender');await expect(page.locator('#gather')).toBeEnabled();await press('#gather');await press('[data-choice="toit"]');await run(190);
  const chosen=await read();
  expect(chosen.choice).toBe('toit');
  expect(chosen.bag).toEqual(s.bag);
  expect(chosen.sailCarried).toBe(true);expect(chosen.buildings).toEqual([]);expect(chosen.serial).toBe(s.serial);
  expect(calls).toBe(0);
  // Resume the genuine intermediate choice, then walk without any seeded reposition.
  await page.reload();await expect(page.locator('#continue')).toBeEnabled();await press('#continue');await run(250);
  let w=await walk(chosen,{x:s.shelter.x,z:s.shelter.z+3.3},.38);
  expect(w.sailCarried).toBe(true);expect(w.buildings).toEqual([]);
  await expect(page.locator('#gather')).toHaveAccessibleName('Tendre la toile au refuge');await press('#gather');await run(120);
  w=await read();expect(w.sailCarried).toBeUndefined();expect(w.buildings).toMatchObject([{kind:'toit',x:s.shelter.x,z:s.shelter.z,a:0}]);expect(w.bag).toEqual(chosen.bag);expect(w.serial).toBe(chosen.serial+1);
  for(let i=0;i<14&&(await scene.getAttribute('data-voile-refuge')!=='blender'||await scene.getAttribute('data-refuge-roche')!=='blender');i++){
    await page.waitForTimeout(100);await run(60);
  }
  expect(calls).toBe(1);
  await expect(scene).toHaveAttribute('data-treuil-voile','masquee');
  await expect(scene).toHaveAttribute('data-voile-refuge','blender');
  await expect(scene).toHaveAttribute('data-refuge-roche','blender');
  await expect(scene).toHaveAttribute('data-toit-proche','aucun');
  await page.screenshot({path:info.outputPath(seed+'-01-cadrage-normal.png')});
  if(seed===77){
    expect((await page.locator('#time').innerText()).toLowerCase()).toContain('pluie');
    w=await walk(w,{x:s.shelter.x,z:s.shelter.z+5.0},.50);
    // Dernier pas vers la lèvre, puis feu à 2,8 m devant soi.
    w=await walk(w,{x:s.shelter.x,z:s.shelter.z+5.55},.20);
    const sx=(await page.locator('#joystick').boundingBox())!;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx.x+sx.width/2,y:sx.y+sx.height/2-34,id:1}]});
    await run(62);await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await press('#build');
    await press('#place');await run(225);
    await expect(scene).toHaveAttribute('data-foyer-flamme','allumee');
    w=await read();
    const fire=w.buildings.find(b=>b.kind==='feu')!;
    expect(dist(fire,s.shelter)).toBeGreaterThan(1.85);
    expect(dist(fire,s.shelter)).toBeLessThan(2.65);
    w=await walk(w,{x:s.shelter.x-.65,z:s.shelter.z+1.23},.33);
    expect(warmth(w)).toEqual({covered:true,fire:true});
    await expect(scene).toHaveAttribute('data-toit-proche','voilee');
    await expect(scene).toHaveAttribute('data-refuge-surplomb','masque');
    await expect(scene).toHaveAttribute('data-foyer-flamme','allumee');
    await page.screenshot({path:info.outputPath('77-02-entree-au-feu.png')});
    await press('#build');await run(125);
    await expect(scene).toHaveAttribute('data-toit-proche','opaque');
    await press('#cancel-build');await run(125);
    await expect(scene).toHaveAttribute('data-toit-proche','voilee');
    await press('#pause');await page.reload();await expect(page.locator('#continue')).toBeEnabled();await press('#continue');await run(270);await waitRefugeReady(page,true);
    for(let i=0;i<14&&await scene.getAttribute('data-voile-refuge')!=='blender';i++){
      await page.waitForTimeout(100);await run(60);
    }
    await expect(scene).toHaveAttribute('data-voile-refuge','blender');
    expect((await read()).buildings).toEqual(w.buildings);
  }
});

test('la voile refuse son GLB sans perdre le foyer ni confondre l’abri construit',async({page},info)=>{
  const s=newWorld(42);s.t=650;s.axe=true;s.bag={bois:20,pierre:5,fibre:10,baies:0};
  Object.assign(s.player,s.rack);expect(chooseAndInstallSailFixture(s).ok).toBe(true);
  Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+2.25,a:0,temp:80});
  expect(place(s,'toit',{x:s.shelter.x+3,z:s.shelter.z},0).ok).toBe(true);
  expect(place(s,'feu',{x:s.shelter.x,z:s.shelter.z+2.1},0).ok).toBe(true);
  await page.route(asset,r=>r.abort());
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').tap();await waitRefugeReady(page);
  const scene=page.locator('#scene');
  await expect(scene).toHaveAttribute('data-rivage','blender');
  await expect(scene).toHaveAttribute('data-toit-rendus','1|1');
  await expect(scene).toHaveAttribute('data-voile-refuge','rivage');
  await expect(scene).toHaveAttribute('data-foyer-flamme','allumee');
  await page.screenshot({path:info.outputPath('77-secours-toits-distincts.png')});
  await page.locator('#pause').tap();
  const state=await page.evaluate(k=>localStorage.getItem(k),key);
  await page.unroute(asset);
  await page.locator('#retry-models').tap();
  await expect(scene).toHaveAttribute('data-voile-refuge','blender');
  await expect(scene).toHaveAttribute('data-toit-rendus','1|1');
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(state);
});


test('choix gratuit sans voile visible : garde du choix, retry et pose gratuite unique',async({page})=>{
  const s=newWorld(42);s.t=650;s.axe=true;Object.assign(s.player,s.rack);
  await page.route(asset,r=>r.abort());await page.route('**/rivage-*.glb',r=>r.abort());
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await page.locator('#continue').tap();await page.locator('#gather').tap();
  const roof=page.locator('[data-choice="toit"]'),canvas=page.locator('#scene');
  await expect(canvas).toHaveAttribute('data-voile-refuge','indisponible');await expect(roof).toBeDisabled();
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect((await read()).choice).toBeNull();expect((await read()).buildings).toEqual(s.buildings);
  await page.locator('#cancel-choice').tap();await page.locator('#pause').tap();await page.unroute(asset);
  await page.locator('#retry-models').tap();await expect(canvas).toHaveAttribute('data-voile-refuge','blender');
  await page.locator('#resume').tap();await page.locator('#gather').tap();await roof.tap();
  const chosen=await read();expect(chosen.choice).toBe('toit');expect(chosen.bag).toEqual(s.bag);expect(chosen.sailCarried).toBe(true);expect(chosen.buildings).toEqual([]);const installed=await installAtRefuge(page,chosen,true,'dedicated');expect(installed.buildings).toMatchObject([{kind:'toit',x:s.shelter.x,z:s.shelter.z,a:0}]);
  await expect(canvas).toHaveAttribute('data-rivage','secours');await expect(canvas).toHaveAttribute('data-voile-refuge','blender');await expect(canvas).toHaveAttribute('data-toit-rendus','0|1');
});
