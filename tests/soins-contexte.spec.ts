import {expect,test,type Browser,type TestInfo} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {restore,serialize,step,warmth,carreletFishPreview,type State} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';

const raw=(name:string)=>readFileSync(new URL('./fixtures/soins-'+name+'.v4.json',import.meta.url),'utf8');
// Même vrai carnet .92, pêche et reprise réelle avec chaleur/PV acquis par
// la simulation. Préparations du seul pilote, aucun changement de ressource.
const toit=raw('toit-sans-feu'),feu=raw('foyer-allume');
const key='duskvarn-v1-1',generic='Les soins et repas sont consommés aussitôt.',
  parentCold='Le froid blesse. Un soin ne réchauffe pas.',parentWarm='Au feu, ta vie remonte sans soin.';

async function ouvrir(browser:Browser,info:TestInfo,width:number,height:number,initial:string){
  const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
  p.on('pageerror',e=>errors.push(String(e)));
  const now=new Date('2026-12-20T08:00:00Z');
  await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
  await p.addInitScript(({key,initial})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,initial);
  },{key,initial});
  await p.goto('/');
  const book=p.locator('#workshop'),note=book.locator('#book-note');
  await expect(book).toBeHidden();
  await expect(note).not.toContainText(/Le froid blesse|sans soin/);
  await p.locator('#continue').tap();await p.clock.runFor(230);
  // Both historic lit-hearth states (including native full recovery) resume
  // near the actual refuge and hearth. Do not touch craft while these guards
  // are still publishing their GLBs on the frozen frame clock.
  if(warmth(restore(initial)!).fire){
    const scene=p.locator('#scene');
    await expect.poll(async()=>{await waitInPlace(p,60);return {
      refuge:await scene.getAttribute('data-refuge-roche'),foyer:await scene.getAttribute('data-foyer')
    };}).toEqual({refuge:'blender',foyer:expect.stringMatching(/^(blender|rivage)$/)});
    await waitInPlace(p,120);await expect(p.locator('#craft')).toBeVisible();await expect(p.locator('#craft')).toBeEnabled();
  }
  const survie=async()=>{
    await p.locator('#craft').tap();
    await expect(book).toBeVisible();
    await book.getByRole('button',{name:'Survie',exact:true}).tap();
  };
  await survie();
  const shot=async(name:string)=>{
    const {data}=await input.send('Page.captureScreenshot',{format:'png'});
    await writeFile(info.outputPath(name+'.png'),Buffer.from(data,'base64'));
  };
  const carnet=async(take=false)=>{
    return restore(await p.evaluate(({key,take})=>{
      if(take)window.dispatchEvent(new Event('pagehide'));
      return localStorage.getItem(key)!;
    },{key,take}))!;
  };
  const geometry=async()=>{
    const bounds=await note.evaluate(el=>{
      const range=document.createRange();range.selectNodeContents(el);
      const rect=range.getBoundingClientRect(), footer=el.parentElement!.getBoundingClientRect();
      const list=document.getElementById('recipes')!.getBoundingClientRect();
      return {lines:range.getClientRects().length,y:rect.y,height:rect.height,footerHeight:footer.height,fully:
        rect.left>=Math.max(footer.left,0)-.5&&rect.right<=Math.min(footer.right,innerWidth)+.5&&
        rect.top>=Math.max(footer.top,list.bottom,0)-.5&&rect.bottom<=Math.min(footer.bottom,innerHeight)+.5};
    });
    expect(bounds).toMatchObject({lines:1,fully:true});
    await writeFile(info.outputPath('géométrie.json'),JSON.stringify(bounds));
  };
  return {c,p,book,note,shot,carnet,geometry,survie,errors};
}

