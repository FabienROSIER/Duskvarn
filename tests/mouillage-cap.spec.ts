import {expect,test} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {newWorld,restore,serialize,voyageStatus} from '../src/world.ts';

const SAVE='duskvarn-v1-1';
for(const course of ['large','chenal'] as const)for(const from of ['home','shoal'] as const){
  test(course+' · '+from+' : la dernière bouée laisse place au mouillage nommé à sa vraie position',async({browser},info)=>{
    test.setTimeout(60_000);
    const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
    try{
      const clock=new Date('2026-12-20T01:30:00Z');
      await p.clock.install({time:clock});
      await p.clock.pauseAt(new Date(clock.getTime()+1000));
      const s=newWorld(233),go=from==='home'?1:-1;
      const last=s.chart.routes[course].at(go===1?-1:0)!;
      const {x:fx,z:fz}=s.chart.forward;
      const x=last.x-go*fx*2.35,z=last.z-go*fz*2.35,heading=Math.atan2(fx*go,fz*go);
      s.t=1558;s.axe=s.dawn=s.visits.ruins=true;s.shoalVisited=from==='shoal';s.region=from;s.passage=course;
      s.nav={version:1,mode:'sailing',lastDock:from,x,z,heading,speed:0};
      Object.assign(s.player,{x,z,a:heading,temp:55});
      expect(voyageStatus(s).target).toEqual(last);
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
      await p.goto('/');
      const client=await c.newCDPSession(p);
      const touch=async(x:number,y:number)=>client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      const release=async()=>client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      const tap=async(sel:string)=>{
        const b=(await p.locator(sel).boundingBox())!;
        await touch(b.x+b.width/2,b.y+b.height/2);await release();
      };
      const shot=async(name:string)=>{
        const {data}=await client.send('Page.captureScreenshot',{format:'png'});
        await writeFile(info.outputPath(name),Buffer.from(data,'base64'));
      };
      const raw=()=>p.evaluate(k=>localStorage.getItem(k)!,SAVE);
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(190);
      const hint=p.locator('#hint');
      await expect(hint).toContainText(course==='large'?'Bouées claires':'Bouées bleues');
      await shot('01-derniere-bouee.png');
      const stick=(await p.locator('#joystick').boundingBox())!;
      await touch(stick.x+stick.width/2,stick.y+stick.height/2-29);await p.clock.runFor(890);await release();
      await p.clock.runFor(170);
      await shot('02-apres-la-bouee.png');
      const label=from==='home'?'Mouillage du Goulet':'Mouillage du Rivage';
      await expect(hint).toContainText(label,{timeout:2300});
      await expect(hint).not.toContainText('Bouées');
      await tap('#pause');
      const bytes=await raw(),snap=restore(bytes)!;
      const next=voyageStatus(snap);
      expect(next.target).toEqual(snap.chart.docks[next.destination].berth);
      expect(snap.passage).toBe(course);
      await p.reload();
      expect(await raw()).toBe(bytes);
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(160);
      await expect(hint).toContainText(label);
    }finally{await c.close();}
  });
}
