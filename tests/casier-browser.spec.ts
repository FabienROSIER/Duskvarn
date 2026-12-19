import {expect,test} from '@playwright/test';
import {canPlace,newWorld,restore,serialize} from '../src/world.ts';

test('le casier Blender garde le bois sur la rive après reprise tactile',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try {
    const p=await c.newPage(),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    const s=newWorld(42),key='duskvarn-v1-1';
    s.bag={bois:8,pierre:6,fibre:4,baies:1};
    const angle=Array.from({length:16},(_,i)=>(i-8)*Math.PI/8).find(a=>{
      const pos={x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)};
      return canPlace(s,'casier',pos).ok;
    });
    expect(angle).toBeDefined();s.player.a=angle!;
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    const asset='**/assets/casier*.glb*';
    let failedModel=false;
    await p.route(asset,route=>{failedModel=true;return route.abort();});
    await p.goto('/');await p.locator('#continue').tap();
    await p.locator('#build').tap();
    await p.locator('[data-build="casier"]').tap();
    await expect.poll(()=>failedModel).toBe(true);
    await expect(p.locator('#scene')).toHaveAttribute('data-casier-preview','secours');
    await expect(p.locator('#build-help')).toContainText('Garde jusqu’à 12');
    await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
    await p.locator('#place').tap();
    await p.locator('#craft').tap();
    await p.getByRole('button',{name:'Camp',exact:true}).tap();
    const card=p.locator('.camp-card').filter({hasText:'Casier de repli'});
    await card.getByRole('button',{name:'Déposer 1 bois',exact:true}).tap();
    await expect(card).toContainText('1 / 12 matériaux gardés');
    await expect(card).toContainText('Vide le casier');
    await expect.poll(async()=>[(await read()).bag.bois,(await read()).buildings[0].crate?.bois]).toEqual([4,1]);
    await p.screenshot({path:info.outputPath('casier-carnet.png')});
    await p.locator('#close-book').tap();
    await p.locator('#pause').tap();
    await expect(p.locator('#models-status')).toContainText('Casier · secours');
    await p.unroute(asset);
    await p.locator('#retry-models').tap();
    await expect(p.locator('#scene')).toHaveAttribute('data-casier','blender',{timeout:15_000});
    await p.reload();await p.locator('#continue').tap();
    await expect(p.locator('#scene')).toHaveAttribute('data-casier','blender',{timeout:15_000});
    await p.locator('#camera-right').tap();
    await p.locator('#camera-in').tap();
    await p.locator('#camera-in').tap();
    await p.screenshot({path:info.outputPath('casier-rivage.png')});
    await p.locator('#craft').tap();
    await p.getByRole('button',{name:'Camp',exact:true}).tap();
    await card.getByRole('button',{name:'Retirer 1 bois',exact:true}).tap();
    await expect(card).toContainText('0 / 12 matériaux gardés');
    await expect.poll(async()=>[(await read()).bag.bois,(await read()).buildings[0].crate]).toEqual([5,undefined]);
    expect(errors).toEqual([]);
  } finally {await c.close();}
});
