import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,dist,canPlace,resolveWallJoint} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/mur-*.glb';
// La partie complète, depuis une graine vide et la récolte, est également jouée séparément.
// Cette fixture accélère uniquement l’essai de refus/retry ; les poses passent toutes par les contrôles.
async function prepared(p:Page,preset='jour',seed=118){
  const s=newWorld(seed);
  Object.assign(s.player,{x:-8.92,z:14.50,a:0,temp:95});
  s.bag={bois:8,pierre:0,fibre:2,baies:0};s.t=preset==='jour'?519:709;s.dawn=false;
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  return s;
}
async function read(p:Page){return restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;}

test('pose clavier en mode Lié, repli sur Rivage puis retry du panneau après reprise',async({page},info)=>{
  // La capture PC, le retry et une navigation complète s'exécutent tous sous SwiftShader.
  test.setTimeout(85000);
  await page.setViewportSize({width:1280,height:720});
  let requests=0;
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(asset,r=>{requests++;return r.abort();});
  await prepared(page);
  await page.locator('#continue').click();
  const view=page.locator('canvas');
  await expect(view).toHaveAttribute('data-rivage','blender');
  await waitRefugeReady(page);
  await expect(page.locator('#pause-panel')).toBeHidden();
  expect(requests).toBe(0);
  await page.keyboard.press('b');
  await page.locator('[data-build="mur"]').click();
  await expect(view).toHaveAttribute('data-mur-preview','rivage');
  await expect.poll(()=>requests).toBe(1);
  await page.keyboard.press('r');
  // A rotate invalidates the exact previous frame. Confirm only after the
  // genuine authored Rivage ghost for the NEW pose has actually drawn.
  const firstPose={x:-9,z:17,a:Math.PI/4};
  const presented=async(pose:{x:number;z:number;a:number})=>{
    await expect.poll(async()=>JSON.parse(await view.getAttribute('data-construction-assist-preview')??'null')).toEqual({kind:'mur',pose,choice:'primary',parts:1});
    await expect(page.locator('#place')).toBeEnabled();
  };
  await presented(firstPose);
  await page.keyboard.press('e');
  const s1=await read(page);
  expect(s1.buildings).toMatchObject([{kind:'mur',x:-9,z:17,a:Math.PI/4}]);
  // Native continuation chooses the next endpoint, not the old paid frame.
  const extension=(i:number)=>({x:firstPose.x+i*2.6*Math.cos(firstPose.a),z:firstPose.z+i*2.6*Math.sin(firstPose.a)});
  const candidate=canPlace(s1,'mur',extension(1),firstPose.a).ok?extension(1):extension(-1);
  const secondPose=resolveWallJoint(s1,candidate,firstPose.a).pose;
  await presented(secondPose);
  await page.keyboard.press('e');
  const saved=await read(page);
  expect(saved.buildings).toHaveLength(2);
  expect(saved.buildings[1].a).toBe(Math.PI/4);
  expect(dist(saved.buildings[0],saved.buildings[1])).toBeCloseTo(2.6,10);
  expect(saved.bag).toEqual({bois:2,pierre:0,fibre:0,baies:0});
  await page.keyboard.press('Escape');
  await expect(view).toHaveAttribute('data-mur-preview','aucun');
  await page.screenshot({path:info.outputPath('mur-deux-panneaux-secours-pc.png')});
  await page.locator('#pause').click();
  await expect(page.locator('#models-status')).toContainText('Mur · Blender Rivage provisoire');
  const paused=await read(page);
  await page.unroute(asset);
  await page.locator('#retry-models').click();
  await expect(view).toHaveAttribute('data-mur','blender');
  await expect(page.locator('#models-status')).toContainText('Mur · Blender');
  expect(serialize(await read(page))).toBe(serialize(paused));
  await page.locator('#resume').click();
  await page.screenshot({path:info.outputPath('mur-deux-panneaux-blender-pc.png')});
  await page.reload();await page.locator('#continue').click();
  await expect(view).toHaveAttribute('data-mur','blender');
  expect((await read(page)).buildings).toEqual(saved.buildings);
  expect(errors).toEqual([]);
});

