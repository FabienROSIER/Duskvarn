import {expect,test} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {newWorld,place,restore,serialize} from '../src/world.ts';
const key='duskvarn-v1-1';

for(const halt of [false,true])test('réserve partielle : récolte ou départ libre '+(halt?'avec halte connue':'sans halte'),async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
  const clock=new Date('2026-12-20T01:39:00Z');
  try{
    await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
    const s=newWorld(233);
    Object.assign(s,{t:1571.8833333333134,region:'shoal',axe:true,dawn:true,shoalVisited:true,shoalReserveSeen:true,
      nav:{version:1,dock:'shoal',mode:'moored'},bag:{bois:7,pierre:3,fibre:3,baies:0}});
    s.visits.ruins=true;
    if(halt){
      const site={x:147,z:6};Object.assign(s.player,site);
      expect(place(s,'toit',site,0).ok).toBe(true);
      expect(place(s,'feu',site,0).ok).toBe(true);
    }
    Object.assign(s.player,{x:167.29400000000624,z:6.171548408865929,a:Math.PI/2,temp:7.77,hp:95});
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');
    const ctx=await c.newCDPSession(p);
    const touch=async(x:number,y:number)=>ctx.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    const release=async()=>ctx.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    const tap=async(sel:string)=>{
      const b=(await p.locator(sel).boundingBox())!;
      await touch(b.x+b.width/2,b.y+b.height/2);await release();
    };
    const shot=async(name:string)=>{
      const {data}=await ctx.send('Page.captureScreenshot',{format:'png'});
      await writeFile(info.outputPath(name),Buffer.from(data,'base64'));
    };
    const objective=p.locator('#objective'),hint=p.locator('#hint'),gather=p.locator('#gather span');
    const raw=()=>p.evaluate(k=>localStorage.getItem(k)!,key);
    await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(180);
    await expect(objective).toHaveText('Réserve haute · basalte disponible');
    await expect(gather).toHaveText('Ramasser');
    await tap('#gather');await p.clock.runFor(190);
    const bytes=await raw(),snap=restore(bytes)!;
    expect(snap.shoal.nodes[0].left).toBe(3);expect(snap.bag.pierre).toBe(s.bag.pierre+1);
    await shot('01-une-pierre.png');
    await expect(objective).toContainText('3 pierres restantes',{timeout:2400});
    await expect(gather).toHaveText('Ramasser');
    if(halt)await expect(hint).toContainText('Froid : halte sous toit');
    else{
      await expect(hint).toContainText('Ramasser encore');
      await expect(hint).not.toContainText('Canot');
    }
    await tap('#pause'); // Fixe le dernier état volontaire ; pagehide enregistre aussi les pas déjà joués.
    const paused=await raw();
    expect(restore(paused)!.shoal.nodes[0].left).toBe(3);
    await p.reload();expect(await raw()).toBe(paused);
    await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(180);
    await expect(objective).toContainText('3 pierres restantes');
    const stick=(await p.locator('#joystick').boundingBox())!;
    await touch(stick.x+stick.width/2-29,stick.y+stick.height/2);await p.clock.runFor(1140);await release();
    await p.clock.runFor(170);
    await expect(objective).toHaveText('Goulet noir · exploration libre');
    await shot('02-depart-libre.png');
    await tap('#pause');
    expect(restore(await raw())!.shoal.nodes[0].left).toBe(3);
  }finally{await c.close();}
});
