import {installAtRefuge,resumeSailStance} from './sail-browser-fixture.ts';
import {chooseAndInstallSailFixture} from './sail-install-fixture.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,restore,serialize,place,choose,warmth,type State} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/abri-*.glb';
async function resume(p:Page,s:State|string,tap=false){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:typeof s==='string'?s:serialize(s)});
  await p.goto('/');
  const button=p.locator('#continue');await (tap?button.tap():button.click());
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
function prepared(t:number,x=-8,z=5.2,a=0){
  const s=newWorld(42);s.t=t;s.dawn=true;s.bag={bois:20,pierre:10,fibre:8,baies:0};
  Object.assign(s.player,{x,z,a,temp:70});return s;
}
test('PC : le vrai toit orienté protège le foyer, refus sans coût, relance et autres lots continuent',async({page},info)=>{
  test.setTimeout(95000);
  await page.setViewportSize({width:1280,height:720});
  const s=prepared(620,55,7,-Math.PI/2),errors:string[]=[];
  expect(place(s,'feu',{x:52,z:7},0).ok).toBe(true);
  expect(place(s,'mur',{x:57,z:7},0).ok).toBe(true);
  let downloads=0;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(asset,r=>{downloads++;return r.abort();});
  await resume(page,s);
  const view=page.locator('canvas');
  await expect(view).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
  await expect(view).toHaveAttribute('data-mur','blender',{timeout:14000});
  await expect(view).toHaveAttribute('data-foyer','blender',{timeout:14000});
  await expect(view).toHaveAttribute('data-foyer-flamme','eteinte');
  expect(downloads).toBe(0);
  await page.keyboard.press('b');
  await page.locator('[data-build="toit"]').click();
  await page.keyboard.press('r');
  await expect(view).toHaveAttribute('data-toit-preview','rivage');
  await expect(view).toHaveAttribute('data-toit-pose','valide');
  await expect.poll(()=>downloads).toBe(1);
  await page.keyboard.press('e');
  await expect(view).toHaveAttribute('data-foyer-flamme','allumee');
  const first=await read(page);
  expect(first.buildings.filter(b=>b.kind==='toit')).toMatchObject([{x:52,z:7,a:Math.PI/4}]);
  expect(warmth(first)).toEqual({covered:false,fire:true});
  await page.keyboard.press('b');
  await page.locator('[data-build="toit"]').click();
  await expect(view).toHaveAttribute('data-toit-pose','refuse');
  await page.keyboard.press('e');
  await expect(page.locator('#notice')).toContainText('Emplacement occupé');
  const refused=await read(page);
  expect(refused.bag).toEqual(first.bag);expect(refused.buildings).toEqual(first.buildings);
  await page.screenshot({path:info.outputPath('toit-apercu-rouge-pc.png')});
  await page.locator('#pause').click();
  const frozen=await read(page);
  await expect(page.locator('#models-status')).toContainText('Abri construit · Blender Rivage provisoire');
  await page.unroute(asset);
  await page.locator('#retry-models').click();
  await expect(view).toHaveAttribute('data-toit','blender',{timeout:14000});
  await expect(view).toHaveAttribute('data-toit-preview','blender');
  await expect(view).toHaveAttribute('data-toit-pose','refuse');
  await expect(page.locator('#models-status')).toContainText('Abri construit · Blender');
  expect(serialize(await read(page))).toBe(serialize(frozen));
  for(const model of ['treuil-rivage','mur','foyer'])await expect(view).toHaveAttribute('data-'+model,'blender');
  await page.locator('#resume').click();await page.keyboard.press('Escape');
  await page.reload();await page.locator('#continue').click();
  await expect(view).toHaveAttribute('data-toit','blender',{timeout:14000});
  await expect(view).toHaveAttribute('data-foyer-flamme','allumee');
  expect((await read(page)).buildings).toEqual(first.buildings);
  expect(errors).toEqual([]);
});

