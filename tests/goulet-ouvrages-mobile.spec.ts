import {expect,test,type BrowserContext,type Page} from '@playwright/test';
import {auxOuvrages} from './goulet-ouvrages-fixture.ts';
import {restore,serialize,type P,type State} from '../src/world.ts';
import {waitInPlace} from './stationary-clock.ts';
import {holdNativeTouch} from './native-touch-hold.ts';

const slot='duskvarn-v1-1';
async function tap(page:Page,sel:string){
 const control=page.locator(sel);await expect(control).toBeVisible();const a=(await control.boundingBox())!;
 await page.touchscreen.tap(a.x+a.width/2,a.y+a.height/2);
}
async function open(page:Page,s:State){
 await page.addInitScript(({slot,raw})=>{if(!localStorage.getItem(slot))localStorage.setItem(slot,raw);},{slot,raw:serialize(s)});
 const time=new Date('2026-12-22T06:00:00Z');await page.clock.install({time});await page.clock.pauseAt(new Date(time.getTime()+1000));
 await page.goto('/');await expect(page.locator('#continue')).toBeEnabled();await tap(page,'#continue');await waitInPlace(page,220);
}
// The HUD refreshes on its own >130ms accumulator, independently of the action/save.
// With paused virtual RAFs a 145ms step may contain only two 48ms frames.
// Advance at most 289ms in total, never re-send the action, and assert the actual hint.
async function waitOuvrageHint(page:Page,expected:string){
 const hint=page.locator('#hint');
 let elapsed=145;
 await waitInPlace(page,elapsed);
 while(!(await hint.textContent())?.includes(expected)&&elapsed<289){
  await waitInPlace(page,48);elapsed+=48;
 }
 console.log('Ouvrage hint',JSON.stringify(expected),'après',elapsed,'ms simulées');
 await expect(hint).toContainText(expected);
}
const state=async(page:Page)=>restore(await page.evaluate(k=>localStorage.getItem(k)!,slot))!;
async function foot(page:Page,context:BrowserContext){
 const cdp=await context.newCDPSession(page);
 return async (p:P)=>{
  for(let i=0;i<4;i++){
   await tap(page,'#pause');const {player}=await state(page);await tap(page,'#resume');
   const dx=p.x-player.x,dz=p.z-player.z,L=Math.hypot(dx,dz);if(L<.33){await waitInPlace(page,145);return;}
   const b=(await page.locator('#joystick').boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2,r=Math.min(b.width,b.height)*.34;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+r*dx/L,y:y+r*dz/L}]});
   await holdNativeTouch(()=>waitInPlace(page,Math.round(L/4.7*1000)));
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   // Allow Chromium to finish the real drag gesture before the next tap.
   await waitInPlace(page,650);
  }
  throw Error('Geste local hors d’atteinte '+JSON.stringify(p)+' depuis '+JSON.stringify((await state(page)).player));
 };
}
async function layout(page:Page){
 const hint=page.locator('#hint');await expect(hint).toBeInViewport({ratio:1});
 const b=(await hint.boundingBox())!;
 const overlap=(a:typeof b)=>b.x<a.x+a.width&&b.x+b.width>a.x&&b.y<a.y+a.height&&b.y+b.height>a.y;
 for(const target of ['#gather','#joystick','.cameras','#hud .quest-panel','#hud .readouts','#notice']){
  const a=await page.locator(target).boundingBox();if(a)expect(overlap(a),`indice recouvre ${target}`).toBe(false);
 }
 const note=await page.locator('#notice').boundingBox();
 if(note)for(const target of ['#hud .quest-panel','#hud .readouts','#gather','#joystick','.cameras']){
  const a=await page.locator(target).boundingBox();if(a)expect(note.x<a.x+a.width&&note.x+note.width>a.x&&note.y<a.y+a.height&&note.y+note.height>a.y,`notice recouvre ${target}`).toBe(false);
 }
 const button=(await page.locator('#gather').boundingBox())!;expect(button.width).toBeGreaterThanOrEqual(44);expect(button.height).toBeGreaterThanOrEqual(44);
 await expect(hint.locator('.direction-mark')).toHaveCount(0);
}

