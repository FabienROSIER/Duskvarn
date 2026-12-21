import {expect,test,type Browser,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {footInteraction,restore,stock,warmth} from '../src/world.ts';

const raw=readFileSync(new URL('./fixtures/retour-atelier-fermer-fabrication.v1.json',import.meta.url),'utf8');
const key='duskvarn-v1-1';
async function etat(p:Page){
  const s=restore(await p.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(key)!;},key))!;
  return {s,planches:stock(s).planche,fibre:s.bag.fibre,lots:s.buildings.filter(b=>b.batch).map(b=>b.kind)};
}
async function boot(browser:Browser,touch=false){
  const c=await browser.newContext({hasTouch:touch,isMobile:touch,viewport:touch?{width:568,height:320}:{width:844,height:390},reducedMotion:'reduce'});
  const p=await c.newPage(),time=new Date('2026-12-21T15:00:00Z');
  await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+850));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');
  expect(await p.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  const hit=async(id:string)=>touch?p.locator(id).tap():p.locator(id).click();await hit('#continue');await p.clock.runFor(150);
  const before=await etat(p);
  expect(warmth(before.s)).toEqual({covered:true,fire:true});
  expect(footInteraction(before.s)).toMatchObject({kind:'production',canCollect:true});
  expect(before.lots).toEqual(['jardin','scierie']);
  const gather=p.locator('#gather'),book=p.locator('#workshop');
  await expect(gather).toHaveAccessibleName('Retirer 3 planches de la scierie');
  if(touch)await hit('#craft');else{
    for(let i=0;i<36&&(await p.evaluate(()=>document.activeElement?.id))!=='gather';i++)await p.keyboard.press('Tab');
    await expect(gather).toBeFocused();await p.keyboard.press('f');await expect(p.locator('#close-book')).toBeFocused();
  }
  await expect(book).toBeVisible();return {c,p,hit,gather,book};
}

test('fermer Fabrication avec une seule touche maintenue ne prélève aucun lot',async({browser})=>{
  const {c,p,gather,book}=await boot(browser);
  try{
    const avant=await etat(p);await p.clock.runFor(220);expect((await etat(p)).s.t).toBe(avant.s.t);
    await p.keyboard.down('Enter');
    await expect(book).toBeHidden();await expect(gather).toBeFocused();
    expect((await etat(p)).lots).toEqual(avant.lots);
    // La répétition du navigateur n’est pas un nouveau geste du joueur.
    for(let i=0;i<2;i++){await p.clock.runFor(180);await p.keyboard.down('Enter');}
    await p.keyboard.up('Enter');
    const relache=await etat(p);
    expect({lots:relache.lots,planches:relache.planches,fibre:relache.fibre}).toEqual({lots:avant.lots,planches:0,fibre:0});
    await p.keyboard.press('Enter');
    const intention=await etat(p);
    expect({lots:intention.lots,planches:intention.planches,fibre:intention.fibre}).toEqual({lots:['jardin'],planches:3,fibre:0});
  }finally{await c.close();}
});

test('après la fermeture native par Échap, une vraie pression de terrain reste disponible',async({browser})=>{
  const {c,p,gather,book}=await boot(browser);
  try{
    await p.keyboard.press('Escape');await expect(book).toBeHidden();await expect(p.locator('#pause-panel')).toBeHidden();
    await expect(gather).toBeFocused();expect((await etat(p)).lots).toEqual(['jardin','scierie']);
    await p.keyboard.down('Enter');expect((await etat(p)).planches).toBe(3);
    await p.clock.runFor(180);await p.keyboard.down('Enter');await p.keyboard.up('Enter');
    // N'interdire que le maintien qui a quitté Fabrication, pas un maintien démarré sur le terrain.
    const terrain=await etat(p);expect(terrain.planches).toBe(3);expect(terrain.fibre).toBe(5);expect(terrain.lots).toEqual([]);
  }finally{await c.close();}
});

test('568×320 tactile : fermer et retirer restent deux gestes distincts',async({browser})=>{
  const {c,p,hit,book}=await boot(browser,true);
  try{
    await hit('#close-book');await expect(book).toBeHidden();expect((await etat(p)).lots).toEqual(['jardin','scierie']);
    await hit('#gather');const intention=await etat(p);
    expect({lots:intention.lots,planches:intention.planches,fibre:intention.fibre}).toEqual({lots:['jardin'],planches:3,fibre:0});
  }finally{await c.close();}
});
