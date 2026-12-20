import { expect,test } from '@playwright/test';
import { newWorld,serialize,restore } from '../src/world.ts';

test('le carnet permet de préparer une traversée avec les vrais stocks des deux rives',async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    let p=await c.newPage();
    const key='duskvarn-v1-1',s=newWorld(42);
    s.axe=s.dawn=s.visits.ruins=true;s.t=1550;
    Object.assign(s.player,s.chart.docks.home.land);
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    const open=async()=>{await p.locator('#map-open').tap();await p.locator('#map-view').tap();};
    await open();
    await expect(p.locator('#map-relays')).toBeHidden();
    await expect(p.locator('#map-relay-rows')).toBeEmpty();
    await p.locator('#map-close').tap();
    const visited=newWorld(42);visited.axe=visited.dawn=visited.visits.ruins=visited.shoalVisited=true;visited.t=1550;
    Object.assign(visited.player,visited.chart.docks.home.land);
    const home=visited.shelter,shoal=visited.shoal.reserve;
    visited.buildings.push(
      {id:'pose-1',kind:'casier',x:home.x,z:home.z+2,a:0,crate:{bois:2,pierre:0,fibre:4}},
      {id:'pose-2',kind:'casier',x:shoal.x+2,z:shoal.z,a:0,crate:{bois:0,pierre:3,fibre:0}},
      {id:'pose-3',kind:'feu',x:shoal.x,z:shoal.z,a:0},
      {id:'pose-4',kind:'toit',x:shoal.x,z:shoal.z,a:0});
    visited.serial=5;
    const raw=serialize(visited);
    expect(restore(raw)?.buildings).toHaveLength(4);
    await p.close();p=await c.newPage();
    await p.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw});
    await p.goto('/');await p.locator('#continue').tap();await open();
    const report=p.locator('#map-relays');
    await expect(report).toBeVisible();
    await report.getByText('Relais des deux rives').tap();
    await expect(report.locator('[data-relay=home]')).toContainText('2 bois · 4 fibres');
    await expect(report.locator('[data-relay=shoal]')).toContainText('3 pierres');
    await expect(report.locator('[data-relay=shoal]')).toContainText('Halte sèche');
    await expect(report.locator('[data-relay=shoal]')).not.toContainText('basalte');
    const destination=report.locator('[data-relay=shoal]');
    await destination.scrollIntoViewIfNeeded();
    await expect(destination).toBeInViewport({ratio:1});
    expect(await p.locator('.chart-sheet').evaluate(el=>el.scrollWidth===el.clientWidth)).toBe(true);
    await p.screenshot({path:info.outputPath('relais-320.png')});
    expect(restore(await p.evaluate(key=>localStorage.getItem(key)!,key))?.buildings).toEqual(restore(raw)?.buildings);
    await p.locator('#map-close').tap();
    await p.locator('#gather').tap();
    await open();
    await expect(report).toBeHidden();
    await expect(p.locator('#map-legend')).toContainText(/Prochaine balise|Mouillage/);
  }finally{await c.close();}
});
