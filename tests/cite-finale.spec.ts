import {waitInPlace} from './stationary-clock.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {feedbackDuration} from '../src/feedback-window.ts';
import {expect,test,type Page,type BrowserContext} from '@playwright/test';
import {islandToWorld,newWorld,restore,serialize,worldHeight,type State} from '../src/world.ts';

const key='duskvarn-v1-1';
const world=(x:number,z:number)=>islandToWorld(42,'shoal',{x,z});
function auxToits(){
  const s=newWorld(42);
  s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
  Object.assign(s.player,world(41,0),{temp:85});
  return s;
}
async function lancer(page:Page,initial:State){
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(initial)});
  const now=new Date('2026-12-21T08:00:00Z');
  await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
  await page.goto('/');
  await page.locator('#continue').tap();await page.clock.runFor(250);
}
async function etat(page:Page){return restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;}
async function marcheTactile(page:Page,context:BrowserContext){
  const cdp=await context.newCDPSession(page), joy=(await page.locator('#joystick').boundingBox())!;
  const x0=joy.x+joy.width/2,y0=joy.y+joy.height/2,r=Math.min(joy.width,joy.height)*.34;
  async function manche(x:number,z:number,ms:number){
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+x*r,y:y0+z*r}]});
    await holdNativeTouch(()=>page.clock.runFor(ms));
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  async function atteindre(x:number,z:number){
    const p=world(x,z);
    for(let i=0;i<5;i++){
      await page.locator('#pause').tap();const s=await etat(page);await page.locator('#resume').tap();
      const dx=p.x-s.player.x,dz=p.z-s.player.z,d=Math.hypot(dx,dz);
      if(d<.38)return;
      await manche(dx/d,dz/d,Math.round(d/4.7*1000));
    }
    throw Error('Objectif tactile non atteint : '+JSON.stringify(p));
  }
  return {atteindre,manche};
}

test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});

test('la halle : annuler une fixation, bouger le caisson vers un autre appui puis bâtir dans les terrasses après la fin et la reprise',async({page,context},info)=>{
  test.setTimeout(150000);
  const initial=auxToits();initial.bag.bois=6;initial.bag.pierre=6;
  await lancer(page,initial);
  const {atteindre}=await marcheTactile(page,context), agir=page.locator('#gather');
  await atteindre(41,8.5);await atteindre(34,8.5);
  await expect(agir).toHaveAccessibleName('Examiner le treuil');await agir.tap();
  await atteindre(37.1,8.5);await expect(agir).toHaveAccessibleName('Aperçu du ponton');
  await page.clock.fastForward(feedbackDuration((await page.locator('#notice').textContent())??'')+100);await page.clock.runFor(90);
  await expect(page.locator('#notice')).toBeHidden();
  await page.screenshot({path:info.outputPath('appui-anneau-ponton-avant.png')});await agir.tap();
  await page.clock.runFor(180);
  await expect(page.locator('canvas[data-cite-caisson]')).toHaveAttribute('data-cite-caisson','essai-ponton');
  const dialog=page.getByRole('dialog',{name:'Fixer le caisson ?'});
  await expect(dialog).toContainText('La passe restera ouverte');
  await dialog.getByRole('button',{name:'Revenir au chantier'}).tap();
  await expect(dialog).toBeHidden();await page.clock.runFor(160);await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','flottant');expect((await etat(page)).cite).toBeUndefined();
  await atteindre(42,8.5);await expect(agir).toHaveAccessibleName('Aperçu des terrasses');
  await page.clock.fastForward(feedbackDuration((await page.locator('#notice').textContent())??'')+100);await page.clock.runFor(90);
  await expect(page.locator('#notice')).toBeHidden();
  await page.screenshot({path:info.outputPath('appui-muret-terrasses-avant.png')});await agir.tap();
  await page.clock.runFor(180);await expect(page.locator('canvas[data-cite-caisson]')).toHaveAttribute('data-cite-caisson','essai-terrasses');
  await expect(dialog).toContainText('Les jardins des terrasses asséchées deviennent constructibles');
  await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);await dialog.getByRole('button',{name:'Fixer aux terrasses — fermer la passe et dégager le terrain'}).tap();
  const chapitre=page.getByRole('dialog',{name:'Chapitre de la Cité accompli'});
  await expect(chapitre).toBeVisible();
  await expect(chapitre).toContainText('Le caisson a retrouvé un usage.');
  await expect(chapitre).toContainText('Les terrasses sont asséchées. Tu peux y bâtir dans les jardins selon les règles de pose.');
  await expect(chapitre).toContainText('Ta partie continue');
  await expect(page.locator('#notice')).toContainText('Chapitre de la Cité accompli');
  await expect(page.locator('#notice')).not.toContainText('Quête principale terminée');
  await page.screenshot({path:info.outputPath('chapitre-terrasses.png')});
  await page.getByRole('button',{name:'Continuer l’exploration'}).tap();
  await page.reload();await page.locator('#continue').tap();await page.clock.runFor(250);
  await expect(page.locator('canvas[data-cite-caisson]')).toHaveAttribute('data-cite-caisson','terrasses');
  expect((await etat(page)).cite).toEqual({ouvrage:'terrasses'});
  const repris=(await marcheTactile(page,context)).atteindre;
  await repris(37,8.5);await repris(37,10.6);
  await page.locator('#build').tap();await page.locator('#change-build-plan').tap();
  await expect(page.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
  await page.locator('#place').tap();
  expect((await etat(page)).buildings.some(b=>b.kind==='feu'&&b.x>world(35,0).x)).toBeTruthy();
  await page.clock.runFor(150);await page.screenshot({path:info.outputPath('terrasses-et-foyer.png')});
  await repris(37,8.5);await repris(41,8.5);await repris(41,0);
});

