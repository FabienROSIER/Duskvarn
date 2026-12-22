import {expect,test,type Browser} from '@playwright/test';
import {newWorld,restore,serialize} from '../src/world.ts';
import {snapshotCameraOverlays} from './camera-overlay-layout.ts';

const SAVE='duskvarn-v1-1';
function intersects(a:{x:number;y:number;width:number;height:number},b:typeof a){
  return a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
}

for(const [width,height] of [[640,360],[844,390]]){
  test(`paysage ${width}×${height} : deux rotations de vue permettent de garder puis poser le même plan`,async({browser},info)=>{
    test.setTimeout(80000);
    async function placeWall(browser:Browser,rotateView:boolean,replay?:[number,number]){
      const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      try{
        const p=await ctx.newPage(),c=await ctx.newCDPSession(p),s=newWorld(42);
        s.t=535;Object.assign(s.bag,{bois:12,pierre:8,fibre:4});
        await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
        await p.goto('/');await p.locator('#continue').tap();await p.locator('#build').tap();
        await p.locator('[data-build=mur]').tap();await p.locator('#snap').tap();
        await expect(p.locator('#snap')).toHaveText('Libre');
        await p.locator('#rotate').tap();
        const status=p.locator('#build-placement-status'),place=p.locator('#place');
        const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,SAVE))!;
        const hit=async(x:number,y:number)=>p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]);
        const cx=Math.round(width/2),cy=Math.round(height/2);
        const candidates:[number,number][] = replay?[replay]:[[cx-10,cy+10],[cx-28,cy-5],[cx+25,cy-2],[cx-10,cy+23],[cx+10,cy+17]];
        let point:[number,number]|undefined;
        for(const [x,y] of candidates){
          expect(await hit(x,y)).toBe('scene');
          await p.touchscreen.tap(x,y);
          if(await place.isEnabled()){point=[x,y];break;}
        }
        expect(point).toBeDefined();
        await expect(status).toHaveText('3 bois · 1 fibre · Pose possible');
        let stock=await read();expect(stock.buildings).toHaveLength(0);
        expect(stock.bag.bois).toBe(12);expect(stock.bag.fibre).toBe(4);

        if(rotateView){
          const left=p.getByRole('button',{name:'Tourner la caméra à gauche'});
          const right=p.getByRole('button',{name:'Tourner la caméra à droite'});
          const joystick=p.locator('#joystick'),panel=p.locator('#build-panel');
          for(const arrow of [left,right]){
            await expect(arrow).toBeVisible({timeout:3000});
            await expect(arrow).toBeInViewport({ratio:1});
            const r=(await arrow.boundingBox())!;
            expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);
            expect(intersects(r,(await joystick.boundingBox())!)).toBe(false);
            expect(intersects(r,(await panel.boundingBox())!)).toBe(false);
            // Capture the arrow and all rendered notices in the same DOM turn.
            const snapshot=await arrow.evaluate(snapshotCameraOverlays);
            expect(snapshot.arrow.width).toBeGreaterThanOrEqual(44);
            expect(snapshot.arrow.height).toBeGreaterThanOrEqual(44);
            for(const line of snapshot.overlays){
              expect(intersects(snapshot.arrow,line),`La flèche chevauche #${line.id}`).toBe(false);
            }
          }
          for(const id of ['#camera-in','#camera-out','#map-open'])await expect(p.locator(id)).toBeHidden();
          await expect(p.locator('canvas[data-rivage=blender]')).toBeVisible();
          const north=p.locator('#time .direction-mark');
          const start=await north.getAttribute('aria-label');
          await p.screenshot({path:info.outputPath('01-mur-avant-rotation.png')});
          await left.tap();await expect(north).not.toHaveAttribute('aria-label',start!);
          const first=await north.getAttribute('aria-label');
          await left.tap();await expect(north).not.toHaveAttribute('aria-label',first!);
          await expect(north).not.toHaveAttribute('aria-label',start!);
          const second=await north.getAttribute('aria-label');

          // Le vrai glisser sur le canevas doit rester inerte pendant la pose.
          const x=cx-130,y=cy-12;
          expect(await hit(x,y)).toBe('scene');
          await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
          for(let i=1;i<=5;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+24*i,y,id:1}]});
          await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          await expect(north).toHaveAttribute('aria-label',second!);
          await expect(p.locator('[data-build=mur]')).toHaveAttribute('aria-pressed','true');
          await expect(status).toHaveText('3 bois · 1 fibre · Pose possible');
          stock=await read();expect(stock.buildings).toHaveLength(0);
          expect(stock.bag.bois).toBe(12);expect(stock.bag.fibre).toBe(4);
          await p.screenshot({path:info.outputPath('02-mur-apres-deux-rotations.png')});
        }

        await expect(place).toBeInViewport({ratio:1});
        await place.tap();
        await expect(p.locator('#build-panel')).toBeHidden();
        const after=await read();
        expect(after.buildings).toHaveLength(1);
        expect(after.buildings[0]).toMatchObject({kind:'mur',a:Math.PI/4});
        expect(after.bag.bois).toBe(9);expect(after.bag.fibre).toBe(3);expect(after.bag.pierre).toBe(8);
        if(rotateView)await p.screenshot({path:info.outputPath('03-mur-pose.png')});
        return {point:point!,placed:after.buildings[0]};
      }finally{await ctx.close();}
    }
    const rotated=await placeWall(browser,true);
    const fixed=await placeWall(browser,false,rotated.point);
    expect(rotated.placed).toEqual(fixed.placed);
  });
}
