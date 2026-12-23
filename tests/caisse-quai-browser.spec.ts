import {waitFendReady} from './fend-ready.ts';
import {waitVestigesReady} from './vestiges-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {choose,dist,newWorld,restore,serialize,step} from '../src/world.ts';

const key='duskvarn-v1-1';
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
const waitFrame=(p:Page)=>p.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));

async function prepare(p:Page,spot:'quai'|'hors'|'ruines'){
  const s=newWorld(42);s.t=876;s.axe=true;
  Object.assign(s.player,s.rack,{temp:100});
  expect(choose(s,'treuil').ok).toBe(true);
  for(let i=0;i<48;i++)step(s,.25,{x:0,z:0});
  expect(s.cargo).toBe('livre');
  s.t=918;s.dawn=true;
  if(spot==='hors')s.player.x-=5.65;
  if(spot==='ruines')Object.assign(s.player,s.ruins);
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
}

// Probe de rendu : une seule primitive Cargo de 488 triangles dans le treuil 0.1.31+.
// La capture témoin ne touche ni à la position ni à l'état du jeu et n'est pas livrée comme capture de gameplay.
async function probe(p:Page){
  await p.addInitScript(()=>{
    const instrument=window as Window&{__caisseProbe:{skip:boolean,seen:boolean}};
    instrument.__caisseProbe={skip:false,seen:false};
    const proto=WebGL2RenderingContext.prototype,previous=proto.drawElements;
    proto.drawElements=function(mode,n,type,offset){
      if(mode===4&&n===1464){instrument.__caisseProbe.seen=true;if(instrument.__caisseProbe.skip)return;}
      previous.call(this,mode,n,type,offset);
    };
  });
}

async function pixelDelta(page:Page,a:Buffer,b:Buffer){
  return page.evaluate(async({a,b})=>{
    async function pixels(value:string){
      const image=await createImageBitmap(new Blob([Uint8Array.from(atob(value),s=>s.charCodeAt(0))],{type:'image/png'}));
      const cv=new OffscreenCanvas(image.width,image.height),cx=cv.getContext('2d')!;
      cx.drawImage(image,0,0);
      return cx.getImageData(0,0,cv.width,cv.height).data;
    }
    const [x,y]=await Promise.all([pixels(a),pixels(b)]);
    let diff=0;
    for(let i=0;i<x.length;i+=4){
      if(Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]))>2)diff++;
    }
    return diff;
  },{a:a.toString('base64'),b:b.toString('base64')});
}

