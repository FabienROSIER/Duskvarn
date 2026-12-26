import {expect,test,type Page} from '@playwright/test';
import {newWorld,place,restore,serialize,warmth,type State} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
async function resume(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
async function pressFor(p:Page,keys:string[]){
  for(const key of keys)await p.keyboard.down(key);
  await p.waitForTimeout(875);
  for(const key of keys)await p.keyboard.up(key);
}
// Real simultaneous keys in simulation time, independent of CI round-trip latency.
async function diagonalFor(p:Page,keys:string[]){
  for(const key of keys)await p.keyboard.down(key);
  try{await p.clock.runFor(875);}
  finally{for(const key of keys)await p.keyboard.up(key);}
}
test('PC : ne traverse pas le montant tourné à 45° et peut longer la palissade',async({page},info)=>{
  test.setTimeout(50000);
  const a=Math.PI/4,s=newWorld(42),wall={x:s.spawn.x,z:s.spawn.z+2.2};
  s.bag.bois=3;s.bag.fibre=1;expect(place(s,'mur',wall,a).ok).toBe(true);
  const c=Math.cos(a),q=Math.sin(a);
  Object.assign(s.player,{x:wall.x+1.36*c-1.6*q,z:wall.z+1.36*q+1.6*c});
  const now=new Date('2026-12-26T08:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
  await resume(page,s);
  const canvas=page.locator('canvas');
  await expect.poll(async()=>{await waitInPlace(page,160);return canvas.getAttribute('data-mur');},{timeout:14000}).toBe('blender');
  await diagonalFor(page,['w','d']);
  await page.screenshot({path:info.outputPath('mur-tourne-45-pc.png')});
  await page.locator('#pause').click();
  const got=(await read(page)).player,dx=got.x-wall.x,dz=got.z-wall.z;
  expect(-dx*q+dz*c).toBeGreaterThan(.46);
  expect(-dx*q+dz*c).toBeLessThan(.69);
  await page.locator('#resume').click();
  await diagonalFor(page,['s','d']);
  await page.locator('#pause').click();
  const slid=(await read(page)).player;
  expect((slid.x-wall.x)*c+(slid.z-wall.z)*q).toBeGreaterThan(2.4);
});

test('refuge : pause sans socle visible, puis vrai pilier Blender et entrée accessible',async({browser},info)=>{
  test.setTimeout(55000);
  const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568},reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),s=newWorld(42),canvas=p.locator('canvas');
    s.t=655;Object.assign(s.player,{x:s.shelter.x+2.12,z:s.shelter.z+1.0,temp:67});
    await p.route('**/refuge-roche-*.glb',r=>r.abort());
    await resume(p,s);await expect(canvas).toHaveAttribute('data-refuge-roche','indisponible');
    await expect(p.locator('#pause-panel')).toBeVisible();await expect(p.locator('#resume')).toBeDisabled();
    const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key),before=await bytes();
    await pressFor(p,['w']);expect(await bytes()).toEqual(before);
    await p.unroute('**/refuge-roche-*.glb');await p.locator('#retry-lisiere').tap();
    await expect(canvas).toHaveAttribute('data-refuge-roche','blender',{timeout:14000});expect(await bytes()).toEqual(before);
    await p.locator('#resume').tap();await pressFor(p,['w']);
    await p.screenshot({path:info.outputPath('refuge-refus-pilier-portrait.png')});
    await p.locator('#pause').tap();const collision=await read(p);
    expect(collision.player.z-s.shelter.z).toBeGreaterThan(-.75);
    expect(collision.player.z-s.shelter.z).toBeLessThan(-.05);
    await p.locator('#resume').tap();
    await p.keyboard.down('a');
    try{await expect(p.locator('#vitals')).toContainText('À l’abri de la pluie',{timeout:3500});}
    finally{await p.keyboard.up('a');}
    await p.screenshot({path:info.outputPath('refuge-entree-portrait.png')});
    await p.locator('#pause').tap();expect(warmth(await read(p)).covered).toBe(true);
  }finally{await c.close();}
});
