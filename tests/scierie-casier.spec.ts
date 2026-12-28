import {expect,test} from '@playwright/test';
import {newWorld,restore,serialize,step} from '../src/world.ts';

test('le débit tactile prend seulement le bois manquant au casier du camp, puis livre une fois',async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    let p=await c.newPage();
    const key='duskvarn-v1-1',s=newWorld(42);
    s.axe=s.dawn=s.visits.ruins=s.shoalVisited=true;s.t=1010;
    s.bag.bois=1;
    s.buildings.push(
      {id:'pose-1',kind:'scierie',x:s.spawn.x+1,z:s.spawn.z+1,a:0},
      {id:'pose-2',kind:'casier',x:s.spawn.x-1,z:s.spawn.z+1,a:0,crate:{bois:4,pierre:2,fibre:1}}
    );
    s.serial=2;
    const run=async(raw:string)=>{
      await p.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw});
      await p.goto('/');await p.locator('#continue').tap();
    };
    const camp=async()=>{
      await p.locator('#craft').tap();
      await p.getByRole('button',{name:'Camp',exact:true}).tap();
    };
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    await run(serialize(s));await camp();
    await p.locator('[data-sawmill-source=pose-1]').selectOption('pose-2');const debit=p.locator('[data-sawmill-preview=pose-1]');
    await expect(debit).toBeEnabled();
    await debit.scrollIntoViewIfNeeded();await expect(debit).toBeInViewport({ratio:1});
    await p.screenshot({path:info.outputPath('debit-depuis-casier-320.png')});
    await debit.tap();await p.locator('[data-sawmill-confirm=pose-1]').tap();
    await expect(p.locator('#book-note')).toContainText('2 bois pris dans le casier');
    const running=await read();
    expect(running.bag.bois).toBe(0);
    expect(running.buildings[1].crate).toEqual({bois:2,pierre:2,fibre:1});
    const version=JSON.parse(serialize(running)).version;
    expect(version).toBe(JSON.parse(serialize(s)).version);
    for(let i=0;i<180;i++)step(running,.25,{x:0,z:0});
    await p.close();p=await c.newPage();
    await run(serialize(running));await camp();
    await p.getByRole('button',{name:'Débit · Récupérer ×3'}).tap();
    const after=await read();
    expect(after.atelier?.planche).toBe(3);
    expect(after.buildings[0].batch).toBeUndefined();
    expect(after.buildings[1].crate).toEqual({bois:2,pierre:2,fibre:1});
    await expect(p.getByRole('button',{name:'Débit · Récupérer ×3'})).toHaveCount(0);
  }finally{await c.close();}
});
