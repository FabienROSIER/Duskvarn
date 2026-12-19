import {newWorld,serialize} from '../src/world.ts';
import { expect,test,type Page,type CDPSession } from '@playwright/test';

const north=(p:Page)=>p.locator('#time .direction-mark');
async function boot(p:Page) {
  await p.goto('/');await p.locator('#seed').fill('42');await p.locator('#start').click();
  await expect(north(p)).toHaveAttribute('aria-label','en haut');
}
async function drag(c:CDPSession,x:number,y:number,dx:number,dy=0) {
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  for(let i=1;i<=5;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/5,y:y+dy*i/5,id:1}]});
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
test('portrait : glisser le décor fait pivoter la vue sans marcher ni récolter',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  const p=await ctx.newPage(),c=await ctx.newCDPSession(p);
  try{
    await boot(p);
    expect(await p.evaluate(()=>document.elementFromPoint(130,265)?.id)).toBe('scene');
    const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('duskvarn-v1-1')!));
    await drag(c,130,265,80);
    await p.screenshot({path:info.outputPath('apres-glisse.png')});
    await expect(north(p)).toHaveAttribute('aria-label','en haut à gauche',{timeout:2500});
    await p.locator('#map-open').tap();const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('duskvarn-v1-1')!));
    expect(saved.player.x).toBe(before.player.x);expect(saved.player.z).toBe(before.player.z);expect(saved.bag).toEqual(before.bag);
    await p.locator('#map-close').tap();
    await drag(c,130,265,3,2);await drag(c,130,265,15,62);
    await expect(north(p)).toHaveAttribute('aria-label','en haut à gauche');
    await p.locator('#camera-right').tap();
    await expect(north(p)).toHaveAttribute('aria-label','en haut');
  }finally{await ctx.close();}
});
test('bureau : le glisser droit tourne autour du joueur sans capturer le clic gauche',async({page},info)=>{
  await boot(page);await page.mouse.move(350,325);await page.mouse.down({button:'right'});
  await page.mouse.move(530,325,{steps:8});await page.mouse.up({button:'right'});
  await expect(north(page)).toHaveAttribute('aria-label','en haut à gauche',{timeout:2500});
  await page.mouse.move(350,325);await page.mouse.down();await page.mouse.move(530,325,{steps:6});await page.mouse.up();
  await expect(north(page)).toHaveAttribute('aria-label','en haut à gauche');
  await page.screenshot({path:info.outputPath('bureau.png')});
});

test('deux pouces : le manche garde la marche et le décor tourne indépendamment',async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await ctx.newPage(),c=await ctx.newCDPSession(p);
    await boot(p);
    const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('duskvarn-v1-1')!).player);
    const r=(await p.locator('#joystick').boundingBox())!;
    const stick={x:r.x+r.width/2,y:r.y+r.height/2-24,id:1};
    const finger={x:125,y:260,id:2};
    const touch=(type:'touchStart'|'touchMove'|'touchEnd',touchPoints:typeof stick[])=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
    await touch('touchStart',[stick]);await touch('touchStart',[stick,finger]);
    for(let i=1;i<=5;i++)await touch('touchMove',[stick,{...finger,x:finger.x+16*i}]);
    await expect(north(p)).toHaveAttribute('aria-label','en haut à gauche');
    await p.waitForTimeout(500);
    await touch('touchEnd',[]);
    await p.locator('#pause').tap();
    const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('duskvarn-v1-1')!).player);
    expect(after.x-before.x).toBeGreaterThan(.3);
    expect(after.z-before.z).toBeLessThan(-.3);
    await p.locator('#resume').tap();await p.locator('#build').tap();
    await drag(c,125,236,80);
    await expect(p.locator('#build-panel')).toBeVisible();
    await p.locator('#cancel-build').tap();
    await p.locator('#camera-right').tap();
    await expect(north(p)).toHaveAttribute('aria-label','en haut'); // the building swipe did not orbit
  }finally{await ctx.close();}
});

test('paysage mouvement réduit : regarder autour du canot ne touche pas à sa barre',async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await ctx.newPage(),c=await ctx.newCDPSession(p),s=newWorld(42);
    s.t=1470;s.dawn=true;s.axe=true;s.visits.ruins=true;Object.assign(s.player,s.chart.docks.home.land);
    await p.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
    await p.goto('/');await p.locator('#continue').tap();await p.locator('#gather').tap();
    const nav=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('duskvarn-v1-1')!).voyage.nav);
    const before=await nav();expect(before.mode).toBe('sailing');
    expect(await p.evaluate(()=>document.elementFromPoint(310,180)?.id)).toBe('scene');
    await drag(c,310,180,180);
    await expect(north(p)).toHaveAttribute('aria-label','en haut à gauche');
    await p.locator('#pause').tap();const after=await nav();
    expect(after.heading).toBeCloseTo(before.heading,7);expect(after.speed).toBeCloseTo(0,7);
    expect(after.x).toBeCloseTo(before.x,7);expect(after.z).toBeCloseTo(before.z,7);
  }finally{await ctx.close();}
});
