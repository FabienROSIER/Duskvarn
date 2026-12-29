import {expect,test} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';
const key='duskvarn-v1-1';

test('le Fend-Sel Blender annonce vraiment sa charge, en portrait et sans animation continue',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];
    const s=newWorld(42);s.t=706;s.axe=true;s.player.a=0;
    p.on('pageerror',e=>error.push(e.message));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    const canvas=p.locator('canvas[data-fend-sel="blender"]');
    await expect(canvas).toBeVisible({timeout:18000});
    await expect(p.locator('#notice')).toContainText('carapace',{timeout:20000});
    await p.screenshot({path:info.outputPath('fend-sel-portrait-alerte.png')});
    await expect(canvas).toBeVisible();
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('si le modèle du Fend-Sel manque, pause sûre puis défense réelle après relance Blender',async({browser})=>{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    // Pilot the real simulation clock: the runner's tap latency is not the player's reaction time.
    const now=new Date('2026-12-23T09:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
    const s=newWorld(42);s.t=752;s.axe=true;s.player.a=0;
    s.enemy={x:s.player.x,z:s.player.z+2.2,a:Math.PI,hp:42,phase:'traque',timer:0,spent:false};
    s.enemySeen=true;
    let refused=false;const retries:string[]=[];
    await p.route(/\/fend-sel-[^?]+\.glb/,route=>{if(new URL(route.request().url()).searchParams.has('retry')){retries.push(route.request().url());return route.continue();}refused=true;return route.abort();});
    p.on('pageerror',e=>error.push(e.message));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();await p.clock.runFor(150);
    await expect(p.locator('#scene')).toHaveAttribute('data-fend-sel','indisponible');
    await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
    await expect(p.locator('#lisiere-model-warning')).toContainText('Fend-Sel');
    const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
    const before=await bytes();await p.clock.runFor(500);expect(await bytes()).toEqual(before);
    await p.locator('#retry-lisiere').tap();await expect(p.locator('#scene')).toHaveAttribute('data-fend-sel','blender',{timeout:20000});
    await p.clock.runFor(150);await expect(p.locator('#resume')).toBeEnabled();expect(await bytes()).toEqual(before);expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
    await p.locator('#resume').tap();await p.clock.runFor(150);await expect(p.locator('#notice')).toContainText('carapace');
    // Reproduce the observed 2.1 s runner delay without advancing the threat.
    await p.waitForTimeout(2100);await p.locator('#attack').tap();await p.clock.runFor(80);
    await expect(p.locator('#notice')).toContainText('repoussé');
    await expect.poll(()=>refused).toBe(true);
    await expect(p.locator('canvas[data-fend-sel="blender"]')).toBeVisible();
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('charge Fend-Sel : requête suspendue, délai et retry distinct, réponse tardive sans dégâts avant reprise',async({page:p})=>{
 test.setTimeout(80000);
 const s=newWorld(42);s.t=752;s.axe=true;s.enemySeen=true;s.enemy={x:s.player.x,z:s.player.z+2.7,a:Math.PI,hp:42,phase:'charge',timer:.65,spent:false};
 const now=new Date('2026-12-23T09:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
 let parked:import('@playwright/test').Route|undefined;const retries:string[]=[];const errors:string[]=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.route(/\/fend-sel-[^?]+\.glb/,r=>{if(new URL(r.request().url()).searchParams.has('retry')){retries.push(r.request().url());return r.continue();}parked=r;return;});
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await p.goto('/');await p.locator('#continue').click();await p.clock.runFor(150);
 await expect.poll(()=>!!parked).toBe(true);await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
 const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);const before=await bytes();
 await p.clock.fastForward(12500);await p.clock.runFor(150);await expect(p.locator('#scene')).toHaveAttribute('data-fend-sel','indisponible');expect(await bytes()).toEqual(before);
 await p.locator('#retry-lisiere').click();await expect(p.locator('#scene')).toHaveAttribute('data-fend-sel','blender',{timeout:20000});await p.clock.runFor(150);
 expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
 const original=parked!.request().url(),responded=p.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await p.clock.runFor(150);
 expect(await bytes()).toEqual(before);expect(errors).toEqual([]);await expect(p.locator('#resume')).toBeEnabled();
 await p.locator('#resume').click();await p.clock.runFor(300);await expect(p.locator('#vitals')).toContainText('Vie 80');
});
