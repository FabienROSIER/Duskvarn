import {expect,test} from '@playwright/test';
import {canPlace,dist,newWorld,place,restore,serialize,transferCrate} from '../src/world.ts';

test('le casier finance la pose seulement après accord, et annuler réinitialise cet accord',async({browser},info)=>{
  test.setTimeout(50000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    const s=newWorld(42),key='duskvarn-v1-1';
    s.bag={bois:12,pierre:8,fibre:4,baies:0};
    const front=(a:number)=>({x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)});
    const angles=Array.from({length:16},(_,i)=>(i-8)*Math.PI/8);
    const first=angles.find(a=>dist(s.player,front(a))<=3.5&&canPlace(s,'casier',front(a),a).ok);
    expect(first).toBeDefined();
    expect(place(s,'casier',front(first!),first!).ok).toBe(true);
    const site=s.buildings[0];
    const second=angles.find(a=>dist(site,front(a))<=3.5&&canPlace(s,'feu',front(a),0).ok);
    expect(second).toBeDefined();s.player.a=second!;
    for(const k of ['bois','pierre'] as const)for(let i=0;i<4;i++)expect(transferCrate(s,site.id,k,'deposit').ok).toBe(true);
    s.bag.bois=1;s.bag.pierre=0;
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    await p.goto('/');await p.locator('#continue').tap();
    const status=p.locator('#build-placement-status'),use=p.locator('#use-build-crate');
    await p.locator('#build').tap();
    await expect(use).toHaveAttribute('aria-pressed','false');
    await expect(status).toHaveAttribute('data-valid','false');
    await p.locator('#place').tap();
    await expect(p.locator('#build-panel')).toBeVisible();
    await use.tap();
    await expect(status).toHaveAttribute('data-valid','true');
    await expect(status).toContainText('casier : 2 bois · 3 pierre');
    await expect(p.locator('#notice')).toBeHidden();
    await p.screenshot({path:info.outputPath('casier-appoint-portrait.png')});
    await p.locator('#cancel-build').tap();
    expect((await read()).buildings[0].crate).toEqual({bois:4,pierre:4,fibre:0});
    await p.locator('#build').tap();
    await expect(use).toHaveAttribute('aria-pressed','false');
    await use.tap();
    await p.locator('#place').tap();
    await expect(p.locator('#build-panel')).toBeHidden();
    await expect.poll(async()=>{const v=await read();return [v.bag.bois,v.bag.pierre,v.buildings[0].crate,v.buildings.at(-1)?.kind];}).toEqual([0,0,{bois:2,pierre:1,fibre:0},'feu']);
    await p.reload();await p.locator('#continue').tap();
    expect((await read()).buildings[0].crate).toEqual({bois:2,pierre:1,fibre:0});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
