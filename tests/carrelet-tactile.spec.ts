import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {newWorld,place,restore,serialize,step,useCarrelet,worldCarreletStatus} from '../src/world.ts';

const key='duskvarn-v1-1';
for(const viewport of [{width:320,height:480},{width:844,height:390}])test(
  `Carrelet tactile ${viewport.width}×${viewport.height} : joystick puis prise, une action par appui`,
  async({browser})=>{
    const c=await browser.newContext({viewport,hasTouch:true,isMobile:true});
    try{
      const p=await c.newPage(),input=await c.newCDPSession(p),s=newWorld(233);
      Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
      s.visits.ruins=true;
      const {block}=worldCarreletStatus(s)!.site;
      Object.assign(s.player,{x:block.x-.8,z:block.z,temp:85});
      const original=serialize(s),clock=new Date('2026-12-20T08:00:00Z');
      await p.clock.install({time:clock});
      await p.clock.pauseAt(new Date(clock.getTime()+1000));
      await p.addInitScript(({key,original})=>{
        if(!localStorage.getItem(key))localStorage.setItem(key,original);
      },{key,original});
      const run=(ms:number)=>p.clock.runFor(ms);
      const center=async(selector:string)=>{
        const b=await p.locator(selector).boundingBox();expect(b,selector).not.toBeNull();
        return {x:b!.x+b!.width/2,y:b!.y+b!.height/2};
      };
      const tap=async(selector:string)=>{const a=await center(selector);await p.touchscreen.tap(a.x,a.y);};
      const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
      const hud=p.locator('#gather'),scene=p.locator('#scene');
      await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(500);
      await expect(scene).toHaveAttribute('data-carrelet-modele','blender');
      await expect(hud).toHaveAccessibleName('Soulever le contrepoids du carrelet');
      const j=await center('#joystick');
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[j]});
      await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:j.x+24,y:j.y}]});
      await holdNativeTouch(()=>run(116));
      await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await run(170);
      await tap('#gather');await run(170);
      await expect(scene).toHaveAttribute('data-contrepoids-phase','held');
      await expect(hud).toHaveAccessibleName('Poser le contrepoids sur sol stable');
      expect((await read()).carrelet?.state.block.place).toBe('held');
      expect((await read()).bag).toEqual(s.bag);
      const hit=await center('#gather');
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[hit]});
      await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:hit.x+56,y:hit.y-34}]});
      await run(120);
      await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await run(165);
      await expect(scene).toHaveAttribute('data-contrepoids-phase','held');
      await tap('#gather');await run(170);
      await expect(scene).toHaveAttribute('data-contrepoids-phase','ground');
      expect((await read()).carrelet?.state.block.place).toBe('ground');
      await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(400);
      await expect(hud).toHaveAccessibleName('Soulever le contrepoids du carrelet');
      await expect(scene).toHaveAttribute('data-contrepoids-phase','ground');
    }finally{await c.close();}
  });

test('le poisson se braise dans le carnet au foyer sans double crédit',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),s=newWorld(42);
    Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
    s.visits.ruins=true;s.bag.bois=9;s.bag.pierre=6;
    const {block,lever}=worldCarreletStatus(s)!.site;
    Object.assign(s.player,block);expect(useCarrelet(s,'lift').ok).toBe(true);
    Object.assign(s.player,lever);expect(useCarrelet(s,'install').ok).toBe(true);
    expect(useCarrelet(s,'lower-net').ok).toBe(true);
    for(let i=0;i<228;i++)step(s,1/60,{x:0,z:0});
    expect(useCarrelet(s,'raise-net').ok).toBe(true);
    expect(s.carrelet?.caught).toBe(true);
    Object.assign(s.player,{x:Math.round(s.shoal.lee.x),z:Math.round(s.shoal.lee.z),hp:74});
    expect(place(s,'feu',{x:s.player.x,z:s.player.z},0).ok).toBe(true);
    const original=serialize(s),clock=new Date('2026-12-20T08:00:00Z');
    await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
    await p.addInitScript(({key,original})=>{if(!localStorage.getItem(key))localStorage.setItem(key,original);},{key,original});
    const tap=async(sel:string)=>{
      const el=p.locator(sel);await el.scrollIntoViewIfNeeded();
      const b=await el.boundingBox();expect(b,sel).not.toBeNull();await p.touchscreen.tap(b!.x+b!.width/2,b!.y+b!.height/2);
    };
    const state=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(450);
    await tap('#craft');await tap('#workshop button:has-text("Survie")');
    const fish=p.locator('#carrelet-braise');
    await expect(fish).toHaveText('Braiser et manger');
    const card=p.locator('#recipes article').filter({hasText:'Poisson du carrelet · 1'});
    const svg=card.locator('svg');
    const capture=async(name:string)=>{
      const input=await c.newCDPSession(p);
      const {data}=await input.send('Page.captureScreenshot',{format:'png'});
      await writeFile(info.outputPath(name),Buffer.from(data,'base64'));
      await input.detach();
    };
    await capture('carte-poisson-portrait.png');
    await expect.soft(svg.locator('use')).toHaveAttribute('href','#woodcut-fish',{timeout:1400});
    await expect(p.locator('#supplies use[href="#woodcut-baies"]')).toHaveCount(1);
    await expect(p.locator('#woodcut-baies use')).toHaveAttribute('href','#woodcut-meal');
    for(const viewport of [{width:844,height:390},{width:320,height:480}]){
      await p.setViewportSize(viewport);await p.clock.runFor(90);
      await expect(svg).toBeVisible();
      expect((await svg.boundingBox())!.width).toBeGreaterThanOrEqual(28);
      if(viewport.width===844)await capture('carte-poisson-paysage.png');
    }
    await tap('#carrelet-braise');await p.clock.runFor(175);
    await expect(p.locator('#book-note')).toContainText('Poisson braisé · +22 vie');
    await expect(fish).toHaveCount(0);
    const sauve=await state();
    expect(sauve.player.hp).toBeGreaterThanOrEqual(96);
    expect(sauve.player.hp).toBeLessThan(97);
    expect(sauve.carrelet?.caught).toBe(false);
    expect(sauve.bag).toEqual(s.bag);
    await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(430);
    await tap('#craft');await tap('#workshop button:has-text("Survie")');
    await expect(fish).toHaveCount(0);
  }finally{await c.close();}
});
