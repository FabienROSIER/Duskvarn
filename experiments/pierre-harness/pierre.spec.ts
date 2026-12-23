import {test,expect,type Page} from '@playwright/test';
const data=async(p:Page)=>JSON.parse((await p.locator('#scene').getAttribute('data-state'))||'{}');
async function wait(p:Page,fn:(s:any)=>boolean){await expect.poll(async()=>fn(await data(p)),{timeout:24_000}).toBe(true);}
const clock=(s:any)=>expect(Math.abs(s.t-s.initialT-s.ticks/60)).toBeLessThan(1e-6);
const dimensions=(b:any)=>{expect(b).toBeTruthy();expect(b.right-b.left).toBeGreaterThan(0);expect(b.bottom-b.top).toBeGreaterThan(0);};
for(const a of [{seed:42,w:320,h:480,night:false},{seed:317,w:844,h:390,night:true}])test('Vrai témoin pierre '+a.seed+' '+a.w+'×'+a.h,async({page},info)=>{
 await page.setViewportSize({width:a.w,height:a.h});const errs:string[]=[];page.on('pageerror',e=>errs.push(String(e)));
 await page.goto('/experiments/pierre-harness/index.html?seed='+a.seed);
 await wait(page,s=>s.baseReady&&s.sourceVisible&&s.cape&&s.stoneStatus==='blender');
 const b=await data(page);expect(b.night).toBe(a.night);expect(b.wet).toBe(a.night);expect(b.visibleCount).toBe(1);dimensions(b.sourceBounds);clock(b);
 await page.screenshot({path:info.outputPath('01-source-native-camera.png')});
 await page.locator('#mine').click();await wait(page,s=>s.pic&&s.stone?.kind==='carried');
 await page.screenshot({path:info.outputPath('02-vrai-pic.png')});
 await wait(page,s=>s.held&&!s.pic&&!s.sourceVisible);
 const h=await data(page);expect(h.bag).toBe(b.bag+2);expect(h.left).toBe(b.left-3);expect(h.visibleCount).toBe(1);dimensions(h.heldBounds);clock(h);
 await page.screenshot({path:info.outputPath('03-galet-tenu-camera-native.png')});
 await page.locator('#zoom').click();await page.locator('#rotate').click();await wait(page,s=>s.zoom===.42&&s.azimuth>1&&s.held);
 await page.screenshot({path:info.outputPath('04-zoom-native-tourne.png')});
 await expect(page.locator('#mine')).toBeDisabled();
 await page.locator('#camp').click();await wait(page,s=>s.route==='arrivé'&&s.fire&&s.held&&s.moved>4);
 const camp=await data(page);expect(camp.bag).toBe(h.bag);expect(camp.left).toBe(h.left);clock(camp);
 await page.locator('#heat').click();await wait(page,s=>s.stone?.heat>=17.9999);const hot=await data(page);expect(hot.visibleCount).toBe(1);expect(hot.stone.heat).toBeLessThanOrEqual(18);clock(hot);
 await page.screenshot({path:info.outputPath('05-charge-native.png')});
 await page.locator('#exit').click();await wait(page,s=>s.route==='arrivé'&&!s.fire&&s.stone?.heat<17.9);
 const end=await data(page);expect(end.bag).toBe(h.bag);expect(end.left).toBe(h.left);expect(end.canonical).toBe(true);expect(end.visibleCount).toBe(1);expect(end.stone.heat).toBeGreaterThanOrEqual(0);clock(end);
 await page.screenshot({path:info.outputPath('06-retour-natif.png')});
 expect(errs).toEqual([]);console.log(JSON.stringify({seed:a.seed,source:b,held:h,hot,end}));
});
test('Panne locale GLB réelle : extraction impossible jusqu’au vrai retry',async({page},info)=>{
 await page.setViewportSize({width:320,height:480});const requests:string[]=[];page.on('request',r=>{if(r.url().includes('not-a-real-stone.glb'))requests.push(r.url());});
 await page.goto('/experiments/pierre-harness/index.html?seed=42&fail=stone');
 await wait(page,s=>s.baseReady&&s.stoneStatus==='missing');const b=await data(page);expect(requests.length).toBeGreaterThan(0);expect(b.visibleCount).toBe(0);
 await expect(page.locator('#mine')).toBeDisabled();await page.locator('#mine').evaluate((e:HTMLButtonElement)=>e.click());
 const unchanged=await data(page);expect(unchanged.bag).toBe(b.bag);expect(unchanged.left).toBe(b.left);expect(unchanged.stone.kind).toBe('source');clock(unchanged);
 await page.screenshot({path:info.outputPath('01-panne-sans-proxy.png')});
 await page.locator('#retry').click();await wait(page,s=>s.stoneStatus==='blender'&&s.sourceVisible);await page.locator('#mine').click();await wait(page,s=>s.held&&!s.sourceVisible);
 const end=await data(page);expect(end.bag).toBe(b.bag+2);expect(end.left).toBe(b.left-3);expect(end.visibleCount).toBe(1);expect(end.canonical).toBe(true);clock(end);
 await page.screenshot({path:info.outputPath('02-retry-vrai-galet.png')});await expect(page.locator('#mine')).toBeDisabled();
});
