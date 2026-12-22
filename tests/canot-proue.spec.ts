import {expect,test} from '@playwright/test';
import {act,atSea,boatPose,newWorld,restore,serialize,step} from '../src/world.ts';
const key='duskvarn-v1-1';
function afloat(t:number){
  const s=newWorld(42);s.t=t;s.axe=true;s.dawn=true;s.visits.ruins=true;s.choice='treuil';s.cargo='pris';
  Object.assign(s.player,s.chart.docks.home.land);act(s);
  for(let i=0;i<240;i++)step(s,1/60,{x:0,z:0},false,{steer:0,throttle:1});
  for(let i=0;i<250;i++)step(s,1/60,{x:0,z:0},false,{steer:0,throttle:0});
  expect(atSea(s)).toBe(true);return s;
}
for(const [width,height,t] of [[320,480,1120],[320,480,1610],[844,390,1120]] as const){
  test(`proue réelle ${width}×${height} t=${t} : pose à vue, virage et reprise`,async({browser},info)=>{
    test.setTimeout(110000);
    const witnesses=process.env.DUSK_CANOT_TEMOIN?['temoin','candidat']:['candidat'];
    for(const mode of witnesses){
      const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      try{
        const page=await ctx.newPage(),input=await ctx.newCDPSession(page),s=afloat(t),issues:string[]=[];
        page.on('pageerror',e=>issues.push(e.message));
        if(mode==='temoin')await page.route('**/canot-*.glb',r=>r.fulfill({path:process.env.DUSK_CANOT_TEMOIN!,contentType:'model/gltf-binary'}));
        await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
        await page.goto('/');await page.locator('#continue').tap();
        await expect(page.locator('canvas')).toHaveAttribute('data-canot','blender',{timeout:14000});
        await expect(page.locator('canvas')).toHaveAttribute('data-hero','blender');
        await page.screenshot({path:info.outputPath(mode+'-avant.png')});
        const read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
        const box=(await page.locator('#joystick').boundingBox())!;
        async function touch(dx:number,dy:number,ms:number){
          const x=box.x+box.width/2,y=box.y+box.height/2;
          await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
          await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});
          await page.waitForTimeout(ms);await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        }
        await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();const before=boatPose(await read());await page.locator('#resume').tap();
        await touch(28,0,1800);
        await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();const rotated=boatPose(await read());await page.locator('#resume').tap();
        expect(Math.abs(Math.atan2(Math.sin(rotated.heading-before.heading),Math.cos(rotated.heading-before.heading)))).toBeGreaterThan(.3);
        await page.screenshot({path:info.outputPath(mode+'-rotation.png')});
        await touch(0,-29,1500);await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();const after=await read(),pos=boatPose(after);
        expect((pos.x-rotated.x)*Math.sin(rotated.heading)+(pos.z-rotated.z)*Math.cos(rotated.heading)).toBeGreaterThan(.20);
        const bytes=serialize(after);await page.reload();await expect(page.locator('#continue')).toBeVisible();expect(serialize(await read())).toBe(bytes);await page.locator('#continue').tap();
        await expect(page.locator('canvas')).toHaveAttribute('data-canot','blender',{timeout:14000});
        expect(atSea(restore(bytes)!)).toBe(true);
        expect(issues).toEqual([]);
      }finally{await ctx.close();}
    }
  });
}
