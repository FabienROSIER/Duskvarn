import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {dist,newWorld,restore,serialize,warmth} from '../src/world.ts';

for(const scenario of ['foyer-d’abord','toit-d’abord','sec','roche'] as const){
  test('la notice de pose décrit le vrai foyer : '+scenario,async({browser},info)=>{
    const c=await browser.newContext({viewport:scenario==='toit-d’abord'?{width:844,height:390}:{width:320,height:568},hasTouch:true,isMobile:true});
    try{
      const p=await c.newPage(),input=await c.newCDPSession(p);
      const s=newWorld(233),natural=scenario==='roche',region=natural?'home':'shoal';
      Object.assign(s,{t:scenario==='sec'?950:1550,axe:true,dawn:true,shoalVisited:true,region,nav:{version:1,dock:region,mode:'moored'}});
      s.visits.ruins=true;s.bag={bois:7,pierre:3,fibre:3,baies:0};
      Object.assign(s.player,natural?
        {x:s.shelter.x-3,z:s.shelter.z-2.2,a:Math.PI/4,temp:44}:
        {x:s.shoal.plateau.x-3,z:s.shoal.plateau.z-2.2,a:Math.PI*1.5,temp:44});
      const key='duskvarn-v1-1',base=new Date('2026-12-20T05:30:00Z');
      await p.clock.install({time:base});await p.clock.pauseAt(new Date(base.getTime()+1000));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
      await p.goto('/');
      const tap=async(sel:string,dx=0,dur=0)=>{
        const b=(await p.locator(sel).boundingBox())!;
        await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2+dx,y:b.y+b.height/2}]});
        if(dur)await p.clock.runFor(dur);
        await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(130);
      };
      const save=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
      const photo=async(name:string)=>{
        const {data}=await input.send('Page.captureScreenshot',{format:'png'});
        await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
      };
      const build=async(kind:string)=>{
        await tap('#build');
        const selector='[data-build="'+kind+'"]',card=p.locator(selector);
        // The grouped catalogue can put the real card below its scroll clip.
        // Scroll to the visible card before the genuine CDP touch, never tap a hidden centre.
        await card.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));await p.clock.runFor(130);
        await expect(card).toBeInViewport({ratio:1});
        const b=(await card.boundingBox())!,point={x:b.x+b.width/2,y:b.y+b.height/2};
        expect(await card.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),point),'vrai plan visible au point de toucher').toBe(true);
        await tap(selector);await expect(card).toHaveAttribute('aria-pressed','true');
        await expect(p.locator('#build-selected-name')).toHaveText(kind==='feu'?'Foyer':'Toit');
        await expect(p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
        await tap('#place');await expect(p.locator('#build-panel')).toBeHidden();
      };
      const scene=p.locator('#scene'),notice=p.locator('#notice');
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');if(natural)await waitRefugeReady(p,true);
      if(scenario==='toit-d’abord'){
        await build('toit');await expect(scene).toHaveAttribute('data-foyer-flamme','aucune');
        expect(warmth(await save())).toEqual({covered:true,fire:false});
      }
      await build('feu');await photo('01-pose-foyer');
      if(scenario==='foyer-d’abord'){
        await expect(scene).toHaveAttribute('data-foyer-flamme','eteinte');
        await expect(p.locator('#sheltered')).toHaveText('Sous le vent');
        const laid=await save();
        expect(warmth(laid)).toEqual({covered:false,fire:false});expect(laid.bag).toEqual({bois:4,pierre:0,fibre:3,baies:0});
        await expect(notice).toContainText('Sous la pluie, abrite-le sous un toit',{timeout:2400});
        await build('toit');await expect(scene).toHaveAttribute('data-foyer-flamme','allumee');
        expect(warmth(await save())).toEqual({covered:true,fire:true});
        await photo('02-apres-toit');
      }else{
        await expect(notice).toHaveText('Le foyer est allumé.');
        await expect(scene).toHaveAttribute('data-foyer-flamme','allumee');
        const laid=await save();
        expect(warmth(laid)).toEqual({covered:scenario==='toit-d’abord',fire:true});
        expect(laid.bag).toEqual(scenario==='toit-d’abord'?{bois:0,pierre:0,fibre:0,baies:0}:{bois:4,pierre:0,fibre:3,baies:0});
        if(scenario==='sec'){
          await tap('#joystick',29,1000);await tap('#pause');
          const away=await save();expect(dist(away.player,away.buildings[0])).toBeGreaterThan(5.4);
          expect(warmth(away).fire).toBe(false);await tap('#resume');
          await expect(scene).toHaveAttribute('data-foyer-flamme','allumee');
          await photo('02-allume-hors-rayon');
        }
      }
    }finally{await c.close();}
  });
}
