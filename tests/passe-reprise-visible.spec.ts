import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {restore,worldCableStatus} from '../src/world.ts';

// Carnet obtenu par le vrai déplacement à la cale avec un foyer construit, en vraie pluie.
const raw=readFileSync(new URL('./fixtures/passe-quai-pluie-233.v5.json',import.meta.url),'utf8');
const key='duskvarn-v1-1';
for(const config of [
  {viewport:{width:320,height:480},tactile:true,final:'Chenal'},
  {viewport:{width:844,height:390},tactile:true,final:'Large'},
  {viewport:{width:1280,height:720},tactile:false,final:'Chenal'},
] as const){
  const {viewport,tactile,final}=config;
  test(`passe visible à la reprise sans ouvrir la comparaison · ${viewport.width}×${viewport.height}`,async({browser},info)=>{
    const c=await browser.newContext({viewport,hasTouch:tactile,isMobile:tactile,reducedMotion:'reduce'});
    const errors:string[]=[];
    try{
      const boot=async()=>{
        const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));
        const clock=new Date('2026-12-21T11:00:00Z');
        await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
        await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
        await p.goto('/');
        const readRaw=()=>p.evaluate(k=>localStorage.getItem(k)!,key);
        const introRaw=await readRaw();
        const run=(ms:number)=>p.clock.runFor(ms);
        const press=async(sel:string)=>{
          const button=p.locator(sel);
          if(tactile){
            const b=(await button.boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2;
            expect(await p.evaluate(({x,y,sel})=>!!document.elementFromPoint(x,y)?.closest(sel),{x,y,sel}),sel+' au toucher').toBe(true);
            await p.touchscreen.tap(x,y);
          }else{await button.focus();await p.keyboard.press('Enter');}
          await run(164);
        };
        await expect(p.locator('#continue')).toBeEnabled();await press('#continue');await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
        const state=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
        return {p,press,run,state,introRaw,readRaw};
      };
      let x=await boot();
      const summary=()=>x.p.locator('#voyage-expand');
      async function confirmCollapsed(route:'Large'|'Chenal'){
        await expect(summary()).toBeVisible();
        await expect.soft(summary()).toHaveText('Passe · '+route,{timeout:1000});
        await expect.soft(summary()).toHaveAccessibleName('Passe · '+route+' sélectionné · comparer les passes',{timeout:1000});
        await expect(summary()).toHaveAttribute('aria-expanded','false');
        await expect(x.p.locator('#voyage-bar')).toBeHidden();
        const r=(await summary().boundingBox())!;
        expect(r.height).toBeGreaterThanOrEqual(44);expect(r.width).toBeGreaterThanOrEqual(44);
        await expect(summary()).toBeInViewport({ratio:1});
        for(const sel of ['#gather','#cable-panel','#cable-collect','.cameras','.readouts','.quest-panel','#pause']){
          const q=await x.p.locator(sel).boundingBox();expect(q,sel).not.toBeNull();
          expect(r.x>=q!.x+q!.width||q!.x>=r.x+r.width||r.y>=q!.y+q!.height||q!.y>=r.y+r.height,sel+' ne doit pas recouvrir le choix').toBe(true);
        }
        await expect(x.p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
      }
      async function pick(route:'Large'|'Chenal'){
        await x.press('#voyage-expand');
        await expect(x.p.locator('#voyage-info')).toContainText('Pluie forte · chenal conseillé');
        await expect(x.p.locator('#sail-wide-cold')).toHaveText('60 m · ≈ −39');
        await expect(x.p.locator('#sail-lee-cold')).toHaveText('79 m · ≈ −30');
        if(tactile){await x.press(route==='Large'?'#sail-wide':'#sail-lee');}
        else{
          if(route==='Chenal')await x.p.keyboard.press('Tab');
          await expect(x.p.locator(route==='Large'?'#sail-wide':'#sail-lee')).toBeFocused();
          await x.p.keyboard.press('Enter');await x.run(164);
          await expect(summary()).toBeFocused();
        }
        expect((await x.state()).passage).toBe(route==='Large'?'large':'chenal');
        expect((await x.state()).nav.mode).toBe('moored');
        await confirmCollapsed(route);
      }
      await confirmCollapsed('Large');
      await pick('Chenal');await pick('Large');
      if(final==='Chenal')await pick('Chenal');
      await x.press('#pause');await expect(x.p.locator('#pause-panel')).toBeVisible();
      const before=await x.readRaw();await x.p.close();x=await boot();
      expect(x.introRaw).toBe(before);
      await confirmCollapsed(final);
      await x.p.screenshot({path:info.outputPath('reprise-au-quai.png')});
      if(tactile)await x.press('#gather');else{await x.p.keyboard.press('e');await x.run(164);}
      await expect(x.p.locator('#voyage-info')).toHaveText(new RegExp('^'+final+' ·'));
      await expect(x.p.locator('#route-picks')).toBeHidden();
      await expect(x.p.locator('#gather')).toHaveAccessibleName('Revenir au quai');
      if(tactile)await x.press('#gather');else{await x.p.keyboard.press('e');await x.run(164);}
      expect((await x.state()).nav.mode).toBe('moored');await confirmCollapsed(final);
      expect(worldCableStatus(await x.state()).auQuai).toBe(1);
      await x.press('#cable-collect');
      const sack=await x.state();expect(sack.bag.pierre).toBe(1);expect(sack.cable?.phase).toBe('retour');
      expect(sack.passage).toBe(final==='Large'?'large':'chenal');expect(errors).toEqual([]);
    }finally{await c.close();}
  });
}
