import {holdNativeTouch} from './native-touch-hold.ts';
import {waitInPlace} from './stationary-clock.ts';
import {expect,test} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {dist,footInteraction,manage,newWorld,place,restore,serialize,stock,warmth} from '../src/world.ts';

const key='duskvarn-v1-1';
const cases=[
  {kind:'jardin',job:'lin',time:75,lire:false,at:{x:.48,z:10},action:'Récolter 5 fibres au potager',bearing:'Stèle :'},
  {kind:'scierie',job:'sciage',time:45,lire:true,at:{x:-1,z:8},action:'Retirer 3 planches de la scierie',bearing:null},
] as const;
for(const cse of cases)test('un lot mûr accessible passe d’abord : '+cse.kind,async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),input=await c.newCDPSession(p),faults:string[]=[];
    p.on('pageerror',e=>faults.push(e.message));
    const s=newWorld(42);
    Object.assign(s,{t:1010,axe:true,dawn:true,choice:'toit',bag:{bois:40,pierre:20,fibre:20,baies:2}});
    s.visits.ruins=cse.lire;Object.assign(s.player,{x:-1,z:10});
    expect(place(s,cse.kind,cse.at,0).ok).toBe(true);
    expect(manage(s,s.buildings[0].id,cse.job).ok).toBe(true);
    Object.assign(s.player,{x:.9,z:10});s.t+=cse.time+1;
    expect(footInteraction(s).hint).toBe(cse.action);
    expect(warmth(s).fire).toBe(false);
    const time=new Date('2026-12-20T14:00:00Z');
    await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');
    const center=async(sel:string)=>{
      const r=await p.locator(sel).boundingBox();expect(r,sel).not.toBeNull();
      return {x:r!.x+r!.width/2,y:r!.y+r!.height/2};
    };
    const tap=async(sel:string)=>{
      const {x,y}=await center(sel);
      expect(await p.evaluate(({x,y,sel})=>!!document.elementFromPoint(x,y)?.closest(sel),{x,y,sel}),sel+' au toucher').toBe(true);
      await p.touchscreen.tap(x,y);await p.clock.runFor(190);
    };
    const move=async(d:number,ms:number)=>{
      const pos=await center('#joystick');
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});
      await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pos.x,y:pos.y+29*d}]});
      await holdNativeTouch(()=>p.clock.runFor(ms));
      await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await p.clock.runFor(120);
    };
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    const shot=async(name:string)=>writeFile(info.outputPath(name+'.png'),Buffer.from((await input.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');
    const hint=p.locator('#hint'),gather=p.locator('#gather');
    const cap=p.locator('#objective');
    const localBearing=async()=>{
      if(cse.bearing){await expect(hint).toContainText(cse.bearing);await expect(cap).toContainText('stèle');}
      else{await expect(hint).not.toContainText(/Canot :|Stèle/);await expect(cap).toContainText('exploration libre');}
    };
    await expect(p.locator('#scene')).toHaveAttribute(cse.kind==='jardin'?'data-potager':'data-scierie','blender');
    // Une vraie frame HUD après livraison, sans simuler un modèle prêt.
    await expect.poll(async()=>{await waitInPlace(p,48);return gather.getAttribute('class');}).toMatch(/\bprimary\b/);
    await expect(gather).toHaveAccessibleName(cse.action);
    await expect.soft(cap).toHaveText('Au Rivage · production prête',{timeout:1000});
    await shot('01-lot-hors-abri');
    await expect.soft(hint).toHaveText(cse.action,{timeout:1000});
    await expect.soft(hint.locator('[role="img"]')).toHaveCount(0,{timeout:1000});
    await expect.soft(p.locator('.world-marker')).toBeHidden({timeout:1000});

    // Real detour, no consumption; return to collect only by choice.
    await move(1,1500);
    await localBearing();
    await shot('02-sortie-volontaire');
    await tap('#pause');
    const left=await read();
    expect(dist(left.player,s.buildings[0])).toBeGreaterThan(3.5);
    expect(left.buildings[0].batch).toEqual(s.buildings[0].batch);
    expect(left.bag).toEqual(s.bag);
    await tap('#resume');await move(-1,1380);
    await expect(gather).toHaveAccessibleName(cse.action);
    await expect.soft(hint).toHaveText(cse.action,{timeout:1000});
    await tap('#gather');
    await expect(p.locator('#notice')).toContainText('Récolte');
    await localBearing();
    const harvested=await read();
    expect(harvested.buildings[0].batch).toBeUndefined();
    expect(harvested.bag.fibre).toBe(s.bag.fibre+(cse.kind==='jardin'?5:0));
    expect(stock(harvested).planche).toBe(cse.kind==='scierie'?3:0);
    expect(harvested.visits.ruins).toBe(cse.lire);
    expect(harvested.shoalVisited).toBe(false);
    await shot('03-lot-retire');
    await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');
    await expect(p.locator('#scene')).toHaveAttribute(cse.kind==='jardin'?'data-potager':'data-scierie','blender');
    await waitInPlace(p,160);
    await localBearing();
    const fromReload=await read();
    expect(stock(fromReload)).toEqual(stock(harvested));
    expect(fromReload.bag).toEqual(harvested.bag);
    expect(faults).toEqual([]);
  }finally{await c.close();}
});