test('tactile portrait : entrer sous le vrai toit dévoile le joueur sans couper le foyer ni accélérer la pluie',async({browser},info)=>{
  test.setTimeout(85000);
  const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await ctx.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(e.message));
    await resume(p,prepared(665),true);
    const v=p.locator('canvas');
    await expect(p.locator('#time')).toContainText('Pluie');
    await p.locator('#build').tap();await p.locator('#place').tap();
    await expect(v).toHaveAttribute('data-foyer-flamme','eteinte');
    await p.locator('#build').tap();await p.locator('[data-build="toit"]').tap();
    await expect(v).toHaveAttribute('data-toit-preview','blender',{timeout:14000});
    await p.locator('#rotate').tap();await p.locator('#place').tap();
    await expect(v).toHaveAttribute('data-foyer-flamme','allumee');
    await expect(v).toHaveAttribute('data-toit-proche','aucun');
    const t=await ctx.newCDPSession(p),r=(await p.locator('#joystick').boundingBox())!;
    await t.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2+32,id:1}]});
    await expect(v).toHaveAttribute('data-toit-proche','voilee',{timeout:14000});
    await t.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await expect(p.locator('#vitals')).toContainText('À l’abri de la pluie');
    await p.screenshot({path:info.outputPath('toit-portrait-jeu-voile.png')});
    await p.locator('#build').tap();
    await expect(v).toHaveAttribute('data-toit-proche','opaque');
    await p.locator('#cancel-build').tap();
    await expect(v).toHaveAttribute('data-toit-proche','voilee');
    await p.locator('#pause').tap();
    const st=await read(p);
    expect(warmth(st)).toEqual({covered:true,fire:true});
    expect(st.buildings.filter(b=>b.kind==='toit')).toMatchObject([{x:-8,z:8,a:Math.PI/4}]);
    expect(error).toEqual([]);
  }finally{await ctx.close();}
});

test('le premier choix au treuil conserve la voile gratuite historique, distincte du toit posé ensuite',async({page})=>{
  test.setTimeout(85000);
  const s=newWorld(42);s.t=220;s.axe=true;s.dawn=true;s.bag={bois:8,pierre:4,fibre:6,baies:0};
  Object.assign(s.player,s.rack,{a:-Math.PI/2,temp:90});
  let downloads=0;
  page.on('request',r=>{if(/\/abri-.*\.glb/.test(r.url()))downloads++;});
  await resume(page,s);
  const v=page.locator('canvas');
  await expect(v).toHaveAttribute('data-treuil-rivage','blender',{timeout:14000});
  await page.locator('#gather').click();await page.locator('[data-choice="toit"]').click();
  await expect(v).toHaveAttribute('data-treuil-voile','masquee');
  await expect(v).toHaveAttribute('data-toit-premier','aucun');
  expect(downloads).toBe(0);
  const carried=await read(page);expect(carried.sailCarried).toBe(true);expect(carried.buildings).toEqual([]);
  const chosen=await installAtRefuge(page,carried);
  await expect(v).toHaveAttribute('data-toit-premier','rivage');
  expect(chosen.buildings).toMatchObject([{kind:'toit',x:s.shelter.x,z:s.shelter.z,a:0}]);
  expect(chosen.bag).toEqual(s.bag);
  await resumeSailStance(page,chosen,carried.player);
  await page.locator('#build').click();await page.locator('[data-build="toit"]').click();
  await expect(v).toHaveAttribute('data-toit-preview','blender',{timeout:14000});
  await page.locator('#place').click();
  const both=await read(page);
  expect(both.buildings).toHaveLength(2);expect(both.buildings[0]).toEqual(chosen.buildings[0]);
  expect(both.bag).toEqual({...chosen.bag,bois:4,fibre:3});
  await expect(v).toHaveAttribute('data-toit','blender');
  await expect(v).toHaveAttribute('data-toit-premier','rivage');
  expect(downloads).toBe(1);
});

