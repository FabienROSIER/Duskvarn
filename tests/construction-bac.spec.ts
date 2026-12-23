import {expect,test} from '@playwright/test';
import {canPlace,dist,newWorld,restore,serialize,step,useCable,worldCableRoute,worldCableStatus} from '../src/world.ts';

test('le vrai aperçu tactile débite le bac uniquement après une pose confirmée',async({browser},info)=>{
  test.setTimeout(50000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    const s=newWorld(42),key='duskvarn-v1-1';
    s.t=1030;s.dawn=true;s.axe=true;s.visits.ruins=true;s.shoalVisited=true;s.region='shoal';
    s.nav={version:1,dock:'shoal',mode:'moored'};
    s.bag.bois=3;s.bag.pierre=1;
    const r=worldCableRoute(s);
    Object.assign(s.player,r.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);
    Object.assign(s.player,r.receiver);expect(useCable(s,{kind:'dispatch',amount:4}).ok).toBe(true);
    for(let i=0;i<Math.ceil((r.downSeconds+.1)*60);i++)step(s,1/60,{x:0,z:0});
    const angle=Array.from({length:16},(_,i)=>(i-8)*Math.PI/8).find(a=>{
      const pos={x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)};
      return dist(pos,r.receiver)<=3.5&&canPlace(s,'feu',pos).ok;
    });
    expect(angle).toBeDefined();s.player.a=angle!;
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    await p.goto('/');await p.locator('#continue').tap();await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
    const status=p.locator('#build-placement-status');
    const passes=p.locator('#voyage-bar'), expand=p.locator('#voyage-expand');
    await expand.tap();
    await p.locator('#sail-lee').tap();
    await expand.tap();
    await expect(passes).toBeVisible();
    await p.locator('#build').tap();
    await expect(passes).toBeHidden();
    await expect(expand).toBeHidden();
    await expect(status).toContainText('dont 2 du bac');
    await expect(status).toHaveAttribute('data-valid','true');
    await p.screenshot({path:info.outputPath('bac-avant-pose-portrait.png')});
    await p.locator('#cancel-build').tap();
    await expect(passes).toBeVisible();
    await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    expect(worldCableStatus(await read()).auQuai).toBe(4);
    await p.locator('#build').tap();
    await p.locator('#place').tap();
    await expect(p.locator('#build-panel')).toBeHidden();
    await expect(passes).toBeVisible();
    await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    await expect.poll(async()=>{const v=await read();return [v.bag.bois,v.bag.pierre,worldCableStatus(v).auQuai,v.buildings.length];}).toEqual([0,0,2,1]);
    await p.reload();await p.locator('#continue').tap();
    expect(worldCableStatus(await read()).auQuai).toBe(2);
    await p.locator('#cable-collect').tap();
    await expect.poll(async()=>(await read()).bag.pierre).toBe(2);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('sans bac visible une construction alimentée par sa charge est refusée avant le débit puis réussit au retry',async({page})=>{
  test.setTimeout(55000);const s=newWorld(42),key='duskvarn-v1-1';s.t=1030;s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};s.bag.bois=3;s.bag.pierre=1;
  const r=worldCableRoute(s);Object.assign(s.player,r.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);Object.assign(s.player,r.receiver);expect(useCable(s,{kind:'dispatch',amount:4}).ok).toBe(true);
  for(let i=0;i<Math.ceil((r.downSeconds+.1)*60);i++)step(s,1/60,{x:0,z:0});
  const angle=Array.from({length:16},(_,i)=>(i-8)*Math.PI/8).find(a=>{const p={x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)};return dist(p,r.receiver)<=3.5&&canPlace(s,'feu',p).ok;});expect(angle).toBeDefined();s.player.a=angle!;
  let requests=0;await page.route(/bac-cable-.*\.glb/,r=>++requests===1?r.abort():r.continue());
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  await page.goto('/');await page.locator('#continue').click();await expect(page.locator('#scene')).toHaveAttribute('data-bac-cable','indisponible');
  await page.locator('#build').click();await expect(page.locator('#build-placement-status')).toHaveAttribute('data-valid','false');
  const place=page.locator('#place');await expect(place).toBeDisabled();await place.evaluate(el=>el.dispatchEvent(new Event('click',{bubbles:true})));
  expect((await read()).bag).toEqual(s.bag);expect(worldCableStatus(await read()).auQuai).toBe(4);expect((await read()).buildings).toEqual(s.buildings);
  await page.locator('#cancel-build').click();await page.locator('#pause').click();await page.locator('#retry-models').click();
  await expect(page.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await page.locator('#resume').click();
  await page.locator('#build').click();await expect(page.locator('#build-placement-status')).toHaveAttribute('data-valid','true');await place.click();
  await expect.poll(async()=>{const v=await read();return [v.bag.bois,v.bag.pierre,worldCableStatus(v).auQuai,v.buildings.length];}).toEqual([0,0,2,1]);
});
