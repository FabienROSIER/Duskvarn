import {expect,test,type Page,type Route} from '@playwright/test';
import {assemble,atSea,footInteraction,newWorld,place,restore,serialize,stock,useCable,worldCableRoute,worldCableStatus,voyageStatus,type State} from '../../src/world.ts';
import {waitRefugeReady} from '../../tests/refuge-ready.ts';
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
 for(const c of samples.chips){expect(c.inside,c.id).toBe(true);expect(c.graphic,c.id).toBe(true);expect(c.svgWidth,c.id).toBeGreaterThanOrEqual(19);console.log('A9_GEAR_TEXT',JSON.stringify({id:c.id,fontSizes:c.fontSizes}));expect.soft(c.fontSizes.every(n=>n>=12),c.id).toBe(true);expect(c.textInside,c.id).toBe(true);expect(c.noPointer,c.id).toBe(true);}
}
async function mounted(page:Page,tier:'I'|'II',folded=false){
 const improved=tier==='II';await expect(scene(page)).toHaveAttribute('data-axe-version',improved?'Hache2':'base');await expect(scene(page)).toHaveAttribute('data-pic-version',improved?'Pic':'base');await expect(scene(page)).toHaveAttribute('data-cape-version',improved?'Veste':'base');
 await expect(scene(page)).toHaveAttribute('data-pic-visible','non');await expect(scene(page)).toHaveAttribute('data-cape','blender');
 for(const k of ['axe','pic','cape'])if(folded)await expect(item(page,k)).toBeHidden();else await expect(item(page,k)).toBeVisible();
 await expect(level(page,'axe')).toHaveText(improved?'II':'base');await expect(level(page,'pic')).toHaveText(tier);await expect(level(page,'cape')).toHaveText(tier);
 await expect(state(page,'axe')).toHaveText('Équipée');await expect(state(page,'pic')).toHaveText('rangé');await expect(state(page,'cape')).toHaveText('portée');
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
  await expect(scene(page)).toHaveAttribute('data-gesture','mine');await expect(scene(page)).toHaveAttribute('data-pic-visible','oui');await expect(state(page,'pic')).toHaveText('en main');await expect(state(page,'axe')).toHaveText('Équipée');await page.screenshot({path:info.outputPath('pic-I-tenu.png')});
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
});
