import {test,expect,type Page,type BrowserContext,type Route} from '@playwright/test';
import {newWorld,islandToWorld,restore,serialize,type State,type P} from '../src/world.ts';
import {aiguillesService} from '../src/aiguilles.ts';
import {DIGUE_MANIVELLE,VEILLEMER_CORDAGE} from '../src/aulnaie.ts';
import {auxOuvrages} from './goulet-ouvrages-fixture.ts';
import {waitInPlace} from './stationary-clock.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {feedbackDuration} from '../src/feedback-window.ts';
const key='duskvarn-v1-1',view=(p:Page)=>p.locator('#scene'),agir=(p:Page)=>p.locator('#gather');
const state=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
function atLever(seed:number){
 const s=newWorld(seed),site=aiguillesService(seed);s.t=1040;s.dawn=s.shoalVisited=true;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};
 Object.assign(s.player,islandToWorld(seed,'shoal',{x:site.lever.x-.65,z:site.lever.z+.35}),{temp:85});return s;
}
async function start(page:Page,s:State){const raw=serialize(s);expect(restore(raw)).not.toBeNull();await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});const t=new Date('2026-12-22T06:00:00Z');await page.clock.install({time:t});await page.clock.pauseAt(new Date(t.getTime()+1000));await page.goto('/');await page.locator('#continue').tap();await waitInPlace(page,220);}
async function mounted(page:Page,attr='data-goulet-gestes'){await expect.poll(async()=>{await waitInPlace(page,100);return view(page).getAttribute(attr);},{timeout:12000}).toBe('blender');}
async function quiet(page:Page){await page.clock.fastForward(feedbackDuration((await page.locator('#notice').textContent())??'')+500);await waitInPlace(page,180);}
async function zoom(page:Page,control:string,n=1){for(let i=0;i<n;i++)await page.locator(control).tap();await waitInPlace(page,250);}
async function walker(page:Page,context:BrowserContext){
 const cdp=await context.newCDPSession(page);
 return async (p:P,tolerance=.45)=>{
  for(let i=0;i<5;i++){
   await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();const {player}=await state(page);await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();
   const dx=p.x-player.x,dz=p.z-player.z,L=Math.hypot(dx,dz);if(L<tolerance){await waitInPlace(page,200);return;}
   const b=(await page.locator('#joystick').boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2,r=Math.min(b.width,b.height)*.34;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+r*dx/L,y:y+r*dz/L}]});
   await holdNativeTouch(()=>waitInPlace(page,Math.round(L/4.7*1000)));
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await waitInPlace(page,650);
  }
  throw Error('Geste natif hors d’atteinte '+JSON.stringify(p));
 };
}
for(const {seed,viewport} of [{seed:42,viewport:{width:320,height:480}},{seed:118,viewport:{width:844,height:390}},{seed:317,viewport:{width:844,height:390}}])test.describe('Aiguilles repère réel '+seed,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('levier dégagé, abaissement natif et vrai tablier à même hauteur, carnet repris',async({page,context},info)=>{
  test.setTimeout(80000);const s=atLever(seed),site=aiguillesService(seed),bag={...s.bag};await start(page,s);await mounted(page);await mounted(page,'data-aulnaie-ouvrages');
  await expect(view(page)).toHaveAttribute('data-aiguilles-levier','haut');await expect(view(page)).toHaveAttribute('data-aiguilles-tablier','absent');
  await expect(agir(page)).toHaveAccessibleName('Abaisser le tablier du passage de service');await expect(agir(page)).toHaveClass(/primary/);
  await quiet(page);await zoom(page,'#camera-in',2);await page.screenshot({path:info.outputPath('levier-haut.png')});
  await agir(page).tap();await waitInPlace(page,250);await expect(page.locator('#notice')).toContainText('Le tablier relie');
  await expect(view(page)).toHaveAttribute('data-aiguilles-levier','bas');await expect(view(page)).toHaveAttribute('data-aiguilles-tablier','abaisse');
  await expect(agir(page)).not.toHaveAccessibleName('Abaisser le tablier du passage de service');
  await quiet(page);await page.screenshot({path:info.outputPath('levier-bas.png')});await zoom(page,'#camera-out',3);
  const walk=await walker(page,context);await walk(islandToWorld(seed,'shoal',{x:31,z:site.bridge.z}));await page.screenshot({path:info.outputPath('tablier-pieds.png')});
  await page.locator('#pause').tap();const saved=await state(page);expect(saved.aiguillesServiceOpen).toBe(true);expect(saved.player.x).toBeGreaterThan(islandToWorld(seed,'shoal',{x:30,z:0}).x);expect(saved.bag).toEqual(bag);
  await page.reload();await page.locator('#continue').tap();await waitInPlace(page,250);await mounted(page);await mounted(page,'data-aulnaie-ouvrages');await expect(view(page)).toHaveAttribute('data-aiguilles-levier','bas');await expect(view(page)).toHaveAttribute('data-aiguilles-tablier','abaisse');expect((await state(page)).bag).toEqual(bag);
 });
});
test.describe('Aulnaie repères natifs',()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('manivelle active, borne passive et cordage disparaît au vrai choix du ponton',async({page,context},info)=>{
  test.setTimeout(100000);const {s,p}=auxOuvrages(317,'digue'),bag={...s.bag};await start(page,s);await mounted(page);await mounted(page,'data-aulnaie-ouvrages');
  await expect(view(page)).toHaveAttribute('data-veillemer-cordage','present');await expect(agir(page)).toHaveAccessibleName('Orienter la digue vers l’oseraie');
  const walk=await walker(page,context);await walk(p(DIGUE_MANIVELLE.x-.9,DIGUE_MANIVELLE.z),.22);await expect(agir(page)).toHaveAccessibleName('Orienter la digue vers l’oseraie');
  await quiet(page);await zoom(page,'#camera-in',2);await page.screenshot({path:info.outputPath('manivelle-cordage.png')});
  await agir(page).tap();await waitInPlace(page,250);await expect(view(page)).toHaveAttribute('data-aulnaie-digue','oseraie');
  await zoom(page,'#camera-out',3);await walk(p(-14.6,33));
  await expect(agir(page)).not.toHaveAccessibleName(/Orienter la digue|Amarrer la claie/);await expect(agir(page)).not.toHaveClass(/primary/);await quiet(page);await page.screenshot({path:info.outputPath('borne-passive.png')});
  await walk(p(DIGUE_MANIVELLE.x,DIGUE_MANIVELLE.z));await expect(agir(page)).toHaveAccessibleName('Orienter la digue vers la mare');
  await agir(page).tap();await waitInPlace(page,250);await expect(view(page)).toHaveAttribute('data-aulnaie-digue','mare');await walk(p(VEILLEMER_CORDAGE.x-.6,VEILLEMER_CORDAGE.z),.2);
  await expect(agir(page)).toHaveAccessibleName('Amarrer la claie au ponton');await quiet(page);await zoom(page,'#camera-in',2);await page.screenshot({path:info.outputPath('cordage-actif.png')});
  await agir(page).tap();await expect(page.locator('#finale-dialog')).toBeVisible();expect((await state(page)).veillemerPonton).toBeUndefined();await expect.poll(async()=>{await waitInPlace(page,100);return page.locator('#finale-fix').isEnabled();},{timeout:15000}).toBe(true);await page.locator('#finale-fix').tap();await waitInPlace(page,250);await expect(view(page)).toHaveAttribute('data-veillemer-cordage','absent');await expect(view(page)).toHaveAttribute('data-veillemer-ouvrage','ponton');
  await quiet(page);await page.screenshot({path:info.outputPath('cordage-apres.png')});await page.locator('#pause').tap();const saved=await state(page);expect(saved.veillemerPonton).toBe(true);expect(saved.veillemerPassage).toBeUndefined();expect(saved.bag).toEqual(bag);
 });
});
test.describe('Repères Goulet réseau',()=>{test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('délai borné, levier natif intact, repère local et réessai distinct sans changer l’ouvrage',async({page},info)=>{
  let parked:Route|undefined;const retries:string[]=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.route(/\/assets\/gestes-goulet-[^?]+\.glb(?:\?.*)?$/,async route=>{const url=new URL(route.request().url());if(!url.searchParams.has('retry')){parked=route;return;}retries.push(url.href);await route.continue();});
  const s=atLever(118),bag={...s.bag};await start(page,s);await expect.poll(()=>!!parked).toBe(true);await mounted(page,'data-aulnaie-ouvrages');
  await expect(view(page)).toHaveAttribute('data-goulet-gestes','chargement');await waitInPlace(page,220);await expect(page.locator('#aulnaie-model-repere')).toContainText('Aiguilles · repères en chargement');await expect(agir(page)).toHaveAccessibleName('Abaisser le tablier du passage de service');await page.screenshot({path:info.outputPath('repere-chargement.png')});
  await page.clock.fastForward(12500);await waitInPlace(page,220);await expect(view(page)).toHaveAttribute('data-goulet-gestes','erreur');await expect(page.locator('#aulnaie-model-repere')).toContainText('indisponibles');await expect(view(page)).not.toHaveAttribute('data-aiguilles-levier',/haut|bas/);
  await agir(page).tap();await waitInPlace(page,250);await expect(view(page)).toHaveAttribute('data-aiguilles-tablier','abaisse');await expect(page.locator('#notice')).toContainText('Le tablier relie');await expect(page.locator('#aulnaie-model-repere')).toContainText('Pause');
  await page.locator('#pause').tap();await waitInPlace(page,150);await expect(page.locator('#models-status')).toContainText('Repères Goulet · Indisponible');await expect(page.locator('#retry-models')).toBeVisible();const saved=await state(page);expect(saved.aiguillesServiceOpen).toBe(true);expect(saved.bag).toEqual(bag);
  await page.locator('#retry-models').click();await mounted(page);expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
  const original=parked!.request().url(),responded=page.waitForResponse(r=>r.url()===original);await parked!.continue();await responded;await waitInPlace(page,250);await expect(view(page)).toHaveAttribute('data-aiguilles-levier','bas');await expect(view(page)).toHaveAttribute('data-aiguilles-tablier','abaisse');expect(errors).toEqual([]);
  await page.locator('#resume').tap();await waitInPlace(page,250);await expect(page.locator('#aulnaie-model-repere')).toBeHidden();await expect(page.locator('#notice')).toContainText('Le tablier relie');
 });
});
