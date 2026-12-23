import {expect,test,type Page} from '@playwright/test';
import {act,atSea,boatPose,dist,newWorld,restore,serialize,step,useCable,worldCableRoute,type State} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/bac-cable-*.glb';
function shore(){
  const s=newWorld(42);s.t=1109;s.dawn=true;s.axe=true;s.visits.ruins=true;s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
  const r=worldCableRoute(s);Object.assign(s.player,r.source);
  expect(useCable(s,{kind:'rig'}).ok).toBe(true);
  Object.assign(s.player,{x:r.receiver.x-1.10,z:r.receiver.z+1.23});
  return s;
}
async function resume(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;

test('le bac garde quatre pierres après frein et rechargement puis ne les livre qu’une fois',async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');p.on('pageerror',e=>error.push(e.message));
    await resume(p,shore());
    await expect(canvas).toHaveAttribute('data-bac-cable','blender',{timeout:14000});
    await expect(canvas).toHaveAttribute('data-bac-pierres','0');
    await expect(p.locator('#cable-all')).toBeVisible();
    await p.locator('#cable-all').tap();await expect(canvas).toHaveAttribute('data-bac-pierres','4');
    await p.locator('#cable-brake').tap();await expect(canvas).toHaveAttribute('data-stations-motion','frein');
    const before=(await read(p));
    expect(before.cable).toMatchObject({phase:'descente',load:4,braked:true});
    await p.locator('#pause').tap();
    const paused=await read(p);
    expect(paused.cable).toEqual(before.cable);
    await p.reload();await p.locator('#continue').tap();
    await expect(canvas).toHaveAttribute('data-bac-cable','blender',{timeout:14000});
    await expect(canvas).toHaveAttribute('data-bac-pierres','4');
    expect((await read(p)).cable).toEqual(paused.cable);
    await p.locator('#cable-resume').tap();
    await expect(p.locator('#cable-collect')).toBeVisible({timeout:38000});
    await expect(canvas).toHaveAttribute('data-bac-pierres','4');
    await p.screenshot({path:info.outputPath('01-bac-quatre-pierres-portrait.png')});
    await p.locator('#cable-collect').tap();
    await expect(canvas).toHaveAttribute('data-bac-pierres','0');
    const got=await read(p);
    expect(got.bag.pierre).toBe(4);
    expect(got.cable?.phase).toBe('retour');
    await expect(p.locator('#cable-collect')).toBeHidden();
    await p.locator('#pause').tap();await p.reload();await p.locator('#continue').tap();
    await expect(p.locator('#cable-collect')).toBeHidden();
    expect((await read(p)).bag.pierre).toBe(4);
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('en PC la charge reçue reste intacte sans bac Blender puis est livrée une seule fois après retry',async({page},info)=>{
  test.setTimeout(65000);await page.setViewportSize({width:1280,height:720});
  const canvas=page.locator('canvas'),error:string[]=[],requests:string[]=[];
  page.on('pageerror',e=>error.push(e.message));
  await page.route(/bac-cable-.*\.glb/,r=>{requests.push(r.request().url());return requests.length===1?r.abort():r.continue();});
  const initial=shore();expect(useCable(initial,{kind:'dispatch',amount:1}).ok).toBe(true);
  for(let i=0;i<Math.ceil((worldCableRoute(initial).downSeconds+.1)*60);i++)step(initial,1/60,{x:0,z:0});
  expect(initial.cable).toEqual({phase:'reception',load:1});
  await resume(page,initial);await expect(canvas).toHaveAttribute('data-bac-cable','indisponible');
  await expect(canvas).toHaveAttribute('data-bac-visible','non');await expect(canvas).toHaveAttribute('data-bac-pierres','0');
  const collect=page.locator('#cable-collect');await expect(collect).toBeDisabled();
  await collect.evaluate(el=>el.dispatchEvent(new Event('click',{bubbles:true})));expect((await read(page)).bag.pierre).toBe(0);
  await page.locator('#pause').click();const paused=await read(page);expect(paused.cable).toEqual({phase:'reception',load:1});
  await expect(page.locator('#models-status')).toContainText('Bac du câble · indisponible');
  await page.locator('#retry-models').click();await expect(page.locator('#models-status')).toContainText('Bac du câble · Blender',{timeout:14000});
  expect(requests).toHaveLength(2);expect(requests[0]).not.toBe(requests[1]);expect(serialize(await read(page))).toBe(serialize(paused));
  await page.locator('#resume').click();await expect(canvas).toHaveAttribute('data-bac-pierres','1');
  await page.screenshot({path:info.outputPath('02-bac-une-pierre-pc.png')});await collect.click();
  expect((await read(page)).bag.pierre).toBe(1);await expect(collect).toBeHidden();expect(error).toEqual([]);
});
test('ancien transit local non freiné : carnet et charge conservés durant panne avant reprise réelle',async({page})=>{
  test.setTimeout(65000);
  const s=shore();expect(useCable(s,{kind:'dispatch',amount:2}).ok).toBe(true);step(s,.1,{x:0,z:0});
  const original=serialize(s),backup=serialize(shore());
  await page.addInitScript(({key,original,backup})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,original);localStorage.setItem(key+'-backup',backup);}},{key,original,backup});
  let requests=0;await page.route(/bac-cable-.*\.glb/,r=>++requests===1?r.abort():r.continue());
  await page.goto('/');await page.locator('#continue').click();
  await expect(page.locator('#cable-model-warning')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();
  const bytes=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));expect(await bytes()).toEqual([original,backup]);
  await page.locator('#retry-models').click();await expect(page.locator('canvas')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});
  await expect(page.locator('#resume')).toBeEnabled();expect(await bytes()).toEqual([original,backup]);
  await page.locator('#resume').click();await expect(page.locator('canvas')).toHaveAttribute('data-bac-pierres','2');
  await expect(page.locator('#cable-collect')).toBeVisible({timeout:38000});
  await page.locator('#cable-collect').click();expect((await read(page)).bag.pierre).toBe(2);await expect(page.locator('#cable-collect')).toBeHidden();
});

