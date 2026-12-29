import {test,expect} from '@playwright/test';
import {newWorld,islandToWorld,serialize,restore,type State} from '../src/world.ts';
import {shoalSheet} from '../src/carnet.ts';
import {aiguillesService} from '../src/aiguilles.ts';
import {siteCite} from '../src/cite.ts';
import {waitInPlace} from './stationary-clock.ts';

const key='duskvarn-v1-1';
function land(seed:number){const s=newWorld(seed);s.axe=s.dawn=s.shoalVisited=s.visits.ruins=true;s.t=1040;s.region='shoal';s.nav={mode:'moored',version:1,dock:'shoal'};Object.assign(s.player,s.shoal.landing);return s;}
for(const {seed,width,height,local,touch} of [
 {seed:42,width:360,height:640,local:{x:-15,z:34},touch:true},
 {seed:233,width:844,height:390,local:siteCite(233).halle,touch:true},
 {seed:317,width:1280,height:720,local:{x:15,z:34},touch:false}
])test('L01 carte complète et position exacte '+seed,async({browser},info)=>{
 const ctx=await browser.newContext({hasTouch:touch,isMobile:touch,viewport:{width,height},reducedMotion:'reduce'});
 try{
  const p=await ctx.newPage(),s=land(seed);
  if(seed===233){s.aiguillesServiceOpen=true;s.aiguillesCitySeen=true;}else s.aulnaieDigue=seed===42?'oseraie':'mare';
  Object.assign(s.player,islandToWorld(seed,'shoal',local));
  const raw=serialize(s);expect(restore(raw)).not.toBeNull();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const press=async(sel:string)=>{const l=p.locator(sel);if(touch)await l.tap();else await l.click();};
  await p.goto('/');await press('#continue');await press('#map-open');
  const svg=p.locator('#map-svg');if(await svg.getAttribute('data-view')!=='shoal')await press('#map-shoal');
  const sheet=shoalSheet(s)!,f=sheet.frame,m=sheet.marks.find(m=>m.id==='joueur')!;
  await expect(svg).toHaveAttribute('viewBox',`${f.left} ${f.top} ${f.width} ${f.height}`);
  const marker=svg.locator('.me');await expect(marker).toHaveAttribute('cx',String(m.x));await expect(marker).toHaveAttribute('cy',String(m.y));
  // Check real screen geometry rather than clamping the player into the viewBox.
  const inside=await svg.evaluate(el=>{const b=el.getBoundingClientRect();return [...el.querySelectorAll('.me,.chart-you,.chart-index-pin')].every(e=>{const r=e.getBoundingClientRect();return r.left>=b.left&&r.right<=b.right&&r.top>=b.top&&r.bottom<=b.bottom;});});
  expect(inside).toBe(true);
  await expect(svg.locator('[data-relief=shoal]')).toBeVisible();
  await expect(p.locator('#map-legend')).toContainText(seed===233?'Duskvarn':seed===42?'Oseraie':'Mare');
  if(seed!==233)await expect(p.locator('#map-legend')).not.toContainText('Duskvarn');
  await p.screenshot({path:info.outputPath('feuillet-etendu.png')});
  await press('#map-view');await expect(svg).toHaveAttribute('data-view','archipelago');
  await press('#map-home');await expect(svg).toHaveAttribute('data-view','rivage');
  await press('#map-close');await expect(p.locator('#map-panel')).toBeHidden();await expect(p.locator('#map-open')).toBeFocused();
 }finally{await ctx.close();}
});
test('L02 levier véritable animé vers son modèle, pas la stèle',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
 try{
  const p=await ctx.newPage(),s=land(42),site=aiguillesService(s.seed);
  Object.assign(s.player,islandToWorld(s.seed,'shoal',{x:site.lever.x-.65,z:site.lever.z+.35}),{temp:85});
  const raw=serialize(s);expect(restore(raw)).not.toBeNull();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const t=new Date('2026-12-22T06:00:00Z');await p.clock.install({time:t});await p.clock.pauseAt(new Date(t.getTime()+1000));
  await p.goto('/');await p.locator('#continue').tap();await waitInPlace(p,220);
  const scene=p.locator('#scene');await expect.poll(async()=>{await waitInPlace(p,100);return scene.getAttribute('data-goulet-gestes');},{timeout:12000}).toBe('blender');
  const agir=p.locator('#gather');await expect(agir).toHaveAccessibleName('Abaisser le tablier du passage de service');
  await agir.tap();await waitInPlace(p,220);
  await expect(scene).toHaveAttribute('data-gesture','use');
  const target=JSON.parse((await scene.getAttribute('data-gesture-target'))!);expect(target).toEqual(islandToWorld(s.seed,'shoal',site.leverModel));
  await expect(scene).toHaveAttribute('data-aiguilles-levier','bas');await expect(p.locator('#notice')).toContainText('Le tablier relie');
  await p.screenshot({path:info.outputPath('levier-geste-local.png')});
  await p.locator('#pause').tap();const saved=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;expect(saved.aiguillesServiceOpen).toBe(true);expect(saved.bag).toEqual(s.bag);
 }finally{await ctx.close();}
});
test('L02 observer les toits ne manipule aucun mécanisme distant',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'no-preference'});
 try{
  const p=await ctx.newPage(),s=land(317);s.aiguillesServiceOpen=true;Object.assign(s.player,islandToWorld(s.seed,'shoal',aiguillesService(s.seed).terrace));
  const raw=serialize(s);expect(restore(raw)).not.toBeNull();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const t=new Date('2026-12-22T06:00:00Z');await p.clock.install({time:t});await p.clock.pauseAt(new Date(t.getTime()+1000));await p.goto('/');await p.locator('#continue').click();await waitInPlace(p,220);
  const agir=p.locator('#gather'),scene=p.locator('#scene');await expect(agir).toHaveAccessibleName('Observer les toits sous la mer');
  // The frozen test clock must present the real Cité models before an observation can be admitted.
  await expect.poll(async()=>{await waitInPlace(p,100);return [await scene.getAttribute('data-halle-cite'),await scene.getAttribute('data-cite-ouvrage')];},{timeout:15000}).toEqual(['blender','blender']);await expect(agir).toBeEnabled();
  await agir.click();await waitInPlace(p,220);
  await expect(p.locator('#notice')).toContainText('Des toits sont visibles sous l’eau');
  await expect(scene).toHaveAttribute('data-gesture','none');await expect(scene).not.toHaveAttribute('data-gesture-target',/.+/);
  await p.locator('#pause').click();const saved=restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;expect(saved.aiguillesCitySeen).toBe(true);expect(saved.bag).toEqual(s.bag);
 }finally{await ctx.close();}
});

