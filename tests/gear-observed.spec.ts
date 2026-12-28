import {expect,test,type Route,type Page} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
const key='duskvarn-v1-1';
test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const route=/\/assets\/(?:pic-carrier|cape-doublee)-[^?]+\.glb(?:\?.*)?$/;
function fixture(II=false){
 const s=newWorld(42),stone=s.nodes.find(n=>n.id==='start-3')!;s.axe=true;s.t=450;s.atelier={...stock(s),pic:true,cape:true,...(II?{bench2:true,lame:true,axe2:true,pick2:true,jacket2:true}:{})};Object.assign(s.player,{x:stone.x,z:stone.z-1.36,a:0,temp:80});return s;
}
async function viewportProof(status:ReturnType<Page['locator']>,phase:string){const m=await status.evaluate(el=>new Promise(resolve=>{const paper=el.closest('.pause-sheet')!,style=getComputedStyle(paper),s=getComputedStyle(el);const snap=(r:DOMRectReadOnly)=>({x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,top:r.top});const io=new IntersectionObserver(([e])=>{io.disconnect();resolve({ratio:e.intersectionRatio,intersection:snap(e.intersectionRect),element:snap(e.boundingClientRect),root:e.rootBounds?snap(e.rootBounds):null,paper:snap(paper.getBoundingClientRect()),scrollTop:paper.scrollTop,scrollHeight:paper.scrollHeight,clientHeight:paper.clientHeight,padding:style.padding,scrollPadding:style.scrollPadding,margin:s.margin,scrollMargin:s.scrollMargin,viewport:[innerWidth,innerHeight]});},{threshold:[0,1]});io.observe(el);}));console.log('PAUSE_VIEWPORT',phase,JSON.stringify(m));}
async function details(page:Page){
 const summary=page.locator('details.keys > summary').filter({hasText:'Modèles 3D'});
 await summary.scrollIntoViewIfNeeded();const box=(await summary.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
 await summary.tap();const status=page.locator('#models-status');await expect(status).toBeVisible();await status.scrollIntoViewIfNeeded();await viewportProof(status,'status');await expect(status).toBeInViewport({ratio:1});
 return {summary,status};
}
for(const mode of ['abort','held'] as const)test('Pic/Cape I '+mode+' : statut Pause scoped, retry distinct et acquis intacts',async({page},info)=>{
 test.setTimeout(80000);const s=fixture();let initial:Route[]=[];const requests:URL[]=[];
 await page.route(route,r=>{const u=new URL(r.request().url());requests.push(u);if(u.searchParams.get('retry'))return r.continue();if(mode==='abort')return r.abort();initial.push(r);});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const scene=page.locator('#scene'),read=async()=>restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
 await page.goto('/');await page.locator('#continue').tap();
 // Real harvest with the authored asset absent; output/gesture remain historical.
 await expect(page.locator('#gather')).toBeEnabled();await expect(page.locator('#gather span')).toHaveText('Miner');
 await expect(scene).toHaveAttribute('data-pic','secours');await expect(scene).toHaveAttribute('data-cape','secours');
 await page.locator('#gather').tap();await expect(scene).toHaveAttribute('data-gesture','pickup');await expect(scene).toHaveAttribute('data-pic-visible','non');
 await page.locator('#pause').tap();const before=await page.evaluate(k=>localStorage.getItem(k)!,key);expect((await read()).bag.pierre).toBe(3);expect((await read()).atelier).toMatchObject({pic:true,cape:true});
 // While Pause is open, standard transport deadline still elapses; no game clock manipulation.
 await expect(scene).toHaveAttribute('data-pic-model-status','indisponible',{timeout:15000});
 await expect(scene).toHaveAttribute('data-cape-model-status','indisponible',{timeout:15000});
 const {summary,status}=await details(page);
 await expect(status).toContainText('Pic de carrier · indisponible');
 await expect(status).toContainText('Cape doublée · indisponible');await page.screenshot({path:info.outputPath('pause-detail-panne.png')});
 const retry=page.locator('#retry-models');await expect(retry).toBeVisible();await retry.scrollIntoViewIfNeeded();const retryBox=(await retry.boundingBox())!;expect(retryBox.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:info.outputPath('pause-transport-I.png')});await retry.tap();
 await expect(scene).toHaveAttribute('data-pic-model-status','blender');await expect(scene).toHaveAttribute('data-cape-model-status','blender');
 await expect(scene).toHaveAttribute('data-pic-version','base');await expect(scene).toHaveAttribute('data-cape-version','base');
 await expect(status).toBeVisible();await status.scrollIntoViewIfNeeded();await viewportProof(status,'status');await expect(status).toBeInViewport({ratio:1});await expect(status).toContainText('Pic de carrier · Blender');await expect(status).toContainText('Cape doublée · Blender');
 for(const r of initial)await r.continue();
 expect(requests.length).toBe(4);expect(requests.filter(u=>u.searchParams.get('retry')==='2').length).toBe(2);
 expect(await page.evaluate(k=>localStorage.getItem(k)!,key)).toBe(before);
 await page.screenshot({path:info.outputPath('pause-modeles-I-montes.png')});await summary.scrollIntoViewIfNeeded();await summary.tap();await expect(status).toBeHidden();await page.locator('#resume').tap();
 await expect(scene).toHaveAttribute('data-pic','blender');await expect(scene).toHaveAttribute('data-cape','blender');
});
test('Pic/Veste II réellement montés ne requièrent pas les deux GLB I et le statut Pause est exact',async({page},info)=>{
 const s=fixture(true),requests:URL[]=[];await page.route(route,r=>{requests.push(new URL(r.request().url()));return r.abort();});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 const scene=page.locator('#scene');await page.goto('/');await expect(scene).toHaveAttribute('data-hero-upgrades','blender');await page.locator('#continue').tap();
 await expect(scene).toHaveAttribute('data-pic-version','Pic');await expect(scene).toHaveAttribute('data-cape-version','Veste');await expect(scene).toHaveAttribute('data-pic-model-status','blender');await expect(scene).toHaveAttribute('data-cape-model-status','blender');
 expect(requests).toEqual([]);await page.locator('#pause').tap();const {summary,status}=await details(page);await expect(status).toContainText('Pic II · Blender');await expect(status).toContainText('Veste II · Blender');await page.screenshot({path:info.outputPath('pause-detail-II.png')});await summary.scrollIntoViewIfNeeded();await summary.tap();await expect(status).toBeHidden();
});

test('Pause préférence tactile reste accessible et statut lisible dans les deux modes',async({page})=>{const s=fixture(true);await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});await page.goto('/');await page.locator('#continue').tap();await page.locator('#pause').tap();const pref=page.locator('#touch-preference');await pref.scrollIntoViewIfNeeded();const b=(await pref.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);await pref.tap();await expect(pref).toHaveAttribute('aria-pressed','true');const {summary,status}=await details(page);await expect(status).toContainText('Pic II · Blender');await summary.scrollIntoViewIfNeeded();await summary.tap();await pref.scrollIntoViewIfNeeded();await pref.tap();await expect(pref).toHaveAttribute('aria-pressed','false');await page.locator('#resume').scrollIntoViewIfNeeded();await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();});
