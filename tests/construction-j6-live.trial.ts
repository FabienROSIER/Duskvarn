import {test,expect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint,localPoint} from '../src/construction-mezzanine.ts';
import type {AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-j6-lab-v2-1',legacyKey='duskvarn-v1-1',codec={j6LiveLabCodec:true} as const;
const legacy=W.serialize(W.newWorld(233));
function fixture(members:readonly ('D'|'L'|'B'|'H')[]=[]){
 const s=campJ6(42);for(let n=0;n<4;n++)expect(W.assemble(s,'planche').ok).toBe(true);
 const positions={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;let ref='';
 for(const k of members){stand(s,worldPoint(P42,positions[k][0],positions[k][1]));const intent:AuthorityIntent=k==='D'?{action:'new',kind:k,pose:P42,mode:'toe'}:{action:'add',refId:ref,kind:k,...(k==='L'?{perimeter:'left' as const}:{})};const q=W.previewJ6LiveLab(s,intent);if(!q.ok)throw Error(q.why);ref=q.ticket.refId;expect(W.commitJ6LiveLab(s,q.ticket).ok).toBe(true);}
 return {s,ref};
}
const read=async(p:Page)=>W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key),codec)!;
const actor=async(p:Page)=>JSON.parse((await p.locator('#scene').getAttribute('data-j6-actor'))!);
async function boot(p:Page,s:W.State,touch=false){await p.addInitScript(({key,raw,legacyKey,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(!localStorage.getItem(legacyKey))localStorage.setItem(legacyKey,legacy);},{key,raw:W.serialize(s),legacyKey,legacy});await p.goto('/?lab-j6=1');await expect(p.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});await act(p.locator('#continue'),touch);await waitRefugeReady(p);await expect(p.locator('#scene')).toHaveAttribute('data-j6-paid-frame','true');
 // Existing native loading guards can legitimately open Pause during the first
 // vestiges/atelier mount. Resume by an actual gesture only after all guards
 // have released; do not bypass or alter the native pause.
 const menu=p.locator('#pause-panel');if(await menu.isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:30000});await act(p.locator('#resume'),touch);}await expect(menu).toBeHidden();}