for(const {seed,viewport} of [{seed:42,viewport:{width:320,height:480}},{seed:233,viewport:{width:844,height:390}}])test.describe(`Ouvrages Goulet ${seed} ${viewport.width}×${viewport.height}`,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('délie, distingue l’anneau du muret, annule et change réellement l’essai du caisson',async({page,context},info)=>{
  test.setTimeout(100000);const {s,p,site}=auxOuvrages(seed,'halle');const target=(q:P)=>p(q.x,q.z),bag={...s.bag};
  await open(page,s);const walk=await foot(page,context),hint=page.locator('#hint'),agir=page.locator('#gather');
  await expect(agir).toHaveAccessibleName('Examiner le treuil');await expect(hint).toContainText('sans matériaux');await layout(page);
  await tap(page,'#gather');await walk(p(39.6,8.5*site.sign));
  await expect(hint).toContainText('Anneau');await expect(hint).toContainText('muret');
  await expect(page.locator('#objective')).not.toContainText('Anneau');await layout(page);
  await page.screenshot({path:info.outputPath('apercu-entre-appuis.png')});
  await walk(target(site.appuis.ponton));await expect(agir).toHaveAccessibleName('Aperçu du ponton');
  await expect(agir).toHaveAttribute('aria-describedby','hint');await expect(hint).toContainText('accoster');await layout(page);
  await tap(page,'#gather');await waitInPlace(page,150);
  await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','essai-ponton');const dialog=page.getByRole('dialog',{name:'Fixer le caisson ?'});
  await expect(dialog).toContainText('La passe restera ouverte');await expect(dialog).toContainText('Aucun matériau');
  await expect(dialog).toContainText('quai haut reste accessible à pied');
  await expect(dialog.getByRole('button',{name:'Revenir au chantier'})).toBeFocused();
  await tap(page,'#finale-back');expect((await state(page)).cite).toBeUndefined();
  await walk(target(site.appuis.terrasses));await expect(agir).toHaveAccessibleName('Aperçu des terrasses');
  await expect(hint).toContainText('bâtir');await tap(page,'#gather');await waitInPlace(page,150);
  await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','essai-terrasses');
  await expect(dialog).toContainText('La passe sera fermée');await expect(page.locator('#finale-fix')).toBeInViewport();
  await page.screenshot({path:info.outputPath('fixation-terrasses.png')});
  await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);await tap(page,'#finale-fix');await tap(page,'#finale-back');expect((await state(page)).cite?.ouvrage).toBe('terrasses');
  expect((await state(page)).bag).toEqual(bag);
 });
 test('distingue la digue réversible de la claie, et ne masque pas les contrôles ni l’issue fixe',async({page,context},info)=>{
  test.setTimeout(95000);const {s,p,manivelle,cordage,claie}=auxOuvrages(seed,'digue'),bag={...s.bag};
  const target=(q:P)=>p(q.x,q.z);await open(page,s);await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute('data-aulnaie-ouvrages');},{timeout:12000}).toBe('blender');const walk=await foot(page,context),hint=page.locator('#hint'),agir=page.locator('#gather');
  await expect(hint).toContainText('Réversible');await expect(hint).toContainText('à pied');await layout(page);
  await tap(page,'#gather');await waitOuvrageHint(page,'mare');
  expect((await state(page)).aulnaieDigue).toBe('oseraie');
  await tap(page,'#gather');await waitOuvrageHint(page,'saules');
  expect((await state(page)).aulnaieDigue).toBe('mare');
  await walk(target(cordage));await expect(agir).toHaveAccessibleName('Amarrer la claie au ponton');
  await expect(hint).toContainText('canot');await expect(hint).toContainText('Pas de passerelle');await layout(page);
  if(seed===233){
   await tap(page,'#gather');await expect(page.locator('#finale-dialog')).toBeVisible();expect((await state(page)).veillemerPonton).toBeUndefined();await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);await tap(page,'#finale-fix');await waitOuvrageHint(page,'Ponton');
   expect((await state(page)).veillemerPonton).toBe(true);expect((await state(page)).veillemerPassage).toBeUndefined();
   await expect(hint).toContainText('Ponton');await expect(agir).not.toHaveAttribute('aria-describedby','hint');
   await page.screenshot({path:info.outputPath('ponton-veillemer.png')});
  }else{
   await walk(target(claie));await expect(agir).toHaveAccessibleName('Baisser la claie en passerelle');
   await expect(hint).toContainText('Pas de ponton');await expect(hint).toContainText('définitif');await layout(page);
   await tap(page,'#gather');await expect(page.locator('#finale-dialog')).toBeVisible();expect((await state(page)).veillemerPassage).toBeUndefined();await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);await tap(page,'#finale-fix');await waitOuvrageHint(page,'La claie relie les saules à pied');expect((await state(page)).veillemerPassage).toBe(true);
   await page.screenshot({path:info.outputPath('claie-couchee.png')});
   await walk(target(manivelle));await tap(page,'#gather');await tap(page,'#gather');
   await expect(page.locator('#notice')).toContainText('Les saules restent accessibles par la claie');
   const after=await state(page);expect(after.veillemerPassage).toBe(true);expect(after.aulnaieDigue).toBe('mare');
   await walk(target(claie));await walk(p(-6,claie.z));
  }
  expect((await state(page)).bag).toEqual(bag);
 });
});
