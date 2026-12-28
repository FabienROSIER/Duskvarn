import {holdNativeTouch} from './native-touch-hold.ts';
import {feedbackDuration} from '../src/feedback-window.ts';
import {waitInPlace} from './stationary-clock.ts';
import {test,expect,type Page} from '@playwright/test';
import {act,islandToWorld,newWorld,restore,serialize,type State} from '../src/world.ts';
import {aiguillesService} from '../src/aiguilles.ts';
import {siteCite} from '../src/cite.ts';
const key='duskvarn-v1-1';
function local(seed:number,x:number,z:number){
 const s=newWorld(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={version:1,mode:'moored',dock:'shoal'};
 Object.assign(s.player,islandToWorld(seed,'shoal',{x,z}),{temp:85});return s;
}
function sea(s:State,x:number,z:number,a:number){
 const p=islandToWorld(s.seed,'shoal',{x,z});s.nav={version:1,mode:'sailing',lastDock:'shoal',...p,heading:a,speed:0};
 Object.assign(s.player,p,{a});return s;
}
async function start(page:Page,s:State){
 const raw=serialize(restore(serialize(s))!);expect(restore(raw)).not.toBeNull();
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 const now=new Date('2026-12-22T06:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.goto('/');await page.locator('#continue').tap();await page.clock.runFor(250);
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);
}
async function alternate(page:Page,s:State){
 const raw=serialize(restore(serialize(s))!);expect(restore(raw)).not.toBeNull();
 await page.addInitScript(({key,raw})=>{localStorage.setItem(key,raw);localStorage.removeItem(key+'-backup');},{key,raw});
 await page.reload();await page.locator('#continue').tap();await page.clock.runFor(250);
}
async function hideNotice(page:Page){await page.clock.fastForward(feedbackDuration((await page.locator('#notice').textContent())??'')+100);await page.clock.runFor(90);}
async function zoomOut(page:Page){await page.locator('#camera-out').tap();await page.locator('#camera-out').tap();await page.clock.runFor(150);}
for(const [seed,width,h] of [[42,320,480],[233,844,390]])test.describe('Aulnaie comparatif '+seed,()=>{
 test.use({viewport:{width,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('digue orientée réellement vers les deux rives, pose identique',async({page},info)=>{
  test.setTimeout(80000);const s=local(seed,1,33);await start(page,s);await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute('data-aulnaie-ouvrages');},{timeout:12000}).toBe('blender');
  const a=page.locator('#gather');await expect(a).toHaveAccessibleName('Orienter la digue vers l’oseraie');
  await a.tap();await page.clock.runFor(150);
  await expect(a).toHaveAccessibleName('Orienter la digue vers la mare');
  await hideNotice(page);await page.screenshot({path:info.outputPath('oseraie-natif.png')});
  await zoomOut(page);await page.screenshot({path:info.outputPath('oseraie-large.png')});
  await a.tap();await page.clock.runFor(150);await expect(a).toHaveAccessibleName('Orienter la digue vers l’oseraie');
  await hideNotice(page);await page.screenshot({path:info.outputPath('mare-large.png')});
  await page.locator('#camera-right').tap();await page.clock.runFor(150);await page.screenshot({path:info.outputPath('mare-orbite.png')});
  await page.locator('#pause').tap();expect(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))?.aulnaieDigue).toBe('mare');
 });
});
test.describe('Goulet autres ouvrages, mêmes vrais états',()=>{
 test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('claie relevée puis couchée par Libérer et réellement traversée',async({page,context},info)=>{
  test.setTimeout(80000);const s=local(42,0,36.4);s.aulnaieDigue='mare';await start(page,s);await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute('data-aulnaie-ouvrages');},{timeout:12000}).toBe('blender');
  await hideNotice(page);await zoomOut(page);await page.screenshot({path:info.outputPath('claie-relevee.png')});
  const agir=page.locator('#gather');await expect(agir).toHaveAccessibleName('Baisser la claie en passerelle');
  await agir.tap();await expect(page.locator('#finale-dialog')).toBeVisible();expect(restore(await page.evaluate(k=>localStorage.getItem(k)!,key))?.veillemerPassage).toBeUndefined();await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);await page.locator('#finale-fix').tap();await page.clock.runFor(200);await hideNotice(page);await page.screenshot({path:info.outputPath('claie-couchee.png')});
  const joy=(await page.locator('#joystick').boundingBox())!,cx=joy.x+joy.width/2,cz=joy.y+joy.height/2,r=Math.min(joy.width,joy.height)*.34,cdp=await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx-r,y:cz}]});
  await holdNativeTouch(()=>page.clock.runFor(1700));await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.screenshot({path:info.outputPath('claie-pieds.png')});
  await page.locator('#pause').tap();const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  expect(saved.veillemerPassage).toBe(true);expect(saved.player.x).toBeLessThan(islandToWorld(42,'shoal',{x:-4,z:0}).x);
 });
 test('ponton Aulnaie absent puis actif, même pose de canot, réel accostage',async({page},info)=>{
  test.setTimeout(80000);const absent=sea(local(42,1,33),-15,43,Math.PI);await start(page,absent);await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute('data-aulnaie-ouvrages');},{timeout:12000}).toBe('blender');await hideNotice(page);await page.screenshot({path:info.outputPath('aulnaie-inactif.png')});
  const active=sea(local(42,1,33),-15,43,Math.PI);active.veillemerPonton=true;await alternate(page,active);await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#scene').getAttribute('data-aulnaie-ouvrages');},{timeout:12000}).toBe('blender');
  await expect(page.locator('#gather')).toHaveAccessibleName('Accoster');await hideNotice(page);await page.screenshot({path:info.outputPath('aulnaie-actif.png')});
  await page.locator('#gather').tap();await page.clock.runFor(200);await expect(page.locator('#notice')).toContainText('ponton de l’Aulnaie');
  await hideNotice(page);await page.screenshot({path:info.outputPath('aulnaie-pied.png')});
 });
 test('tablier Aiguilles réel abaissé, sol plus haut aux deux rives',async({page},info)=>{
  const s=local(42,21,3);expect((act(s) as {ok:boolean}).ok).toBe(true);const p=aiguillesService(42).bridge;
  Object.assign(s.player,islandToWorld(42,'shoal',{x:p.x,z:p.z}));await start(page,s);
  await hideNotice(page);await page.screenshot({path:info.outputPath('aiguilles-natif.png')});await zoomOut(page);await page.screenshot({path:info.outputPath('aiguilles-large.png')});
 });
 test('ponton Cité actif vs absent, même position sur quai haut',async({page},info)=>{
  test.setTimeout(80000);const initial=local(42,41,8.5);await start(page,initial);await hideNotice(page);await page.screenshot({path:info.outputPath('cite-inactif.png')});
  const fixed=local(42,41,8.5);fixed.cite={ouvrage:'ponton'};await alternate(page,fixed);
  await expect(page.locator('#scene')).toHaveAttribute('data-cite-caisson','ponton');
  await hideNotice(page);await page.screenshot({path:info.outputPath('cite-actif.png')});await zoomOut(page);await page.screenshot({path:info.outputPath('cite-actif-large.png')});
 });
 test('lanternes du vrai mouillage historique, depuis terre puis canot',async({page},info)=>{
  const s=local(42,0,0),d=s.chart.docks.shoal;Object.assign(s.player,d.land);
  await start(page,s);await hideNotice(page);await page.screenshot({path:info.outputPath('goulet-quai-natif.png')});
  await zoomOut(page);await page.screenshot({path:info.outputPath('goulet-quai-large.png')});
  await expect(page.locator('#gather')).toHaveAccessibleName(/Rembarquer/);await page.locator('#gather').tap();await page.clock.runFor(200);
  await hideNotice(page);await page.screenshot({path:info.outputPath('goulet-lanternes-mer.png')});
  await page.locator('#camera-right').tap();await page.clock.runFor(150);await page.screenshot({path:info.outputPath('goulet-lanternes-orbite.png')});
 });
});
