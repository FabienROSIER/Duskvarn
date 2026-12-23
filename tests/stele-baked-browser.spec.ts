import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
import {waitVestigesReady} from './vestiges-ready.ts';
const key='duskvarn-v1-1';
for(const viewport of [{width:320,height:480},{width:844,height:390}])test(`Stèle Blender visible et lisible avant le Rivage (${viewport.width}x${viewport.height})`,async({browser},info)=>{
 test.setTimeout(80000);
 const context=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await context.newPage();
 try{
  const s=newWorld(42);s.t=1340;s.dawn=true;Object.assign(s.player,{x:s.ruins.x,z:s.ruins.z+2.42,a:Math.PI,temp:79});
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.addInitScript(()=>{
   const w=window as Window&{__steleDraws:number};w.__steleDraws=0;
   const proto=WebGL2RenderingContext.prototype,previous=proto.drawElements;
   proto.drawElements=function(mode,n,type,offset){if(mode===4&&n===2040)w.__steleDraws++;return previous.call(this,mode,n,type,offset);};
  });
  let refused=0;const route=/\/rivage-[^/]+\.glb$/;
  await p.route(route,r=>{refused++;return r.abort();});
  await p.goto('/');await p.locator('#continue').tap();await waitVestigesReady(p);
  await expect.poll(()=>refused).toBe(1);const scene=p.locator('#scene');
  await expect(scene).toHaveAttribute('data-rivage','secours');await expect(scene).toHaveAttribute('data-stele','blender');
  await p.evaluate(()=>{(window as Window&{__steleDraws:number}).__steleDraws=0;});
  await expect.poll(()=>p.evaluate(()=>(window as Window&{__steleDraws:number}).__steleDraws)).toBeGreaterThan(0);
  await expect(p.locator('#hint')).toContainText('Lire la stèle brisée');
  await p.screenshot({path:info.outputPath('stele-avant-rivage.png')});
  await p.locator('#gather').tap();const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  const learned=await read();expect(learned.visits.ruins).toBe(true);expect(learned.bag).toEqual(s.bag);
  await p.locator('#pause').tap();await p.unroute(route);await p.locator('#retry-models').tap();
  await expect(scene).toHaveAttribute('data-rivage','blender',{timeout:14000});await expect(scene).toHaveAttribute('data-stele','blender');
  expect((await read()).visits.ruins).toBe(true);await p.locator('#resume').tap();
  await p.screenshot({path:info.outputPath('stele-apres-rivage.png')});
 }finally{await context.close();}
});
