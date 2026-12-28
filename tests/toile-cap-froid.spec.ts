import {waitRefugeReady} from './refuge-ready.ts';
import {expect,test,type BrowserContext,type TestInfo} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {costs,dist,firstNightPreparation,footInteraction,newWorld,restore,serialize,warmth,type State} from '../src/world.ts';

import {waitInPlace} from './stationary-clock.ts';
import {octantLabel,screenOctant} from '../src/hud-directions.ts';

const key='duskvarn-v1-1',screen={viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'} as const;

async function play(c:BrowserContext,s:State,info:TestInfo){
  const p=await c.newPage(),input=await c.newCDPSession(p);
  const base=new Date('2026-12-20T05:30:00Z');
  await p.clock.install({time:base});await p.clock.pauseAt(new Date(base.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await p.goto('/');
  const tap=async(sel:string,dx=0,dz=0,dur=0)=>{
    const b=(await p.locator(sel).boundingBox())!;
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2+dx,y:b.y+b.height/2+dz}]});
    if(dur)await p.clock.runFor(dur);
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(120);
  };
  const save=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  const snap=async()=>{await tap('#pause');const n=await save();await tap('#resume');return n;};
  const toward=async(from:{x:number;z:number},goal:{x:number;z:number},metres:number)=>{
    const L=dist(from,goal);
    await tap('#joystick',(goal.x-from.x)/L*29,(goal.z-from.z)/L*29,Math.round(metres/4.7*1000));
    return snap();
  };
  const photo=async(name:string)=>{
    const {data}=await input.send('Page.captureScreenshot',{format:'png'});
    await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
  };
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');
  // Le refuge se charge à portée visuelle, pas au rack situé sur l'autre bout du Rivage.
  if(dist(s.player,s.shelter)<38)await waitRefugeReady(p,true);
  else await expect(p.locator('#scene')).toHaveAttribute('data-refuge-transport','attente');
  return {p,tap,snap,toward,photo};
}
function anchor(wet:boolean){
  const s=newWorld(42);s.t=wet?657.8:547;s.axe=true;s.seen=['treuil'];
  s.bag={bois:1,pierre:2,fibre:4,baies:0};
  Object.assign(s.player,{x:5.35,z:13.45,a:-1.4565,temp:wet?33:81});
  return s;
}
/** The new free first choice guides the actual missing fire material at the
 * current warm/clear location, not the distant former compulsory sail. */
