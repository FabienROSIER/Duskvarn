import {test,expect} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';
import {readClochesSession,poseClochesSession,whereClochesSession} from '../src/cloches-session.ts';

test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const key='duskvarn-v1-1';
function legacy(seed:number){
 const q=newWorld(seed);
 q.t=1040;q.dawn=q.shoalVisited=true;q.region='shoal';q.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(q.player,q.chart.docks.shoal.land);
 return q;
}
for(const seed of [42,233])test('Cloches : départ tactile du Goulet, vrai pilotage, reprise et retour '+seed,async({page,context},info)=>{
 test.setTimeout(360000);
 const s=legacy(seed),start=s.chart.docks.shoal.berth;
 const initial=serialize(s);
 await page.addInitScript(({key,initial})=>{if(!localStorage.getItem(key))localStorage.setItem(key,initial);},{key,initial});
 const now=new Date('2026-12-20T08:00:00Z');
 await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');
 const tap=async(sel:string)=>{const a=(await page.locator(sel).boundingBox())!;expect(a).not.toBeNull();await page.touchscreen.tap(a.x+a.width/2,a.y+a.height/2);};
 const cdp=await context.newCDPSession(page);
 const stored=async()=>readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 const snapshot=async()=>{
  await tap('#pause');const state=await stored();await tap('#resume');return poseClochesSession(state);
 };
 const run=(ms:number)=>page.clock.runFor(Math.round(ms));
 const joystickHold=async(dx:number,dy:number,ms:number)=>{
  const joy=(await page.locator('#joystick').boundingBox())!,cx=joy.x+joy.width/2,cz=joy.y+joy.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+joy.width*.43*dx,y:cz+joy.height*.43*dy}]});
  await run(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 async function row(x:number,z:number){
  for(let i=0;i<5;i++){
   const h=await snapshot(),L=Math.hypot(x-h.x,z-h.z);
   console.log('rame',x,z,h.x.toFixed(2),h.z.toFixed(2),L.toFixed(2));
   if(L<1.6)return;
   const a=Math.atan2(x-h.x,z-h.z)-h.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));
   if(Math.abs(delta)>.045)await joystickHold(delta>0?-1:1,0,Math.abs(delta)/1.72*1000);
   // Last metre at low thrust is supplied by short pulses and a full brake.
   await joystickHold(0,-1,L>5.6?(L/5.55+.18)*1000:Math.sqrt(L/3.38)*1000);
   await run(1160);
  }
  throw Error('point non rejoint '+[x,z]);
 }
 await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await tap('#gather');await run(200);
 const x=seed===42?110:114,side=seed===42?-1:1,bypass=start.x-12;
 await row(bypass,start.z);await row(bypass,40);await row(x,40);
 await row(x,46);
 const avant=await stored();
 expect(whereClochesSession(avant).kind).toBe('legacy-sea');
 await expect(page.locator('#gather')).toHaveAccessibleName('Prendre la passe');
 await expect(page.locator('#gather')).toHaveClass(/primary/);
 if(seed===42)await tap('#gather');else await page.keyboard.press('e');
 const marine=await stored();
 expect(poseClochesSession(marine)).toEqual(poseClochesSession(avant));
 expect(whereClochesSession(marine).kind).toBe('cloches-sea');
 await tap('#pause');await page.reload();await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await run(250);
 await expect(page.locator('#objective')).toHaveText('En mer · au large du Goulet');
 expect((await stored()).excursion?.wind).toBe(seed===42?'east':'west');
 await row(x+side*4.1,46);await row(x+side*3.1,54.9);
 // L’aiguille est : longer le revers avant de braquer vers le quai, qui reste au même endroit.
 if(seed===233)await row(115.65,54.55);
 await row(x,57.3);await run(150);
 await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await tap('#gather');await run(200);
 expect(whereClochesSession(await stored())).toEqual({kind:'land',region:'cloches',dock:'cloches-anse'});
 await page.screenshot({path:info.outputPath('cloches-quai-natif.png')});
 await tap('#pause');await page.reload();await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await run(200);
 await expect(page.locator('#gather')).toHaveAccessibleName('Rembarquer');await tap('#gather');
 await row(x+side*3.1,54.9);await row(x+side*4.1,52.35);await row(x,40);await row(bypass,40);await row(bypass,start.z);await row(start.x,start.z);await run(150);
 await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await tap('#gather');
 expect(whereClochesSession(await stored())).toEqual({kind:'land',region:'shoal',dock:'goulet-ouest'});
});