test('le quai haut reste libre à pied et le ponton capture un canot piloté au toucher après reprise',async({page,context},info)=>{
  test.setTimeout(120000);
  // Carnet local d’une barque au large de la passe : la manœuvre d’accostage reste une vraie action.
  const s=auxToits(),p=world(45.65,13.3);
  s.cite={ouvrage:'ponton'};
  s.nav={version:1,mode:'sailing',lastDock:'shoal',...p,heading:-Math.PI/2,speed:0};
  Object.assign(s.player,p,{a:s.nav.heading});
  await lancer(page,s);
  const {manche,atteindre}=await marcheTactile(page,context), agir=page.locator('#gather');
  await manche(0,-1,1000);await page.clock.runFor(1000);
  await expect(agir).toBeEnabled();await agir.tap();
  await expect(page.locator('#notice')).toContainText('Tu accostes au ponton de Duskvarn');
  expect((await etat(page)).cite).toEqual({ouvrage:'ponton',auPonton:true});
  await page.reload();await page.locator('#continue').tap();await page.clock.runFor(250);
  await expect(agir).toHaveAccessibleName('Rembarquer au ponton de Duskvarn');
  await page.screenshot({path:info.outputPath('ponton-amarre.png')});
  await atteindre(41,8.5);await atteindre(41,0);
  expect((await etat(page)).nav.mode).toBe('moored');
});

test('au clavier, annuler puis confirmer le ponton sans activer le mauvais bouton',async({page},info)=>{
  const s=auxToits();Object.assign(s.player,world(34,8.5));
  await lancer(page,s);
  await page.keyboard.press('e');
  await page.keyboard.down('d');await page.clock.runFor(660);await page.keyboard.up('d');
  await expect(page.locator('#gather')).toHaveAccessibleName('Aperçu du ponton');
  await page.keyboard.press('e');await page.clock.runFor(170);
  await expect(page.getByRole('button',{name:'Revenir au chantier'})).toBeFocused();
  await page.keyboard.press('Escape');
  expect((await etat(page)).cite).toBeUndefined();
  await page.keyboard.press('e');await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);await page.keyboard.press('Tab');
  await expect(page.getByRole('button',{name:'Fixer au ponton — garder la passe et un nouvel accostage'})).toBeFocused();
  await page.keyboard.press('Space');
  const chapitre=page.getByRole('dialog',{name:'Chapitre de la Cité accompli'});
  await expect(chapitre).toContainText('Le ponton est prêt');
  await expect(chapitre).toContainText('Ta partie continue');
  await expect(page.locator('#notice')).toContainText('Chapitre de la Cité accompli');
  await expect(page.locator('#notice')).not.toContainText('Quête principale terminée');
  await page.screenshot({path:info.outputPath('chapitre-ponton.png')});
  expect((await etat(page)).cite).toEqual({ouvrage:'ponton'});
  await page.keyboard.press('Enter');
  await expect(page.locator('#finale-dialog')).toBeHidden();
  await page.keyboard.press('m');
  await expect(page.locator('#map-svg')).toHaveAttribute('data-view','archipelago');
  await expect(page.locator('[data-repere="cite"]')).toHaveText('Ponton de Duskvarn');
  await page.screenshot({path:info.outputPath('ponton-au-carnet.png')});
});

test('à la bifurcation : suggestion locale sans surlignage permanent ni découverte forcée',async({page,context},info)=>{
  test.setTimeout(80000);
  const s=auxToits();Object.assign(s.player,world(20,0));
  const initial=serialize(s);
  await lancer(page,s);
  const hint=page.locator('#hint');
  await expect(hint).toHaveText('Halle · par la corniche ou le pont de service');
  await expect(page.locator('#objective')).not.toContainText('Halle');
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(initial);
  await page.screenshot({path:info.outputPath('bifurcation-locale.png')});
  const {atteindre}=await marcheTactile(page,context);
  await atteindre(21,3);
  await expect(page.locator('#gather')).toHaveAccessibleName('Abaisser le tablier du passage de service');
  await atteindre(15.5,0);
  await expect(hint).not.toContainText('la corniche ou le pont');
  expect((await etat(page)).aiguillesCitySeen).toBeUndefined();
});

for(const seed of [42,233])test('le toit aperçu reste hors passage, belvédère tactile '+seed,async({page},info)=>{
  test.setTimeout(52000);
  const s=newWorld(seed);s.dawn=s.shoalVisited=true;s.t=1040;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
  Object.assign(s.player,islandToWorld(seed,'shoal',{x:41,z:0}),{temp:85});
  const roof=islandToWorld(seed,'shoal',{x:45.45,z:-6.4});
  expect(worldHeight(seed,roof.x,roof.z)).toBeLessThan(.35);
  await lancer(page,s);
  const agir=page.locator('#gather');
  await expect(agir).toHaveAccessibleName('Observer les toits sous la mer');
  await page.clock.fastForward(feedbackDuration((await page.locator('#notice').textContent())??'')+100);await page.clock.runFor(90);
  await expect(page.locator('#notice')).toBeHidden();
  await page.screenshot({path:info.outputPath('faite-avant-observer.png')});
  expect((await etat(page)).aiguillesCitySeen).toBeUndefined();
  await agir.tap();await expect(page.locator('#notice')).toContainText('Des toits sont visibles sous l’eau');
  expect((await etat(page)).aiguillesCitySeen).toBe(true);
});
