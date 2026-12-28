import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type BrowserContext,type TestInfo} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {carriedCounterweightPresentation,dist,footInteraction,newWorld,restore,serialize,useCarrelet,worldCarreletStatus,worldPatelleSite,type State} from '../src/world.ts';
const key='duskvarn-v1-1';
const portrait={viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'} as const;

function atGoulet() {
  const s=newWorld(42);
  Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
  s.visits.ruins=true;
  Object.assign(s.player,s.chart.docks.shoal.land);
  return s;
}
async function boot(c:BrowserContext,s:State,info:TestInfo) {
  const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  const clock=new Date('2026-12-20T08:00:00Z'),start=serialize(s);
  await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
  await p.addInitScript(({key,start})=>{if(!localStorage.getItem(key))localStorage.setItem(key,start);},{key,start});
  await p.goto('/');
  const tick=(ms:number)=>p.clock.runFor(ms);
  const center=async(sel:string)=>{
    const b=await p.locator(sel).boundingBox();expect(b,sel).not.toBeNull();
    return {x:b!.x+b!.width/2,y:b!.y+b!.height/2};
  };
  const tap=async(sel:string)=>{
    const {x,y}=await center(sel);
    expect(await p.evaluate(({x,y,sel})=>{
      const hit=document.elementFromPoint(x,y),expected=document.querySelector(sel);
      return hit!==null&&expected!==null&&expected.contains(hit);
    },{x,y,sel}),sel+' doit être réellement sous le doigt').toBe(true);
    await p.touchscreen.tap(x,y);
  };
  const move=async(dx:number,dy:number,ms:number,settle=120)=>{
    const hit=await center('#joystick');
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[hit]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:hit.x+dx,y:hit.y+dy}]});
    try{await holdNativeTouch(()=>tick(ms));}finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    if(settle)await tick(settle);
  };
  const capture=async(name:string)=>{
    const {data}=await input.send('Page.captureScreenshot',{format:'png'});
    await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
    await writeFile(info.outputPath(name+'.json'),JSON.stringify({
      objective:await p.locator('#objective').textContent(),hint:await p.locator('#hint').textContent(),
      flèches:await p.locator('#hint svg').count(),repèreMonde:await p.locator('.world-marker').isVisible(),cable:await p.locator('#cable-status').textContent(),
      action:await p.locator('#gather').getAttribute('aria-label'),
    },null,2));
  };
  const bytes=()=>p.evaluate(key=>localStorage.getItem(key)!,key);
  const raw=async(name:string)=>{const a=await bytes();await writeFile(info.outputPath(name+'.sav'),a);return restore(a)!;};
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await tick(220);await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});
  return {p,tick,tap,move,capture,bytes,raw,errors};
}

