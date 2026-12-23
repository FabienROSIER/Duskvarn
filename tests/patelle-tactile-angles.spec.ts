import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize,worldPatelleSite,dist} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
for(const angle of [2.4,-1.2])test(`Patelle au toucher : approche et deux coups, côté ${angle}`,async({page:p,context:c})=>{
 test.setTimeout(150000);
 const s=newWorld(233);
 Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
 s.visits.ruins=true;s.shoalReserveSeen=true;
 const {origin,guardHeading}=worldPatelleSite(s),a=guardHeading+angle;
 Object.assign(s.player,{x:origin.x+Math.sin(a)*4.1,z:origin.z+Math.cos(a)*4.1,a:a-Math.PI});
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const start=new Date('2026-12-21T18:00:00Z');
 await p.clock.install({time:start}); await p.clock.pauseAt(new Date(start.getTime()+1000));
 const tap=async(sel:string)=>{
  const box=await p.locator(sel).boundingBox();expect(box).not.toBeNull();
  await p.touchscreen.tap(box!.x+box!.width/2,box!.y+box!.height/2);
 };
 const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
 await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(250);
 await expect(p.locator('#scene')).toHaveAttribute('data-patelle-modele','blender',{timeout:14000});await p.clock.runFor(150);
 if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled();await tap('#resume');await p.clock.runFor(150);}
 const input=await c.newCDPSession(p),box=(await p.locator('#joystick').boundingBox())!;
 const x=box.x+box.width/2,y=box.y+box.height/2,r=Math.min(box.width,box.height)*.48;
 await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-Math.sin(a)*r,y:y-Math.cos(a)*r}]});
 await holdNativeTouch(()=>p.clock.runFor(405));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await tap('#pause');expect(dist((await read()).player,origin)).toBeLessThan(2.7);await tap('#resume');
 const note=p.locator('#notice');
 await tap('#attack');await expect(note).toContainText('Ton coup heurte la Patelle.');
 expect((await read()).patelle?.hp).toBe(31);
 await tap('#attack');await expect(note).toContainText('Reprends ton souffle');
 await waitInPlace(p,800);await tap('#attack');await expect(note).toContainText('Ton coup heurte la Patelle.');
 expect((await read()).patelle?.hp).toBe(8);
 if(angle<0)return;
 await waitInPlace(p,800);await tap('#attack');await expect(note).toContainText('La Patelle est vaincue.');
 await tap('#pause');expect((await read()).patelle?.hp).toBe(0);
 await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(250);
 await expect(p.locator('#scene')).toHaveAttribute('data-patelle-modele','blender',{timeout:14000});await p.clock.runFor(150);
 if(await p.locator('#pause-panel').isVisible()){await expect(p.locator('#resume')).toBeEnabled();await tap('#resume');await p.clock.runFor(150);}
 await tap('#attack');await expect(note).toContainText('La Patelle est déjà vaincue.');
});
