import {waitFendReady} from './fend-ready.ts';
import {test,expect} from '@playwright/test';
import {dist,newWorld,place,restore,serialize,step} from '../src/world.ts';

const key='duskvarn-v1-1',announcement='La palissade arrête la charge.';

test('le carnet repris après un vrai blocage confirme une seule fois dans le statut accessible',async({browser},info)=>{
  test.setTimeout(65000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    const s=newWorld(42),wall={x:s.spawn.x,z:s.spawn.z+1.3};
    s.bag.bois=3;s.bag.fibre=1;expect(place(s,'mur',wall,0).ok).toBe(true);
    Object.assign(s.player,{x:wall.x,z:wall.z-.49,temp:88});
    s.t=720;s.enemySeen=true;
    s.enemy={x:wall.x,z:wall.z+1.55,a:Math.PI,phase:'charge',hp:42,timer:.67,spent:false};
    for(let i=0;i<8;i++)step(s,1/60,{x:0,z:0});
    expect(dist(s.player,s.enemy)).toBeLessThan(1.23);
    for(let i=0;i<22;i++)step(s,1/60,{x:-1,z:0});
    expect(dist(s.player,s.enemy)).toBeGreaterThan(1.8);
    expect(s.enemy.phase).toBe('charge');
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');
    const notice=p.locator('#notice[role="status"]');
    const events:string[]=[];
    await p.exposeFunction('capturePalissadeStatus',(value:string)=>events.push(value));
    await notice.evaluate(el=>new MutationObserver(()=>{
      (window as unknown as {capturePalissadeStatus:(value:string)=>void}).capturePalissadeStatus(el.textContent??'');
    }).observe(el,{childList:true,subtree:true,characterData:true}));
    await p.locator('#continue').tap();await waitFendReady(p);
    await expect(notice).toHaveText(announcement,{timeout:3500});
    await p.screenshot({path:info.outputPath('palissade-annonce-portrait.png')});
    await expect.poll(()=>events.filter(e=>e===announcement).length).toBe(1);
    await p.locator('#pause').tap();
    const finished=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    expect(finished.player.hp).toBe(100);expect(finished.enemy?.wallIntercepted).toBeUndefined();
    await p.reload();await p.locator('#continue').tap();await waitFendReady(p);
    await expect(notice).toHaveText('Partie reprise, au moment exact de la sauvegarde.');
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('en portrait, la palissade est signalée avant de stopper la charge, sans promettre le résultat',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),s=newWorld(42),wall={x:s.spawn.x,z:s.spawn.z+1.3};
    s.bag.bois=3;s.bag.fibre=1;expect(place(s,'mur',wall,0).ok).toBe(true);
    Object.assign(s.player,{x:wall.x,z:wall.z-.49,temp:88});
    s.t=720;s.enemySeen=true;
    s.enemy={x:wall.x,z:wall.z+1.55,a:Math.PI,phase:'alerte',hp:42,timer:1.05,spent:false};
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();await waitFendReady(p);
    const cover=p.locator('#combat-cover[role="status"][aria-live="polite"]');
    await expect(cover).toHaveText('Palissade entre toi et le Fend-Sel.');
    await expect(cover).toBeInViewport({ratio:1});
    await expect(p.locator('#hint')).toBeHidden();
    await expect(p.locator('#notice')).not.toHaveText(announcement);
    await p.screenshot({path:info.outputPath('avant-interception-portrait.png')});
    await expect(p.locator('#notice')).toHaveText(announcement,{timeout:8500});
    await expect(cover).toBeEmpty();
    await expect(p.locator('#hint')).toBeVisible();
    await expect(p.locator('#vitals')).toContainText('Vie 100');
  }finally{await c.close();}
});
