import {fastClochesApproach} from './arpenteur-fixture.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {readClochesSession,presentationCloches} from '../src/cloches-session.ts';
import {waitInPlace} from './stationary-clock.ts';
import {trace233} from './fixtures/cloches-rock.ts';
import {saveClochesSession,whereClochesSession} from '../src/cloches-session.ts';
const key='duskvarn-v1-1';
const raw=readFileSync(new URL('./fixtures/cloches-retour-neutre.v8.json',import.meta.url),'utf8');
for(const viewport of [{width:320,height:480},{width:844,height:390}])test.describe(`Cap des Cloches tactile ${viewport.width}×${viewport.height}`,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('choisir le quai de retour au lieu du Goulet, sans changer le carnet et accoster vraiment',async({page,context},info)=>{
  test.setTimeout(80000);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const now=new Date('2026-12-22T08:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
  await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);
  const hint=page.locator('#hint'),map=page.locator('#map-panel'),goulet=map.locator('#cap-goulet'),cloches=map.locator('#cap-cloches');
  await expect(hint).toContainText('Cap Goulet · pivote gauche/droite');await expect(hint.locator('.direction-mark')).toHaveCount(1);
  await expect(hint).toBeInViewport({ratio:1});
  await page.locator('#map-open').tap();await expect(map).toBeVisible();await expect(goulet).toHaveAttribute('aria-pressed','true');await expect(cloches).toHaveAttribute('aria-pressed','false');
  const before=await page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup')],key);
  await cloches.scrollIntoViewIfNeeded();await expect(cloches).toBeInViewport({ratio:1});await expect(goulet).toBeInViewport({ratio:1});
  await cloches.tap();await expect(cloches).toHaveAttribute('aria-pressed','true');await expect(goulet).toHaveAttribute('aria-pressed','false');
  expect(await page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup')],key)).toEqual(before);
  await page.screenshot({path:info.outputPath('cap-cloches.png')});
  await page.locator('#map-close').scrollIntoViewIfNeeded();await page.locator('#map-close').tap();await waitInPlace(page,100);
  await expect(hint).toContainText('Barre · mouillage des Cloches');
  const cdp=await context.newCDPSession(page),box=(await page.locator('#joystick').boundingBox())!,x=box.x+box.width/2,y=box.y+box.height/2,rx=box.width*.43,ry=box.height*.43;
  async function push(dx:number,dy:number,ms:number){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*rx,y:y+dy*ry}]});await holdNativeTouch(()=>waitInPlace(page,ms));await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await waitInPlace(page,120);}
  // 3.406m from the original berth. Turn a quarter-second then row, no state injection after load.
  await push(-1,0,245);await push(0,-1,900);await waitInPlace(page,650);
  const action=page.locator('#gather');await expect(action).toHaveAccessibleName('Accoster');await expect(hint.locator('.direction-mark')).toHaveCount(0);
  await action.tap();await waitInPlace(page,200);await expect(page.locator('#objective')).toHaveText('Cloches creuses · exploration');
  await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();
  const end=readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(presentationCloches(end)?.atSea).toBe(false);expect(end.arpentage?.traits).toHaveLength(2);expect(end.world.player.hp).toBe(100);
 });
});
test('les deux caps sont utilisables au clavier en 320, reprise rétablit le cap historique, pas de choix avant découverte',async({browser})=>{
 const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:false,isMobile:false,reducedMotion:'reduce'});try{
  const page=await context.newPage();await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await page.goto('/');await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').focus();await page.keyboard.press('Enter');
  await expect(page.locator('#hint')).toContainText('pivote Q/D ou ←/→');await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender');await page.keyboard.press('m');
  const map=page.locator('#map-panel'),g=map.locator('#cap-goulet'),c=map.locator('#cap-cloches');await expect(g).toHaveAttribute('aria-pressed','true');
  for(let i=0;i<12&&!(await c.evaluate(el=>el===document.activeElement));i++)await page.keyboard.press('Tab');
  await expect(c).toBeFocused();await page.keyboard.press('Space');await expect(c).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Shift+Tab');await expect(g).toBeFocused();await page.keyboard.press('Enter');await expect(g).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Tab');await page.keyboard.press('Space');await expect(c).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('Escape');await expect(map).toBeHidden();await page.reload();await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').focus();await page.keyboard.press('Enter');await expect(page.locator('#scene')).toHaveAttribute('data-canot','blender');await page.keyboard.press('m');await expect(g).toHaveAttribute('aria-pressed','true');
 }finally{await context.close();}
 const fresh=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true});try{
  const page=await fresh.newPage(),unknown=saveClochesSession(trace233());await page.addInitScript(({key,unknown})=>{if(!localStorage.getItem(key))localStorage.setItem(key,unknown);},{key,unknown});
  await page.goto('/');await page.locator('#continue').tap();await expect(page.locator('#map-cloches-cap')).toBeHidden();await expect(page.locator('#hint')).not.toContainText('Cloches');
 }finally{await fresh.close();}
});

for(const v of [{seed:42,destination:'cloches',viewport:{width:320,height:480}},{seed:233,destination:'goulet',viewport:{width:844,height:390}}] as const)
test('ralentir puis accoster au vrai mouillage '+v.destination+' '+v.viewport.width,async({browser})=>{
 const c=await browser.newContext({viewport:v.viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 try{
  const {session:s}=fastClochesApproach(v.seed,v.destination),initial=saveClochesSession(s),p=await c.newPage();
  const now=new Date('2027-01-01T20:00:00Z');await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
  await p.addInitScript(({key,initial})=>{if(!localStorage.getItem(key))localStorage.setItem(key,initial);},{key,initial});
  await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await p.locator('#continue').tap();
  await p.clock.runFor(16);await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender');
  const hint=p.locator('#hint'),action=p.locator('#gather');
  await expect(hint).toContainText('Ralentis pour accoster');await expect(hint.locator('.direction-mark')).toHaveCount(0);
  await expect(action).toBeDisabled();
  if(v.destination==='cloches')await expect(p.locator('#objective')).toHaveText('En mer · au large du Goulet');
  await waitInPlace(p,1150);
  await expect(action).toHaveAccessibleName('Accoster');await expect(action).toBeEnabled();
  await action.tap();await p.clock.runFor(190);
  await p.locator('#pause').tap();
  const end=readClochesSession(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(whereClochesSession(end)).toEqual(v.destination==='cloches'?{kind:'land',region:'cloches',dock:'cloches-anse'}:{kind:'land',region:'shoal',dock:'goulet-ouest'});
  expect(end.world.bag).toEqual(s.world.bag);expect(end.world.died).toBe(0);
 }finally{await c.close();}
});