test('en tactile portrait le vrai fantôme conserve la rotation et l’extension pendant un chargement tardif',async({browser},info)=>{
  test.setTimeout(50000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    let arrived=0,release!:()=>void;
    const gate=new Promise<void>(r=>{release=r;});
    await p.route(asset,async r=>{arrived++;await gate;await r.continue();});
    await prepared(p);
    await p.locator('#continue').tap();
    const view=p.locator('canvas');
    await expect(view).toHaveAttribute('data-rivage','blender');
    expect(arrived).toBe(0);
    await p.locator('#build').tap();
    await p.locator('[data-build="mur"]').tap();
    await p.locator('#rotate').tap();
    await expect(view).toHaveAttribute('data-mur-preview','rivage');
    await expect.poll(()=>arrived).toBe(1);
    await p.locator('#place').tap();
    const first=await read(p);
    expect(first.buildings).toMatchObject([{kind:'mur',x:-9,z:17,a:Math.PI/4}]);
    release();
    await expect(view).toHaveAttribute('data-mur-preview','blender');
    const before=(await read(p)).buildings;
    expect(before).toEqual(first.buildings);
    await p.screenshot({path:info.outputPath('mur-portrait-premier-et-extension.png')});
    // The true upper wall remains visible although the construction panel
    // covers the ground point. A fully occluded canvas must not carry a
    // stale view witness or permit any second payment.
    await expect(p.locator('#place')).toBeEnabled();
    await expect(view).toHaveAttribute('data-construction-assist-preview',/"kind":"mur".*"parts":1/);
    await p.evaluate(()=>{const cover=document.createElement('div');cover.id='mur-test-opaque-cover';cover.setAttribute('aria-hidden','true');Object.assign(cover.style,{position:'fixed',inset:'0',zIndex:'2147483647',background:'#000',pointerEvents:'auto'});document.body.append(cover);});
    await expect(p.locator('#place')).toBeDisabled();
    await expect.poll(()=>view.getAttribute('data-construction-assist-preview')).toBeNull();
    await p.keyboard.press('e');
    const covered=await read(p);
    expect(covered.buildings).toEqual(first.buildings);
    expect(covered.bag).toEqual(first.bag);
    await p.evaluate(()=>document.getElementById('mur-test-opaque-cover')?.remove());
    await expect(p.locator('#place')).toBeEnabled();
    await expect(view).toHaveAttribute('data-construction-assist-preview',/"kind":"mur".*"parts":1/);
    await p.locator('#place').tap();
    const joined=await read(p);
    expect(joined.buildings).toHaveLength(2);
    expect(joined.buildings[1].a).toBe(Math.PI/4);
    expect(dist(joined.buildings[0],joined.buildings[1])).toBeCloseTo(2.6,10);
    await p.locator('#cancel-build').tap();
    await expect(view).toHaveAttribute('data-mur-preview','aucun');
    expect(arrived).toBe(1);
    expect(error).toEqual([]);
    await p.screenshot({path:info.outputPath('mur-portrait-deux-panneaux.png')});
  }finally{await c.close();}
});

test('deux vrais panneaux refusés : aucun fantôme ni paiement puis pose après retry',async({page})=>{
  const view=page.locator('canvas');
  await page.route('**/rivage-*.glb',r=>r.abort());await page.route(asset,r=>r.abort());
  await prepared(page);await page.locator('#continue').click();
  // Le refuge est un GLB dédié, indépendant des deux panneaux volontairement refusés.
  await waitRefugeReady(page);
  await expect(page.locator('#pause-panel')).toBeHidden();
  await page.keyboard.press('b');await page.locator('[data-build="mur"]').click();
  await expect(view).toHaveAttribute('data-mur-preview','indisponible');
  const before=await read(page);await page.keyboard.press('e');
  const refused=await read(page);expect(refused.buildings).toEqual(before.buildings);expect(refused.bag).toEqual(before.bag);
  await page.keyboard.press('Escape');await page.locator('#pause').click();
  await page.unroute(asset);await page.locator('#retry-models').click();
  await expect(view).toHaveAttribute('data-mur','blender');await page.locator('#resume').click();
  await page.keyboard.press('b');await page.locator('[data-build="mur"]').click();
  await expect(view).toHaveAttribute('data-mur-preview','blender');await page.keyboard.press('e');
  expect((await read(page)).buildings).toHaveLength(1);
  expect((await read(page)).bag).toEqual({bois:5,pierre:0,fibre:1,baies:0});
});

