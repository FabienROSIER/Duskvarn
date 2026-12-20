import {expect,test,type Page,type Browser} from '@playwright/test';
import {newWorld,restore,serialize,useCable,worldCableRoute,voyageStatus,type State} from '../src/world.ts';

const SAVE='duskvarn-v1-1';
const compact={width:320,height:568};
function ready(rain:boolean){
  const s=newWorld(42);
  s.t=rain?655:498;
  s.dawn=s.axe=s.visits.ruins=true;
  Object.assign(s.player,s.chart.docks.home.land);
  return s;
}
async function boot(browser:Browser,s:State,viewport=compact){
  const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const p=await c.newPage();
  const clock=new Date('2026-12-20T01:51:00Z');
  await p.clock.install({time:clock});
  await p.clock.pauseAt(new Date(clock.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw)},{key:SAVE,raw:serialize(s)});
  await p.goto('/');
  const input=await c.newCDPSession(p);
  const tap=async(sel:string)=>{
    const point=(await p.locator(sel).boundingBox())!;
    expect(point,sel).not.toBeNull();
    const x=point.x+point.width/2,y=point.y+point.height/2;
    expect(await p.evaluate(({x,y,sel})=>Boolean(document.elementFromPoint(x,y)?.closest(sel)),{x,y,sel}),sel+' au toucher').toBe(true);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.clock.runFor(190);
  };
  await tap('#continue');
  return {c,p,tap,read:async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,SAVE))!};
}
async function layout(p:Page){
  return p.evaluate(()=>{
    const box=(sel:string)=>{const r=document.querySelector(sel)!.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width};};
    const contents=['#voyage-info','#voyage-estimate','#sail-wide-why','#sail-wide-cold','#sail-lee-why','#sail-lee-cold'];
    return {bar:box('#voyage-bar'),hud:box('#hud'),camera:box('.cameras'),gather:box('#gather'),wide:box('#sail-wide'),lee:box('#sail-lee'),
      contents:contents.map(sel=>({sel,...box(sel),text:document.querySelector(sel)!.textContent}))};
  });
}
async function check(p:Page,opts:{flow?:boolean,max?:number,capture?:string}={}){
  const d=await layout(p),v=p.viewportSize()!;
  expect(d.bar.left).toBeGreaterThanOrEqual(0);
  expect(d.bar.right).toBeLessThanOrEqual(v.width);
  if(opts.flow)expect(d.bar.top,'sous les vitaux élevés, sans chevauchement').toBeGreaterThanOrEqual(d.hud.bottom+3);
  if(opts.max!==undefined)expect(d.bar.bottom,'rendre au quai le centre de l’image').toBeLessThanOrEqual(opts.max);
  expect(d.bar.bottom).toBeLessThan(d.gather.top);
  expect(d.wide.height).toBeGreaterThanOrEqual(44);
  expect(d.lee.height).toBeGreaterThanOrEqual(44);
  expect(d.wide.width).toBeGreaterThanOrEqual(44);
  expect(d.lee.width).toBeGreaterThanOrEqual(44);
  for(const item of d.contents){
    expect(item.text,item.sel).toBeTruthy();
    expect(item.left,item.sel).toBeGreaterThanOrEqual(d.bar.left);
    expect(item.right,item.sel).toBeLessThanOrEqual(d.bar.right);
    expect(item.bottom,item.sel).toBeLessThanOrEqual(d.bar.bottom);
  }
  if(opts.capture){
    console.log('comparateur : bas %d px ; boutons %d/%d px',d.bar.bottom,d.wide.height,d.lee.height);
    await p.screenshot({path:opts.capture});
  }
  return d;
}

test('quai à 320 × 568 : le comparateur sec libère le centre et le Large embarque',async({browser},info)=>{
  const {c,p,tap,read}=await boot(browser,ready(false));
  try{
    await expect(p.locator('#voyage-info')).toContainText('Sans pluie');
    await check(p,{flow:true,max:232,capture:info.outputPath('quai-sec.png')});
    await tap('#sail-lee');await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    await tap('#sail-wide');await expect(p.locator('#sail-wide')).toHaveAttribute('aria-pressed','true');
    await tap('#gather');
    expect((await read()).nav).toMatchObject({mode:'sailing',lastDock:'home'});
    expect((await read()).passage).toBe('large');
    await expect(p.locator('#route-picks')).toBeHidden();
  }finally{await c.close();}
});

