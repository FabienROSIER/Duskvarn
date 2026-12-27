import {expect,test,type Browser,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {waitInPlace} from './stationary-clock.ts';
import {restore,warmth} from '../src/world.ts';

const raw:Record<string,string>=JSON.parse(readFileSync(new URL('./fixtures/premier-poisson-etats.json',import.meta.url),'utf8'));
const key='duskvarn-v1-1';
const storage=(p:Page)=>p.evaluate(key=>[localStorage.getItem(key)!,localStorage.getItem(key+'-backup')],key);
async function etat(p:Page){await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));return restore((await storage(p))[0])!;}
async function boot(browser:Browser,stade:string,viewport={width:320,height:480}){
  const c=await browser.newContext({hasTouch:true,isMobile:true,viewport,reducedMotion:'reduce'});
  const p=await c.newPage(),time=new Date('2026-12-21T15:00:00Z');
  await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+850));
  await p.addInitScript(({key,save})=>{if(!localStorage.getItem(key))localStorage.setItem(key,save);},{key,save:raw[stade]});
  await p.goto('/');expect((await storage(p))[0]).toBe(raw[stade]);
  const tap=(id:string)=>p.locator(id).tap();await tap('#continue');await p.clock.runFor(180);
  // The healthy hearth fixture resumes at both the refuge and hearth guards.
  // A frozen frame clock must publish the authentic models before opening the book.
  if(stade==='sainFoyer'){
    const scene=p.locator('#scene');
    await expect.poll(async()=>{await waitInPlace(p,60);return {
      refuge:await scene.getAttribute('data-refuge-roche'),foyer:await scene.getAttribute('data-foyer')
    };}).toEqual({refuge:'blender',foyer:expect.stringMatching(/^(blender|rivage)$/)});
    await waitInPlace(p,120);await expect(p.locator('#craft')).toBeVisible();await expect(p.locator('#craft')).toBeEnabled();
  }
  const survie=async()=>{await tap('#craft');await expect(p.locator('#workshop')).toBeVisible();await p.getByRole('button',{name:'Survie',exact:true}).tap();return p.locator('#carrelet-braise');};
  return {c,p,tap,survie};
}

test('le premier poisson suggère un repas même à vie pleine sans prétendre à un feu immédiat',async({browser})=>{
  const {c,p,tap,survie}=await boot(browser,'banc');
  try{
    const avant=await etat(p);expect(avant.carrelet?.caught).toBe(false);expect(avant.player.hp).toBe(100);
    expect(warmth(avant).fire).toBe(false);
    await expect(p.locator('#hint')).toContainText('Banc sous le filet');
    await expect(p.locator('#gather')).toHaveAccessibleName('Relever le filet du carrelet');
    await tap('#gather');await p.clock.runFor(170);
    const prise=await etat(p);expect(prise.carrelet?.caught).toBe(true);expect(prise.carrelet?.state.net).toBeNull();
    const annonce=await p.locator('#notice').textContent(),local=await p.locator('#hint').textContent();
    await tap('#gather');await p.clock.runFor(150);
    const cache=await etat(p);expect(cache.carrelet).toEqual(prise.carrelet);expect(cache.bag).toEqual(avant.bag);
    const relance=await p.locator('#notice').textContent();
    await tap('#pause');const bytes=await storage(p);await p.reload();expect(await storage(p)).toEqual(bytes);
    await tap('#continue');await p.clock.runFor(160);expect((await etat(p)).carrelet).toEqual(prise.carrelet);
    const fish=await survie();await expect(fish).toBeDisabled();
    await expect(p.locator('#recipes')).toContainText('Poisson du carrelet · 1');
    const livre=await fish.textContent();
    expect({annonce,local,relance,livre}).toEqual({annonce:'Un poisson dans le filet, gardé en réserve. Braise-le au foyer pour récupérer vie et souffle.',
      local:'Poisson en réserve · braise-le au foyer. Fabrication → Survie.',relance:'Poisson en réserve · braise-le au foyer. Fabrication → Survie.',livre:'Foyer allumé requis'});
  }finally{await c.close();}
});

for(const [stade,feu,soigne] of [['sainFoyer',true,true],['blesseSansFoyer',false,false],['blesseFoyer',true,true]] as const){
  test(`même pêche, stockage et soin natifs : ${stade}`,async({browser})=>{
    const {c,p,survie}=await boot(browser,stade,{width:844,height:390});
    try{
      const fish=await survie(),before=await etat(p);
      expect(before.carrelet?.caught).toBe(true);expect(warmth(before).fire).toBe(feu);
      if(!soigne){
        await expect(fish).toBeDisabled();await expect(fish).toHaveText('Foyer allumé requis');
        expect((await etat(p)).carrelet).toEqual(before.carrelet);return;
      }
      await expect(fish).toBeEnabled();await expect(fish).toHaveText('Braiser et manger');await fish.tap();
      await expect(p.locator('#book-note')).toContainText('Poisson braisé');
      const after=await etat(p);
      expect(after.player.hp).toBeCloseTo(Math.min(100,before.player.hp+22),7);
      expect(after.carrelet?.caught).toBe(false);expect(after.meal).toBe(55);expect(after.nav).toEqual(before.nav);expect(after.bag).toEqual(before.bag);
      await expect(fish).toHaveCount(0);
    }finally{await c.close();}
  });
}

test('le carrelet permet une deuxième prise sans blessure en relâchant la première',async({browser})=>{
  const {c,p,tap,survie}=await boot(browser,'banc');
  try{
    const before=await etat(p);
    await tap('#gather');await p.clock.runFor(170);
    expect((await etat(p)).carrelet?.caught).toBe(true);
    await survie();
    const release=p.getByRole('button',{name:'Relâcher au carrelet'});
    await expect(release).toBeEnabled({timeout:3000});await release.tap();
    await expect(p.locator('#book-note')).toContainText('Poisson relâché');
    const released=await etat(p);
    expect(released.carrelet?.caught).toBe(false);expect(released.bag).toEqual(before.bag);expect(released.player.hp).toBe(100);
    await tap('#close-book');
    await expect(p.locator('#gather')).toHaveAccessibleName('Abaisser le filet du carrelet');
    await tap('#gather');await waitInPlace(p,4500);
    await expect(p.locator('#hint')).toContainText('Banc sous le filet');
    await tap('#gather');await p.clock.runFor(170);
    const second=await etat(p);expect(second.carrelet?.caught).toBe(true);expect(second.bag).toEqual(before.bag);
    await p.reload();await tap('#continue');await p.clock.runFor(170);
    expect((await etat(p)).carrelet).toEqual(second.carrelet);
  }finally{await c.close();}
});
