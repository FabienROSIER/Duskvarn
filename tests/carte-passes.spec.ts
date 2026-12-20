import {expect,test} from '@playwright/test';
import {newWorld,passagePreview,restore,serialize} from '../src/world.ts';

test('la carte montre les deux passes à quai, mais seulement celle à suivre en mer',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    const s=newWorld(42),key='duskvarn-v1-1';
    s.t=1550;s.axe=s.dawn=s.visits.ruins=true;
    Object.assign(s.player,s.chart.docks.home.land);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    await p.goto('/');await p.locator('#continue').tap();
    const open=async()=>{await p.locator('#map-open').tap();await p.locator('#map-view').tap();};
    await open();
    const route=p.locator('#map-svg .chart-route'),legend=p.locator('#map-legend');
    await expect(route).toHaveCount(2);
    const paths=await route.evaluateAll(lines=>lines.map(l=>l.getAttribute('d')));
    expect(new Set(paths).size).toBe(2);
    await expect(p.locator('.chart-route[data-passage="large"]')).toHaveAttribute('data-selected','true');
    await expect(p.locator('[data-repere="autre-cote"]')).toContainText('Côte inconnue');
    await expect(p.locator('#map-shoal')).toBeHidden();
    const meteo=passagePreview(await read());
    for(const k of ['large','chenal'] as const){
      const row=legend.locator('[data-passage="'+k+'"]');
      await expect(row).toContainText(Math.round(meteo[k].distance)+' m');
      await expect(row).toContainText('≈ −'+Math.round(meteo[k].cooling));
    }
    await expect(legend).toContainText('Chenal conseillé');
    const before=await read();
    await p.screenshot({path:info.outputPath('carte-passes-pluie.png')});
    expect(await read()).toMatchObject({t:before.t,passage:'large',shoalVisited:false});
    await p.locator('#map-close').tap();
    await p.locator('#sail-lee').tap();
    await open();
    await expect(p.locator('.chart-route[data-passage="chenal"]')).toHaveAttribute('data-selected','true');
    await p.locator('#map-close').tap();
    await p.locator('#gather').tap();
    await open();
    await expect(route).toHaveCount(1);
    await expect(route).toHaveAttribute('data-passage','chenal');
    await expect(legend).toContainText(/Prochaine balise|Mouillage/);
    await expect(legend).not.toContainText('conseillé');
    await p.screenshot({path:info.outputPath('carte-chenal-en-mer.png')});
    expect(await read()).toMatchObject({passage:'chenal',shoalVisited:false});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
