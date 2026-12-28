import {test,expect} from '@playwright/test';
import {newWorld,stock,serialize} from '../../src/world.ts';
import {waitRefugeReady} from '../../tests/refuge-ready.ts';
const key='duskvarn-v1-1';
for(const viewport of [{width:1280,height:720},{width:844,height:390},{width:320,height:480}]){
 const touch=viewport.width<1000;
 test('geometry '+viewport.width+'×'+viewport.height,async({browser},info)=>{
  test.setTimeout(80000);
  const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await c.newPage();
  const s=newWorld(118);Object.assign(s.player,{x:-9,z:14.2,a:0});s.axe=true;s.bag={bois:2,pierre:7,fibre:0,baies:4};s.atelier={...stock(s),bench2:true as const};
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');if(touch)await page.locator('#continue').tap();else await page.locator('#continue').click();
  await waitRefugeReady(page);await expect(page.locator('#pause-panel')).toBeHidden();
  if(touch)await page.locator('#build').tap();else await page.locator('#build').click();
  await expect(page.locator('#build-family-jump')).toHaveValue('camp');
  await expect(page.locator('#build-fire-summary')).toContainText('Manque 1 bois');
  const measure=async(label:string)=>{
   const data=await page.evaluate(async()=>{
    await new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
    const selectors=['#build-panel','.builder-title','#build-compact-bar','#build-fire-summary','#build-options','#build-catalogue','.build-family-nav','[data-build-family=camp]','[data-build=feu]','[data-build-family=structure]','[data-build=caillebotis]','[data-build-family=parois]','[data-build=mur]','#build-help','.build-status-row','#build-placement-status','.placement','#hud .quest-panel','#hud .readouts','#thermal-trend','.pack-strip','#pause'];
    const nodes=selectors.map(selector=>{const el=document.querySelector<HTMLElement>(selector)!;const r=el.getBoundingClientRect(),s=getComputedStyle(el); const pts=[[.25,.25],[.5,.5],[.75,.75]].map(([x,y])=>{const hit=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);return {self:el.contains(hit),hit:hit?.id||hit?.className};});
      return {selector,top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height,scrollTop:el.scrollTop,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,display:s.display,position:s.position,flexShrink:s.flexShrink,maxHeight:s.maxHeight,padding:s.padding,margin:s.margin,pts};});
    const cs=getComputedStyle(document.body);return {nodes,vars:Object.fromEntries(['--builder-pocket-min','--builder-pocket-top','--builder-measured-height','--edge-top','--edge-bottom'].map(v=>[v,cs.getPropertyValue(v)]))};
   });console.log(JSON.stringify({label,viewport,data}));await page.screenshot({path:info.outputPath(label+'.png')});
  };
  await measure('initial-camp');
  await page.locator('#build-family-jump').selectOption('structure');await measure('jump-structure');
  await page.locator('#build-family-jump').selectOption('parois');await measure('jump-parois');
  if(touch)await page.locator('[data-build=mur]').tap();else await page.locator('[data-build=mur]').click();
  await expect(page.locator('[data-build=mur]')).toHaveAttribute('aria-pressed','true');await measure('mur-selected');
  await c.close();
 });
}
