import {expect,test} from '@playwright/test';
import {auxOuvrages,agir} from './goulet-ouvrages-fixture.ts';
import {act,fixerCaisson,serialize,restore} from '../src/world.ts';

test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
test('paysage court : balayer réellement le folio Archipel et ses relais après la Cité',async({page,context},info)=>{
 const {s,to,site}=auxOuvrages(233,'halle');
 assertOk(agir(s).ok);to(site.appuis.terrasses);assertOk(agir(s).ok);
 expect(act(s)).toBe('fixer-caisson');assertOk(fixerCaisson(s,'terrasses').ok);
 const raw=serialize(s),key='duskvarn-v1-1';
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.goto('/');await page.locator('#continue').tap();await page.locator('#map-open').tap();await page.locator('#map-view').tap();
 const paper=page.locator('.chart-sheet'),summary=page.locator('#map-relays summary');
 const stats=()=>paper.evaluate(e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight,overflow:getComputedStyle(e).overflowY}));
 const cdp=await context.newCDPSession(page);
 const swipe=async(up:boolean)=>{
  const box=(await paper.boundingBox())!,x=box.x+box.width*.76,y=box.y+box.height*(up ? .83 : .25),delta=Math.round(box.height*.56)*(up?-1:1);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+delta*i/10}]});await page.waitForTimeout(20);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(220);
 };
 const tapVisible=async(el:typeof summary)=>{
  await expect(el).toBeInViewport({ratio:1});const b=(await el.boundingBox())!;await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
 };
 const closed=await stats();await page.screenshot({path:info.outputPath('relais-fermes.png')});
 if(!(await summary.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})))await swipe(true);
 await tapVisible(summary);await expect(page.locator('#map-relays')).toHaveAttribute('open','');
 const opened=await stats();expect(opened.overflow).toBe('auto');
 await page.screenshot({path:info.outputPath('relais-ouverts.png')});
 const bottom=page.locator('#map-relays > p');
 if(opened.total-opened.height>1){
  await swipe(true);await swipe(true);const scrolled=await stats();
  expect(scrolled.top).toBeGreaterThan(opened.top);
  expect(scrolled.top+scrolled.height).toBeGreaterThanOrEqual(scrolled.total-2);
 }
 await expect(bottom).toBeInViewport({ratio:1});await page.screenshot({path:info.outputPath('relais-bas-balayage.png')});
 const atBottom=await stats();
 if(atBottom.top>1){await swipe(false);await swipe(false);expect((await stats()).top).toBeLessThanOrEqual(1);}
 const back=await stats();await tapVisible(page.locator('#map-close'));await expect(page.locator('#map-panel')).toBeHidden();
 const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 expect(after.cite).toEqual({ouvrage:'terrasses'});expect(after.bag).toEqual(s.bag);
 console.log('Folio défilement natif : '+JSON.stringify({closed,opened,atBottom,back}));
});
function assertOk(ok:boolean){expect(ok).toBeTruthy();}
