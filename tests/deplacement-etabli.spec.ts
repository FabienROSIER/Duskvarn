import {test,expect,type Page} from '@playwright/test';
import {newWorld,stock,place,serialize,restore,assemble,benchPhysicalII} from '../src/world.ts';
const key='duskvarn-v1-1';
function fixture(tierII=true){
 const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3,a:0});
 s.bag={bois:50,pierre:tierII?55:50,fibre:50,baies:0};s.atelier={...stock(s),...(tierII?{}:{bench2:true as const}),planche:tierII?7:3,corde:tierII?4:2};
 if(!place(s,'mur',{x:-9,z:17},Math.PI/4).ok||!place(s,'etabli',{x:-7.5,z:15},0).ok)throw Error('fixture invalid');
 const bench=s.buildings.at(-1)!;if(tierII&&!assemble(s,'bench2').ok)throw Error('véritable rénovation impossible');
 if(benchPhysicalII(s,bench)!==tierII||(!tierII&&bench.benchBasic!==true)||stock(s).planche!==3||stock(s).corde!==2)throw Error('niveau/stock fixture invalide');
 s.bag={bois:0,pierre:0,fibre:0,baies:0};return s;
}
const saved=async(p:Page)=>restore((await p.evaluate(k=>localStorage.getItem(k),key))!)!;
async function openMove(p:Page){
 await p.locator('#craft').tap();await p.getByRole('button',{name:'Camp',exact:true}).tap();
 const action=p.locator('[data-move-building="pose-2"]');await expect(action).toBeEnabled();
 await action.tap();await expect(p.locator('#build-title')).toHaveText('Déplacer l’établi');
 await expect(p.locator('#build-panel .blueprints')).toBeHidden();
 await expect(p.locator('#use-build-crate')).toBeHidden();
 await expect(p.locator('#survey-align')).toBeHidden();
 await expect(p.locator('#place')).toBeDisabled();
}
for(const [width,height,tierII] of [[390,844,true],[844,390,true],[390,844,false]] as const)test('déplacement établi '+(tierII?'II':'I')+' sans frais et reprise '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(120000);
 const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const page=await context.newPage();
 try{
  const s=fixture(tierII),rendered=tierII?'0|1|0|0|0':'1|0|0|0|0';await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  // One actual model failure: a paid II may still show authentic I provisionally,
  // but cannot be moved until its own pack recovers. Reuse the real retry path.
  const failPack=tierII&&width===390;let attempts=0,retryUrl='';
  if(failPack)await page.route(/\/Ateliers-[^/]+\.glb(?:\?.*)?$/,route=>{if(++attempts===1)return route.abort();retryUrl=route.request().url();return route.continue();});
  await page.goto('/');await page.locator('#continue').tap();
  if(failPack){
    await expect(page.locator('#scene')).toHaveAttribute('data-ateliers','indisponible');
    await expect(page.locator('#scene')).toHaveAttribute('data-ateliers-rendus','0|0|1|0|0');
    await page.locator('#craft').tap();await page.getByRole('button',{name:'Camp',exact:true}).tap();
    await expect(page.locator('[data-move-building="pose-2"]')).toBeDisabled();
    const blocked=await saved(page);expect(blocked.buildings).toEqual(s.buildings);expect(blocked.bag).toEqual(s.bag);expect(blocked.atelier).toEqual(s.atelier);expect(blocked.serial).toBe(s.serial);
    await page.locator('#close-book').tap();await page.locator('#pause').tap();await page.locator('#retry-models').tap();
    await expect(page.locator('#scene')).toHaveAttribute('data-ateliers','blender',{timeout:14000});expect(attempts).toBe(2);expect(new URL(retryUrl).searchParams.get('retry')).toBe('2');await page.locator('#resume').tap();
    await page.unroute(/\/Ateliers-[^/]+\.glb(?:\?.*)?$/);
  }
  await expect(page.locator('#scene')).toHaveAttribute('data-ateliers-rendus',rendered,{timeout:30000});
  await openMove(page);
  await expect(page.locator('#snap')).toHaveText('Libre');
  await page.locator('#snap').tap();await expect(page.locator('#snap')).toHaveText('Lié');
  await page.locator('#snap').tap();await expect(page.locator('#snap')).toHaveText('Libre');
  await page.locator('#rotate').tap();await expect(page.locator('#place')).toBeEnabled();
  await expect(page.locator('#scene')).toHaveAttribute('data-atelier-preview-variant',tierII?'II':'I');
  await expect(page.locator('#build-placement-status')).toContainText('0 matériaux');
  await expect(page.locator('#scene')).toHaveAttribute('data-ateliers-rendus',rendered);
  await page.locator('#cancel-build').tap();await expect(page.locator('#build-panel')).toBeHidden();
  expect((await saved(page)).buildings).toEqual(s.buildings);
  await openMove(page);
  // The explicit Libre initial pose, followed by R, rotates exactly 45 degrees.
  if(width>height)await page.keyboard.press('r');else await page.locator('#rotate').tap();
  await expect(page.locator('#place')).toBeEnabled();
  await page.screenshot({path:info.outputPath('deplacement-apercu.png')});
  await page.locator('#place').tap();await expect(page.locator('#build-panel')).toBeHidden();
  const check=await saved(page);expect(check.buildings).toEqual([s.buildings[0],{...s.buildings[1],a:Math.PI/4}]);
  expect(check.serial).toBe(s.serial);expect(check.bag).toEqual(s.bag);expect(check.atelier).toEqual(s.atelier);
  await page.reload();await page.locator('#continue').tap();
  await expect(page.locator('#scene')).toHaveAttribute('data-ateliers-rendus',rendered,{timeout:30000});
  expect((await saved(page)).buildings).toEqual(check.buildings);
 }finally{await context.close();}
});

