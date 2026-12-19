import {expect,test} from '@playwright/test';
import {newWorld,reach,serialize} from '../src/world.ts';

test('le bouton près des fibres annonce et exécute la cueillette sans gêner le pouce',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}});
  try{
    const page=await ctx.newPage(),s=newWorld(42),key='duskvarn-v1-1';
    const fibre=s.nodes.find(n=>n.kind==='fibre')!;
    Object.assign(s.player,{x:fibre.x,z:fibre.z});
    expect(reach(s)?.id).toBe(fibre.id);
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await page.goto('/');await page.locator('#continue').tap();
    const action=page.locator('#gather'),label=action.locator('span'),stick=page.locator('#joystick');
    await expect(label).toHaveText('Cueillir');
    await expect(action).toHaveAccessibleName('Cueillir des fibres');
    const [a,j]=await Promise.all([action.boundingBox(),stick.boundingBox()]);
    expect(a!.height).toBeGreaterThanOrEqual(44);expect(a!.x).toBeGreaterThan(j!.x+j!.width);
    expect(await label.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    await page.screenshot({path:info.outputPath('cueillir-au-pouce.png')});
    await action.tap();
    expect((await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),key)).bag.fibre).toBeGreaterThan(0);
  }finally{await ctx.close();}
});
