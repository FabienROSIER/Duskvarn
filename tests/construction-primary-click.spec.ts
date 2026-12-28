import {expect,test,type Page} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {resolveJoint} from '../src/jonctions.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',points=[{x:-9.377746032555837,z:16.622253967444163},{x:-8.77062409946764,z:17.18623881554251},{x:-7.646324317381026,z:18.395391411371502}];
function prepared(){
 const s=W.newWorld(118);Object.assign(s.player,{x:-9,z:19,a:0});s.axe=true;s.bag={bois:24,pierre:8,fibre:10,baies:0};s.atelier={...W.stock(s),bench2:true};s.serial=2;
 s.buildings=[{id:'pose-1',kind:'mur',x:-8.7,z:16,a:0},{id:'pose-2',kind:'mur',x:-10,z:17.3,a:Math.PI/2}];W.discover(s);
 // The two previous native paid placements of the existing desktop fixture,
 // not a forged quote or a synthetic success count.
 for(const q of points.slice(0,2)){const r=resolveJoint(s,'caillebotis',q,0);expect(W.place(s,'caillebotis',r.pose,r.pose.a).ok).toBe(true);}
 expect(s.serial).toBe(4);return s;
}
async function read(p:Page){return W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;}
function exact(actual:W.State,expected:W.State){expect(actual.serial).toBe(expected.serial);expect(actual.bag).toEqual(expected.bag);expect(actual.buildings).toHaveLength(expected.buildings.length);for(const [i,b] of expected.buildings.entries()){const got=actual.buildings[i];expect(got.id).toBe(b.id);expect(got.kind).toBe(b.kind);expect(got.x).toBeCloseTo(b.x,6);expect(got.z).toBeCloseTo(b.z,6);expect(got.a).toBeCloseTo(b.a,6);expect(got.angleSol).toBe(b.angleSol);}}
async function projected(p:Page,s:W.State,q:W.P){
 const box=(await p.locator('#scene').boundingBox())!,aspect=box.width/box.height,pitch=.96;
 const y=Math.max(20.7,Math.min(28.7,23.9+(1-aspect)*7.4))*.84*.93*.5,lift=box.width<590&&box.height>box.width?.29*y:0;
 const cam=new OrthographicCamera(-y*aspect,y*aspect,y-lift,-y-lift,.18,176);
 const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);
 cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);
 return {x:box.x+(pt.x+1)*box.width/2,y:box.y+(1-pt.y)*box.height/2};
}
test.use({viewport:{width:1280,height:720},reducedMotion:'reduce'});
test('ordinary desktop primary click waits one real draw; Escape/camera change burn it, then one real debit',async({page})=>{
 test.setTimeout(120000);const s=prepared(),raw=W.serialize(s),expected=W.restore(raw)!,now=new Date('2026-12-28T10:00:00Z');
 await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.goto('/');await page.locator('#continue').click();await page.clock.runFor(130);await waitRefugeReady(page,true);
 const scene=page.locator('#scene'),panel=page.locator('#build-panel'),place=page.locator('#place');await expect(scene).toHaveAttribute('data-ateliers','blender',{timeout:30000});
 if(await page.locator('#pause-panel').isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').click();await page.clock.runFor(100);}
 const open=async()=>{await page.locator('#build').click();await page.locator('#build-deck').click();await page.clock.runFor(150);await expect(panel).toBeVisible();await expect(page.locator('#build-series')).toHaveAttribute('aria-pressed','false');await expect(page.locator('#snap')).toHaveText('Lié');await expect(scene).toHaveAttribute('data-construction-assist-preview',/"kind":"caillebotis"/);};
 const q=points[2],r=resolveJoint(expected,'caillebotis',q,0);expect(W.canPlace(expected,'caillebotis',r.pose,r.pose.a).ok).toBe(true);
 const attempt=async()=>{const at=await projected(page,s,q);expect(await page.evaluate(p=>document.elementFromPoint(p.x,p.y)?.id,at)).toBe('scene');await page.mouse.click(at.x,at.y);await expect(panel).toBeVisible();await expect(place).toBeDisabled();expect(await scene.getAttribute('data-construction-assist-preview')).toBeNull();exact(await read(page),expected);};
 // Actual trusted input while the frame clock is paused: no payment yet.
 await open();await attempt();await page.keyboard.press('Escape');await expect(panel).toBeHidden();await page.clock.runFor(150);exact(await read(page),expected);
 // A real new click is also canceled by a camera control before any frame can draw it.
 await open();await attempt();await page.locator('#camera-right').click();await page.clock.runFor(150);exact(await read(page),expected);
 await page.locator('#camera-left').click();await page.clock.runFor(150);await page.keyboard.press('Escape');await expect(panel).toBeHidden();
 // A trusted canvas drag is not consent to schedule a fresh, not-yet-drawn pose.
 await open();const dragAt=await projected(page,s,q),from={x:dragAt.x-30,y:dragAt.y};expect(await page.evaluate(p=>document.elementFromPoint(p.x,p.y)?.id,from)).toBe('scene');
 await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(dragAt.x,dragAt.y);await page.mouse.up();
 await expect(panel).toBeVisible();exact(await read(page),expected);await page.clock.runFor(150);exact(await read(page),expected);
 await page.keyboard.press('Escape');await expect(panel).toBeHidden();
 // A real second browser tab takes focus from the original before its pending frame.
 await open();await attempt();const other=await page.context().newPage();await other.goto('about:blank');await other.bringToFront();
 await expect.poll(()=>page.evaluate(()=>document.hidden||!document.hasFocus())).toBe(true);
 await page.bringToFront();await other.close();await page.clock.runFor(150);exact(await read(page),expected);
 if(await panel.isVisible())await page.keyboard.press('Escape');await expect(panel).toBeHidden();
 // Reopen, draw the old front, then explicitly click the new real target once.
 await open();await attempt();expect(W.place(expected,'caillebotis',r.pose,r.pose.a).ok).toBe(true);
 await page.clock.runFor(80);await expect(panel).toBeHidden();exact(await read(page),expected);
 await page.clock.runFor(500);exact(await read(page),expected); // no delayed second placement
});
