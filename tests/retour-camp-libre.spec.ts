import {expect,test,type BrowserContext} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {dist,production,restore,serialize,warmth} from '../src/world.ts';
import {jusqua} from './premiere-nuit-fixture.ts';
import {waitCampModelsReady} from './camp-models-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';

const SAVE='duskvarn-v1-1';
const portrait={viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'} as const;
const fixture=new URL('./fixtures/retour-camp-resseme-42.v5.json',import.meta.url);
// Capturé après un vrai aller-retour, puis récolte de 5 fibres et nouveau semis
// sous le toit choisi par le joueur. Ni hache, ni lecture de la stèle.
const ready=()=>restore(readFileSync(fixture,'utf8'))!;
const models=[['foyer',/^(?:blender|rivage)$/],['toit',/^(?:blender|rivage)$/],['potager','blender']] as const;

async function open(c:BrowserContext,source=ready()){
  const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  const now=new Date('2026-12-21T11:21:00Z');
  await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(source)});
  await p.goto('/');
  const center=async(sel:string)=>{
    const b=await p.locator(sel).boundingBox();expect(b,sel).not.toBeNull();
    return {x:b!.x+b!.width/2,y:b!.y+b!.height/2};
  };
  const tap=async(sel:string)=>{
    const {x,y}=await center(sel);
    expect(await p.evaluate(({x,y,sel})=>!!document.elementFromPoint(x,y)?.closest(sel),{x,y,sel}),sel+' au toucher').toBe(true);
    await p.touchscreen.tap(x,y);
    await p.clock.runFor(240);
  };
  const move=async(direction:number,time:number)=>{
    const {x,y}=await center('#joystick');
    expect(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('#joystick'),{x,y:y+29*direction}),'manche au toucher').toBe(true);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y+29*direction}]});
    await holdNativeTouch(()=>p.clock.runFor(time));
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.clock.runFor(240);
  };
  const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},SAVE))!;
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await waitCampModelsReady(p,models);
  return {p,tap,move,read,errors};
}

test('même camp après la première traversée : le cap revient en sortant et se tait quand on reprend le semis',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext(portrait);
  try{
    const initial=ready();
    expect(initial.shoalVisited).toBe(true);expect(initial.visits.ruins).toBe(false);expect(initial.axe).toBe(false);
    expect(warmth(initial)).toEqual({covered:true,fire:true});
    const garden=initial.buildings.find(b=>b.kind==='jardin')!;
    expect(production(garden,initial.t)?.remaining).toBeGreaterThan(60);
    const {p,tap,move,read,errors}=await open(c,initial);
    const objective=p.locator('#objective'),hint=p.locator('#hint');
    const quiet=async()=>{
      await expect(objective).toHaveText('Camp abrité · feu allumé');
      await expect(hint).not.toContainText(/Stèle|Canot :/);
      await expect(hint.locator('[role="img"]')).toHaveCount(0);
      await expect(p.locator('.world-marker')).toBeHidden();
      await expect(p.locator('#sheltered')).toHaveText('À couvert');
    };
    await quiet();await p.screenshot({path:info.outputPath('01-camp-apres-voyage.png')});
    await move(-1,890);
    const left=await read();
    expect(warmth(left)).toMatchObject({covered:false});
    expect(dist(left.player,initial.player)).toBeGreaterThan(3);
    await expect(objective).toHaveText('Ruines · stèle brisée');
    await expect(hint).toContainText('Stèle :');
    await expect(hint.locator('[role="img"]')).toHaveCount(1);
    await p.screenshot({path:info.outputPath('02-sortie-vers-stele.png')});
    await move(1,880);
    await quiet();
    await tap('#craft');await tap('#workshop nav button:nth-child(4)');
    await expect(p.locator('.camp-card').filter({hasText:'Potager'})).toContainText('Lin ·');
    await tap('#close-book');
    await tap('#pause');
    const saved=await read();
    expect(saved.visits.ruins).toBe(false);
    expect(saved.bag).toEqual(initial.bag);
    expect(saved.buildings).toEqual(initial.buildings);
    expect(warmth(saved)).toEqual({covered:true,fire:true});
    await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await waitCampModelsReady(p,models);
    await quiet();await p.screenshot({path:info.outputPath('03-reprise-au-potager.png')});
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('la priorité du vrai lot mûr dans le camp reste visible et la récolte remet le camp au premier plan',async({browser},info)=>{
  const c=await browser.newContext(portrait);
  try{
    const s=ready(),garden=s.buildings.find(b=>b.kind==='jardin')!;
    jusqua(s,garden.batch!.start+75-.95);
    const {p,tap,read,errors}=await open(c,s);
    await expect(p.locator('#objective')).toHaveText('Camp abrité · feu allumé');
    await p.clock.runFor(1260);
    await expect(p.locator('#objective')).toHaveText('Au Rivage · production prête');
    await expect(p.locator('#hint')).toHaveText('Récolter 5 fibres au potager');
    await expect(p.locator('#gather')).toHaveAccessibleName('Récolter 5 fibres au potager');
    await expect(p.locator('#gather')).toHaveClass(/\bprimary\b/);
    await p.screenshot({path:info.outputPath('01-lot-mur-au-camp.png')});
    await tap('#gather');
    const got=await read();
    expect(got.bag.fibre).toBe(s.bag.fibre+5);
    expect(got.buildings.find(b=>b.id===garden.id)?.batch).toBeUndefined();
    await expect(p.locator('#objective')).toHaveText('Camp abrité · feu allumé');
    await expect(p.locator('#hint')).not.toContainText(/Stèle|Canot :/);
    expect(got.visits.ruins).toBe(false);expect(errors).toEqual([]);
  }finally{await c.close();}
});
