import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {dist,restore,serialize} from '../src/world.ts';
import {coldFixture,point,twoCamps,wallAt} from './reveil-camp-fixture.ts';

const key='duskvarn-v1-1';
for(const [seed,tactile] of [[42,true],[233,false]] as const){
  test('une chute près de la palissade ramène au toit sans emprisonner · '+seed,async({browser},info)=>{
    test.setTimeout(95_000); // Plusieurs séquences de rendu logiciel après reprise du carnet.
    const ctx=await browser.newContext(tactile?{hasTouch:true,isMobile:true,viewport:{width:320,height:480},reducedMotion:'reduce'}:{viewport:{width:1280,height:720}});
    try{
      const {s,first}=twoCamps(seed,true);
      expect(wallAt(s,first)).toBeTruthy();
      const p=await ctx.newPage(),input=await ctx.newCDPSession(p),errors:string[]=[];
      p.on('pageerror',e=>errors.push(String(e)));
      const t0=new Date('2026-12-21T07:00:00Z');
      await p.clock.install({time:t0});await p.clock.pauseAt(new Date(t0.getTime()+1000));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(coldFixture(s,.12))});
      await p.goto('/');
      const press=async(sel:string)=>{if(tactile)await p.locator(sel).tap();else await p.locator(sel).click();};
      const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
      await expect(p.locator('#continue')).toBeEnabled();await press('#continue');
      await p.clock.runFor(170);
      await press('#pause');
      const saved=await read();
      expect(saved.died).toBe(1);expect(saved.player.hp).toBeGreaterThanOrEqual(85);
      expect(saved.region).toBe('home');
      expect(wallAt(saved,saved.player),'le corps ne doit pas recouvrir une palissade').toBeUndefined();
      expect(dist(saved.player,first)).toBeLessThan(2.45);
      await p.reload();await expect(p.locator('#continue')).toBeEnabled();await press('#continue');
      await p.clock.runFor(100);
      await press('#pause');
      const reopened=await read();
      expect(point(reopened.player)).toEqual(point(saved.player));
      expect(reopened.buildings).toEqual(saved.buildings);
      await press('#resume');
      if(tactile){
        const {x,y,width,height}=(await p.locator('#joystick').boundingBox())!,mid={x:x+width/2,y:y+height/2};
        await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[mid]});
        await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:mid.x,y:mid.y+28}]});
        await holdNativeTouch(()=>p.clock.runFor(470));
        await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }else{
        await p.keyboard.down('ArrowDown');await p.clock.runFor(470);await p.keyboard.up('ArrowDown');
      }
      await p.clock.runFor(80);
      await p.screenshot({path:info.outputPath('sortie-du-toit.png')});
      await press('#pause');
      expect(dist((await read()).player,saved.player)).toBeGreaterThan(1.3);
      expect(errors).toEqual([]);
    }finally{await ctx.close();}
  });
}
