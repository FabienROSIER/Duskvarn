import {expect,test,type BrowserContext,type Page} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';

const SAVE='duskvarn-v1-1';
const read=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)!),SAVE);
async function pauseAndRead(p:Page){
  await p.locator('#pause').tap();
  return read(p);
}
async function resume(p:Page){
  await p.locator('#resume').tap();
}
async function stick(p:Page,c:BrowserContext){
  const cdp=await c.newCDPSession(p);
  const b=(await p.locator('#joystick').boundingBox())!;
  const radius=Math.max(22,Math.min(b.width,b.height)*.34);
  async function pulse(dx:number,dz:number,ms:number){
    await cdp.send('Input.dispatchTouchEvent',{
      type:'touchStart',touchPoints:[{x:b.x+b.width/2+dx,y:b.y+b.height/2+dz,id:1}],
    });
    const knob=await p.locator('#knob').evaluate(el=>({x:new DOMMatrixReadOnly(getComputedStyle(el).transform).m41,z:new DOMMatrixReadOnly(getComputedStyle(el).transform).m42}));
    await p.waitForTimeout(ms);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    return knob;
  }
  return {pulse,radius};
}

test('le pouce à +3 px ne marche plus ; la diagonale maximale reste pleine',async({browser})=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try {
    const p=await c.newPage();
    await p.goto('/');await p.locator('#seed').fill('42');await p.locator('#start').tap();
    const {pulse,radius}=await stick(p,c);
    const before=await pauseAndRead(p);await resume(p);

    await pulse(3,0,1900);
    const neutral=await pauseAndRead(p);
    expect(neutral.player.x).toBeCloseTo(before.player.x,7);
    expect(neutral.player.z).toBeCloseTo(before.player.z,7);
    expect(neutral.t).toBeGreaterThan(before.t); // la neutralité n’est pas due à un jeu bloqué
    await resume(p);

    const fine=await pulse(10,0,950);
    const afterFine=await pauseAndRead(p);
    expect(afterFine.player.x-before.player.x).toBeGreaterThan(.6);
    expect(afterFine.player.z).toBeCloseTo(before.player.z,7);
    expect(fine.x).toBeGreaterThan(0);
    expect(fine.x).toBeLessThan(10);
    await resume(p);

    // Stay on the near side of the known seed's wood pile, in a clear diagonal.
    const full=await pulse(-22,-22,630);
    expect(Math.hypot(full.x,full.z)).toBeCloseTo(radius,3);
    expect(full.x).toBeCloseTo(full.z,3);
    const moved=await pauseAndRead(p);
    const dx=moved.player.x-afterFine.player.x,dz=moved.player.z-afterFine.player.z;
    expect(dx).toBeLessThan(-1);
    expect(dx).toBeCloseTo(dz,6);
    await resume(p);

    await p.waitForTimeout(500);
    const released=await pauseAndRead(p);
    expect(released.player.x).toBeCloseTo(moved.player.x,7);
    expect(released.player.z).toBeCloseTo(moved.player.z,7);
    await resume(p);
    await p.keyboard.down('w');await p.waitForTimeout(460);await p.keyboard.up('w');
    const keyboard=await pauseAndRead(p);
    expect(keyboard.player.z-released.player.z).toBeLessThan(-.8);
    expect(keyboard.player.x).toBeCloseTo(released.player.x,7);
  } finally {await c.close();}
});

test('en canot, le pouce au repos ne tourne pas et une petite correction reste possible',async({browser})=>{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try {
    const p=await c.newPage(),s=newWorld(42);
    s.t=1470;s.dawn=true;s.axe=true;s.visits.ruins=true;
    Object.assign(s.player,s.chart.docks.home.land);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();await p.locator('#gather').tap();
    const {pulse}=await stick(p,c);
    const launched=await pauseAndRead(p);
    expect(launched.voyage.nav.mode).toBe('sailing');
    await resume(p);

    await pulse(3,0,1250);
    const neutral=await pauseAndRead(p);
    expect(neutral.voyage.nav.heading).toBeCloseTo(launched.voyage.nav.heading,7);
    await resume(p);
    await pulse(6,0,1150);
    const turned=await pauseAndRead(p);
    const turn=turned.voyage.nav.heading-neutral.voyage.nav.heading;
    expect(turn).toBeLessThan(-.07);
    expect(turn).toBeGreaterThan(-.45);
    expect(turned.player.x).toBeCloseTo(launched.player.x,7);
    expect(turned.player.z).toBeCloseTo(launched.player.z,7);
    expect(turned.voyage.nav.speed).toBe(0);
  } finally {await c.close();}
});
