import {test,expect} from '@playwright/test';import {readFileSync} from 'node:fs';
import {readClochesSession,presentationCloches,saveClochesSession} from '../src/cloches-session.ts';
import {serialize} from '../src/world.ts';
const key='duskvarn-v1-1',raw=readFileSync(new URL('./fixtures/cloches-goulet-butee.v8.json',import.meta.url),'utf8').trim();
for(const [width,height] of [[320,480],[844,390]])test.describe(`vrai retour depuis les Cloches ${width}×${height}`,()=>{
 test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('reprise en mer : Goulet et ancien quai réellement présents, même pose et carnet',async({page},info)=>{
   const s=readClochesSession(raw)!;const before=presentationCloches(s)!;expect(saveClochesSession(s)).toBe(raw);
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
   let asked=false,release=()=>{};const pending=new Promise<void>(r=>{release=r;});
   await page.route('**/ponton-goulet-*.glb',async route=>{asked=true;await pending;await route.continue();});
   const now=new Date('2026-12-22T06:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
   await page.goto('/');await page.locator('#continue').tap();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);await page.clock.runFor(250);
   const canvas=page.locator('#scene');
   try{await expect(canvas).toHaveAttribute('data-geste-cloches','ramer');
     await expect.poll(()=>asked).toBe(true);await expect(canvas).toHaveAttribute('data-ponton','chargement');
     await expect(canvas).toHaveAttribute('data-goulet-excursion','absent');
   }finally{release();}
   // Le transport est asynchrone indépendamment de l’horloge gelée :
   // attendre le vrai ponton monté puis la preuve du rendu, sans avancer le monde.
   await expect(canvas).toHaveAttribute('data-ponton','blender',{timeout:14000});
   await expect(canvas).toHaveAttribute('data-goulet-excursion','visite');
   await page.screenshot({path:info.outputPath('reprise-goulet.png')});
   const save=await page.evaluate(k=>localStorage.getItem(k)!,key);const restored=readClochesSession(save)!;
   expect(presentationCloches(restored)?.player).toEqual(before.player);expect(serialize(restored.world)).toBe(serialize(s.world));
   await page.locator('#pause').tap();await expect(page.locator('#return-title')).toBeVisible();
   await page.getByRole('button',{name:'Retour à l’accueil'}).tap();await expect(page.locator('#intro')).toBeVisible();
   await page.locator('#continue').tap();await page.clock.runFor(200);
   await expect(canvas).toHaveAttribute('data-goulet-excursion','visite');await page.screenshot({path:info.outputPath('reprise-accueil-goulet.png')});
 });
});
test.describe('transition réelle tactile',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('même rive historique après transition de la vraie passe et reprise comparée',async({page},info)=>{
 test.setTimeout(80000);
 const s=readClochesSession(raw)!;
 // Le world sauvegardé par le vrai carnet contient le dernier départ historique de la passe.
 const before=serialize(s.world);
 await page.addInitScript(({key,before})=>{if(!localStorage.getItem(key))localStorage.setItem(key,before);},{key,before});
 await page.setViewportSize({width:320,height:480});
 const now=new Date('2026-12-22T06:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');await page.locator('#continue').tap();await page.clock.runFor(16);await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender');
 await expect(page.locator('#gather')).toHaveAccessibleName('Prendre la passe');
 await page.locator('#gather').tap();await page.clock.runFor(200);
 const canvas=page.locator('#scene');await expect(canvas).toHaveAttribute('data-geste-cloches','ramer');
 await expect(canvas).toHaveAttribute('data-ponton','blender',{timeout:14000});
 await expect(canvas).toHaveAttribute('data-goulet-excursion',/^(visite|silhouette)$/);
 const initial=await canvas.getAttribute('data-goulet-excursion');await page.screenshot({path:info.outputPath('entree-passe-goulet.png')});
 expect(['visite','silhouette']).toContain(initial);
 await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();
 const saved=await page.evaluate(k=>localStorage.getItem(k)!,key);
 await page.reload();await page.locator('#continue').tap();await page.clock.runFor(200);
 await expect(canvas).toHaveAttribute('data-ponton','blender',{timeout:14000});
 await expect(canvas).toHaveAttribute('data-goulet-excursion',initial!);
 await page.screenshot({path:info.outputPath('reprise-passe-goulet.png')});
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(saved);
 });
});

test('la reprise au cœur des Cloches ne charge pas le Goulet hors de vue',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{const page=await ctx.newPage();const far=readFileSync(new URL('./fixtures/fours-ancien-dans-four.v7.json',import.meta.url),'utf8').trim();
  const s=readClochesSession(far)!;expect(presentationCloches(s)?.atSea).toBe(false);
  await page.addInitScript(({key,far})=>{if(!localStorage.getItem(key))localStorage.setItem(key,far);},{key,far});
  await page.goto('/');await page.locator('#continue').tap();const canvas=page.locator('#scene');
  await expect(canvas).toHaveAttribute('data-goulet-excursion','absent');
  await expect(canvas).toHaveAttribute('data-fours-modele','blender',{timeout:14000});
  await expect(canvas).toHaveAttribute('data-reserve-haute','masquee');
  await page.screenshot({path:info.outputPath('forge-sans-ancien-goulet.png')});
 }finally{await ctx.close();}
});
