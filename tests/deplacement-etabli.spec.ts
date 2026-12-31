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

// The ordinary construction warning must also follow a confirmed relocation.
// A real paid bench can be moved into, and then out of, the exact renewal radius.
for(const [seed,width,height,touch,origin,target,player] of [
 [42,1280,720,false,{x:10,z:45},{x:7,z:45},{x:8.361085025445385,z:47.22125716327845}],
 [233,844,390,true,{x:-25,z:-27},{x:-28,z:-28},{x:-27.11291333678268,z:-25.90851144750466}],
] as const)test('déplacement établi repousse réelle avant confirmation '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(120000);const {walkingHeight,constructionGround,previewBuildingMove}=await import('../src/world.ts'),T=await import('three');
 const s=newWorld(seed);s.bag={bois:100,pierre:100,fibre:100,baies:0};s.t=1100;s.dawn=true;s.visits.ruins=true;Object.assign(s.player,player,{temp:100,stamina:100});expect(place(s,'etabli',origin,0).ok).toBe(true);const bench=s.buildings[0];const pin=s.nodes.find(n=>n.id==='wild-7')!;expect(pin.left).toBe(pin.max);expect(previewBuildingMove(s,bench.id,target,0,false).regrowth?.some(n=>n.id===pin.id)).toBe(true);
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await ctx.newPage(),error:string[]=[];page.on('pageerror',e=>error.push(e.message));const gesture=async(l:ReturnType<Page['locator']>)=>touch?l.tap():l.click();
 try{
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});await page.goto('/');await gesture(page.locator('#continue'));await expect(page.locator('#scene')).toHaveAttribute('data-ateliers-rendus','1|0|0|0|0',{timeout:30000});
  const status=page.locator('#build-placement-status'),confirm=page.locator('#place');
  const open=async()=>{await gesture(page.locator('#craft'));await gesture(page.getByRole('button',{name:'Camp',exact:true}));const action=page.locator('[data-move-building="'+bench.id+'"]');await expect(action).toBeEnabled();await gesture(action);await expect(page.locator('#snap')).toHaveText('Libre');await expect(confirm).toBeDisabled();};
  const aim=async(point:{x:number;z:number})=>{const state=await saved(page),p=state.player,a=width/height,v=Math.max(20.7,Math.min(28.7,23.9+(1-a)*7.4))*.84*.93*.5,h=walkingHeight(state,p.x,p.z),camera=new T.OrthographicCamera(-v*a,v*a,v,-v,.18,176);camera.position.set(p.x,h+.39+Math.sin(.96)*62,p.z+Math.cos(.96)*62);camera.lookAt(p.x,h+.39,p.z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);const projected=new T.Vector3(point.x,constructionGround(state,point.x,point.z),point.z).project(camera),x=(projected.x+1)/2*width,y=(1-projected.y)/2*height;expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y})).toBe('scene');if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);await expect(confirm).toBeEnabled();};
  const visible=async()=>{await expect(status).toBeVisible();await expect(status).toBeInViewport({ratio:1});const r=await confirm.boundingBox();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);expect(await confirm.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);};
  await open();await aim(target);await expect(status).toContainText('0 matériaux');await expect(status).toContainText('Repousse bloquée : bois (1 ressource)');await visible();await page.screenshot({path:info.outputPath('deplacement-bloque-repousse.png')});expect((await saved(page)).buildings).toEqual(s.buildings);await gesture(page.locator('#cancel-build'));await expect(page.locator('#build-panel')).toBeHidden();expect((await saved(page)).buildings).toEqual(s.buildings);
  await open();await aim(target);await expect(status).toContainText('Repousse bloquée : bois (1 ressource)');await gesture(confirm);await expect(page.locator('#build-panel')).toBeHidden();const moved=await saved(page);expect(moved.buildings).toHaveLength(1);const actual=moved.buildings[0];expect(Math.hypot(actual.x-target.x,actual.z-target.z)).toBeLessThan(.005);expect({...actual,x:target.x,z:target.z}).toEqual({...bench,...target});expect(previewBuildingMove(s,bench.id,actual,0,false).regrowth?.some(n=>n.id===pin.id)).toBe(true);expect(moved.bag).toEqual(s.bag);expect(moved.serial).toBe(s.serial);expect(moved.nodes.find(n=>n.id===pin.id)?.left).toBe(pin.left);
  await open();await aim(origin);await expect(status).toContainText('Repousse rendue possible : bois (1 ressource)');await visible();await page.screenshot({path:info.outputPath('deplacement-libere-repousse.png')});await gesture(confirm);await expect(page.locator('#build-panel')).toBeHidden();const final=await saved(page);expect(final.buildings).toHaveLength(1);const restored=final.buildings[0];expect(Math.hypot(restored.x-origin.x,restored.z-origin.z)).toBeLessThan(.005);expect({...restored,x:origin.x,z:origin.z}).toEqual(bench);expect(previewBuildingMove(moved,bench.id,restored,0,false).releasedRegrowth?.some(n=>n.id===pin.id)).toBe(true);expect(final.bag).toEqual(s.bag);expect(final.serial).toBe(s.serial);expect(error).toEqual([]);
 }finally{await ctx.close();}
});
