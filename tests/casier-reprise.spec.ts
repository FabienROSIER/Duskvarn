import {expect,test} from '@playwright/test';
import {canPlace,newWorld,place,restore,serialize} from '../src/world.ts';

test('le casier rend un stock mélangé en un geste tactile',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try {
    const p=await c.newPage(),errors:string[]=[];
    p.on('pageerror',error=>errors.push(error.message));
    const s=newWorld(42),key='duskvarn-v1-1';
    s.bag={bois:3,pierre:6,fibre:4,baies:1};
    const pos=Array.from({length:16},(_,i)=>i*Math.PI/8).map(a=>({
      x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)
    })).find(point=>canPlace(s,'casier',point).ok);
    expect(pos).toBeDefined();
    expect(place(s,'casier',pos!,0).ok).toBe(true);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    const book=async()=>{
      await p.locator('#craft').tap();
      await p.getByRole('button',{name:'Camp',exact:true}).tap();
      return p.locator('.camp-card').filter({hasText:'Casier de repli'});
    };
    await p.goto('/');await p.locator('#continue').tap();
    let card=await book();
    for(const k of ['pierre','pierre','fibre'])await card.getByRole('button',{name:'Déposer 1 '+k,exact:true}).tap();
    await expect.poll(async()=>(await read()).buildings[0].crate).toEqual({bois:0,pierre:2,fibre:1});
    await p.reload();await p.locator('#continue').tap();card=await book();
    const all=card.getByRole('button',{name:'Tout récupérer · 3',exact:true});
    await expect(all).toBeInViewport();
    await p.screenshot({path:info.outputPath('casier-stock-tactile.png')});
    await all.tap();
    await expect(card).toContainText('0 / 12 matériaux gardés');
    await expect(all).toHaveCount(0);
    await expect(card.getByRole('button',{name:'Déposer 1 pierre',exact:true})).toBeFocused();
    await card.locator('summary').filter({hasText:'Démontage'}).tap();
    await expect(card.getByRole('button',{name:'Démonter'})).toBeVisible();
    await expect.poll(async()=>[(await read()).bag,(await read()).buildings[0].crate??null]).toEqual([s.bag,null]);
    await p.reload();await p.locator('#continue').tap();card=await book();
    await expect(card).toContainText('0 / 12 matériaux gardés');
    expect(errors).toEqual([]);
  } finally {await c.close();}
});