test('Cité : observation disponible dès la première image des deux vrais modèles',async({browser})=>{
  const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'no-preference'});
  const p=await ctx.newPage();let release=()=>{},asked=false;
  const gate=new Promise<void>(r=>{release=r;});
  try{
    const s=land(317);s.aiguillesServiceOpen=true;Object.assign(s.player,islandToWorld(s.seed,'shoal',aiguillesService(s.seed).terrace));
    const raw=serialize(s);expect(restore(raw)).not.toBeNull();await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await p.route('**/assets/cite-ouvrage-*.glb',async r=>{asked=true;await gate;await r.continue();});
    const t=new Date('2026-12-22T06:00:00Z');await p.clock.install({time:t});await p.clock.pauseAt(new Date(t.getTime()+1000));await p.goto('/');await p.locator('#continue').click();await waitInPlace(p,220);
    const agir=p.locator('#gather'),scene=p.locator('#scene');await expect(agir).toHaveAccessibleName('Observer les toits sous la mer');
    await expect.poll(async()=>{await waitInPlace(p,100);return [asked,await scene.getAttribute('data-halle-cite'),await scene.getAttribute('data-cite-ouvrage')];},{timeout:15000}).toEqual([true,'blender','chargement']);
    await waitInPlace(p,250);await expect(agir).toBeDisabled();
    const before=await p.evaluate(k=>localStorage.getItem(k),key);
    await p.evaluate(()=>{
      const w=window as Window&{__citeFirst?:{disabled:boolean;name:string|null;time:number}};
      const scene=document.querySelector<HTMLCanvasElement>('#scene')!,b=document.querySelector<HTMLButtonElement>('#gather')!;
      const observer=new MutationObserver(()=>{
        if(scene.dataset.halleCite==='blender'&&scene.dataset.citeOuvrage==='blender'){
          w.__citeFirst={disabled:b.disabled,name:b.getAttribute('aria-label'),time:performance.now()};
          observer.disconnect();
        }
      });
      observer.observe(scene,{attributes:true,attributeFilter:['data-halle-cite','data-cite-ouvrage']});
    });
    release();
    await expect.poll(async()=>{await waitInPlace(p,48);return p.evaluate(()=>(window as Window&{__citeFirst?:unknown}).__citeFirst??null);},{timeout:15000}).not.toBeNull();
    const first=await p.evaluate(()=>(window as Window&{__citeFirst?:{disabled:boolean;name:string|null;time:number}}).__citeFirst!);
    // Establish that a later ordinary HUD tick fixes the original mismatch;
    // no fake model data, gameplay action, or adjustment to game time.
    await waitInPlace(p,180);await expect(agir).toBeEnabled();
    console.log('first mounted frame',JSON.stringify(first),'later HUD enabled',await agir.isEnabled());
    expect(first.name).toBe('Observer les toits sous la mer');expect(first.disabled).toBe(false);
    const after=await p.evaluate(k=>localStorage.getItem(k),key);expect(after).toBe(before);
    await agir.click();await waitInPlace(p,220);
    await expect(p.locator('#notice')).toContainText('Des toits sont visibles sous l’eau');
    await expect(scene).toHaveAttribute('data-gesture','none');await expect(scene).not.toHaveAttribute('data-gesture-target',/.+/);
  }finally{release();await ctx.close();}
});
