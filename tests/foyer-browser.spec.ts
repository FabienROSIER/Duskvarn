import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,place,canPlace,warmth,type State} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/foyer-*.glb';
function shore(time=604){
  const s=newWorld(42);s.t=time;s.dawn=true;s.bag={bois:12,pierre:8,fibre:4,baies:0};
  Object.assign(s.player,{x:-8,z:5.2,a:0,temp:55});
  return s;
}
async function resume(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').click();await waitRefugeReady(p);
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
const heat=async(p:Page)=>Number((await p.locator('#vitals').textContent())?.match(/Chaleur ([0-9]+)/)?.[1]);

test('le vrai foyer à ciel ouvert s’éteint sous la pluie puis le toit le rallume, avec vrai foyer Rivage provisoire après refus du GLB',async({page},info)=>{
  test.setTimeout(64000);
  await page.setViewportSize({width:1280,height:720});
  const canvas=page.locator('canvas'),error:string[]=[];
  let requests=0;page.on('pageerror',e=>error.push(e.message));
  await page.route(asset,r=>{requests++;return r.abort();});
  const initial=shore();
  await resume(page,initial);
  await page.locator('#build').click();
  await expect(canvas).toHaveAttribute('data-foyer-preview','rivage');
  await page.locator('#place').click();
  await expect(canvas).toHaveAttribute('data-foyer-flamme','allumee');
  const first=await read(page);
  expect(first.buildings.map(b=>[b.kind,b.x,b.z])).toEqual([['feu',-8,8]]);
  expect(first.bag).toEqual({bois:9,pierre:5,fibre:4,baies:0});
  await expect.poll(()=>requests).toBe(1);
  await expect(page.locator('#time')).toContainText('Pluie',{timeout:24000});
  await expect(canvas).toHaveAttribute('data-foyer-flamme','eteinte');
  const wet=await heat(page);
  await expect.poll(()=>heat(page)).toBeLessThan(wet);
  await page.screenshot({path:info.outputPath('01-foyer-pluie-eteint-pc.png')});
  const cooled=await heat(page);
  await page.locator('#build').click();
  await page.locator('[data-build="toit"]').click();
  await page.locator('#place').click();
  await expect(canvas).toHaveAttribute('data-foyer-flamme','allumee');
  await expect.poll(()=>heat(page)).toBeGreaterThan(cooled);
  await page.locator('#pause').click();
  const paused=await read(page);
  expect(paused.buildings.map(b=>[b.kind,b.x,b.z])).toEqual([['feu',-8,8],['toit',-8,8]]);
  expect(paused.bag).toEqual({bois:5,pierre:5,fibre:1,baies:0});
  expect(warmth(paused)).toEqual({covered:false,fire:true});
  await expect(page.locator('#models-status')).toContainText('Foyer · Blender Rivage provisoire');
  await page.unroute(asset);await page.locator('#retry-models').click();
  await expect(page.locator('#models-status')).toContainText('Foyer · Blender',{timeout:14000});
  expect(serialize(await read(page))).toBe(serialize(paused));
  await page.locator('#resume').click();
  await page.screenshot({path:info.outputPath('02-foyer-sous-toit-retry-pc.png')});
  await page.reload();await page.locator('#continue').click();await waitRefugeReady(page);
  await expect(canvas).toHaveAttribute('data-foyer','blender',{timeout:14000});
  await expect(canvas).toHaveAttribute('data-foyer-flamme','allumee');
  expect((await read(page)).buildings).toEqual(paused.buildings);
  expect(error).toEqual([]);
});

test('la reprise de nuit en portrait garde le foyer allumé sous roche sans prétendre abriter le joueur',async({browser},info)=>{
  test.setTimeout(46000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');p.on('pageerror',e=>error.push(e.message));
    const s=shore(751);Object.assign(s.player,{x:s.shelter.x,z:s.shelter.z+2.48,a:Math.PI,temp:57});
    expect(place(s,'feu',{x:s.shelter.x+.82,z:s.shelter.z+1.04},0).ok).toBe(true);
    await resume(p,s);
    await expect(canvas).toHaveAttribute('data-foyer','blender',{timeout:14000});
    await expect(canvas).toHaveAttribute('data-foyer-flamme','allumee');
    await expect(p.locator('#time')).toContainText('Nuit');
    await expect(p.locator('#time')).toContainText('Pluie');
    await expect(p.locator('#vitals')).not.toContainText('À l’abri de la pluie');
    await expect.poll(()=>heat(p)).toBeGreaterThan(s.player.temp+3);
    await p.screenshot({path:info.outputPath('03-foyer-nuit-sous-roche-portrait.png')});
    await p.locator('#pause').tap();
    expect(warmth(await read(p))).toEqual({covered:false,fire:true});
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('en paysage l’aperçu demande le vrai maillage et la pose garde le même anneau',async({browser},info)=>{
  test.setTimeout(47000);
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');p.on('pageerror',e=>error.push(e.message));
    let calls=0;p.on('request',r=>{if(/\/foyer-.*\.glb/.test(r.url()))calls++;});
    await resume(p,shore(219));
    await expect(canvas).toHaveAttribute('data-rivage','blender');
    expect(calls).toBe(0);
    await p.locator('#build').tap();
    await expect(canvas).toHaveAttribute('data-foyer-preview','blender',{timeout:14000});
    await p.screenshot({path:info.outputPath('04-foyer-apercu-paysage.png')});
    expect(calls).toBe(1);
    await p.locator('#place').tap();
    await expect(canvas).toHaveAttribute('data-foyer-preview','aucun');
    await expect(canvas).toHaveAttribute('data-foyer','blender');
    await expect(canvas).toHaveAttribute('data-foyer-flamme','allumee');
    expect((await read(p)).buildings).toMatchObject([{kind:'feu',x:-8,z:8}]);
    expect(calls).toBe(1);expect(error).toEqual([]);
    await p.screenshot({path:info.outputPath('05-foyer-pose-paysage.png')});
  }finally{await c.close();}
});


test('double refus du foyer : pas de dépense sans vrai modèle, retry puis pose unique',async({page})=>{
  const canvas=page.locator('canvas');await page.route(asset,r=>r.abort());await page.route('**/rivage-*.glb',r=>r.abort());
  await resume(page,shore(219));await page.locator('#build').click();
  await expect(canvas).toHaveAttribute('data-foyer-preview','indisponible');
  const before=await read(page),pose=page.locator('#place'),status=page.locator('#build-placement-status');
  // The actual native slot is valid; the double GLB refusal alone must prevent payment.
  expect(canPlace(before,'feu',{x:-8,z:8},0).ok).toBe(true);
  await expect(status).toHaveAttribute('data-valid','false');
  await expect(status).toContainText('Modèle 3D indisponible');
  await expect(pose).toBeDisabled();await expect(pose).not.toHaveClass(/primary/);
  await expect(pose).toBeInViewport({ratio:1});
  const box=(await pose.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  const x=box.x+box.width/2,y=box.y+box.height/2;
  expect(await page.evaluate(({x,y})=>document.getElementById('place')!.contains(document.elementFromPoint(x,y)),{x,y})).toBe(true);
  await page.mouse.click(x,y);
  await expect(canvas).toHaveAttribute('data-foyer-preview','indisponible');
  expect((await read(page)).bag).toEqual(before.bag);expect((await read(page)).buildings).toEqual(before.buildings);
  await page.locator('#cancel-build').click();await page.locator('#pause').click();await page.unroute(asset);
  const retry=page.waitForRequest(r=>/foyer-.*\.glb\?retry=/.test(r.url()));
  await page.locator('#retry-models').click();await retry;
  await expect(canvas).toHaveAttribute('data-foyer','blender');await page.locator('#resume').click();
  await page.locator('#build').click();
  await expect(canvas).toHaveAttribute('data-foyer-preview','blender');
  await expect(status).toHaveAttribute('data-valid','true');
  await expect(pose).toBeEnabled();
  await pose.click();
  await expect(canvas).toHaveAttribute('data-foyer','blender');
  await expect(page.locator('#build-panel')).toBeHidden();
  expect((await read(page)).buildings.map(b=>[b.kind,b.x,b.z])).toEqual([['feu',-8,8]]);
  expect((await read(page)).bag).toEqual({bois:9,pierre:5,fibre:4,baies:0});
});

test('ancien foyer sans base : pause proche, deux octets préservés, réponse tardive ignorée',async({page})=>{
  const s=shore(219);expect(place(s,'feu',{x:-8,z:8},0).ok).toBe(true);
  const initial=serialize(s),backup=initial.replace('"t":219','"t":218');
  await page.addInitScript(({key,backup})=>localStorage.setItem(key+'-backup',backup),{key,backup});
  await page.route('**/rivage-*.glb',r=>r.abort());
  let release!:()=>void;const hold=new Promise<void>(r=>release=r);
  await page.route(asset,async r=>{if(r.request().url().includes('retry='))return r.continue();await hold;try{await r.continue();}catch{}});
  await resume(page,s);await expect(page.locator('canvas')).toHaveAttribute('data-foyer','indisponible',{timeout:15000});
  await expect(page.locator('#resume')).toBeDisabled();const readPair=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  const frozen=await readPair();await page.waitForTimeout(300);expect(await readPair()).toEqual(frozen);
  await page.locator('#retry-construction').click();await expect(page.locator('canvas')).toHaveAttribute('data-foyer','blender');
  release();await expect(page.locator('#resume')).toBeEnabled();expect(await readPair()).toEqual(frozen);
  await page.locator('#resume').click();expect((await read(page)).buildings).toEqual(s.buildings);
});
