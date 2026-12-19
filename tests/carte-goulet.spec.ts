import {test,expect} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';
for(const [width,height] of [[320,568],[844,390]])test('carte du Goulet, position, repères et retour au jeu sur '+width,async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width,height}});
  const page=await ctx.newPage(),s=newWorld(42);s.axe=s.dawn=s.visits.ruins=s.shoalVisited=true;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};Object.assign(s.player,{x:s.shoal.plateau.x,z:s.shoal.plateau.z,a:Math.PI/2});s.seen=['treuil','refuge'];
  await page.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
  await page.goto('/');await page.locator('#continue').tap();await page.locator('#map-open').tap();
  const map=page.locator('#map-panel'),svg=map.locator('#map-svg');
  await expect(svg).toHaveAttribute('data-view','shoal');await expect(svg.locator('.contour')).toHaveCount(3);
  await expect(map.locator('.chart-heading')).toHaveText('Toi · À pied · Cap E');await expect(map.locator('#map-legend')).toContainText(/Ponton.*\d+ m · O/);await expect(map).not.toContainText('Basalte');
  const box=await svg.boundingBox();expect(box!.width).toBeGreaterThan(width===320?250:300);
  const close=await map.locator('#map-close').boundingBox();expect(close!.height).toBeGreaterThanOrEqual(44);expect(close!.y).toBeGreaterThanOrEqual(0);
  expect(await map.locator('.chart-sheet').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({path:info.outputPath('goulet-'+width+'.png')});
  await map.getByRole('button',{name:'Archipel',exact:true}).tap();await expect(svg).toHaveAttribute('data-view','archipelago');
  await map.getByRole('button',{name:'Rivage',exact:true}).tap();await expect(svg.locator('[data-repere="joueur"]')).toHaveCount(0);await expect(map.locator('#map-legend')).not.toContainText(' m · ');
  await map.locator('#map-close').tap();await expect(map).toBeHidden();await expect(page.locator('#map-open')).toBeFocused();
  await ctx.close();
});

test('un trajet au pouce inscrit le basalte dans le carnet, sans récolte et après reprise',async({browser},info)=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:568}});
  try{
    const p=await ctx.newPage(),s=newWorld(42);
    s.axe=s.dawn=s.visits.ruins=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
    Object.assign(s.player,{x:s.shoal.reserve.x-5,z:s.shoal.reserve.z,a:Math.PI/2});
    const key='duskvarn-v1-1';
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    const legend=p.locator('#map-legend');
    await p.locator('#map-open').tap();await expect(legend).not.toContainText('Réserve de basalte');
    await p.locator('#map-close').tap();
    const box=(await p.locator('#joystick').boundingBox())!, x=box.x+box.width/2,y=box.y+box.height/2;
    const touch=await ctx.newCDPSession(p);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+Math.min(31,box.width*.36),y,id:1}]});
    try{
      await expect(p.locator('#hint')).toContainText('Réserve haute · à portée');
    }finally{await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    await p.locator('#map-open').tap();
    await expect(legend).toContainText('Réserve de basalte');
    await p.screenshot({path:info.outputPath('basalte-repere.png')});
    await p.reload();await p.locator('#continue').tap();await p.locator('#map-open').tap();
    await expect(legend).toContainText('Réserve de basalte');
    const saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)!),key);
    expect(saved.voyage.reserveSeen).toBe(true);expect(saved.voyage.delta).toEqual({});expect(saved.bag.pierre).toBe(0);
  }finally{await ctx.close();}
});
