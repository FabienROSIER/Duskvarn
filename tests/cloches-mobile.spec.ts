import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {islandToWorld,newWorld,restore,serialize} from '../src/world.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('les Cloches : montée puis retour par l’autre versant au toucher',async({page,context},info)=>{
 test.setTimeout(180000);
 const seed=42,key='duskvarn-v1-1',s=newWorld(seed),world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
 Object.assign(s.player,world(-11,-10),{temp:85});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const now=new Date('2026-12-20T08:00:00Z');
 await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');
 const tap=async(sel:string)=>{const a=(await page.locator(sel).boundingBox())!;expect(a).not.toBeNull();await page.touchscreen.tap(a.x+a.width/2,a.y+a.height/2);};
 await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await page.clock.runFor(250);
 const input=await context.newCDPSession(page);
 const joy=(await page.locator('#joystick').boundingBox())!,cx=joy.x+joy.width/2,cz=joy.y+joy.height/2,r=Math.min(joy.width,joy.height)*.34;
 async function reach(x:number,z:number){
  const next=world(x,z);
  for(let i=0;i<4;i++){
    await tap('#pause');
    const stored=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    await tap('#resume');
    const dx=next.x-stored.player.x,dz=next.z-stored.player.z,L=Math.hypot(dx,dz);
    if(L<.7)return;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+dx/L*r,y:cz+dz/L*r}]});
    await holdNativeTouch(()=>page.clock.runFor(Math.round(L/4.7*1000)));
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  throw Error('objectif tactile non atteint '+JSON.stringify(next));
 }
 await page.screenshot({path:info.outputPath('01-accès-craie.png')});
 const route=[[-16,-10],[-18,-15],[-24,-15],[-28,-14]];
 for(const [x,z] of route)await reach(x,z);
 await page.screenshot({path:info.outputPath('02-souffle-haut.png')});
 for(const [x,z] of [[-29,-10],[-25,-10],[-18,-10],[-11,-10]])await reach(x,z);
});