const act=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
async function project(p:Page,s:W.State,q:W.P){const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176);const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return {x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};}
function identicalEconomy(a:W.State,b:W.State){expect(a.bag).toEqual(b.bag);expect(W.stock(a)).toEqual(W.stock(b));expect(a.serial).toBe(b.serial);expect(a.j6?.references).toEqual(b.j6?.references);}
test.describe('J6 actual PC paid D',()=>{test.use({viewport:{width:1280,height:720},reducedMotion:'reduce'});test('aim once, quote actual authored preview, click to pay and isolated reload',async({page},info)=>{
 const {s}=fixture();stand(s,worldPoint(P42,3.5,0));const expectWorld=W.restore(W.serialize(s),codec)!;const q=W.previewJ6LiveLab(expectWorld,{action:'new',kind:'D',pose:P42,mode:'toe'});if(!q.ok)throw Error(q.why);expect(W.commitJ6LiveLab(expectWorld,q.ticket).ok).toBe(true);
 await boot(page,s);await page.locator('#j6-lab-open').click();for(let i=0;i<3;i++)await page.locator('#j6-rotate').click();await expect(page.locator('#j6-rotate')).toContainText('135');
 const pos=await project(page,s,P42);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,pos)).toBe('scene');await page.mouse.click(pos.x,pos.y);await expect(page.locator('#j6-confirm')).toBeDisabled();identicalEconomy(await read(page),s);
 await page.locator('#j6-prepare').click();await expect(page.locator('#j6-confirm')).toBeEnabled({timeout:30000});await page.screenshot({path:info.outputPath('j6-d-aperçu.png')});
 await page.locator('#j6-confirm').click();await expect(page.locator('#j6-lab-panel')).toBeHidden();await expect.poll(async()=> (await read(page)).serial).toBe(expectWorld.serial);identicalEconomy(await read(page),expectWorld);
 await page.reload();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready');await page.locator('#continue').click();await waitRefugeReady(page);await expect(page.locator('#scene')).toHaveAttribute('data-j6-paid-frame','true');identicalEconomy(await read(page),expectWorld);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});
test.describe('J6 portrait 320 actual L join',()=>{test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('touch reference and paid landing without a duplicate D',async({page},info)=>{
 const {s,ref}=fixture(['D']);stand(s,worldPoint(P42,-3.3,-6.42));const expected=W.restore(W.serialize(s),codec)!,q=W.previewJ6LiveLab(expected,{action:'add',refId:ref,kind:'L',perimeter:'left'});if(!q.ok)throw Error(q.why);expect(W.commitJ6LiveLab(expected,q.ticket).ok).toBe(true);
 await boot(page,s,true);await page.locator('#j6-lab-open').tap();await page.locator('#j6-reference').selectOption(ref);await page.locator('#j6-kind-l').tap();await page.locator('#j6-prepare').tap();
 await expect(page.locator('#j6-confirm')).toBeEnabled({timeout:30000});const r=await page.locator('#j6-confirm').boundingBox();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:info.outputPath('j6-l-portrait.png')});await page.locator('#j6-confirm').tap();await expect(page.locator('#j6-lab-panel')).toBeHidden();identicalEconomy(await read(page),expected);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});
test.describe('J6 844 actual native stair body',()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('real keyboard step enters authored first tread, saves and reloads occupied level',async({page},info)=>{
 const {s}=fixture(['D','L','B','H']);stand(s,worldPoint(P42,-1.37,-2.05));await boot(page,s,true);
 // P42 rotates local -Z toward +X,+Z. The native keyboard axes perform that actual diagonal.
 const before=await actor(page);expect(before.surface).toBe('ground');await page.keyboard.down('d');await page.keyboard.down('s');await expect.poll(async()=> (await actor(page)).surface,{timeout:15000}).toMatch(/^low:/);await page.keyboard.up('d');await page.keyboard.up('s');
 const climbing=await actor(page);expect(climbing.y).toBeGreaterThan(W.walkingHeight(s,climbing.x,climbing.z));expect(climbing.actorY).toBeCloseTo(climbing.y+.032,5);await page.screenshot({path:info.outputPath('j6-premiere-marche.png')});
 await page.locator('#pause').tap();await expect.poll(async()=> {const state=await read(page);return state.j6?.version===2?state.j6.on?.surfaceId:undefined;}).toMatch(/^low:/);
 const paid=await read(page);await page.reload();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready');await page.locator('#continue').tap();await waitRefugeReady(page);await expect.poll(async()=> (await actor(page)).surface).toBe(paid.j6?.version===2?paid.j6.on?.surfaceId:undefined);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});

test.describe('J6 whole real staircase circuit',()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('native keys climb both flights, reload high deck, descend to the ground without new purchases',async({page},info)=>{
 test.setTimeout(240000);
 const {s}=fixture(['D','L','B','H']);stand(s,worldPoint(P42,-1.37,-2.05));
 await page.clock.install({time:new Date('2026-12-26T14:00:00Z')});await boot(page,s,true);
 await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+3000));
 const gain=async(axis:'x'|'z',target:number)=>{
  for(let i=0;i<80;i++){const a=await actor(page),q=localPoint(P42,a.x,a.z),d=target-q[axis];if(Math.abs(d)<.12)return;
   const keys=axis==='x'?(d>0?['a','s']:['d','w']):(d>0?['a','w']:['d','s']);
   for(const k of keys)await page.keyboard.down(k);
   await page.clock.runFor(Math.max(32,Math.min(190,Math.abs(d)/4.7*720)));
   for(const k of keys)await page.keyboard.up(k);
   const b=await actor(page),n=localPoint(P42,b.x,b.z);expect(Math.abs(target-n[axis])).toBeLessThan(Math.abs(d)+.085);
  }throw Error('native stair target not reached '+axis+' '+target+' '+JSON.stringify(await actor(page)));
 };
 await gain('z',-6.62);expect((await actor(page)).surface).toBe('landing:low');
 await gain('x',.65);expect((await actor(page)).surface).toBe('landing:high');
 await gain('z',.1);const deck=await actor(page);expect(deck.surface).toBe('deck');expect(deck.y).toBeGreaterThan(W.walkingHeight(s,deck.x,deck.z)+2);expect(deck.actorY).toBeCloseTo(deck.y+.032,4);await page.screenshot({path:info.outputPath('j6-deck-haut.png')});
 await page.locator('#pause').tap();await page.clock.runFor(64);const saved=await read(page);expect(saved.j6?.version===2?saved.j6.on?.surfaceId:undefined).toBe('deck');identicalEconomy(saved,s);
 await page.clock.resume();await page.reload();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready');await page.locator('#continue').tap();await waitRefugeReady(page);await expect.poll(async()=> (await actor(page)).surface).toBe('deck');
 const menu=page.locator('#pause-panel');if(await menu.isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();}await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+3000));
 await gain('z',-6.62);expect((await actor(page)).surface).toBe('landing:high');await gain('x',-1.37);expect((await actor(page)).surface).toBe('landing:low');await gain('z',-1.82);const ground=await actor(page);expect(ground.surface).toBe('ground');expect(ground.actorY).toBeCloseTo(W.walkingHeight(s,ground.x,ground.z)+.032,4);await page.screenshot({path:info.outputPath('j6-retour-sol.png')});
 await page.locator('#pause').tap();await page.clock.runFor(64);const done=await read(page);expect(done.j6?.version===2?done.j6.on:undefined).toBeUndefined();identicalEconomy(done,s);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});