test('ponton et plateau : ni carrière imposée ni flèche vers le canot, carte vraie et départ volontaire',async({browser},info)=>{
  test.setTimeout(65_000);
  const c=await browser.newContext(portrait),s=atGoulet();
  try{
    const {p,tap,move,tick,capture,raw,errors}=await boot(c,s,info);
    const objective=p.locator('#objective'),hint=p.locator('#hint'),gather=p.locator('#gather');
    await capture('01-ponton');
    await expect.soft(objective).toHaveText('Goulet noir · exploration libre',{timeout:1100});
    await expect.soft(p.locator('#cable-panel')).toBeHidden({timeout:1100});
    await expect.soft(hint.locator('svg')).toHaveCount(0,{timeout:1100});
    await expect(p.locator('.world-marker')).toBeHidden();
    await expect(gather).toHaveAccessibleName('Rembarquer vers le premier rivage');
    const plateau=s.shoal.plateau;
    expect(dist(s.player,plateau)).toBeGreaterThan(7);
    await tap('#map-open');
    await expect(p.locator('#map-svg')).toHaveAttribute('data-view','shoal');
    await expect(p.locator('#map-legend')).toContainText('Ponton');
    await expect(p.locator('#map-legend')).not.toContainText('Réserve de basalte');
    await capture('02-carte-inconnue');
    await tap('#map-close');await tap('#pause');
    const atDock=await raw('02-ponton');expect(atDock.shoalReserveSeen).toBeUndefined();
    await tap('#resume');
    await move(27,0,1800);
    await capture('03-plateau-sans-ordre');
    await expect.soft(hint).not.toContainText(/Réserve haute|Canot :|Plateau sous le vent · [0-9]/,{timeout:1100});
    await expect.soft(hint.locator('svg')).toHaveCount(0,{timeout:1100});
    await expect(hint).toHaveText(/À pied sur le Goulet|Plateau sous le vent/);
    await expect(p.locator('.world-marker')).toBeHidden();
    await tap('#pause');
    const x=await raw('03-plateau');
    expect(dist(atDock.player,x.player)).toBeGreaterThan(3);
    expect(x.shoalReserveSeen).toBeUndefined();
    await tap('#resume');await move(-27,0,1800);
    await expect(gather).toHaveAccessibleName('Rembarquer vers le premier rivage');
    await capture('04-cale-comment-repartir');
    await tap('#gather');await tick(160);
    const left=await raw('04-reparti');
    expect(left.nav.mode).toBe('sailing');
    expect(left.shoal.reserve.left).toBe(4);
    expect(left.shoalReserveSeen).toBeUndefined();
    expect(left.bag).toEqual(s.bag);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('après le vrai montage suivi de la pêche : pas de nouvelle consigne de carrière',async({browser},info)=>{
  test.setTimeout(65_000);
  const c=await browser.newContext(portrait),s=atGoulet();
  try{
    const {block,lever}=worldCarreletStatus(s)!.site;
    Object.assign(s.player,block);expect(useCarrelet(s,'lift').ok).toBe(true);
    Object.assign(s.player,lever);
    // New title is the persistent held-state, not a destination order; retain
    // the real destination through the native guide and the available action.
    const native=carriedCounterweightPresentation(s);
    expect(native?.guide?.target).toEqual(lever);
    expect(native?.guide?.objective).toBe('Contrepoids · monte-le au carrelet');
    expect(dist(s.player,native!.guide!.target)).toBeLessThanOrEqual(native!.guide!.reach);
    const foot=footInteraction(s);expect(foot).toMatchObject({kind:'carrelet',action:'install',hint:'Installer le contrepoids au carrelet'});
    const {p,tap,tick,capture,raw,bytes,errors}=await boot(c,s,info);
    const objective=p.locator('#objective'),hint=p.locator('#hint'),gather=p.locator('#gather');
    await expect(gather).toHaveAccessibleName('Installer le contrepoids au carrelet');
    await expect(objective).toHaveText('Tu portes le bloc · à bras');
    await expect(hint).toHaveText(foot.hint);
    await expect(hint.locator('svg')).toHaveCount(0);
    await tap('#gather');await tick(175);
    await expect(gather).toHaveAccessibleName('Abaisser le filet du carrelet');
    await capture('05-monte-reserve-inconnue');
    await expect.soft(objective).toHaveText('Goulet noir · exploration libre',{timeout:1100});
    await expect.soft(hint.locator('svg')).toHaveCount(0,{timeout:1100});
    await tap('#gather');await tick(3650);
    await expect(hint).toContainText('Banc sous le filet');
    await tap('#gather');await tick(130);
    await expect(p.locator('#notice')).toContainText('Un poisson dans le filet');
    await capture('06-poisson-sans-flèche');
    await expect.soft(objective).toHaveText('Goulet noir · exploration libre',{timeout:1100});
    await expect.soft(hint.locator('svg')).toHaveCount(0,{timeout:1100});
    await tap('#pause');
    const fish=await raw('06-pause-poisson'),stable=await bytes();
    expect(fish.carrelet?.state.block.place).toBe('mounted');
    expect(fish.carrelet?.caught).toBe(true);
    expect(fish.shoalReserveSeen).toBeUndefined();
    expect(fish.shoal.reserve.left).toBe(4);
    expect(fish.bag).toEqual(s.bag);
    await p.reload();expect(await bytes()).toBe(stable);
    await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await tick(125);await tap('#map-open');
    await expect(p.locator('#map-legend')).not.toContainText('Réserve de basalte');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('la crête se joue sans connaître la réserve : vraie approche, esquive puis étude du vestige',async({browser},info)=>{
  test.setTimeout(110_000);
  const c=await browser.newContext(portrait),s=newWorld(233);
  try{
    Object.assign(s,{t:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
    s.visits.ruins=true;
    Object.assign(s.player,s.shoal.plateau,{temp:85});
    const {p,tick,tap,move,capture,raw,errors}=await boot(c,s,info),site=worldPatelleSite(s);
    await tick(280);
    const objective=p.locator('#objective'),hint=p.locator('#hint'),scene=p.locator('#scene');
    await expect(objective).toHaveText('Goulet noir · exploration libre');
    await expect(hint.locator('svg')).toHaveCount(0);
    await expect(scene).toHaveAttribute('data-patelle-modele','blender');
    await capture('07-vue-de-la-crete');
    const box=(await p.locator('#joystick').boundingBox())!;
    const reach=Math.max(22,Math.min(box.width,box.height)*.34);
    const walk=(x:number,z:number,ms:number)=>move(x*reach,z*reach,ms,0);
    const g=site.guardHeading;
    await walk(-Math.sin(g),-Math.cos(g),2067);
    await walk(-Math.sin(g),-Math.cos(g),600);
    await tick(193);
    await expect(hint).toContainText('écarte-toi sur le côté');
    await expect(hint.locator('svg')).toHaveCount(0);
    await expect(scene).toHaveAttribute('data-patelle-phase','redressement');
    const side=site.guardHeading+Math.PI/2;
    await walk(Math.sin(side),Math.cos(side),617);await tick(350);
    await expect(scene).toHaveAttribute('data-patelle-phase','recuperation');
    await expect(p.locator('#vitals')).toContainText('Vie 100');
    await tap('#pause');const {player}=await raw('07-approche');await tap('#resume');
    const r=dist(player,site.relic);
    expect(r).toBeGreaterThan(1.65);
    await walk((site.relic.x-player.x)/r,(site.relic.z-player.z)/r,Math.round((r-.6)/4.7*1000));await tick(80);
    await expect(p.locator('#gather')).toHaveAccessibleName('Étudier le pare-vent de la crête');
    await capture('08-vestige-a-portee');
    await tap('#gather');await tick(156);
    await expect(p.locator('#notice')).toContainText('palissade au nord de toi');
    const studied=await raw('08-vestige-étudié');
    expect(studied.shoalWindKnown).toBe(true);
    expect(studied.shoalReserveSeen).toBeUndefined();
    expect(studied.shoal.reserve.left).toBe(4);
    expect(studied.bag).toEqual(s.bag);
    await tap('#map-open');
    await expect(p.locator('#map-legend')).toContainText('Ponton');
    await expect(p.locator('#map-legend')).not.toContainText(/Réserve de basalte|pare-vent/i);
    await capture('09-carte-sans-repere-ajoute');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