test('320×480 : le froid qui blesse n’est pas soigné par un pansement',async({browser},info)=>{
  test.setTimeout(60_000);
  const {c,p,book,note,shot,carnet,geometry,survie,errors}=await ouvrir(browser,info,320,480,toit);
  try{
    const before=await carnet(true);
    expect(warmth(before)).toEqual({covered:true,fire:false});
    expect(before.player.temp).toBeLessThan(14);
    await expect(book.locator('#carrelet-braise')).toHaveText('Foyer allumé requis');
    await expect(book.locator('#carrelet-braise')).toBeVisible();await expect(book.locator('#carrelet-braise')).toBeDisabled();
    await expect(book.locator('#carrelet-effect')).toHaveCount(0);
    await expect(book.locator('#carrelet-berry')).toHaveText('Baie du sac : même souffle et récupération, sans soin.');
    const bandage=book.locator('[data-recipe="bandage"]');
    await expect(bandage).toBeEnabled();
    await shot('01-toit-sans-feu');
    await expect(note).toHaveText(parentCold,{timeout:2600});
    await geometry();
    await bandage.tap();
    await expect(note).toHaveText('Pansement · Soigne immédiatement 25 points de vie.');
    const after=await carnet();
    expect(after.player.hp-before.player.hp).toBeCloseTo(25,6);
    expect(after.player.temp).toBe(before.player.temp);
    expect(after.bag.baies).toBe(before.bag.baies-1);
    expect(after.bag.fibre).toBe(before.bag.fibre-2);
    expect(after.carrelet?.caught).toBe(true);
    await shot('02-retour-pansement-intact');
    await book.getByRole('button',{name:'Fermer',exact:true}).tap();
    await waitInPlace(p,5200);
    await survie();
    const warmed=await carnet(true);
    expect(warmed.player.temp).toBeGreaterThan(14);
    expect(warmed.player.hp).toBeLessThan(after.player.hp);
    expect(warmth(warmed)).toEqual({covered:true,fire:false});
    await expect(note).toHaveText(generic);
    await shot('03-seuil-franchi-sans-feu');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('844×390 : le vrai foyer montre le choix d’attendre ou de braiser',async({browser},info)=>{
  const {c,book,note,shot,carnet,geometry,errors}=await ouvrir(browser,info,844,390,feu);
  try{
    const before=await carnet(true);
    expect(warmth(before)).toEqual({covered:true,fire:true});
    expect(before.player.temp).toBeGreaterThan(14);
    expect(before.player.hp).toBeLessThan(78);
    const fish=book.locator('#carrelet-braise');
    await expect(fish).toBeEnabled();
    const predicted=carreletFishPreview(before);expect(predicted.gain?.health).toBeCloseTo(22,6);
    await expect(book.locator('#carrelet-effect')).toHaveText(predicted.text+'.');await expect(book.locator('#carrelet-effect')).toBeVisible();
    await expect(fish).toHaveAttribute('aria-describedby','carrelet-effect');
    await expect(book.locator('#carrelet-berry')).toContainText(/baie/i);
    await expect(book.locator('[data-recipe="bandage"]')).toBeEnabled();
    await shot('01-foyer-allume');
    await expect(note).toHaveText(parentWarm,{timeout:2600});
    await geometry();
    await fish.tap();
    await expect(note).toHaveText('Poisson braisé · '+predicted.text+'.');
    const after=await carnet();
    expect(after.player.hp-before.player.hp).toBeCloseTo(22,6);
    expect(after.player.temp).toBe(before.player.temp);
    expect(after.bag).toEqual(before.bag);
    expect(after.carrelet?.caught).toBe(false);
    await shot('02-retour-poisson-intact');
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

test('320×480 : à vie pleine, le foyer ne promet pas un soin en cours',async({browser},info)=>{
  const full=restore(feu)!;
  // Le foyer d’origine ramène vraiment à 100, sans poisson, item ni injection.
  for(let i=0;i<4000&&full.player.hp<100;i++)step(full,1/60,{x:0,z:0});
  expect(full.player.hp).toBe(100);
  expect(full.carrelet?.caught).toBe(true);
  const {c,book,note,shot,carnet,errors}=await ouvrir(browser,info,320,480,serialize(full));
  try{
    await expect(note).toHaveText(generic);
    await expect(book.locator('#carrelet-braise')).toHaveText('Braiser et manger');await expect(book.locator('#carrelet-braise')).toBeEnabled();
    await expect(book.locator('[data-recipe="bandage"]')).toHaveText('Vie pleine');
    const before=await carnet(true),predicted=carreletFishPreview(before);expect(predicted.gain?.health).toBe(0);
    const effect=book.locator('#carrelet-effect');await expect(effect).toHaveText(predicted.text+'.');await expect(effect).toBeVisible();await expect(effect).not.toContainText(/\+0 vie|22 vie/);
    await expect(book.locator('#carrelet-berry')).toContainText(/baie/i);
    await shot('01-vie-pleine-au-feu');
    await book.locator('#carrelet-braise').tap();await expect(note).toHaveText('Poisson braisé · '+predicted.text+'.');
    const after=await carnet();expect(after.player.hp).toBe(100);expect(after.player.stamina-before.player.stamina).toBeCloseTo(predicted.gain!.stamina,6);expect(after.meal).toBe(55);expect(after.carrelet?.caught).toBe(false);expect(after.bag).toEqual(before.bag);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});

import * as W from '../src/world.ts';
import {marcher} from './premiere-nuit-fixture.ts';
for(const [width,height] of [[320,480],[844,390]])test('une baie suffit quand souffle et bonus sont pleins '+width+'×'+height,async({browser},info)=>{
 const s=W.newWorld(42),n=s.nodes.find(n=>n.id==='start-7')!;
 marcher(s,n,2.1);expect(W.reach(s)?.id).toBe(n.id);expect(W.gather(s).ok).toBe(true);expect(W.gather(s).ok).toBe(true);expect(s.bag.baies).toBe(2);
 const {c,p,book,note,carnet,shot,survie,errors}=await ouvrir(browser,info,width,height,serialize(s));
 try{
  const berry=book.locator('[data-recipe="meal"]');await berry.scrollIntoViewIfNeeded();
  await expect(berry).toBeEnabled();await berry.tap();
  await expect(berry).toHaveText('Déjà rassasié et en forme');await expect(berry).toBeDisabled();
  await berry.scrollIntoViewIfNeeded();await expect(berry).toBeInViewport({ratio:1});
  await expect(berry.locator('..').locator('[data-material="baies"]')).toContainText('baie 1/1');
  const first=await carnet();expect(first.bag.baies).toBe(1);expect(first.player.stamina).toBe(100);expect(first.meal).toBe(55);
  const position=await berry.boundingBox();expect(position).not.toBeNull();await p.touchscreen.tap(position!.x+position!.width/2,position!.y+position!.height/2);
  expect(W.serialize(await carnet())).toBe(W.serialize(first));await shot('baie-bonus-plein');
  await book.getByRole('button',{name:'Fermer',exact:true}).tap();await p.keyboard.press('g');
  const refused=await carnet(true);expect(refused.bag.baies).toBe(1);expect(refused.meal).toBe(55);
  await expect(p.locator('#notice')).toContainText('Déjà rassasié et en forme');
  await waitInPlace(p,300);await survie();await berry.scrollIntoViewIfNeeded();await expect(berry).toBeEnabled();await berry.tap();
  await expect(note).toContainText('Baie mangée');const after=await carnet();expect(after.bag.baies).toBe(0);expect(after.meal).toBe(55);expect(errors).toEqual([]);
 }finally{await c.close();}
});
