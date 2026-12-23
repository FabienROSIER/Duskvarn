import {waitVestigesReady} from './vestiges-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {newWorld,serialize,restore} from '../src/world.ts';

test('matin en portrait court : la stèle se lit après rotation, puis laisse le rivage libre',async({browser},info)=>{
  test.setTimeout(65000);
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),input=await c.newCDPSession(p);
    const s=newWorld(233),key='duskvarn-v1-1';
    Object.assign(s,{t:902,dawn:true,choice:'toit',axe:true});
    Object.assign(s.player,{x:s.ruins.x,z:s.ruins.z+6.05,temp:80});
    const clock=new Date('2026-12-20T01:39:00Z');
    await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');
    const tap=async(sel:string)=>{
      const r=await p.locator(sel).boundingBox();expect(r,sel).not.toBeNull();
      await p.touchscreen.tap(r!.x+r!.width/2,r!.y+r!.height/2);
    };
    const run=(ms:number)=>p.clock.runFor(ms);
    const screenshot=async(name:string)=>{
      const {writeFile}=await import('node:fs/promises');
      await writeFile(info.outputPath(name),Buffer.from((await input.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
    };
    const hint=p.locator('#hint'),objective=p.locator('#objective');
    const bearing=(id:string)=>p.locator(id+' [role=img]').getAttribute('aria-label');
    await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(420);await waitVestigesReady(p,true);
    await expect(hint).toContainText('Stèle : 6 m');
    expect(await bearing('#time')).toBe('en haut');
    await screenshot('01-matin.png');
    await expect.soft(objective).toHaveText('Ruines · stèle brisée',{timeout:1500});
    await tap('#camera-right');await tap('#camera-right');await run(650);
    expect(await bearing('#time')).toBe('à droite');
    expect(await bearing('#hint')).toBe('à droite'); // Au départ, droit au sud de ce point de visée.
    await screenshot('02-rotation.png');
    await tap('#map-open');
    await expect(p.getByRole('heading',{name:'Carte du rivage'})).toBeVisible();
    await expect(p.getByRole('button',{name:/stèle/i})).toHaveCount(0);
    await tap('#map-close');await run(80);
    await expect(hint).toContainText('Stèle :');
    await tap('#camera-left');await tap('#camera-left');await run(650);
    const r=(await p.locator('#joystick').boundingBox())!,a={x:r.x+r.width/2,y:r.y+r.height/2};
    const touch=(type:'touchStart'|'touchMove'|'touchEnd',points:{x:number;y:number}[])=>input.send('Input.dispatchTouchEvent',{type,touchPoints:points});
    await touch('touchStart',[a]);await touch('touchMove',[{x:a.x,y:a.y-29}]);await holdNativeTouch(()=>run(830));await touch('touchEnd',[]);await run(48);
    await expect(hint).toHaveText('Lire la stèle brisée');
    await tap('#gather');await run(80);
    await expect(objective).toHaveText('Première aube · rivage libre');
    await tap('#pause');
    expect(restore(await p.evaluate(k=>localStorage.getItem(k)!,key))?.visits.ruins).toBe(true);
    await tap('#resume');await run(80);
    await screenshot('03-rivage-libre.png');
    const fits=await objective.evaluate(o=>o.scrollHeight<=o.clientHeight);
    expect(fits).toBe(true);
  }finally{await c.close();}
});
