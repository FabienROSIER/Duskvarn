import {expect,test} from '@playwright/test';
import {holdNativeTouch} from './native-touch-hold.ts';
import {islandToWorld,newWorld,restore,serialize} from '../src/world.ts';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('marcher du Goulet à la corniche des Aiguilles puis revenir sur tactile',async({page,context},info)=>{
 test.setTimeout(180000);
 const seed=42,key='duskvarn-v1-1',s=newWorld(seed),world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
 Object.assign(s.player,world(19,0),{temp:85});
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
    // Attendre la vraie transition de pause avant de lire l'instantané du dernier pas tactile.
    await page.locator('#pause').tap();
    await expect(page.locator('#pause-panel')).toBeVisible();
    await expect(page.locator('#resume')).toBeFocused();
    const stored=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    await page.locator('#resume').tap();
    await expect(page.locator('#pause-panel')).toBeHidden();
    const dx=next.x-stored.player.x,dz=next.z-stored.player.z,L=Math.hypot(dx,dz);
    if(L<.7)return;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+dx/L*r,y:cz+dz/L*r}]});
    await holdNativeTouch(()=>page.clock.runFor(Math.round(L/4.7*1000)));
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  throw Error('objectif tactile non atteint '+JSON.stringify(next));
 }
 await page.screenshot({path:info.outputPath('01-vers-la-corniche.png')});
 const route=[[21,0],[20,-6],[37,-6],[37,0],[40,0]];
 for(const [x,z] of route)await reach(x,z);
 await page.screenshot({path:info.outputPath('02-terrasse.png')});
 for(const [x,z] of [...route].reverse())await reach(x,z);
 await reach(19,0);
});

test('abaisser le pont puis reprendre sur son tablier en tactile',async({page,context},info)=>{
 test.setTimeout(150000);
 const seed=42,key='duskvarn-v1-1',s=newWorld(seed),world=(x:number,z:number)=>islandToWorld(seed,'shoal',{x,z});
 s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(s.player,world(21,3),{temp:85});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const now=new Date('2026-12-20T08:00:00Z');
 await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');
 const tap=async(sel:string)=>{const a=(await page.locator(sel).boundingBox())!;expect(a).not.toBeNull();await page.touchscreen.tap(a.x+a.width/2,a.y+a.height/2);};
 await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await page.clock.runFor(250);
 await expect(page.locator('#gather')).toHaveAccessibleName('Abaisser le tablier du passage de service');
 await tap('#gather');
 await expect(page.locator('#notice')).toContainText('Le tablier relie');
 const input=await context.newCDPSession(page);
 const joy=(await page.locator('#joystick').boundingBox())!,cx=joy.x+joy.width/2,cz=joy.y+joy.height/2,r=Math.min(joy.width,joy.height)*.34;
 await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz}]});
 await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+r,y:cz}]});
 await holdNativeTouch(()=>page.clock.runFor(2500));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.screenshot({path:info.outputPath('pont-abaisse.png')});
 await tap('#pause');
 const raw=await page.evaluate(k=>localStorage.getItem(k)!,key),state=restore(raw)!;
 expect(state.aiguillesServiceOpen).toBe(true);
 expect(state.player.x).toBeGreaterThan(world(30,0).x);
 expect(state.player.x).toBeLessThan(world(34,0).x);
 await page.reload();await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await page.clock.runFor(250);await tap('#pause');
 expect(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))?.aiguillesServiceOpen).toBe(true);
});
