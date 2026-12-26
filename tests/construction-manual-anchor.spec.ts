import {test,expect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {resolveCaillebotisJointCandidates} from '../src/jonctions.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',raw={x:-8.35,z:16.5};
function fixture(){const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19,a:0});s.axe=true;s.bag={bois:24,pierre:8,fibre:0,baies:0};s.atelier={...W.stock(s),bench2:true};s.serial=2;s.buildings=[{id:'pose-1',kind:'caillebotis',x:-9,z:16,a:0},{id:'pose-2',kind:'caillebotis',x:-10,z:17.5,a:0}];W.discover(s);return s;}
const activate=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
const read=async(p:Page)=>W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
async function projected(p:Page,s:W.State,q:W.P){const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176);const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return {x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};}
for(const [width,height,touch] of [[320,480,true],[844,390,true],[1280,720,false]] as const)test.describe('ancrage manuel '+width,()=>{
 test.use({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 test('choix alternatif, aperçu Blender réellement dessiné et paiement unique',async({page},info)=>{
  test.setTimeout(120000);const s=fixture(),expected=W.restore(W.serialize(s))!,choices=resolveCaillebotisJointCandidates(expected,raw,0).filter(c=>W.canPlace(expected,'caillebotis',c.pose,c.pose.a).ok);expect(choices.length).toBeGreaterThanOrEqual(2);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});await page.goto('/');await activate(page.locator('#continue'),touch);await waitRefugeReady(page);
  await activate(page.locator('#build'),touch);await activate(page.locator('#build-deck'),touch);
  const manual=page.locator('#build-manual-anchor'),next=page.locator('#build-anchor-next'),place=page.locator('#place'),status=page.locator('#build-placement-status');
  await manual.scrollIntoViewIfNeeded();const size=await manual.boundingBox();expect(size!.width).toBeGreaterThanOrEqual(44);expect(size!.height).toBeGreaterThanOrEqual(44);await activate(manual,touch);await expect(manual).toHaveAttribute('aria-pressed','true');await expect(place).toBeDisabled();await expect(status).toContainText('Viser');
  const at=await projected(page,s,raw);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,at)).toBe('scene');
  if(touch)await page.touchscreen.tap(at.x,at.y);else await page.mouse.click(at.x,at.y);
  await expect(next).toBeVisible();await expect(status).toContainText('Ancrage 1/');await expect(place).toBeEnabled();expect((await read(page)).serial).toBe(2);
  const reaim=page.locator('#snap');await expect(reaim).toHaveText('Viser à nouveau');await activate(reaim,touch);await expect(place).toBeDisabled();expect((await read(page)).serial).toBe(2);if(touch)await page.touchscreen.tap(at.x,at.y);else await page.mouse.click(at.x,at.y);await expect(place).toBeEnabled();
  await activate(next,touch);await expect(status).toContainText('Ancrage 2/');await expect(page.locator('#scene')).toHaveAttribute('data-manual-deck-preview','blender');await expect(place).toBeEnabled();
  expect((await read(page)).bag).toEqual(expected.bag);await page.screenshot({path:info.outputPath('choix-ancrage.png')});
  expect(W.place(expected,'caillebotis',choices[1].pose,choices[1].pose.a).ok).toBe(true);
  await activate(place,touch);await expect(page.locator('#build-panel')).toBeHidden();await expect.poll(async()=> (await read(page)).serial).toBe(3);
  const actual=await read(page);expect(actual.bag).toEqual(expected.bag);expect(actual.buildings[2].x).toBeCloseTo(expected.buildings[2].x,6);expect(actual.buildings[2].z).toBeCloseTo(expected.buildings[2].z,6);expect(actual.buildings[2].a).toBeCloseTo(expected.buildings[2].a,6);
  await page.reload();await activate(page.locator('#continue'),touch);await waitRefugeReady(page);expect((await read(page)).buildings).toEqual(actual.buildings);
 });
});
for(const [width,height,touch] of [[320,480,true],[1280,720,false]] as const)test.describe('ancrage manuel avec appoint '+width,()=>{
 test.use({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 test('visée insuffisante, accord révocable, aperçu Blender et exactement un paiement natif',async({page},info)=>{
  test.setTimeout(120000);const s=fixture();s.bag.fibre=4;expect(W.place(s,'casier',{x:-10.5,z:16},0).ok).toBe(true);const crate=s.buildings.at(-1)!;
  for(const k of ['bois','pierre'] as const)for(let i=0;i<4;i++)expect(W.transferCrate(s,crate.id,k,'deposit').ok).toBe(true);s.bag.bois=1;s.bag.pierre=0;
  const expected=W.restore(W.serialize(s))!,choices=resolveCaillebotisJointCandidates(expected,raw,0).filter(c=>W.canPlace(expected,'caillebotis',c.pose,c.pose.a,true).ok);expect(choices.length).toBeGreaterThanOrEqual(2);
  expect(resolveCaillebotisJointCandidates(expected,raw,0).every(c=>!W.canPlace(expected,'caillebotis',c.pose,c.pose.a,false).ok)).toBe(true);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:W.serialize(s)});await page.goto('/');await activate(page.locator('#continue'),touch);await waitRefugeReady(page);
  await activate(page.locator('#build'),touch);await activate(page.locator('#build-deck'),touch);const manual=page.locator('#build-manual-anchor'),next=page.locator('#build-anchor-next'),place=page.locator('#place'),status=page.locator('#build-placement-status'),use=page.locator('#use-build-crate');
  await manual.scrollIntoViewIfNeeded();await activate(manual,touch);await expect(use).toBeHidden();await expect(place).toBeDisabled();
  const aim=async()=>{const at=await projected(page,s,raw);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,at)).toBe('scene');if(touch)await page.touchscreen.tap(at.x,at.y);else await page.mouse.click(at.x,at.y);};
  const unpaid=async()=>{const current=await read(page);expect(current.serial).toBe(3);expect(current.bag).toEqual(s.bag);expect(current.buildings).toEqual(s.buildings);};
  await aim();await expect(use).toBeVisible();await expect(use).toHaveAttribute('aria-pressed','false');await expect(place).toBeDisabled();await expect(status).toContainText('Utiliser le casier');await unpaid();
  await use.scrollIntoViewIfNeeded();const size=await use.boundingBox();expect(size!.width).toBeGreaterThanOrEqual(44);expect(size!.height).toBeGreaterThanOrEqual(44);
  await activate(use,touch);await expect(use).toHaveAttribute('aria-pressed','true');await expect(place).toBeEnabled();await expect(status).toContainText('casier : 2 bois · 1 pierre');await unpaid();
  await activate(use,touch);await expect(place).toBeDisabled();await expect(use).toHaveAttribute('aria-pressed','false');await unpaid();
  await activate(use,touch);await expect(place).toBeEnabled();await activate(page.locator('#snap'),touch);await expect(use).toBeHidden();await expect(place).toBeDisabled();await unpaid();
  await aim();await expect(place).toBeDisabled();await expect(use).toHaveAttribute('aria-pressed','false');await activate(use,touch);await expect(place).toBeEnabled();await activate(next,touch);await expect(status).toContainText('Ancrage 2/');
  await expect(page.locator('#scene')).toHaveAttribute('data-manual-deck-preview','blender');await expect(place).toBeEnabled();await unpaid();await page.screenshot({path:info.outputPath('appoint-ancrage.png')});
  expect(W.place(expected,'caillebotis',choices[1].pose,choices[1].pose.a,true).ok).toBe(true);
  await activate(place,touch);await expect(page.locator('#build-panel')).toBeHidden();await expect.poll(async()=> (await read(page)).serial).toBe(4);
  const actual=await read(page);expect(actual.bag).toEqual(expected.bag);expect(actual.buildings[2].crate).toEqual({bois:2,pierre:3,fibre:0});expect(actual.buildings[3].x).toBeCloseTo(expected.buildings[3].x,6);expect(actual.buildings[3].z).toBeCloseTo(expected.buildings[3].z,6);expect(actual.buildings[3].a).toBeCloseTo(expected.buildings[3].a,6);
  await page.reload();await activate(page.locator('#continue'),touch);await waitRefugeReady(page);expect((await read(page)).buildings).toEqual(actual.buildings);
 });
});
