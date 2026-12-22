import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {serialize,boatPose,restore,dist} from '../src/world.ts';
import {contactRivage,hold} from './butee-cote-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';
for(const viewport of [{width:320,height:480},{width:844,height:390}]){
 test.describe('côte du Rivage '+viewport.width,()=>{
  test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('butée réelle, relâche, recul et froid prioritaire',async({page,context},info)=>{
   test.setTimeout(80000);
   const s=contactRivage();if(viewport.width===844){while(s.player.temp>35)hold(s,1,1);}
   const raw=serialize(s),key='duskvarn-v1-1';
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
   const now=new Date('2026-12-20T08:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
   await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
   const hint=page.locator('#hint');
   await expect(hint).not.toContainText('recule');
   const cdp=await context.newCDPSession(page),box=(await page.locator('#joystick').boundingBox())!;
   const x=box.x+box.width/2,y=box.y+box.height/2,rx=box.width*.43,ry=box.height*.43;
   const push=async(dx:number,dy:number)=>{
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*rx,y:y+dy*ry}]});
   };
   const release=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await push(0,-1);await holdNativeTouch(()=>waitInPlace(page,750));
   await expect(hint).toHaveText(viewport.width===844?'Froid · recule de la roche':'Roche · recule puis longe le bord');
   await expect(hint.locator('.direction-mark')).toHaveCount(0);
   await expect(hint).toBeInViewport({ratio:1});
   expect(await page.evaluate(()=>{const h=document.querySelector('#hint')!.getBoundingClientRect();return ['#gather','#joystick','.cameras'].every(sel=>{const b=document.querySelector(sel)!.getBoundingClientRect();return !(h.left<b.right&&h.right>b.left&&h.top<b.bottom&&h.bottom>b.top);});})).toBe(true);
   await page.screenshot({path:info.outputPath('contact.png')});
   await release();await waitInPlace(page,180);await expect(hint).not.toContainText('recule');
   await push(0,1);await holdNativeTouch(()=>waitInPlace(page,950));await release();await waitInPlace(page,180);
   await expect(hint).not.toContainText('recule');
   await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();
   const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
   expect(dist(boatPose(after),boatPose(s))).toBeGreaterThan(.1);
  });
 });
}
