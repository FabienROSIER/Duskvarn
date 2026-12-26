import {expect,test,type Page,type Route} from '@playwright/test';
import {assemble,atSea,footInteraction,newWorld,place,restore,serialize,stock,useCable,worldCableRoute,worldCableStatus,voyageStatus,type State} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1';
const pack=/\/assets\/heros-lisibilite-v2-[^?]+\.glb(?:\?.*)?$/;
const baseGear=/\/assets\/(?:pic-carrier|cape-doublee)-[^?]+\.glb(?:\?.*)?$/;
function prepared(tier:'I'|'II'){
 const s=newWorld(42),stone=s.nodes.find(n=>n.id==='start-3')!;
 Object.assign(s.player,{x:stone.x,z:stone.z-1.36,a:0,temp:80});s.t=450;
 s.bag={bois:80,pierre:80,fibre:80,baies:0}; // synthetic resources; every object is natively paid
 expect(place(s,'etabli',{x:s.player.x-2,z:s.player.z},0).ok).toBe(true);
 const pay=(id:string)=>expect(assemble(s,id).ok,id).toBe(true);
 pay('axe');for(let i=0;i<16;i++)pay('planche');for(let i=0;i<12;i++)pay('corde');pay('pic');pay('cape');pay('bench2');
 if(tier==='II')for(const id of ['lame','axe2','pick2','jacket2'])pay(id);
 expect(footInteraction(s).label).toBe('Miner');expect(restore(serialize(s))).not.toBeNull();return s;
}
const scene=(p:Page)=>p.locator('#scene');
const item=(p:Page,k:string)=>p.locator('#pack-'+k);
const state=(p:Page,k:string)=>item(p,k).locator('small');
const level=(p:Page,k:string)=>item(p,k).locator('b');
async function boot(page:Page,s:State){
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await page.goto('/');await expect(page.locator('#continue')).toBeEnabled({timeout:20000});await page.locator('#continue').tap();await expect(page.locator('#intro')).toBeHidden();
}
async function layout(page:Page,includeBuild=false,folded=false){
 if(folded)await expect(page.locator('#gear-strip')).toBeHidden();else await expect(page.locator('#gear-strip')).toBeVisible();
 await page.evaluate(()=>document.fonts.ready.then(()=>true));
 const samples=await page.evaluate(includeBuild=>{
  const row=document.querySelector('#gear-strip')!,readouts=document.querySelector('#hud .readouts')!;
  const bbox=(e:Element)=>e.getBoundingClientRect();const visible=(e:Element)=>{const r=bbox(e);return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';};
  const r=bbox(row),panel=bbox(readouts);const inside=(a:DOMRect,b:DOMRect)=>a.left>=b.left-.01&&a.top>=b.top-.01&&a.right<=b.right+.01&&a.bottom<=b.bottom+.01;
  const intersects=(a:DOMRect,b:DOMRect)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>.01&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.01;
  const external=[...document.querySelectorAll('#hud .quest-panel,#pause,#joystick,.cameras button,#tools button,#voyage-bar,#voyage-expand,#cable-panel,#hint:not(:empty),#notice:not(:empty)'+(includeBuild?',#build-panel':''))].filter(visible);
  const obstacles=[...external,...document.querySelectorAll('.health-strip,.pack-strip')].filter(visible);
  const controls=[...document.querySelectorAll('#joystick,.cameras button,#tools button')].filter(visible);
  const chips=[...row.querySelectorAll('.gear-item')].filter(visible);
  return {rowInViewport:r.left>=0&&r.top>=0&&r.right<=innerWidth+.01&&r.bottom<=innerHeight+.01,rowInside:inside(r,panel),rowPointer:getComputedStyle(row).pointerEvents,
   overlap:obstacles.filter(e=>intersects(r,bbox(e))).map(e=>e.id||e.className),readoutOverlap:external.filter(e=>intersects(panel,bbox(e))).map(e=>e.id||e.className),targets:controls.map(e=>{const b=bbox(e);return {id:e.id,w:b.width,h:b.height};}),
   chips:chips.map(e=>{const svg=e.querySelector('svg')!,use=e.querySelector('use')!,g=use.getBBox(),b=bbox(e);return {id:e.id,inside:inside(b,r),graphic:g.width>0&&g.height>0,svgWidth:bbox(svg).width,fontSizes:[...e.querySelectorAll('b,small')].map(t=>parseFloat(getComputedStyle(t).fontSize)),textInside:[...e.querySelectorAll('b,small')].every(t=>inside(bbox(t),b)),noPointer:getComputedStyle(e).pointerEvents==='none'};}),
   extraInteractive:row.querySelectorAll('button,a,input,select,[tabindex],[role="button"]').length};
 },includeBuild);
 if(folded){expect(samples.chips).toEqual([]);}else{expect(samples.rowInViewport).toBe(true);expect(samples.rowInside).toBe(true);expect(samples.overlap).toEqual([]);}
 expect(samples.rowPointer).toBe('none');expect(samples.readoutOverlap).toEqual([]);expect(samples.extraInteractive).toBe(0);
 for(const c of samples.targets){expect(c.w,c.id).toBeGreaterThanOrEqual(44);expect(c.h,c.id).toBeGreaterThanOrEqual(44);}
 for(const c of samples.chips){expect(c.inside,c.id).toBe(true);expect(c.graphic,c.id).toBe(true);expect(c.svgWidth,c.id).toBeGreaterThanOrEqual(19);expect(c.fontSizes.every(n=>n>=11),c.id).toBe(true);expect(c.textInside,c.id).toBe(true);expect(c.noPointer,c.id).toBe(true);}
}
async function mounted(page:Page,tier:'I'|'II',folded=false){
 const improved=tier==='II';await expect(scene(page)).toHaveAttribute('data-axe-version',improved?'Hache2':'base');await expect(scene(page)).toHaveAttribute('data-pic-version',improved?'Pic':'base');await expect(scene(page)).toHaveAttribute('data-cape-version',improved?'Veste':'base');
 await expect(scene(page)).toHaveAttribute('data-pic-visible','non');await expect(scene(page)).toHaveAttribute('data-cape','blender');
 for(const k of ['axe','pic','cape'])if(folded)await expect(item(page,k)).toBeHidden();else await expect(item(page,k)).toBeVisible();
 await expect(level(page,'axe')).toHaveText(improved?'II':'base');await expect(level(page,'pic')).toHaveText(tier);await expect(level(page,'cape')).toHaveText(tier);
 await expect(state(page,'axe')).toHaveText('3D prête');await expect(state(page,'pic')).toHaveText('rangé');await expect(state(page,'cape')).toHaveText('portée');
 await expect(item(page,'pic').locator('use')).toHaveAttribute('href',improved?'#woodcut-pick2':'#woodcut-pic');await expect(item(page,'cape').locator('use')).toHaveAttribute('href',improved?'#woodcut-jacket2':'#woodcut-cape');
}
for(const viewport of [{width:320,height:480},{width:844,height:390}])test.describe(`${viewport.width}×${viewport.height}`,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('matériel acquis : vrai carnet payé, I puis II, visibilité native du pic pendant geste, pas de cible HUD',async({page},info)=>{
  test.setTimeout(120000);const s=prepared('I'),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install();await boot(page,s);await waitRefugeReady(page);
  await mounted(page,'I');await expect(page.locator('#axe-level-badge')).toBeHidden();await layout(page);await page.screenshot({path:info.outputPath('acquis-I.png')});
  // Hold real game clock at a known frame during actual mining, not injected renderer flags.
  const now=await page.evaluate(()=>Date.now());await page.clock.pauseAt(new Date(now+1000));
  await expect(page.locator('#gather span')).toHaveText('Miner');await page.locator('#gather').tap();await page.clock.runFor(120);
  await expect(scene(page)).toHaveAttribute('data-gesture','mine');await expect(scene(page)).toHaveAttribute('data-pic-visible','oui');await expect(state(page,'pic')).toHaveText('en main');await expect(state(page,'axe')).toHaveText('3D prête');await page.screenshot({path:info.outputPath('pic-I-tenu.png')});
  await page.clock.runFor(950);await expect(scene(page)).toHaveAttribute('data-pic-visible','non');await expect(state(page,'pic')).toHaveText('rangé');await page.clock.resume();
  await page.locator('#craft').tap();await page.locator('#workshop').getByRole('button',{name:'Établi',exact:true}).tap();
  for(const id of ['lame','axe2','pick2','jacket2']){const recipe=page.locator(`[data-recipe="${id}"]`);await expect(recipe).toBeEnabled();await recipe.tap();await expect(recipe).toHaveText('Équipé');if(id==='lame')await expect(level(page,'axe')).toHaveText('I');}
  await page.locator('#close-book').tap();await mounted(page,'II');await expect(page.locator('#axe-level-badge')).toHaveText('II');await expect(item(page,'axe').locator('use')).toHaveAttribute('href','#woodcut-axe2');await expect(page.locator('#inventory')).toContainText('Pic II acquis · rangé');await layout(page);await page.screenshot({path:info.outputPath('acquis-II.png')});
  const nowII=await page.evaluate(()=>Date.now());await page.clock.pauseAt(new Date(nowII+1000));await expect(page.locator('#gather span')).toHaveText('Miner');await page.locator('#gather').tap();await page.clock.runFor(120);
  await expect(scene(page)).toHaveAttribute('data-gesture','mine');await expect(scene(page)).toHaveAttribute('data-pic-version','Pic');await expect(scene(page)).toHaveAttribute('data-pic-visible','oui');await expect(level(page,'pic')).toHaveText('II');await expect(state(page,'pic')).toHaveText('en main');await page.screenshot({path:info.outputPath('pic-II-tenu.png')});
  await page.clock.runFor(950);await expect(scene(page)).toHaveAttribute('data-pic-visible','non');await expect(state(page,'pic')).toHaveText('rangé');await page.clock.resume();
  await page.locator('#craft').tap();await page.locator('#workshop').getByRole('button',{name:'Camp',exact:true}).tap();const camp=page.locator('.camp-card').filter({hasText:'Établi II'}).first();await expect(camp).toBeVisible();await expect(camp.locator('strong use')).toHaveAttribute('href','#plan-etabli2');await expect(page.locator('#workshop #gear-strip')).toHaveCount(0);await page.screenshot({path:info.outputPath('camp-II.png')});await page.locator('#close-book').tap();await layout(page);
  await page.locator('#build').tap();await expect(page.locator('#build-panel')).toBeVisible();await layout(page,true);await page.screenshot({path:info.outputPath('construction-II.png')});
  const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(stock(saved)).toMatchObject({lame:true,axe2:true,pick2:true,jacket2:true,pic:true,cape:true});expect(errors).toEqual([]);
 });
 test('quai Goulet et bac à câble : HUD II, comparateur compact puis ouvert sans recouvrir lecture ni commande',async({page},info)=>{
  test.setTimeout(100000);const s=prepared('II');s.t=1109;s.dawn=s.shoalVisited=s.visits.ruins=true;s.region='shoal';s.nav={version:1,dock:'shoal',mode:'moored'};
  const route=worldCableRoute(s);Object.assign(s.player,route.source);expect(useCable(s,{kind:'rig'}).ok).toBe(true);Object.assign(s.player,route.receiver);expect(worldCableStatus(s)?.station).toBeTruthy();expect(voyageStatus(s).action).toBe('embark');expect(restore(serialize(s))).not.toBeNull();
  await boot(page,s);await expect(scene(page)).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await mounted(page,'II',true);await expect(page.locator('#inventory')).toContainText('Pic II acquis');
  await expect(page.locator('#cable-panel')).toBeVisible();await expect(page.locator('#voyage-expand')).toBeVisible();await expect(page.locator('#voyage-bar')).toBeHidden();await layout(page,false,true);await page.screenshot({path:info.outputPath('quai-bac-compact-II.png')});
  await page.locator('#voyage-expand').tap();await expect(page.locator('#voyage-bar')).toBeVisible();await expect(page.locator('#cable-panel')).toBeVisible();await layout(page,false,true);await page.screenshot({path:info.outputPath('quai-bac-ouvert-II.png')});
  for(const id of ['sail-wide','sail-lee','cable-one','cable-all']){const el=page.locator('#'+id);if(!await el.isVisible())continue;const b=(await el.boundingBox())!;expect(b.width,id).toBeGreaterThanOrEqual(44);expect(b.height,id).toBeGreaterThanOrEqual(44);const hit=await el.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});expect(hit,id).toBe(true);}
  await page.locator('#sail-lee').tap();await expect(page.locator('#voyage-bar')).toBeHidden();await expect(page.locator('#voyage-expand')).toBeVisible();await layout(page,false,true);
  await page.locator('#build').tap();await expect(page.locator('#build-panel')).toBeVisible();await expect(page.locator('#voyage-expand')).toBeHidden();await expect(page.locator('#cable-panel')).toBeHidden();await mounted(page,'II');await layout(page,true);
 });
 test('en mer : garder seulement les équipements acquis, hors usage et sans faux niveau visible',async({page},info)=>{
  test.setTimeout(90000);const s=prepared('II'),f=s.chart.forward,berth=s.chart.docks.shoal.berth,heading=Math.atan2(f.x,f.z);
  s.t=1550;s.dawn=s.visits.ruins=true;s.passage='large';s.nav={version:1,mode:'sailing',lastDock:'home',...berth,heading,speed:0};Object.assign(s.player,berth,{a:heading,temp:75});expect(atSea(s)).toBe(true);expect(atSea(restore(serialize(s))!)).toBe(true);
  await boot(page,s);await expect(page.locator('body')).toHaveClass(/\baboard\b/);for(const k of ['axe','pic','cape']){await expect(level(page,k)).toHaveText('II');await expect(state(page,k)).toHaveText('hors usage');}
  await expect(page.locator('#axe-level-badge')).toBeHidden();await expect(page.locator('#gear-strip')).toBeHidden();await expect(page.locator('#inventory')).toContainText('Hache II acquise · hors usage');await layout(page,false,true);await page.screenshot({path:info.outputPath('acquis-mer.png')});
 });
});
for(const viewport of [{width:320,height:480},{width:844,height:390}])test.describe(`fallback ${viewport.width}×${viewport.height}`,()=>{test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('II acheté mais pack indisponible : les modèles de base sont explicitement provisoires, retry natif sans coût',async({page},info)=>{
  test.setTimeout(100000);const s=prepared('II');let attempts=0;await page.route(pack,r=>++attempts===1?r.abort():r.continue());await boot(page,s);
  await expect(scene(page)).toHaveAttribute('data-hero-upgrades','indisponible');for(const k of ['axe','pic','cape'])await expect(scene(page)).toHaveAttribute('data-'+k+'-version','base');
  await expect(level(page,'axe')).toHaveText('II');await expect(level(page,'pic')).toHaveText('II');await expect(level(page,'cape')).toHaveText('II');
  await expect(state(page,'axe')).toHaveText('base provis.');await expect(state(page,'pic')).toHaveText('I rangé');await expect(state(page,'cape')).toHaveText('I portée');await expect(page.locator('#axe-level-badge')).toBeHidden();await layout(page);await page.screenshot({path:info.outputPath('II-acquis-I-provisoire.png')});
  await page.locator('#pause').tap();const before=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;const summary=page.locator('details.keys > summary').filter({hasText:'Modèles 3D'});if(await summary.locator('xpath=..').getAttribute('open')===null)await summary.tap();
  await page.locator('#retry-models').tap();await expect(scene(page)).toHaveAttribute('data-hero-upgrades','blender');await page.locator('#resume').tap();await mounted(page,'II');await layout(page);await page.screenshot({path:info.outputPath('II-retry-authored.png')});
  const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(stock(after)).toEqual(stock(before));expect(after.bag).toEqual(before.bag);expect(attempts).toBe(2);
 });
});
test.describe('absence et transport 320×480',()=>{test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('partie neuve sans équipement : aucun emplacement vide, aucune hache fantôme',async({page},info)=>{
  await boot(page,newWorld(42));await expect(page.locator('#gear-strip')).toBeHidden();for(const k of ['axe','pic','cape'])await expect(item(page,k)).toBeHidden();await expect(page.locator('#inventory')).not.toContainText('Hache');await page.screenshot({path:info.outputPath('aucun-acquis.png')});
 });
 test('transport Pic/Cape I bloqué : acquis visible, geste sans faux outil, délai réel et recharge',async({page},info)=>{
  test.setTimeout(90000);const s=prepared('I'),parked:Route[]=[];await page.route(baseGear,r=>{if(new URL(r.request().url()).searchParams.has('retry'))return r.continue();parked.push(r);});await boot(page,s);
  await expect(scene(page)).toHaveAttribute('data-pic-model-status','chargement');await expect(state(page,'pic')).toHaveText('attente');await expect(state(page,'cape')).toHaveText('attente');await expect(level(page,'pic')).toHaveText('I');await expect(scene(page)).toHaveAttribute('data-pic-visible','non');
  await page.locator('#gather').tap();await expect(scene(page)).toHaveAttribute('data-gesture','pickup');await expect(scene(page)).toHaveAttribute('data-pic-visible','non');await expect(state(page,'pic')).not.toHaveText('en main');
  await page.locator('#pause').tap();await expect(scene(page)).toHaveAttribute('data-pic-model-status','indisponible',{timeout:15000});await expect(scene(page)).toHaveAttribute('data-cape-model-status','indisponible',{timeout:15000});await expect(state(page,'pic')).toHaveText('indispo.');await expect(state(page,'cape')).toHaveText('indispo.');
  const summary=page.locator('details.keys > summary').filter({hasText:'Modèles 3D'});if(await summary.locator('xpath=..').getAttribute('open')===null)await summary.tap();await page.locator('#retry-models').scrollIntoViewIfNeeded();await page.locator('#retry-models').tap();await expect(scene(page)).toHaveAttribute('data-pic-version','base');await expect(scene(page)).toHaveAttribute('data-cape-version','base');for(const r of parked)await r.continue();await page.locator('#resume').tap();await mounted(page,'I');await layout(page);await page.screenshot({path:info.outputPath('I-retry-authored.png')});
 });
});
