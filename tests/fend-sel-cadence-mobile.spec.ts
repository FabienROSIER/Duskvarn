import {waitRefugeReady} from './refuge-ready.ts';
import {waitFendReady} from './fend-ready.ts';
import {expect,test} from '@playwright/test';
import {attack,dist,newWorld,restore,serialize,step,warmth} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1', idle={x:0,z:0};
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
function afterDefeat(){
 const s=newWorld(42);s.t=706.99;s.axe=true;
 step(s,.02,idle);const e=s.enemy!;
 // Place an armed player at contact for the fixture; the enemy is spawned and killed by normal rules.
 Object.assign(s.player,{x:e.x,z:e.z});
 expect(attack(s).ok).toBe(true);
 for(let i=0;i<42;i++)step(s,1/60,idle);
 expect(attack(s).ok).toBe(true);expect(s.enemy).toBeNull();
 s.player={...s.player,...s.spawn,hp:100,temp:80,stamina:100};
 s.dawn=true;return s;
}
for(const [label,t,covered,shouldSpawn] of [
 ['répit',900+750,false,false],
 ['sous le toit',1800+750,true,false],
 ['avant la fenêtre',1800+734,false,false],
 ['début de fenêtre',1800+735,true,false],
 ['retour',1800+735,false,true]
] as const)test(`Cadence du Fend-Sel : ${label}`,async({page:p})=>{
 test.setTimeout(80000);
 const s=afterDefeat();s.t=t;
 if(covered)Object.assign(s.player,s.shelter);
 expect(warmth(s).covered).toBe(covered);
 const clock=new Date('2026-12-21T18:00:00Z');await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const tap=async(sel:string)=>{
  const box=await p.locator(sel).boundingBox();expect(box).not.toBeNull();
  await p.touchscreen.tap(box!.x+box!.width/2,box!.y+box!.height/2);
 };
 const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
 await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await waitInPlace(p,350);if(covered)await waitRefugeReady(p,true);
 if(shouldSpawn)await expect(p.locator('#notice')).toContainText('Le Fend-Sel se montre');
 await tap('#pause');
 const state=await read();
 expect(!!state.enemy).toBe(shouldSpawn);
 if(shouldSpawn){expect(state.enemyNight).toBe(2);expect(dist(state.player,state.enemy!)).toBeGreaterThan(9);}
 else expect(state.enemyNight).toBeUndefined();
});
test('un Fend-Sel réapparu peut être repoussé au toucher',async({page:p})=>{
 test.setTimeout(100000);
 const s=afterDefeat();s.t=1800+735;step(s,1/60,idle);expect(s.enemyNight).toBe(2);
 for(let i=0;i<2400&&dist(s.player,s.enemy!)>2.6;i++)step(s,1/60,idle);
 const e=s.enemy!;expect(dist(s.player,e)).toBeLessThan(2.7);
 s.player.a=Math.atan2(e.x-s.player.x,e.z-s.player.z);s.player.stamina=100;s.fight=0;
 const clock=new Date('2026-12-21T18:00:00Z');await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const tap=async(sel:string)=>{
  const box=await p.locator(sel).boundingBox();expect(box).not.toBeNull();
  await p.touchscreen.tap(box!.x+box!.width/2,box!.y+box!.height/2);
 };
 await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await waitInPlace(p,80);await waitFendReady(p,true);
 await tap('#attack');await expect(p.locator('#notice')).toContainText('Fend-Sel repoussé.');
 await tap('#pause');
 const stored=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
 expect(stored.enemy?.hp).toBe(19);expect(stored.enemyNight).toBe(2);
});
