import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,step,dist,type State} from '../src/world.ts';
import {waitFendReady} from './fend-ready.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import {waitInPlace} from './stationary-clock.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
const key='duskvarn-v1-1';
// Genuine night encounter spawned and approached by native ticks; no enemy pose,
// countdown or HP fabricated. Starting at the real alert isolates its readability.
function encounter(){
 const s=newWorld(42);s.t=706.99;s.player.temp=100;
 for(let i=0;i<1200&&s.enemy?.phase!=='alerte';i++)step(s,1/60,{x:0,z:0});
 expect(s.enemy?.phase).toBe('alerte');expect(s.enemy?.timer).toBe(1.05);expect(s.player.hp).toBe(100);return s;
}
async function snapshot(p:Page){return restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;}
async function setMute(p:Page){
 if(!await p.locator('#pause-panel').isVisible()){await p.locator('#pause').click();await p.clock.runFor(30);}
 await expect(p.locator('#mute')).toBeVisible();await p.locator('#mute').click();await expect(p.locator('#mute')).toHaveText('Son coupé');
 await expect(p.locator('#mute')).toHaveAttribute('aria-pressed','true');await p.locator('#resume').click();
 // The main HUD is throttled to >130 ms. Advance actual fixed ticks while
 // the native alert remains live; a paused clock otherwise retains old text.
 await waitInPlace(p,240);
}
async function phase(p:Page,want:NonNullable<State['enemy']>['phase']){
 for(let i=0;i<26;i++){const s=await snapshot(p);if(s.enemy?.phase===want)return s;await waitInPlace(p,80);}
 throw Error('Actual phase '+want+' never arrived: '+JSON.stringify((await snapshot(p)).enemy));
}
for(const mode of ['pc-contact','mobile-dodge'] as const)test('A7 true night warning/impact/flee with muted sound · '+mode,async({browser},info)=>{
 test.setTimeout(120000);const touch=mode==='mobile-dodge',c=await browser.newContext({viewport:touch?{width:320,height:568}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage();
 const errors:string[]=[];p.on('pageerror',e=>errors.push(String(e)));
 try{
  const s=encounter(),raw=serialize(s),now=new Date('2026-12-28T07:00:00Z');
  await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');await p.locator('#continue').click();await p.clock.runFor(32);await waitFendReady(p,true);await waitRefugeReady(p,true);await setMute(p);
  const scene=p.locator('#scene'),hint=p.locator('#hint');await expect(scene).toHaveAttribute('data-fend-sel','blender');
  const before=await snapshot(p);expect(before.enemy?.phase).toBe('alerte');expect(before.player.hp).toBe(100);
  await expect(hint).toHaveText('Fend-Sel en attaque');await expect(hint.getByRole('img')).toBeVisible();await expect(hint).toBeInViewport({ratio:1});
  await p.screenshot({path:info.outputPath('01-muted-warning.png')});
  if(touch){
   const a=before.enemy!.a,js=(await p.locator('#joystick').boundingBox())!,x=js.x+js.width/2,y=js.y+js.height/2,r=Math.min(js.width,js.height)*.48,cdp=await c.newCDPSession(p);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   // Orthogonal to the committed charge, with the ordinary real joystick.
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+Math.cos(a)*r,y:y-Math.sin(a)*r}]});
   await holdNativeTouch(async()=>{
     const charging=await phase(p,'charge');expect(charging.enemy?.spent).toBe(false);
     await p.screenshot({path:info.outputPath('02-muted-charge.png')});await p.clock.runFor(300);
   });await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   expect(dist((await snapshot(p)).player,before.player)).toBeGreaterThan(2);
  }else{
   const charging=await phase(p,'charge');expect(charging.enemy?.spent).toBe(false);await p.screenshot({path:info.outputPath('02-muted-charge.png')});
  }
  const fled=await phase(p,'fuite');expect(fled.player.hp).toBe(touch?100:80);expect(fled.enemy?.hp).toBe(42);expect(fled.enemy?.spent).toBe(!touch);expect(fled.died).toBe(0);
  if(!touch)await expect(p.locator('#notice')).toContainText('Le choc te coupe le souffle.');
  await waitInPlace(p,160);expect((await snapshot(p)).enemy?.phase).toBe('fuite');
  await expect(hint).not.toHaveText('Fend-Sel en attaque');await p.screenshot({path:info.outputPath('03-muted-flee.png')});
  expect(errors).toEqual([]);
 }finally{await c.close();}
});