test('un ancien carnet au refuge conserve la voile gratuite même à côté d’un toit construit',async({page},info)=>{
  test.setTimeout(80000);
  const old=prepared(665);
  Object.assign(old.player,old.rack);expect(chooseAndInstallSailFixture(old).ok).toBe(true);
  Object.assign(old.player,{x:old.shelter.x,z:old.shelter.z-2.65,a:0});
  expect(place(old,'toit',{x:old.shelter.x+2.6,z:old.shelter.z},0).ok).toBe(true);
  expect(place(old,'feu',{x:old.shelter.x+.22,z:old.shelter.z+.54},0).ok).toBe(true);
  // Le moteur actuel trace les toits achetés ; un carnet .30 ne le faisait pas.
  expect(old.buildings[1].roofPaid).toBe(true);
  const keyOnly=JSON.parse(serialize(old));
  delete keyOnly.buildings[1].roofPaid;
  const legacy=JSON.stringify(keyOnly);
  expect(keyOnly.buildings.map((item:any)=>Object.keys(item))).toEqual(Array(3).fill(['id','kind','x','z','a']));
  await resume(page,legacy);await waitRefugeReady(page);
  const v=page.locator('canvas');
  await expect(v).toHaveAttribute('data-toit-rendus','1|1',{timeout:14000});
  await expect(v).toHaveAttribute('data-toit-premier','rivage');
  await expect(v).toHaveAttribute('data-foyer-flamme','allumee');
  await page.screenshot({path:info.outputPath('toit-libere-et-construit-ancien-carnet.png')});
  await page.reload();await page.locator('#continue').click();await waitRefugeReady(page);
  await expect(v).toHaveAttribute('data-toit-rendus','1|1',{timeout:14000});
  await expect(v).toHaveAttribute('data-toit-premier','rivage');
  expect((await read(page)).buildings).toEqual(keyOnly.buildings);
});


test('double refus abri : refus de pose sans coût ni protection invisible',async({page})=>{
  const s=prepared(620,55,7,-Math.PI/2);expect(place(s,'feu',{x:52,z:7},0).ok).toBe(true);
  await page.route(asset,r=>r.abort());await page.route('**/rivage-*.glb',r=>r.abort());
  await resume(page,s);const view=page.locator('canvas');await expect(view).toHaveAttribute('data-foyer','blender');
  await page.locator('#build').click();await page.locator('[data-build="toit"]').click();
  await expect(view).toHaveAttribute('data-toit-preview','indisponible');const before=await read(page);
  await page.locator('#place').click();expect((await read(page)).bag).toEqual(before.bag);expect((await read(page)).buildings).toEqual(before.buildings);
  await expect(view).toHaveAttribute('data-foyer-flamme','eteinte');
  await page.locator('#cancel-build').click();await page.locator('#pause').click();await page.unroute(asset);
  await page.locator('#retry-models').click();await expect(view).toHaveAttribute('data-toit','blender');
  await page.locator('#resume').click();await page.locator('#build').click();await page.locator('[data-build="toit"]').click();await page.locator('#place').click();
  expect((await read(page)).buildings.filter(b=>b.kind==='toit')).toHaveLength(1);
  await expect(view).toHaveAttribute('data-foyer-flamme','allumee');
});

test('ancien toit invisible : garde locale du foyer indirect, carnet gelé et reprise réelle',async({page})=>{
  const s=prepared(665);s.bag={bois:40,pierre:20,fibre:20,baies:0};
  Object.assign(s.player,{x:-8,z:5.2,a:0});expect(place(s,'toit',{x:-8,z:8},0).ok).toBe(true);expect(place(s,'feu',{x:-8,z:10.4},0).ok).toBe(true);
  s.player.z=15.5;
  await page.route(asset,r=>r.abort());await page.route('**/rivage-*.glb',r=>r.abort());await resume(page,s);
  const view=page.locator('canvas');await expect(view).toHaveAttribute('data-toit','indisponible');await expect(page.locator('#resume')).toBeDisabled();
  const readPair=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],'duskvarn-v1-1');
  const frozen=await readPair();await page.waitForTimeout(300);expect(await readPair()).toEqual(frozen);
  await page.unroute(asset);await page.locator('#retry-construction').click();await expect(view).toHaveAttribute('data-toit','blender');
  await expect(page.locator('#resume')).toBeEnabled();expect(await readPair()).toEqual(frozen);
  await page.locator('#resume').click();await expect(view).toHaveAttribute('data-foyer-flamme','allumee');expect((await read(page)).buildings).toEqual(s.buildings);
});
