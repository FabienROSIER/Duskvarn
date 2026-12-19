import {expect,test} from '@playwright/test';
import {newWorld,place,restore,serialize} from '../src/world.ts';

test('la prévisualisation tactile explique pourquoi le dernier accès à la cale ne peut pas être bloqué',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}});
  try{
    const p=await ctx.newPage(),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    const s=newWorld(0);
    s.t=1520;s.dawn=s.axe=s.visits.ruins=true;s.choice='toit';
    Object.assign(s.player,{x:51.04,z:3.22});
    Object.assign(s.bag,{bois:60,pierre:60,fibre:60});
    for(const [kind,x,z,a] of [
      ['etabli',55,4,0],['etabli',55,2,0],['etabli',56,6,Math.PI/2],['scierie',56,1,0],
    ] as const)expect(place(s,kind,{x,z},a).ok).toBe(true);
    Object.assign(s.player,{x:50.2,z:4,a:Math.PI/2});
    const key='duskvarn-v1-1';
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    await p.locator('#build').tap();await p.locator('[data-build=etabli]').tap();
    await expect(p.locator('#build-placement-status')).toHaveText('Laisse un passage libre à la cale.');
    await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','false');
    await expect(p.locator('#place')).toBeInViewport({ratio:1});
    await p.screenshot({path:info.outputPath('cale-portrait.png')});
    await p.locator('#place').tap();
    await expect(p.locator('#notice')).toHaveText('Laisse un passage libre à la cale.');
    const save=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    expect(save.buildings).toEqual(s.buildings);expect(save.bag).toEqual(s.bag);
    await p.locator('#cancel-build').tap();
    expect(errors).toEqual([]);
  }finally{await ctx.close();}
});
