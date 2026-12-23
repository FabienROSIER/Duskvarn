import {expect,test} from '@playwright/test';
import {manage,newWorld,place,production,restore,serialize,stock} from '../src/world.ts';
import {writeFile} from 'node:fs/promises';
import {waitInPlace} from './stationary-clock.ts';

for(const {width,height,kind,job,seconds,button,label} of [
  {width:320,height:480,kind:'scierie',job:'sciage',seconds:45,button:'Retirer 3 planches de la scierie',label:'Retirer'},
  {width:844,height:390,kind:'jardin',job:'lin',seconds:75,button:'Récolter 5 fibres au potager',label:'Récolter'},
] as const){
  test('lot mûr '+kind+' : retrait tactile direct à '+width+'×'+height+' après reprise',async({browser},info)=>{
    test.setTimeout(50000);
    const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try{
      const p=await c.newPage(),input=await c.newCDPSession(p),clock=new Date('2026-12-20T01:39:00Z');
      const s=newWorld(42),key='duskvarn-v1-1';
      Object.assign(s,{t:1010,axe:true,dawn:true,choice:'toit',shoalVisited:true,bag:{bois:40,pierre:20,fibre:20,baies:2}});
      s.visits.ruins=true;Object.assign(s.player,{x:-1,z:10});
      expect(place(s,kind,kind==='scierie'?{x:-1,z:8}:{x:.48,z:10},0).ok).toBe(true);
      expect(manage(s,s.buildings[0].id,job).ok).toBe(true);
      Object.assign(s.player,{x:.9,z:10});s.t+=seconds-2.5;
      await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
      await p.goto('/');
      const tap=async(sel:string)=>{
        const r=await p.locator(sel).boundingBox();expect(r,sel).not.toBeNull();
        await p.touchscreen.tap(r!.x+r!.width/2,r!.y+r!.height/2);
      };
      const run=(ms:number)=>p.clock.runFor(ms);
      const saved=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
      const shot=async(name:string)=>writeFile(info.outputPath(name),Buffer.from((await input.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(430);
      const gather=p.locator('#gather');
      await expect(gather).toHaveAccessibleName('Agir');
      await tap('#pause');
      expect(production((await saved()).buildings[0],(await saved()).t)?.remaining).toBeGreaterThan(0);
      await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(460);
      await expect(gather).toHaveAccessibleName('Agir');
      await waitInPlace(p,2700);
      await shot('01-lot-mur-sans-ouvrir-camp.png');
      await expect(gather).toHaveAccessibleName(button,{timeout:1600});
      await expect(gather.locator('span')).toHaveText(label);
      await tap('#gather');await run(170);
      await expect(p.locator('#notice')).toContainText('Récolte');
      await expect(p.locator('canvas')).toHaveAttribute('data-gesture','pickup');
      const actual=await saved();
      expect(actual.buildings[0].batch).toBeUndefined();
      expect(stock(actual).planche).toBe(kind==='scierie'?3:0);
      expect(actual.bag.fibre).toBe(s.bag.fibre+(kind==='jardin'?5:0));
      await tap('#gather');await run(150);
      expect((await saved()).bag).toEqual(actual.bag);
      expect(stock(await saved())).toEqual(stock(actual));
      await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(460);
      await expect(gather).toHaveAccessibleName('Agir');
      await shot('02-apres-reprise-production-recuperee.png');
    }finally{await c.close();}
  });
}
