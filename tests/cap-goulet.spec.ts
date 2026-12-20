import {expect,test} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';

test('le départ donne un motif de traverser sans révéler la réserve sur la carte',async({page},info)=>{
  const s=newWorld(42);s.t=904;s.dawn=true;s.axe=true;s.visits.ruins=true;
  Object.assign(s.player,s.chart.docks.home.land);
  await page.addInitScript(raw=>localStorage.setItem('duskvarn-v1-1',raw),serialize(s));
  await page.goto('/');await page.locator('#continue').click();
  await expect(page.locator('#objective')).toHaveText('Canot au quai · cap sur le basalte du Goulet');
  await expect(page.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');
  await page.screenshot({path:info.outputPath('cap-au-quai.png')});
  await page.locator('#map-open').click();
  await expect(page.locator('#map-shoal')).toBeHidden();
  await page.locator('#map-view').click();
  await expect(page.locator('[data-island="shoal"]')).toBeVisible();
  await expect(page.locator('[data-relief="shoal"]')).toHaveCount(0);
  await expect(page.locator('[data-repere="reserve"]')).toHaveCount(0);
});

test('en portrait, les vitaux distinguent le plateau sous le vent d’un vrai toit',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}});
  try{
    const p=await ctx.newPage(),s=newWorld(42);
    Object.assign(s,{t:1755,dawn:true,axe:true,region:'shoal',shoalVisited:true,nav:{dock:'shoal',mode:'moored',version:1}});
    s.visits.ruins=true;Object.assign(s.player,s.shoal.lee,{temp:65});
    await p.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
    await p.goto('/');await p.locator('#continue').tap();
    const vitals=p.locator('#vitals');await expect(vitals).toContainText('Sous le vent');
    await expect(vitals).not.toContainText('À l’abri de la pluie');
    const shelter=p.locator('#sheltered');
    await expect(shelter).toBeVisible();
    await expect(shelter).toHaveText('Sous le vent');
    const heat=async()=>Number((await vitals.textContent())?.match(/Chaleur (\d+)/)?.[1]);
    const initial=await heat();await expect.poll(heat).toBeLessThan(initial);
    await p.screenshot({path:info.outputPath('plateau-pluie-portrait.png')});
    await expect(p.locator('#gather')).toBeVisible();
  }finally{await ctx.close();}
});

test('de retour sur le rivage, la scierie proposée est disponible au catalogue',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}});
  try{
    const p=await ctx.newPage(),s=newWorld(42);
    Object.assign(s,{t:904,dawn:true,axe:true,shoalVisited:true,cargo:'pris'});
    Object.assign(s.bag,{bois:6,pierre:4,fibre:2});
    s.visits.ruins=true;
    await p.addInitScript(raw=>localStorage.setItem('duskvarn-v1-1',raw),serialize(s));
    await p.goto('/');await p.locator('#continue').tap();
    await expect(p.locator('#objective')).toHaveText('Option : bâtis une scierie pour débiter des planches');
    await p.screenshot({path:info.outputPath('retour-objectif-portrait.png')});
    await p.locator('#build').tap();
    await p.locator('[data-build=scierie]').tap();
    await expect(p.getByText('Débite le bois en planches.',{exact:false})).toBeVisible();
    await p.screenshot({path:info.outputPath('retour-scierie-portrait.png')});
  }finally{await ctx.close();}
});
