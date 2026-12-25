import {expect,test,type Page} from '@playwright/test';
import {campJ6,P42,stand} from '../j6-codec-fixture.ts';
import {worldPoint} from '../../src/construction-mezzanine.ts';
import {serialize,restore} from '../../src/world.ts';
const key='duskvarn-v1-1';
function fixture(seed=42){const w=campJ6(seed);stand(w,worldPoint(P42,3,0));w.player.a=Math.atan2(P42.x-w.player.x,P42.z-w.player.z);return w;}
const stateFacts=(w:ReturnType<typeof restore>)=>w&&({bag:w.bag,atelier:w.atelier,serial:w.serial,j6:w.j6,buildings:w.buildings});
async function start(page:Page){const w=fixture(),other=campJ6(43);await page.addInitScript(({key,raw,other})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(!localStorage.getItem('duskvarn-v1-2'))localStorage.setItem('duskvarn-v1-2',other);},{key,raw:serialize(w),other:serialize(other)});await page.goto('/');await page.locator('#continue').click();await expect(page.locator('#build')).toBeEnabled({timeout:40000});return w;}
async function openD(page:Page){await page.locator('#build').click();await page.locator('#j6-lab-d').click();}
async function rotate(page:Page){for(let i=0;i<3;i++)await page.locator('#rotate').click();}
const asset=/\/construction-j6-dl\.glb(?:\?.*)?$/;
for(const viewport of [{width:320,height:480},{width:844,height:390}])test.describe(`${viewport.width}×${viewport.height}`,()=>{
 test.use({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 test('canonical menu and loaded D/L scene, strictly disabled confirmation',async({page},info)=>{
  const w=await start(page);let requests=0;page.on('request',r=>{if(asset.test(r.url()))requests++;});const scene=page.locator('#scene');await openD(page);await rotate(page);await expect(scene).toHaveAttribute('data-j6-lab-status','readonly');await expect(scene).toHaveAttribute('data-j6-lab-kind','D');await expect(scene).toHaveAttribute('data-j6-lab-bounds',/left/);expect(requests).toBeGreaterThan(0);await expect(page.locator('#place')).toBeDisabled();await expect(page.locator('#gather')).toBeDisabled();await expect(page.locator('#j6-lab-facts')).toContainText('18 bois requis');
  for(const id of ['rotate','place','change-build-plan']){const box=await page.locator('#'+id).boundingBox();expect(box?.height).toBeGreaterThanOrEqual(44);expect(box?.width).toBeGreaterThanOrEqual(44);}
  const b=JSON.parse((await scene.getAttribute('data-j6-lab-bounds'))!);expect(b.right).toBeGreaterThan(0);expect(b.left).toBeLessThan(viewport.width);expect(b.bottom).toBeGreaterThan(0);expect(b.top).toBeLessThan(viewport.height);await page.screenshot({path:info.outputPath('D.png')});
  await page.keyboard.press('e');await expect(page.locator('#place')).toBeDisabled();await page.locator('#pause').click();await expect(scene).not.toHaveAttribute('data-j6-lab-bounds',/left/);await page.locator('#resume').click();await expect(scene).toHaveAttribute('data-j6-lab-status','readonly');
  await page.locator('#change-build-plan').click();await page.locator('#j6-lab-l').click();await rotate(page);await page.locator('#j6-lab-foundation').click();await page.locator('#j6-lab-perimeter').click();await expect(scene).toHaveAttribute('data-j6-lab-kind','L');await expect(scene).toHaveAttribute('data-j6-lab-status','readonly');await expect(page.locator('#j6-lab-facts')).toContainText('9 bois requis');await expect(page.locator('#place')).toBeDisabled();await page.screenshot({path:info.outputPath('L.png')});
  await page.locator('#cancel-build').click();await expect(scene).not.toHaveAttribute('data-j6-lab-status',/./);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));expect(stateFacts(restore(await page.evaluate(k=>localStorage.getItem(k)!,key)))).toEqual(stateFacts(w));
 });
});
test('real failed transport, explicit retry, then owner/slot replacement invalidates stage',async({page})=>{
 await page.setViewportSize({width:844,height:390});const scene=page.locator('#scene');let attempts=0,retryUrl='';await page.route(asset,route=>{if(++attempts===1)return route.abort();retryUrl=route.request().url();return route.continue();});await start(page);await openD(page);await rotate(page);await expect(scene).toHaveAttribute('data-j6-lab-status','unavailable');await expect(scene).not.toHaveAttribute('data-j6-lab-bounds',/left/);await expect(page.locator('#place')).toBeDisabled();await page.locator('#j6-lab-retry').click();await expect(scene).toHaveAttribute('data-j6-lab-status','readonly');expect(new URL(retryUrl).searchParams.get('retry')).toBe('2');await page.locator('#pause').click();await page.locator('#slots').selectOption('2');await expect(scene).not.toHaveAttribute('data-j6-lab-status',/./);await expect(page.locator('#build-panel')).toBeHidden();
});
test('leave while real GLB request delayed; no resurrected preview',async({page})=>{
 await page.setViewportSize({width:844,height:390});let release!:()=>void;const hold=new Promise<void>(r=>release=r);let requested=false;await page.route(asset,async route=>{requested=true;await hold;await route.continue().catch(()=>{});});await start(page);await openD(page);await expect.poll(()=>requested).toBe(true);await page.locator('#cancel-build').click();release();await expect(page.locator('#build-panel')).toBeHidden();await expect(page.locator('#scene')).not.toHaveAttribute('data-j6-lab-bounds',/left/);
});