test('ancien Mur I et deux transports absents : pause, pas de mouvement, reprise délibérée',async({page})=>{
  const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.3,a:0,temp:95});s.bag={bois:3,pierre:0,fibre:1,baies:0};
  const {place}=await import('../src/world.ts');expect(place(s,'mur',{x:-9,z:17},0).ok).toBe(true);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.route('**/rivage-*.glb',r=>r.abort());await page.route(asset,r=>r.abort());
  await page.goto('/');await page.locator('#continue').click();const view=page.locator('canvas');
  await expect(view).toHaveAttribute('data-mur','indisponible');
  await expect(page.locator('#construction-model-warning')).toContainText('indisponible');
  await expect(page.locator('#resume')).toBeDisabled();
  const before=await read(page);await page.keyboard.press('w');
  expect(serialize(await read(page))).toBe(serialize(before));
  await page.unroute(asset);await page.locator('#retry-construction').click();
  await expect(view).toHaveAttribute('data-mur','blender');await expect(page.locator('#resume')).toBeEnabled();
  expect(serialize(await read(page))).toBe(serialize(before));
  await page.locator('#resume').click();
  expect((await read(page)).buildings).toEqual(s.buildings);
});

test('diagnostic keyboard E before actual rotated frame is refused without debit; fresh genuine frame admits new gesture',async({page})=>{
  test.setTimeout(85000);await page.setViewportSize({width:1280,height:720});await page.addInitScript(()=>{
   const w=window as any,raf=window.requestAnimationFrame.bind(window),pending:FrameRequestCallback[]=[];
   w._murHoldFrame=false;w._murPendingFrames=()=>pending.length;w._murReleaseFrame=()=>{w._murHoldFrame=false;for(const cb of pending.splice(0))raf(cb);};
   window.requestAnimationFrame=cb=>raf(now=>{if(w._murHoldFrame)pending.push(cb);else cb(now);});
  });
  await page.route(asset,r=>r.abort());await prepared(page);await page.locator('#continue').click();const view=page.locator('canvas');await expect(view).toHaveAttribute('data-rivage','blender');await waitRefugeReady(page);await expect(page.locator('#pause-panel')).toBeHidden();
  await page.keyboard.press('b');await page.locator('[data-build="mur"]').click();await expect(view).toHaveAttribute('data-mur-preview','rivage');
  const witness=async()=>JSON.parse(await view.getAttribute('data-construction-assist-preview')??'null');
  await expect.poll(witness).toEqual({kind:'mur',pose:{x:-9,z:17,a:0},choice:'primary',parts:1});await expect(page.locator('#place')).toBeEnabled();const before=await read(page);
  try{
   await page.evaluate(()=>{(window as any)._murHoldFrame=true;});
   await page.keyboard.press('r');await expect.poll(witness).toBeNull();await expect(page.locator('#place')).toBeDisabled();
   await expect.poll(()=>page.evaluate(()=>(window as any)._murPendingFrames())).toBeGreaterThan(0);
   await page.keyboard.press('e');await expect(page.locator('#notice')).toHaveText('Attends l’aperçu 3D exact.');
   const refused=await read(page);expect(refused.buildings).toEqual(before.buildings);expect(refused.bag).toEqual(before.bag);expect(refused.serial).toBe(before.serial);
   await page.evaluate(()=>{(window as any)._murReleaseFrame();});
   await expect.poll(witness).toEqual({kind:'mur',pose:{x:-9,z:17,a:Math.PI/4},choice:'primary',parts:1});await expect(page.locator('#place')).toBeEnabled();
   await page.keyboard.press('e');const paid=await read(page);expect(paid.buildings).toMatchObject([{kind:'mur',x:-9,z:17,a:Math.PI/4}]);expect(paid.bag).toEqual({bois:5,pierre:0,fibre:1,baies:0});expect(paid.serial).toBe(before.serial+1);
  }finally{await page.evaluate(()=>{(window as any)._murReleaseFrame();}).catch(()=>{});}
});