test('portrait à l’aube : viser et ouvrir la caisse qui était masquée par la voile',async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage();
    const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
    await probe(p);await prepare(p,'quai');await p.locator('#continue').tap();
    const view=p.locator('canvas'),marker=p.locator('.world-marker');
    await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
    await expect(view).toHaveAttribute('data-quai-rivage-seed','42');
    await expect(view).toHaveAttribute('data-hero','blender',{timeout:14000});
    await expect(view).toHaveAttribute('data-treuil-caisse','livree');
    await waitFendReady(p);
    await p.locator('#camera-right').tap();await p.locator('#camera-right').tap();
    await expect(p.locator('#objective')).toHaveText('Au quai · caisse à ouvrir');
    await expect.soft(p.locator('#hint')).toHaveText('Ouvrir la caisse du quai',{timeout:2500});
    await expect.soft(p.locator('#gather')).toHaveAttribute('aria-label','Ouvrir la caisse du quai',{timeout:2500});
    await expect.soft(p.locator('#gather span')).toHaveText('Ouvrir',{timeout:2500});
    await expect.soft(marker).toBeVisible({timeout:2500});
    await expect.soft(marker).toHaveText('Caisse',{timeout:2500});
    await expect.soft(view).toHaveAttribute('data-treuil-lecture','voilee',{timeout:2500});
    expect(await p.locator('#gather span').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    await p.screenshot({path:info.outputPath('caisse-aube-plus90-portrait.png')});
    await p.locator('#pause').tap();
    const pauseStyle='#pause-panel {visibility:hidden!important}';
    const withoutHUD=()=>p.screenshot({style:pauseStyle});
    const normal=await withoutHUD();
    await p.evaluate(()=>{(window as Window&{__caisseProbe:{skip:boolean}}).__caisseProbe.skip=true;});await waitFrame(p);
    const sans=await withoutHUD();
    await p.evaluate(()=>{(window as Window&{__caisseProbe:{skip:boolean}}).__caisseProbe.skip=false;});await waitFrame(p);
    expect(await p.evaluate(()=>(window as Window&{__caisseProbe:{seen:boolean}}).__caisseProbe.seen)).toBe(true);
    const reference=await withoutHUD();
    expect(await pixelDelta(p,normal,reference)).toBe(0);
    const visiblePixels=await pixelDelta(p,normal,sans);
    console.log('Caisse à +90° portrait, pixels WebGL visibles à seuil 2 :',visiblePixels);
    await info.attach('pixels-caisse', {body:JSON.stringify({visiblePixels}),contentType:'application/json'});
    expect.soft(visiblePixels).toBeGreaterThan(80);
    await p.locator('#resume').tap();
    await p.locator('#gather').tap();
    const opened=await read(p);
    expect(opened.cargo).toBe('pris');
    expect(opened.bag).toEqual({bois:5,pierre:3,fibre:2,baies:0});
    await expect(view).toHaveAttribute('data-treuil-caisse','masquee');
    await expect(p.locator('#gather')).toHaveAccessibleName('Embarquer vers l’autre rive');
    await expect(p.locator('#hint')).not.toContainText('Stèle');
    await p.reload();await p.locator('#continue').tap();
    expect((await read(p)).bag).toEqual(opened.bag);
    expect((await read(p)).cargo).toBe('pris');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('PC : hors rayon le quai reste un repère sans permettre d’ouvrir la caisse à distance, et ni la voile ni le stock ne changent',async({page},info)=>{
  test.setTimeout(65000);
  await page.setViewportSize({width:1280,height:720});
  await prepare(page,'hors');await page.locator('#continue').click();
  const view=page.locator('canvas');
  await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
    await expect(view).toHaveAttribute('data-quai-rivage-seed','42');
  await page.locator('#camera-right').click();await page.locator('#camera-right').click();
  await expect(page.locator('#objective')).toHaveText('Au Rivage · caisse au quai');
  await expect(page.locator('#hint')).toContainText('Treuil :');
  await expect(page.locator('#hint [role=img]')).toBeVisible();
  await expect(page.locator('#gather')).toHaveAttribute('aria-label','Agir');
  await expect(page.locator('.world-marker')).not.toHaveText('Caisse');
  await expect(view).not.toHaveAttribute('data-treuil-lecture','voilee');
  await page.keyboard.press('e');
  const waiting=await read(page);
  expect(dist(waiting.player,waiting.rack)).toBeGreaterThan(4.4);
  expect(waiting.cargo).toBe('livre');
  await page.screenshot({path:info.outputPath('aube-hors-rayon.png')});
});

test('PC : la stèle se lit à l’aube sans prendre la caisse non ouverte au quai',async({page},info)=>{
  test.setTimeout(65000);
  await prepare(page,'ruines');await page.locator('#continue').click();await waitVestigesReady(page);
  await expect(page.locator('#objective')).toHaveText('Ruines · stèle brisée');
  await expect(page.locator('#hint')).toHaveText('Lire la stèle brisée');
  await expect(page.locator('#gather')).toHaveAccessibleName('Lire la stèle brisée');
  await page.keyboard.press('e');
  const learned=await read(page);
  expect(learned.visits.ruins).toBe(true);expect(learned.cargo).toBe('livre');
  expect(learned.bag).toEqual({bois:0,pierre:0,fibre:0,baies:0});
  await expect(page.locator('#objective')).toHaveText('Au Rivage · caisse au quai');
  await page.screenshot({path:info.outputPath('aube-stele-prioritaire.png')});
});

test('la caisse reste guidée avec le vrai Blender Rivage provisoire avant la relève par la voile dédiée',async({page},info)=>{
  test.setTimeout(80000);
  const model='**/treuil-rivage-*.glb';
  let requests=0;await page.route(model,r=>{requests++;return r.abort();});
  await prepare(page,'quai');await page.locator('#continue').click();
  const view=page.locator('canvas');await expect.poll(()=>requests).toBe(1);
  await expect(view).toHaveAttribute('data-treuil-rivage','rivage');
  await expect(view).toHaveAttribute('data-quai-rivage-seed','42');
  await expect(view).toHaveAttribute('data-fend-sel','blender',{timeout:14000});
  if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').click();}
  await page.locator('#camera-right').click();await page.locator('#camera-right').click();
  await expect(page.locator('#gather')).toHaveAttribute('aria-label','Ouvrir la caisse du quai');
  await expect(page.locator('.world-marker')).toHaveText('Caisse');
  await page.screenshot({path:info.outputPath('caisse-quai-secours.png')});
  await page.locator('#pause').click();
  const saved=serialize(await read(page));
  await page.unroute(model);await page.locator('#retry-models').click();
  await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
    await expect(view).toHaveAttribute('data-quai-rivage-seed','42');
  await expect(view).toHaveAttribute('data-treuil-lecture','voilee');
  expect(serialize(await read(page))).toBe(saved);
  await page.locator('#resume').click();await page.keyboard.press('e');
  expect((await read(page)).cargo).toBe('pris');
  await expect(view).toHaveAttribute('data-treuil-lecture','opaque');
});
