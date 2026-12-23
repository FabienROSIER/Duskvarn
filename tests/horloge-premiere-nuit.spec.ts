import {holdNativeTouch} from './native-touch-hold.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import { expect,test } from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import { newWorld,place,serialize,restore,homeColdRefuge,warmth } from '../src/world.ts';
import { hacheEtMateriaux,sousRoche,bouche,marcher,jusqua,avancer } from './premiere-nuit-fixture.ts';

const key='duskvarn-v1-1';
for(const height of [480,568])for(const kind of ['foyer','novice'] as const){
  test(`horloge de première nuit ${kind} 320×${height}`,async({browser},info)=>{
    test.setTimeout(80000);
    const c=await browser.newContext({viewport:{width:320,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try{
      const s=kind==='foyer'?hacheEtMateriaux():newWorld(42);
      sousRoche(s,.92);
      if(kind==='foyer'){
        expect(place(s,'feu',s.shelter,0).ok).toBe(true);
        jusqua(s,897.01);
        expect(warmth(s)).toEqual({covered:true,fire:true});
        expect(s.enemySeen).toBe(true);
      }else{
        jusqua(s,680.2);
        marcher(s,bouche(s,4.6),.42);
        while(s.player.temp>35&&s.t<705)avancer(s,1/60);
        expect(homeColdRefuge(s)).toEqual(s.shelter);
        expect([s.axe,s.buildings.length,s.dawn]).toEqual([false,0,false]);
      }
      const raw=serialize(s),p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
      p.on('pageerror',e=>errors.push(String(e)));
      const now=new Date('2026-12-20T08:00:00Z');
      await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
      await p.goto('/');await p.locator('#continue').tap();
      // Les gardes gèlent la scène durant un transport sain. Attendre la vraie
      // géométrie du refuge (et du foyer) avant les 190 ms historiques.
      await waitRefugeReady(p,true);
      if(kind==='foyer')await expect(p.locator('#scene')).toHaveAttribute('data-foyer',/^(?:blender|rivage)$/);
      await p.clock.runFor(190);
      await expect(p.locator('#pause-panel')).toBeHidden();
      const q=p.locator('#objective'),w=p.locator('#watch'),h=p.locator('#hint');
      const read=async()=>restore(await p.evaluate(key=>{dispatchEvent(new Event('pagehide'));return localStorage.getItem(key)!;},key))!;
      const checkpoints:unknown[]=[];
      async function mark(name:string,take=true){
        const r=await read(),ui=await p.evaluate(()=>{
          const objective=document.getElementById('objective')!,range=document.createRange(),b=objective.getBoundingClientRect();
          range.selectNodeContents(objective);const rs=[...range.getClientRects()];
          const hint=document.getElementById('hint')!,w=document.getElementById('watch')!,n=document.getElementById('notice')!;
          return {objective:objective.textContent,time:document.getElementById('time')!.textContent,hint:hint.textContent,
            arrow:hint.querySelectorAll('svg').length,w:w.hidden?null:w.textContent,wActive:w.getAttribute('aria-pressed'),
            notice:n.hidden?null:n.textContent,
            lines:rs.length,widths:rs.map(a=>a.width),boxWidth:b.width,contained:rs.every(a=>a.x>=b.x-.6&&a.right<=b.right+.6&&a.y>=b.y-.6&&a.bottom<=b.bottom+.6)};
        });
        expect(ui.lines).toBe(1);expect(ui.contained).toBe(true);
        checkpoints.push({name,ui,state:{t:r.t,player:r.player,axe:r.axe,dawn:r.dawn,buildings:r.buildings,protect:warmth(r),
          seen:r.seen,died:r.died,enemy:r.enemy?.phase}});
        if(take){
          const {data}=await input.send('Page.captureScreenshot',{format:'png'});
          await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
        }
        await writeFile(info.outputPath('preuves.json'),JSON.stringify({seed:s.seed,fixture:raw,checkpoints},null,2));
        return r;
      }
      await mark('01-nuit');
      await expect(q).toHaveText(/^Aube dans (?:\d+ min )?\d+ s$/, {timeout:1400});
      if(kind==='foyer'){
        await expect(w).toHaveText('Veiller près du feu');
        await expect(w).toBeVisible();await expect(w).toBeEnabled();
        await w.tap();await expect(w).toHaveAttribute('aria-pressed','true');
        await p.clock.runFor(810);
        await expect(p.locator('#notice')).toHaveText('Tu as tenu jusqu’à l’aube. La grève te rend le jour.');
        await expect(w).toBeHidden();
        await expect(q).toHaveText('Première aube · camp abrité');
        // Real transition write, before the observation's non-accelerated residual ticks.
        const halt=restore(await p.evaluate(key=>localStorage.getItem(key)!,key))!;
        expect(halt.t).toBeGreaterThanOrEqual(900);expect(halt.t).toBeLessThan(900.025);
        const after=await mark('02-aube');
        expect(after.dawn).toBe(true);expect(after.died).toBe(0);
        expect(after.buildings).toEqual(s.buildings);
      }else{
        await expect(h).toContainText('Froid : refuge sous roche');
        await expect(h.locator('svg')).toHaveCount(1);
        await expect(w).toBeHidden();
        const b=(await p.locator('#joystick').boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2;
        await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
        await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-33,id:1}]});
        await holdNativeTouch(()=>p.clock.runFor(850));
        await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await p.clock.runFor(150);
        await expect(p.locator('#vitals')).toContainText('À l’abri de la pluie');
        await expect(w).toBeHidden();
        expect(warmth(await mark('02-sous-roche'))).toEqual({covered:true,fire:false});
      }
      expect(errors).toEqual([]);
    }finally{await c.close();}
  });
}