test('souris: le clic terrain déplace seulement le fantôme, confirmer reste distinct',async({page})=>{
 test.setTimeout(120000);
 const s=fixture();await page.setViewportSize({width:1366,height:768});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await page.locator('#continue').click();
 await expect(page.locator('#scene')).toHaveAttribute('data-ateliers-rendus','0|1|0|0|0',{timeout:30000});
 await page.locator('#craft').click();await page.getByRole('button',{name:'Camp',exact:true}).click();
 await page.locator('[data-move-building="pose-2"]').click();
 await expect(page.locator('#build-panel')).toBeVisible();
 await expect(page.locator('#snap')).toHaveText('Libre');
 let point:{x:number;y:number}|undefined;
 // Find an actual visible, valid native aim; no test-only API overrides the model.
 outer:for(let y=325;y<=625;y+=35)for(let x=400;x<=965;x+=35){
   if(!await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',{x,y}))continue;
   await page.mouse.move(x,y);await expect(page.locator('#snap')).toHaveText('Libre');await page.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   if(await page.locator('#place').isEnabled()){point={x,y};break outer;}
 }
 expect(point,'vrai point terrain valide').toBeDefined();
 await page.mouse.click(point!.x,point!.y);
 await expect(page.locator('#snap')).toHaveText('Libre');
 await expect(page.locator('#build-panel')).toBeVisible();
 expect((await saved(page)).buildings).toEqual(s.buildings);
 await expect(page.locator('#place')).toBeEnabled();await page.locator('#place').click();
 await expect(page.locator('#build-panel')).toBeHidden();
 const after=await saved(page);
 expect(after.buildings[1]).not.toEqual(s.buildings[1]);
 expect(after.buildings[1].id).toBe(s.buildings[1].id);
 expect(after.bag).toEqual(s.bag);expect(after.serial).toBe(s.serial);
});


test('tactile : la première visée et les suivantes respectent le choix Libre ou Lié du déplacement',async({browser})=>{
 test.setTimeout(120000);const s=fixture(),c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const p=await c.newPage();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').tap();
  await expect(p.locator('#scene')).toHaveAttribute('data-ateliers-rendus','0|1|0|0|0',{timeout:30000});
  await openMove(p);const liaison=p.locator('#snap'),place=p.locator('#place');await expect(liaison).toHaveText('Libre');
  let point:{x:number;y:number}|undefined;
  // Actual scene hits only, no injected aim or simulated state update.
  outer:for(let y=130;y<=245;y+=20)for(let x=250;x<=590;x+=30){
   if(!await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='scene',{x,y}))continue;
   await p.touchscreen.tap(x,y);await expect(liaison).toHaveText('Libre');await p.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   if(await place.isEnabled()){point={x,y};break outer;}
  }
  expect(point,'vraie visée tactile valide').toBeDefined();
  await expect(p.locator('#build-anchor-status')).toBeHidden();
  await liaison.tap();await expect(liaison).toHaveText('Lié');
  await p.touchscreen.tap(point!.x,point!.y);await expect(liaison).toHaveText('Lié');
  await liaison.tap();await expect(liaison).toHaveText('Libre');
  await p.touchscreen.tap(point!.x,point!.y);await expect(liaison).toHaveText('Libre');
  await expect(p.locator('#build-panel')).toBeVisible();await expect(place).toBeEnabled();
  const after=await saved(p);expect(after.buildings).toEqual(s.buildings);expect(after.bag).toEqual(s.bag);expect(after.serial).toBe(s.serial);
  await p.locator('#cancel-build').tap();await expect(p.locator('#build-panel')).toBeHidden();
 }finally{await c.close();}
});
