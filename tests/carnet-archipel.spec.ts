import { expect,test,type Page } from '@playwright/test';
import { NAVIGATION_VERSION } from '../src/navigation.ts';
import { act,boatPose,newWorld,serialize,step,voyageStatus,type State } from '../src/world.ts';

const slot='duskvarn-v1-1';
function ready():State{
  const s=newWorld(42);
  s.dawn=true;s.axe=true;s.visits.ruins=true;s.t=920;
  return s;
}

async function load(page:Page,s:State){
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:slot,raw:serialize(s)});
  await page.goto('/');
  await page.locator('#continue').tap();
}

test('bureau : la carte détaillée reste seule avant le déverrouillage',async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:1366,height:768}});
  const page=await ctx.newPage();
  await page.goto('/');
  await page.locator('#seed').fill('42');
  await page.locator('#start').click();
  await page.locator('#map-open').click();
  await expect(page.locator('#map-title')).toHaveText('Carte du rivage');
  await expect(page.locator('#map-svg .contour')).toHaveCount(2);
  await expect(page.locator('#map-view')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(page.locator('#map-close')).toBeFocused();
  await ctx.close();
});

test('portrait tactile : archipel en mer, position réelle, chenal actif et côte encore anonyme',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(),s=ready();
  const errors:string[]=[];page.on('pageerror',err=>errors.push(err.message));
  Object.assign(s.player,s.rack);
  s.passage='chenal';
  const departure=act(s);if(departure==='voile'||!departure.ok)throw Error('Canot attendu en mer');
  const goal=s.chart.routes.chenal[0];
  for(let i=0;i<180;i++){
    const b=boatPose(s),a=Math.atan2(goal.x-b.x,goal.z-b.z)-b.heading;
    step(s,1/60,{x:0,z:0},false,{throttle:1,steer:Math.max(-1,Math.min(1,Math.atan2(Math.sin(a),Math.cos(a))*2.8))});
  }
  await load(page,s);
  await page.locator('#map-open').tap();
  await expect(page.locator('#map-title')).toHaveText('Carte de l’archipel');
  const svg=page.locator('#map-svg');
  await expect(svg.locator('[data-island]')).toHaveCount(2);
  await expect(svg.locator('image[data-relief="home"]')).toHaveCount(1);
  await expect(svg.locator('image[data-relief="shoal"]')).toHaveCount(0);
  await expect(svg.locator('[data-passage]')).toHaveAttribute('data-passage','chenal');
  await expect(svg).toContainText('Côte inconnue');
  await expect(svg).not.toContainText('Goulet');
  const target=voyageStatus(s).target,buoy=svg.locator('.chart-buoy');
  expect(Number(await buoy.getAttribute('cx'))).toBeCloseTo(82+target.x,6);
  expect(Number(await buoy.getAttribute('cy'))).toBeCloseTo(88+target.z,6);
  await expect(page.locator('.chart-next')).toContainText('Prochaine balise');
  await expect(page.locator('.chart-heading')).toContainText('En canot · Cap');
  await expect(page.getByRole('button',{name:'Goulet',exact:true})).toHaveCount(0);
  const snapshot=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),slot);
  const player=svg.locator('[data-repere="joueur"]');
  expect(Number(await player.getAttribute('cx'))).toBeCloseTo(82+snapshot.player.x,8);
  expect(Number(await player.getAttribute('cy'))).toBeCloseTo(88+snapshot.player.z,8);
  const toggle=page.locator('#map-view');
  expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:info.outputPath('archipel-portrait.png')});
  await page.getByRole('button',{name:'Rivage',exact:true}).tap();
  await expect(page.locator('#map-title')).toHaveText('Carte du rivage');
  await expect(svg.locator('[data-repere="joueur"]')).toHaveCount(0);
  await toggle.tap();
  await expect(player).toBeVisible();
  expect(errors).toEqual([]);
  await ctx.close();
});

test('paysage tactile : le Goulet visité est nommé et la bascule est accessible au clavier',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(),s=ready();
  s.shoalVisited=true;s.region='shoal';s.nav={version:NAVIGATION_VERSION,mode:'moored',dock:'shoal'};
  s.player.x=s.shoal.landing.x;s.player.z=s.shoal.landing.z;
  await load(page,s);
  await page.locator('#map-open').tap();
  await expect(page.locator('#map-svg')).toHaveAttribute('data-view','shoal');
  await page.getByRole('button',{name:'Archipel',exact:true}).tap();
  await expect(page.locator('#map-svg [data-repere="autre-cote"]')).toHaveText('Le Goulet noir');
  const paper=await page.locator('.chart-sheet').boundingBox();
  expect(paper!.y+paper!.height).toBeLessThanOrEqual(390);
  await page.screenshot({path:info.outputPath('archipel-paysage.png')});
  const summary=page.locator('#map-relays summary');
  await expect(page.locator('#map-view')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport({ratio:1});
  await expect(page.locator('#map-relays')).not.toHaveAttribute('open','');
  await page.keyboard.press('Enter');
  await expect(page.locator('#map-relays')).toHaveAttribute('open','');
  await expect(page.locator('#map-relay-rows [data-relay=shoal]')).toBeVisible();
  await page.screenshot({path:info.outputPath('archipel-relais-clavier.png')});
  await page.keyboard.press('Tab');
  await expect(page.locator('#map-close')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#map-close')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#map-home')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#map-svg[data-view="rivage"] .contour')).toHaveCount(2);
  await expect(summary).toBeHidden();
  await expect(page.locator('#map-home')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#map-close')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#map-panel')).toBeHidden();
  await expect(page.locator('#map-open')).toBeFocused();
  await ctx.close();
});

test('carte tactile en mer : bouton réellement indisponible jusqu’au chargement du vrai canot',async({browser},info)=>{
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  const page=await ctx.newPage(),s=ready(),backup=serialize(newWorld(42));
  Object.assign(s.player,s.rack);s.passage='chenal';
  const departure=act(s);if(departure==='voile'||!departure.ok)throw Error('Canot attendu en mer');
  const raw=serialize(s);
  let pending:import('@playwright/test').Route|undefined;
  await page.route('**/canot-*.glb',r=>{pending=r;});
  try{
    await page.addInitScript(({key,backup})=>{localStorage.setItem(key+'-backup',backup);},{key:slot,backup});
    await load(page,s);
    const button=page.locator('#map-open'),panel=page.locator('#map-panel');
    const bytes=()=>page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup')],slot);
    await expect.poll(()=>!!pending).toBe(true);
    await expect(page.locator('#canot-loading-notice')).toBeVisible();
    await expect(page.locator('#pause-panel')).toBeHidden();
    expect(await bytes()).toEqual([raw,backup]);
    await expect(button).toBeDisabled();
    const box=(await button.boundingBox())!;
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    await expect(panel).toBeHidden();
    expect(await bytes()).toEqual([raw,backup]);
    await page.screenshot({path:info.outputPath('carte-canot-chargement.png')});
    await pending!.continue();
    await expect(page.locator('canvas')).toHaveAttribute('data-canot','blender');
    await expect(button).toBeEnabled();
    await expect(page.locator('#canot-loading-notice')).toBeHidden();
    await expect(panel).toBeHidden();
    await button.tap();
    await expect(panel).toBeVisible();
    await expect(page.locator('#map-title')).toHaveText('Carte de l’archipel');
    await expect(page.locator('#map-svg [data-island]')).toHaveCount(2);
    await page.screenshot({path:info.outputPath('carte-canot-reprise.png')});
  }finally{await ctx.close();}
});
