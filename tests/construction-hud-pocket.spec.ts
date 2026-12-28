import {expect,test,type Page,type Locator} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
import {waitRefugeReady} from './refuge-ready.ts';

const key='duskvarn-v1-1';
function fixture(){
 const s=newWorld(118);
 Object.assign(s.player,{x:-9,z:14.2,a:0});
 s.axe=true;s.bag={bois:2,pierre:7,fibre:0,baies:4};
 s.atelier={...stock(s),bench2:true as const};
 return s;
}
async function activate(el:Locator,touch:boolean){if(touch)await el.tap();else await el.click();}
async function hitTargets(page:Page,selectors:string[]){
 // Read one frame for the whole pocket: on software WebGL each separate
 // viewport assertion and locator evaluation waits on a costly render frame.
 const sample=()=>page.evaluate(async selectors=>{
  const nodes=selectors.map(selector=>[...document.querySelectorAll(selector)]);
  const targets=nodes.filter(matches=>matches.length===1).map(matches=>matches[0]);
  const ratios=new Map<Element,number>();
  if(targets.length)await new Promise<void>(resolve=>{
   const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)ratios.set(entry.target,entry.intersectionRatio);
    if(ratios.size===targets.length){observer.disconnect();resolve();}
   },{threshold:1});
   for(const node of targets)observer.observe(node);
  });
  return selectors.map((selector,i)=>{
   const matches=nodes[i],node=matches[0];
   if(matches.length!==1)return {selector,count:matches.length,ratio:0,width:0,height:0,inside:false};
   const r=node.getBoundingClientRect();
   const inside=[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]]
     .every(([x,y])=>node.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y)));
   return {selector,count:matches.length,ratio:ratios.get(node)??0,width:r.width,height:r.height,inside};
  });
 },selectors);
 let hits:Awaited<ReturnType<typeof sample>>=[];
 await expect.poll(async()=>{
  hits=await sample();
  return hits.map(({selector,count,ratio})=>({selector,count,fullyInViewport:ratio>0&&ratio>1-1e-9}));
 }).toEqual(selectors.map(selector=>({selector,count:1,fullyInViewport:true})));
 for(const hit of hits){
  expect(hit.width,hit.selector).toBeGreaterThanOrEqual(44);
  expect(hit.height,hit.selector).toBeGreaterThanOrEqual(44);
  expect(hit.inside,hit.selector).toBe(true);
 }
}
async function measure(page:Page){
 return page.evaluate(()=>{
  const rect=(el:Element)=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const visible=(el:Element)=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';};
  const panel=rect(document.querySelector('#build-panel')!);
  const items=['#hud .quest-panel','#hud .readouts','#pause','.cameras','#joystick'].map(selector=>({selector,node:document.querySelector(selector)!})).filter(({node})=>visible(node)).map(({selector,node})=>({selector,box:rect(node)}));
  const overlap=items.filter(({box:b})=>Math.min(panel.right,b.right)-Math.max(panel.left,b.left)>.5&&Math.min(panel.bottom,b.bottom)-Math.max(panel.top,b.top)>.5).map(x=>x.selector);
  const stats=[...document.querySelectorAll('.health-strip > span,.pack-strip > span')].filter(visible).map(node=>{
   const b=rect(node),inViewport=b.left>=0&&b.top>=0&&b.right<=innerWidth+.01&&b.bottom<=innerHeight+.01;
   const panelHit=Math.min(panel.right,b.right)-Math.max(panel.left,b.left)>.5&&Math.min(panel.bottom,b.bottom)-Math.max(panel.top,b.top)>.5;
   return {id:node.id||node.querySelector('b')?.id||node.getAttribute('title'),inViewport,panelHit};
  });
  const scroll=document.querySelector('#build-options')!;
  return {panel,items,overlap,stats,scrollHeight:scroll.scrollHeight,clientHeight:scroll.clientHeight,scene:document.elementFromPoint(innerWidth/2,innerHeight/2)?.id};
 });
}
async function assertPocket(page:Page){
 await expect.poll(async()=>{const m=await measure(page);return m.overlap;}).toEqual([]);
 const m=await measure(page);
 expect(m.stats.length).toBeGreaterThanOrEqual(7);
 expect(m.stats.every(x=>x.inViewport&&!x.panelHit)).toBe(true);
 expect(m.clientHeight).toBeGreaterThanOrEqual(44);
 expect(m.scene).toBe('scene');
 await hitTargets(page,['#pause','#cancel-build','#rotate','#place','#camera-left','#camera-right']);
}

