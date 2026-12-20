import {expect,test} from '@playwright/test';
import {canPlace,newWorld,restore,serialize} from '../src/world.ts';

for(const [width,height,startX,endX,y] of [[320,568,125,205,236],[844,390,310,490,177]]){
  test(`construction tactile ${width}×${height} : un balayage ne déplace ni la caméra ni le foyer visé`,async({browser},info)=>{
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try{
      const p=await ctx.newPage(),c=await ctx.newCDPSession(p),s=newWorld(42),key='duskvarn-v1-1';
      s.bag.bois=3;s.bag.pierre=3;
      const front=(a:number)=>({x:Math.round(s.player.x+Math.sin(a)*2.8),z:Math.round(s.player.z+Math.cos(a)*2.8)});
      s.player.a=[Math.PI,0,Math.PI/2,-Math.PI/2].find(a=>canPlace(s,'feu',front(a),0).ok)!;
      const expected=front(s.player.a);
      expect(Number.isFinite(expected.x)).toBe(true);
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
      await p.goto('/');await p.locator('#continue').tap();
      await p.locator('#build').tap();
      const status=p.locator('#build-placement-status'),place=p.locator('#place');
      await expect(status).toContainText('Pose possible');
      await expect(place).toBeInViewport({ratio:1});
      await expect(p.locator('canvas[data-rivage="blender"]')).toBeVisible();
      const north=await p.locator('#time .direction-mark').getAttribute('aria-label');
      await p.screenshot({path:info.outputPath('01-cible-avant-geste.png')});
      expect(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x:startX,y})).toBe('scene');
      await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:startX,y,id:1}]});
      for(let i=1;i<=5;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:startX+(endX-startX)*i/5,y,id:1}]});
      await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await expect(p.locator('#time .direction-mark')).toHaveAttribute('aria-label',north!);
      await p.screenshot({path:info.outputPath('02-cible-apres-geste.png')});
      await expect(status).toContainText('Pose possible');
      await expect(place).toBeEnabled();
      await place.tap();
      const actual=restore(await p.evaluate(key=>localStorage.getItem(key)!,key))!;
      expect(actual.buildings).toHaveLength(1);
      expect(actual.buildings[0]).toMatchObject({kind:'feu',...expected});
      expect(actual.bag.bois).toBe(0);
      expect(actual.bag.pierre).toBe(0);
    }finally{await ctx.close();}
  });
}