async function expectTrueResourceGuide(p:import('@playwright/test').Page,s:State,kind:'bois'|'pierre'){
  expect(firstNightPreparation(s)).toBe('voile');expect(footInteraction(s).kind).toBe('none');
  const target=s.nodes.filter(n=>n.left>0&&s.bag[n.kind]<costs.feu[n.kind]&&dist(n,s.player)<=12).sort((a,b)=>dist(a,s.player)-dist(b,s.player))[0];
  expect(target?.kind).toBe(kind);expect(s.bag[kind]).toBeLessThan(costs.feu[kind]);
  const d=dist(target,s.player);expect(d).toBeGreaterThan(2.65);
  const distance=d<4.65?'encore '+Math.max(1,Math.ceil(d-2.65))+' m':Math.round(d)+' m';
  const direction=screenOctant(target.x-s.player.x,target.z-s.player.z,0),hint=p.locator('#hint'),arrow=hint.locator('.direction-mark');
  await expect(hint).toContainText('Cherche : '+kind+' · '+distance);
  await expect(hint).not.toContainText('Treuil :');
  await expect(arrow).toHaveAttribute('aria-label',octantLabel(direction));
  await expect(arrow.locator('path')).toHaveAttribute('transform','rotate('+direction*45+' 8 8)');
  await expect(p.locator('#gather')).toHaveAccessibleName('Agir');
}
test('premier orage : le repli sans toile ne pointe pas vers le treuil en sens inverse',async({browser},info)=>{
  test.setTimeout(75_000);
  const c=await browser.newContext(screen);
  try{
    const starting=anchor(true),{p,tap,snap,toward,photo}=await play(c,starting,info);
    const spot={x:starting.shelter.x,z:starting.shelter.z+2.25},hint=p.locator('#hint');
    const before=await toward(starting.player,spot,1.43);
    expect(before.seen).not.toContain('refuge');expect(before.choice).toBeNull();
    expect(dist(before.player,before.shelter)).toBeGreaterThan(11);
    await expect(hint).toContainText('Froid : cherche un abri et un feu');
    await photo('01-froid-refuge-inconnu');
    await expect(hint).not.toContainText('Treuil :',{timeout:2400});
    await expect(hint.locator('.direction-mark')).toHaveCount(0);
    await tap('#map-open');
    await expect(p.locator('#map-svg [data-repere="refuge"]')).toHaveCount(0);
    await tap('#map-close');
    const near=await toward(before.player,spot,5.9);
    expect(near.seen).toContain('refuge');expect(near.choice).toBeNull();
    await expect(hint).toContainText('Froid : refuge sous roche');
    await expect(hint.locator('.direction-mark')).toBeVisible();
    await photo('02-cap-roche-decouverte');
    const edge=await toward(near.player,spot,dist(near.player,spot)-.3);
    const under=await toward(edge.player,starting.shelter,dist(edge.player,starting.shelter)-.7);
    expect(under.choice).toBeNull();expect(warmth(under)).toEqual({covered:true,fire:false});
    await waitInPlace(p,8000);
    const warmed=await snap();expect(warmed.player.temp).toBeGreaterThan(40);
    expect(warmed.t-under.t).toBeGreaterThan(7.95);
    expect(warmed.t-under.t).toBeLessThan(8.35);
    const out=await toward(warmed.player,spot,2);
    expect(warmth(out).covered).toBe(false);expect(out.player.temp).toBeGreaterThan(35);
    await expect(hint).not.toContainText('Froid :');
    expect(out.bag).toEqual(starting.bag);expect(out.axe).toBe(starting.axe);expect(out.choice).toBeNull();
    await expectTrueResourceGuide(p,out,'pierre');
    await photo('03-retour-cap-apres-chaleur');
  }finally{await c.close();}
});
test('dans le sec au même point, la ressource utile locale prime sans voile imposée',async({browser},info)=>{
  const c=await browser.newContext(screen);
  try{
    const s=anchor(false),{p,toward,photo}=await play(c,s,info);
    const at=await toward(s.player,{x:s.shelter.x,z:s.shelter.z+2.25},1.43);
    expect(at.seen).not.toContain('refuge');expect(at.choice).toBeNull();
    expect(at.bag).toEqual(s.bag);expect(at.axe).toBe(s.axe);
    await expectTrueResourceGuide(p,at,'bois');
    await photo('01-meme-point-au-sec');
  }finally{await c.close();}
});
test('après le choix de la toile, le transport garde son cap même à froid',async({browser},info)=>{
  const c=await browser.newContext(screen);
  try{
    const s=anchor(true);Object.assign(s.player,s.rack,{temp:30});
    const {p,tap,snap,photo}=await play(c,s,info);
    await expect(p.locator('#scene')).toHaveAttribute('data-rivage','blender');
    await expect(p.locator('#scene')).toHaveAttribute('data-quai-rivage','blender',{timeout:14000});
    await expect(p.locator('#scene')).toHaveAttribute('data-quai-rivage-seed',String(s.seed));
    await p.clock.runFor(150);
    await expect(p.locator('#gather')).toBeEnabled();await tap('#gather');
    await expect(p.locator('[data-choice="toit"]')).toBeEnabled();await tap('[data-choice="toit"]');const chosen=await snap();
    expect(chosen.choice).toBe('toit');expect(chosen.sailCarried).toBe(true);expect(chosen.buildings.map(b=>b.kind)).toEqual([]);
    await expect(p.locator('#hint')).toContainText('Toile à tendre au refuge');
    await expect(p.locator('#hint .direction-mark')).toBeVisible();
    await photo('01-cap-du-vrai-toit');
  }finally{await c.close();}
});