for(const viewport of [{width:1280,height:720},{width:844,height:390}]){
 const touch=viewport.width<1000;
 test.describe(`poche HUD ${viewport.width}×${viewport.height}`,()=>{
  test.use({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,reducedMotion:'reduce'});
  test('stocks lisibles, commandes réelles et refus sans débit',async({page},info)=>{
   test.setTimeout(120000);
   const before=fixture();
   await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(before)});
   await page.goto('/');await activate(page.locator('#continue'),touch);await waitRefugeReady(page);
   await expect(page.locator('#pause-panel')).toBeHidden();
   await expect(page.locator('#pack-bois')).toHaveText('2');
   await expect(page.locator('#pack-pierre')).toHaveText('7');
   await expect(page.locator('#pack-fibre')).toHaveText('0');
   await expect(page.locator('#pack-baies')).toHaveText('4');
   await activate(page.locator('#build'),touch);
   const panel=page.locator('#build-panel'),jump=page.locator('#build-family-jump');
   await expect(panel).toBeVisible();
   // A2 opens the native fire family with the existing fire plan already selected.
   // Navigation alone must neither select another plan nor pay the fire.
   const activeFire=page.locator('[data-build=feu]');
   await expect(jump).toHaveValue('camp');
   await expect(activeFire).toHaveAttribute('aria-pressed','true');
   await expect(page.locator('#build-help-name')).toHaveText('Feu');
   await expect(page.locator('#build-fire-summary')).toContainText('3 bois · 3 pierres');
   await expect(page.locator('#build-fire-summary')).toContainText('Manque 1 bois');
   await expect(page.locator('#place')).toBeDisabled();
   await hitTargets(page,['[data-build=feu]']);
   await page.screenshot({path:info.outputPath('hud-pocket-open-'+viewport.width+'.png')});
   console.log(JSON.stringify({opened:await measure(page)}));
   await assertPocket(page);await hitTargets(page,['#build-family-jump']);
   const options=page.locator('#build-options');
   const startScroll=await options.evaluate(el=>el.scrollHeight>el.clientHeight);
   expect(startScroll).toBe(true);
   for(const [family,plan] of [
    ['structure','caillebotis'],['couverture','toit'],['ateliers','etabli'],['camp','feu'],['parois','mur']
   ]){
    await jump.selectOption(family);
    await expect(jump).toHaveValue(family);
    await hitTargets(page,[`[data-build=${plan}]`,'#build-family-jump']);
    await expect(activeFire).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('#build-help-name')).toHaveText('Feu');
   }
   const mur=page.locator('[data-build=mur]');
   await expect.poll(async()=>options.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
   await hitTargets(page,['[data-build=mur]']);await activate(mur,touch);
   await expect(mur).toHaveAttribute('aria-pressed','true');
   await expect(page.locator('#build-placement-status')).toContainText('Il faut');
   await assertPocket(page);await hitTargets(page,['#snap']);
   await activate(page.locator('#camera-left'),touch);
   await activate(page.locator('#place'),touch);
   await expect(page.locator('#notice')).toContainText('Il faut');
   await page.screenshot({path:info.outputPath('hud-pocket-refusal-'+viewport.width+'.png')});
   await assertPocket(page);
   await activate(page.locator('#pause'),touch);
   await expect(page.locator('#pause-panel')).toBeVisible();
   const saved=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
   expect(saved.bag).toEqual(before.bag);expect(saved.buildings).toEqual(before.buildings);
   await activate(page.locator('#resume'),touch);
   await expect(page.locator('#pause-panel')).toBeHidden();
   await expect(panel).toBeVisible();await assertPocket(page);
   await activate(page.locator('#cancel-build'),touch);await expect(panel).toBeHidden();
  });
 });
}
