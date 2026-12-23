import {test,expect} from '@playwright/test';
import {restore,serialize} from '../src/world.ts';
import {matinSansHache} from './cap-camp-fixture.ts';
import {bouche,marcher} from './premiere-nuit-fixture.ts';
const key='duskvarn-v1-1';
for(const [seed,tactile] of [[42,true],[233,false]] as const){
  test('au quai : voile ou canot sans hache ni stèle, carte inconnue et vraie reprise en mer '+seed,async({browser},info)=>{
    const ctx=await browser.newContext(tactile?{hasTouch:true,isMobile:true,viewport:{width:320,height:480},reducedMotion:'reduce'}:{viewport:{width:1280,height:720}});
    try{
      const s=matinSansHache(seed);
      marcher(s,bouche(s),.52);marcher(s,{x:s.shelter.x+10,z:s.shelter.z+12},1);
      marcher(s,{x:22,z:-9},1);marcher(s,s.chart.docks.home.land,1.3);
      const p=await ctx.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(String(e)));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem('test-new-route')){localStorage.setItem('test-new-route','1');localStorage.setItem(key,raw);}}, {key,raw:serialize(s)});
      await p.goto('/');
      const press=async(sel:string)=>{if(tactile)await p.locator(sel).tap();else await p.locator(sel).click();};
      await expect(p.locator('#continue')).toBeEnabled();await press('#continue');
      const gather=p.locator('#gather'),second=p.getByRole('button',{name:'Choisir la voile',exact:true});
      await expect(gather).toHaveAccessibleName('Embarquer vers l’autre rive');await expect(gather).toBeEnabled();
      await expect(second).toBeVisible();
      if(tactile){
        const box=(await second.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
        expect(await second.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
      }
      if(tactile)await second.tap();else {await second.focus();await p.keyboard.press('Space');}
      await expect(p.getByRole('dialog',{name:'Le toit ou le treuil'})).toBeVisible();
      await press('#cancel-choice');await press('#map-open');
      await press('#map-view');await expect(p.locator('#map-svg')).toHaveAttribute('data-view','archipelago');
      await expect(p.locator('#map-shoal')).toBeHidden();await press('#map-close');
      await p.screenshot({path:info.outputPath('01-voile-et-canot.png')});
      if(tactile)await gather.tap();else await p.keyboard.press('e');
      await expect(p.locator('#objective')).toContainText('En mer');
      await expect(second).toHaveCount(0);await press('#pause');
      const raw=await p.evaluate(k=>localStorage.getItem(k)!,key),r=restore(raw);
      expect(JSON.parse(raw).version).toBe(5);expect(r?.nav.mode).toBe('sailing');
      expect(r?.choice).toBeNull();expect(r?.axe).toBe(false);expect(r?.visits.ruins).toBe(false);
      await p.reload();await expect(p.locator('#continue')).toBeEnabled();await press('#continue');await expect(p.locator('#objective')).toContainText('En mer');
      await p.screenshot({path:info.outputPath('02-reprise-en-mer.png')});expect(errors).toEqual([]);
    }finally{await ctx.close();}
  });
}