test('quai à 320 × 568 : la pluie conserve le conseil, les deux estimations et le départ du Chenal',async({browser},info)=>{
  const {c,p,tap,read}=await boot(browser,ready(true));
  try{
    await expect(p.locator('#voyage-info')).toContainText('Pluie forte');
    await check(p,{flow:true,max:232,capture:info.outputPath('quai-pluie.png')});
    await tap('#sail-wide');
    await tap('#sail-lee');await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    await tap('#gather');expect((await read()).passage).toBe('chenal');
    expect((await read()).nav.mode).toBe('sailing');
  }finally{await c.close();}
});

test('à couvert avec des vitaux hauts, le panneau suit leur flux même avec le texte agrandi',async({browser})=>{
  const s=ready(true);s.bag={bois:1200,pierre:1400,fibre:1600,baies:900};
  Object.assign(s.player,{temp:35,stamina:11,hp:79});
  s.buildings=[{id:'pose-1',kind:'toit',x:s.player.x+1.35,z:s.player.z,a:0}];s.serial=1;
  const {c,p,tap,read}=await boot(browser,s);
  try{
    await expect(p.locator('#sheltered')).toBeVisible();
    const normal=await check(p,{flow:true});
    // Au zoom texte, on privilégie le flux, pas le plafond esthétique de la police normale.
    await p.addStyleTag({content:'html {font-size: 17px}'});
    const d=await check(p,{flow:true});
    expect(normal.hud.bottom).toBeGreaterThan(135);
    expect(d.bar.top).toBeGreaterThanOrEqual(normal.bar.top);
    await tap('#sail-lee');
    await tap('#gather');expect((await read()).passage).toBe('chenal');
    expect((await read()).nav.mode).toBe('sailing');
  }finally{await c.close();}
});

test('portrait très court : le panneau n’apparaît pas sur les commandes de caméra',async({browser})=>{
  const {c,p,tap,read}=await boot(browser,ready(false),{width:320,height:480});
  try{
    const d=await check(p,{flow:true});
    expect(d.bar.right).toBeLessThan(d.camera.left);
    await tap('#camera-right');
    await tap('#sail-lee');await expect(p.locator('#sail-lee')).toHaveAttribute('aria-pressed','true');
    await tap('#gather');expect((await read()).nav.mode).toBe('sailing');
  }finally{await c.close();}
});

for(const viewport of [{width:390,height:844},{width:844,height:390}])test('format '+viewport.width+'×'+viewport.height+' : comparaison et commandes inchangées',async({browser})=>{
  const {c,p,tap,read}=await boot(browser,ready(true),viewport);
  try{
    const d=await check(p);
    expect(d.bar.width).toBeCloseTo(Math.min(219,viewport.width*.56),0);
    expect(d.bar.top).toBe(viewport.height===844?142:73);
    await tap('#sail-lee');
    await tap('#gather');expect((await read()).nav.mode).toBe('sailing');
  }finally{await c.close();}
});

test('Goulet : passe de retour et câble restent de vraies commandes, puis accostage',async({browser},info)=>{
  const s=ready(true);
  s.region='shoal';s.shoalVisited=true;s.nav={version:1,dock:'shoal',mode:'moored'};
  Object.assign(s.player,worldCableRoute(s).source);
  expect(useCable(s,{kind:'rig'}).ok).toBe(true);
  Object.assign(s.player,s.chart.docks.shoal.land);
  const {c,p,tap,read}=await boot(browser,s);
  try{
    await expect(p.locator('#cable-panel')).toBeVisible();
    await tap('#voyage-expand');
    const d=await check(p,{flow:true,max:248,capture:info.outputPath('goulet-cable.png')});
    expect(d.bar.left).toBeGreaterThan(d.camera.right);
    await tap('#sail-lee');
    await tap('#cable-all');expect((await read()).cable).toMatchObject({phase:'descente',load:4});
    await tap('#gather');expect((await read()).nav).toMatchObject({mode:'sailing',lastDock:'shoal'});
    await expect(p.locator('#route-picks')).toBeHidden();
  }finally{await c.close();}
  const sea=ready(false),berth=sea.chart.docks.shoal.berth;
  sea.nav={version:1,mode:'sailing',lastDock:'home',...berth,heading:Math.PI,speed:0};
  Object.assign(sea.player,berth);
  expect(voyageStatus(sea).action).toBe('dock');
  const stop=await boot(browser,sea);
  try{
    await expect(stop.p.locator('#gather span')).toHaveText('Accoster');
    await expect(stop.p.locator('#route-picks')).toBeHidden();
    await stop.tap('#gather');expect((await stop.read()).nav).toMatchObject({mode:'moored',dock:'shoal'});
  }finally{await stop.c.close();}
});
