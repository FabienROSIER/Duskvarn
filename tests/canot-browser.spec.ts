import {expect,test,type Page} from '@playwright/test';
import {act,atSea,boatPose,dist,newWorld,restore,serialize,step,type State} from '../src/world.ts';
const key='duskvarn-v1-1',asset='**/canot-*.glb';
function shore(time=1472){
  const s=newWorld(42);s.t=time;s.axe=true;s.dawn=true;s.visits.ruins=true;
  s.choice='treuil';s.cargo='pris';
  Object.assign(s.player,s.chart.docks.home.land);
  return s;
}
async function resume(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;

test('le canot du Chenal conserve les commandes clavier et revient avec la sauvegarde réellement rejouée',async({browser},info)=>{
  test.setTimeout(55000);
  const c=await browser.newContext({viewport:{width:1280,height:720}});
  const error:string[]=[];
  try{
    let p=await c.newPage();p.on('pageerror',e=>error.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader Error'))error.push(m.text());});
    await resume(p,shore());
    await expect(p.locator('canvas')).toHaveAttribute('data-canot','blender',{timeout:14000});
    await p.getByRole('button',{name:'Chenal',exact:true}).click();
    await p.locator('#gather').click();
    const aboard=await read(p);
    expect(atSea(aboard)).toBe(true);expect(aboard.passage).toBe('chenal');
    await p.keyboard.down('w');
    try{await expect(p.locator('canvas')).toHaveAttribute('data-gesture','row');await p.waitForTimeout(1200);}
    finally{await p.keyboard.up('w');}
    await p.screenshot({path:info.outputPath('01-canot-chenal-pc.png')});
    await p.locator('#pause').click();
    const paused=await read(p);
    expect(dist(boatPose(paused),boatPose(aboard))).toBeGreaterThan(.40);
    await p.close();p=await c.newPage();p.on('pageerror',e=>error.push(e.message));
    await p.goto('/');
    expect(serialize(await read(p))).toBe(serialize(paused));
    const requested=p.waitForRequest(asset);
    await p.locator('#continue').click();await requested;
    await expect(p.locator('canvas')).toHaveAttribute('data-canot','blender',{timeout:14000});
    await expect(p.locator('#objective')).toContainText('En mer');
    await expect(p.locator('#objective')).toContainText('chenal');
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('en mer le tactile mouvement réduit protège le carnet puis reprend avec le vrai canot',async({browser},info)=>{
  test.setTimeout(55000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];
    const canvas=p.locator('canvas');let requests=0;
    p.on('pageerror',e=>error.push(e.message));
    await p.route(asset,r=>{requests++;return r.abort();});
    const s=shore(1556);act(s);
    for(let i=0;i<165;i++)step(s,1/60,{x:0,z:0},false,{steer:0,throttle:1});
    expect(atSea(s)).toBe(true);expect(s.passage).toBe('large');
    await resume(p,s);
    await expect.poll(()=>requests).toBe(1);
    await expect(canvas).toHaveAttribute('data-canot','indisponible');
    await expect(canvas).toHaveAttribute('data-rivage','blender');
    await expect(p.locator('#canot-model-warning')).toBeVisible();
    await expect(p.locator('#resume')).toBeDisabled();
    await expect(p.locator('#objective')).toContainText('En mer');
    await expect(p.locator('#time')).toContainText('Pluie');
    await p.screenshot({path:info.outputPath('02-canot-rivage-secours-portrait.png')});
    const paused=await read(p);expect(atSea(paused)).toBe(true);expect(serialize(paused)).toBe(serialize(s));
    const frozen=await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
    await p.waitForTimeout(500);expect(await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual(frozen);
    await expect(p.locator('#models-status')).toContainText('Canot · indisponible');
    await p.unroute(asset);await p.locator('#retry-canot').tap();
    await expect(p.locator('#models-status')).toContainText('Canot · Blender',{timeout:14000});
    expect(serialize(await read(p))).toBe(serialize(paused));
    await p.locator('#resume').tap();
    await expect(canvas).toHaveAttribute('data-canot','blender');
    const box=(await p.locator('#joystick').boundingBox())!;
    const touch=await c.newCDPSession(p);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2-26}]});
    try{await expect(canvas).toHaveAttribute('data-gesture','row');await p.waitForTimeout(1100);}
    finally{await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    await p.screenshot({path:info.outputPath('03-canot-large-portrait.png')});
    await p.locator('#pause').tap();
    expect(dist(boatPose(await read(p)),boatPose(paused))).toBeGreaterThan(.40);
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('le nouveau GLB ne démarre pas loin du quai avant l’aube',async({page})=>{
  const requests:string[]=[];page.on('request',r=>{if(/\/canot-.*\.glb/.test(r.url()))requests.push(r.url());});
  await resume(page,newWorld(42));
  await expect(page.locator('canvas')).toHaveAttribute('data-hero','blender');
  await expect(page.locator('canvas')).toHaveAttribute('data-rivage','blender');
  await expect(page.locator('#hint')).not.toContainText('Embarquer');
  expect(requests).toEqual([]);
});

test('départ refusé sans vrai GLB et un Rivage retardé n’écrase pas l’atlas',async({page},info)=>{
  // Deux traces GitHub (#220) épuisent 40 s au dernier geste/read ; pas de délai modèle changé.
  test.setTimeout(55000);
  const c=page.locator('canvas'),issues:string[]=[];
  page.on('pageerror',e=>issues.push(e.message));
  let release=()=>{},rivageAsked=false,canotAsked=false;
  const gate=new Promise<void>(r=>{release=r;});
  await page.route('**/rivage-*.glb',async r=>{rivageAsked=true;await gate;await r.continue();});
  await page.route(asset,r=>{canotAsked=true;return r.abort();});
  try{
    await test.step('Refus du départ, réessai, Rivage tardif et carnet intact',async()=>{
      await resume(page,shore());
      await expect.poll(()=>rivageAsked&&canotAsked).toBe(true);
      await expect(c).toHaveAttribute('data-rivage','secours');
      await expect(c).toHaveAttribute('data-canot','indisponible');
      await page.locator('#gather').click();
      const refused=await read(page);expect(atSea(refused)).toBe(false);expect(refused.nav.mode).toBe('moored');
      await page.screenshot({path:info.outputPath('04-canot-initial-sans-deux-glb.png')});
      await page.locator('#pause').click();
      const paused=await read(page);expect(atSea(paused)).toBe(false);
      await page.unroute(asset);await page.locator('#retry-models').click();
      await expect(c).toHaveAttribute('data-canot','blender',{timeout:14000});
      await expect(c).toHaveAttribute('data-rivage','secours');
      release();await expect(c).toHaveAttribute('data-rivage','blender',{timeout:14000});
      await expect(c).toHaveAttribute('data-canot','blender');
      expect(serialize(await read(page))).toBe(serialize(paused));
    },{timeout:33000});
    await test.step('Embarquement et déplacement réel',async()=>{
      await page.locator('#resume').click();await page.locator('#gather').click();const aboard=await read(page);expect(atSea(aboard)).toBe(true);
      await page.keyboard.down('w');try{await expect(c).toHaveAttribute('data-gesture','row');await page.waitForTimeout(1000);}finally{await page.keyboard.up('w');}
      await page.locator('#pause').click();expect(dist(boatPose(await read(page)),boatPose(aboard))).toBeGreaterThan(.30);
      expect(issues).toEqual([]);
    },{timeout:20000});
  }finally{release();}
});


test('ancien carnet en mer : transport suspendu, délai borné, réessai distinct et réponse tardive sans mutation',async({page})=>{
 test.setTimeout(45000);const s=shore(1556);act(s);const raw=serialize(s),backup=serialize(shore());
 let pending:import('@playwright/test').Route|undefined;const requests:string[]=[];
 await page.route(/\/canot-[^.]+\.glb(?:\?.*)?$/,async r=>{requests.push(r.request().url());if(!pending){pending=r;return;}await r.continue();});
 await page.addInitScript(({key,raw,backup})=>{localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',backup);},{key,raw,backup});
 await page.goto('/');await page.locator('#continue').click();
 const c=page.locator('canvas'),bytes=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
 await expect(page.locator('#canot-loading-notice')).toBeVisible();await expect(page.locator('#canot-loading-notice')).toHaveText('Canot : modèle 3D en cours de chargement. Navigation suspendue.');await expect(page.locator('#pause-panel')).toBeHidden();expect(await bytes()).toEqual([raw,backup]);
 await expect(c).toHaveAttribute('data-canot','indisponible',{timeout:15000});await expect(page.locator('#canot-model-warning')).toBeVisible();await expect(page.locator('#resume')).toBeDisabled();expect(await bytes()).toEqual([raw,backup]);
 await page.locator('#retry-canot').click();await expect(c).toHaveAttribute('data-canot','blender');expect(requests.length).toBe(2);expect(requests[1]).toContain('retry=2');
 await pending!.continue();expect(await bytes()).toEqual([raw,backup]);await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').click();
});

for(const deliberate of [false,true])test(`chargement sain en mer : reprise ${deliberate?'volontaire conservée':'automatique après vrai GLB'}`,async({page})=>{
 const s=shore(1556);act(s);const raw=serialize(s),backup=serialize(shore());let pending:import('@playwright/test').Route|undefined;
 await page.route(/\/canot-[^.]+\.glb(?:\?.*)?$/,async r=>{pending=r;});
 await page.addInitScript(({key,raw,backup})=>{localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',backup);},{key,raw,backup});
 await page.goto('/');await page.locator('#continue').click();
 const bytes=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
 await expect(page.locator('#canot-loading-notice')).toBeVisible();await expect(page.locator('#canot-loading-notice')).toHaveText('Canot : modèle 3D en cours de chargement. Navigation suspendue.');await expect(page.locator('#pause-panel')).toBeHidden();expect(await bytes()).toEqual([raw,backup]);
 if(deliberate){await page.locator('#pause').click();await expect(page.locator('#resume')).toBeDisabled();}
 await expect.poll(()=>!!pending).toBe(true);await pending!.continue();await expect(page.locator('canvas')).toHaveAttribute('data-canot','blender');
 if(deliberate){await expect(page.locator('#pause-panel')).toBeVisible();await expect(page.locator('#resume')).toBeEnabled();expect(await bytes()).toEqual([raw,backup]);await page.locator('#resume').click();}
 await expect(page.locator('#pause-panel')).toBeHidden();await expect(page.locator('#canot-loading-notice')).toBeHidden();
 await page.keyboard.down('w');try{await expect(page.locator('canvas')).toHaveAttribute('data-gesture','row');}finally{await page.keyboard.up('w');}
});


test('L03 : panne du vrai canot pré-aube ne bloque ni la terre ni le choix, reprise au même mouillage',async({page},info)=>{
 const s=newWorld(42);Object.assign(s.player,s.chart.docks.home.land);const initial=serialize(s);await page.route(asset,r=>r.abort());await resume(page,s);
 const canvas=page.locator('#scene');await expect(canvas).toHaveAttribute('data-canot','indisponible',{timeout:15000});await expect(page.locator('#canot-model-warning')).toBeHidden();await expect(page.locator('#voyage-bar')).toBeHidden();
 await expect(page.locator('#gather')).toHaveAccessibleName('Choisir quoi faire de la voile');await page.locator('#gather').click();await expect(page.locator('#choice-panel')).toBeVisible();await page.locator('#cancel-choice').click();
 await page.locator('#pause').click();const paused=await read(page);expect(paused.nav).toEqual(s.nav);expect(paused.bag).toEqual(s.bag);expect(paused.choice).toBeNull();expect(paused.dawn).toBe(false);expect(paused.t).toBeGreaterThanOrEqual(s.t);expect(initial).toBe(serialize(s));
 await page.unroute(asset);await page.locator('#retry-models').click();await expect(canvas).toHaveAttribute('data-canot','blender',{timeout:14000});await page.locator('#resume').click();await expect(canvas).toHaveAttribute('data-canot-amarrage',JSON.stringify({x:boatPose(s).x,z:boatPose(s).z,a:boatPose(s).heading}));await page.screenshot({path:info.outputPath('canot-amarré-avant-aube.png')});await expect(page.locator('#voyage-bar')).toBeHidden();
});