test('la ressource du bac attend d’accoster au Goulet et le bac non réparé reste vide',async({page})=>{
  test.setTimeout(50000);
  const s=newWorld(233);
  s.t=1510;s.axe=true;s.dawn=true;s.visits.ruins=true;
  Object.assign(s.player,s.rack);act(s);
  for(const point of [...s.chart.routes.large,s.chart.docks.shoal.berth]){
    for(let i=0;i<1400;i++){
      const b=boatPose(s),gap=dist(b,point);
      if(gap<1.6&&Math.abs(b.speed)<.48)break;
      const d=Math.atan2(point.x-b.x,point.z-b.z)-b.heading;
      const angle=Math.atan2(Math.sin(d),Math.cos(d));
      step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,angle*2.9)),throttle:Math.abs(angle)>.63||gap<1.4?0:gap<6?.47:1});
    }
  }
  expect(atSea(s)).toBe(true);
  let asked=0;page.on('request',r=>{if(/\/bac-cable-.*\.glb/.test(r.url()))asked++;});
  await resume(page,s);
  const canvas=page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-stations-cable','blender',{timeout:14000});
  await expect(page.locator('#hint')).toContainText('Accoster');
  expect(asked).toBe(0);
  await expect(canvas).toHaveAttribute('data-ponton','blender',{timeout:14000});
  await expect(canvas).toHaveAttribute('data-canot','blender',{timeout:14000});
  await expect(canvas).toHaveAttribute('data-bac-pierres','0');
  await page.locator('#gather').click();
  expect(atSea(await read(page))).toBe(false);
  await expect(canvas).toHaveAttribute('data-bac-cable','blender',{timeout:14000});
  await expect(canvas).toHaveAttribute('data-bac-pierres','0');
  await expect(canvas).toHaveAttribute('data-bac-visible','non');
  expect(asked).toBe(1);
});
