import {test,expect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint,localPoint} from '../src/construction-mezzanine.ts';
import type {AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
const key='duskvarn-j6-lab-v2-1',legacyKey='duskvarn-v1-1',codec={j6LiveLabCodec:true} as const;
const legacy=W.serialize(W.newWorld(233));
function fixture(members:readonly ('D'|'L'|'B'|'H')[]=[]){
 const s=campJ6(42);for(let n=0;n<4;n++)expect(W.assemble(s,'planche').ok).toBe(true);
 const positions={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;let ref='';
 for(const k of members){stand(s,worldPoint(P42,positions[k][0],positions[k][1]));const intent:AuthorityIntent=k==='D'?{action:'new',kind:k,pose:P42,mode:'toe'}:{action:'add',refId:ref,kind:k,...(k==='L'?{perimeter:'left' as const}:{})};const q=W.previewJ6LiveLab(s,intent);if(!q.ok)throw Error(q.why);ref=q.ticket.refId;expect(W.commitJ6LiveLab(s,q.ticket).ok).toBe(true);}
 return {s,ref};
}
const read=async(p:Page)=>W.restore(await p.evaluate(k=>localStorage.getItem(k)!,key),codec)!;
type Actor={refId:string|null;surface:string;y:number;actorX:number;actorY:number;actorZ:number;x:number;z:number};
const actor=async(p:Page):Promise<Actor>=>JSON.parse((await p.locator('#scene').getAttribute('data-j6-actor'))!);
function sameVisibleFoot(a:Actor,y:number){expect(a.actorY).toBeCloseTo(y+.032,4);expect(a.y).toBeCloseTo(y,4);}
function sameActorPosition(a:Actor){expect(a.actorX).toBeCloseTo(a.x,5);expect(a.actorZ).toBeCloseTo(a.z,5);}
async function boot(p:Page,s:W.State,touch=false){await p.addInitScript(({key,raw,legacyKey,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(!localStorage.getItem(legacyKey))localStorage.setItem(legacyKey,legacy);},{key,raw:W.serialize(s),legacyKey,legacy});await p.goto('/?lab-j6=1');await expect(p.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});await act(p.locator('#continue'),touch);await waitRefugeReady(p);await expect(p.locator('#scene')).toHaveAttribute('data-j6-paid-frame','true');
 // Existing native loading guards can legitimately open Pause during the first
 // vestiges/atelier mount. Resume by an actual gesture only after all guards
 // have released; do not bypass or alter the native pause.
 const menu=p.locator('#pause-panel');if(await menu.isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:30000});await act(p.locator('#resume'),touch);}await expect(menu).toBeHidden();}
const act=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
async function openJ6(p:Page,touch:boolean){
 await act(p.locator('#build'),touch);await expect(p.locator('#build-panel')).toBeVisible();
 const entry=p.locator('#build-family-structure + .build-family-grid #j6-lab-open');await expect(entry).toBeVisible();await act(entry,touch);
 await expect(p.locator('#build-panel')).toBeHidden();await expect(p.locator('#j6-lab-panel')).toBeVisible();
}
async function project(p:Page,s:W.State,q:W.P){const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176);const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return {x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};}
function identicalEconomy(a:W.State,b:W.State){expect(a.bag).toEqual(b.bag);expect(W.stock(a)).toEqual(W.stock(b));expect(a.serial).toBe(b.serial);expect(a.j6?.references).toEqual(b.j6?.references);}
test.describe('J6 actual PC paid D',()=>{test.use({viewport:{width:1280,height:720},reducedMotion:'reduce'});test('aim once, quote actual authored preview, click to pay and isolated reload',async({page},info)=>{
 const {s}=fixture();stand(s,worldPoint(P42,3.5,0));const expectWorld=W.restore(W.serialize(s),codec)!;const q=W.previewJ6LiveLab(expectWorld,{action:'new',kind:'D',pose:P42,mode:'toe'});if(!q.ok)throw Error(q.why);expect(W.commitJ6LiveLab(expectWorld,q.ticket).ok).toBe(true);
 await boot(page,s);await openJ6(page,false);for(let i=0;i<3;i++)await page.locator('#j6-rotate').click();await expect(page.locator('#j6-rotate')).toContainText('135');
 const pos=await project(page,s,P42);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,pos)).toBe('scene');await page.mouse.click(pos.x,pos.y);await expect(page.locator('#j6-confirm')).toBeDisabled();identicalEconomy(await read(page),s);
 await page.locator('#j6-prepare').click();await expect(page.locator('#j6-confirm')).toBeEnabled({timeout:30000});await page.screenshot({path:info.outputPath('j6-d-aperçu.png')});
 await page.locator('#j6-confirm').click();await expect(page.locator('#j6-lab-panel')).toBeHidden();await expect.poll(async()=> (await read(page)).serial).toBe(expectWorld.serial);identicalEconomy(await read(page),expectWorld);
 await page.reload();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready');await page.locator('#continue').click();await waitRefugeReady(page);await expect(page.locator('#scene')).toHaveAttribute('data-j6-paid-frame','true');identicalEconomy(await read(page),expectWorld);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});
test.describe('J6 portrait 320 actual L join',()=>{test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('touch reference and paid landing without a duplicate D',async({page},info)=>{
 const {s,ref}=fixture(['D']);stand(s,worldPoint(P42,-3.3,-6.42));const expected=W.restore(W.serialize(s),codec)!,q=W.previewJ6LiveLab(expected,{action:'add',refId:ref,kind:'L',perimeter:'left'});if(!q.ok)throw Error(q.why);expect(W.commitJ6LiveLab(expected,q.ticket).ok).toBe(true);
 await boot(page,s,true);await openJ6(page,true);await page.locator('#j6-reference').selectOption(ref);await page.locator('#j6-kind-l').tap();await page.locator('#j6-prepare').tap();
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

// Each mobile confirmation goes through the real UI, on a paid native fixture.
// A fresh native oracle receives that exact quote and refund, never the browser DOM.
for(const kind of ['B','H'] as const)test.describe('J6 actual '+kind+' mobile purchase and refund',()=>{test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('native price, rendered preview, paid member, reverse refund and isolated reload',async({page},info)=>{
 test.setTimeout(180000);
 const {s,ref}=fixture(kind==='B'?['D','L']:['D','L','B']);stand(s,kind==='B'?worldPoint(P42,-3,-1.82):worldPoint(P42,1.6,0));
 const expected=W.restore(W.serialize(s),codec)!,q=W.previewJ6LiveLab(expected,{action:'add',refId:ref,kind});if(!q.ok)throw Error(q.why);expect(W.commitJ6LiveLab(expected,q.ticket).ok).toBe(true);
 await boot(page,s,true);await openJ6(page,true);await page.locator('#j6-reference').selectOption(ref);await page.locator('#j6-kind-'+kind.toLowerCase()).tap();await page.locator('#j6-prepare').tap();
 const confirm=page.locator('#j6-confirm'),status=page.locator('#j6-lab-panel [role=status]');const text=(c:typeof q.ticket.cost)=>c.bois+' bois · '+c.pierre+(c.pierre>1?' pierres':' pierre')+' · '+c.planche+(c.planche>1?' planches':' planche')+' · '+c.corde+(c.corde>1?' cordes':' corde');
 await expect(confirm).toBeEnabled({timeout:30000});await expect(status).toContainText('Coût : '+text(q.ticket.cost));identicalEconomy(await read(page),s);
 const bounds=await confirm.boundingBox();expect(bounds!.width).toBeGreaterThanOrEqual(44);expect(bounds!.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:info.outputPath('j6-'+kind+'-coût.png')});
 await confirm.tap();await expect(page.locator('#j6-lab-panel')).toBeHidden();identicalEconomy(await read(page),expected);
 await page.reload();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready');await page.locator('#continue').tap();await waitRefugeReady(page);await expect(page.locator('#scene')).toHaveAttribute('data-j6-paid-frame','true');
 const menu=page.locator('#pause-panel');if(await menu.isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();}identicalEconomy(await read(page),expected);
 const r=W.previewJ6LiveLab(expected,{action:'remove',memberId:q.ticket.memberId});if(!r.ok)throw Error(r.why);expect(r.ticket.direction).toBe('refund');expect(W.commitJ6LiveLab(expected,r.ticket).ok).toBe(true);
 await openJ6(page,true);await page.locator('#j6-remove').selectOption(q.ticket.memberId);await page.locator('#j6-prepare').tap();await expect(confirm).toBeEnabled({timeout:30000});await expect(confirm).toHaveText('Démonter');await expect(status).toContainText('Remboursés : '+text(r.ticket.cost));await page.screenshot({path:info.outputPath('j6-'+kind+'-remboursement.png')});
 await confirm.tap();await expect(page.locator('#j6-lab-panel')).toBeHidden();identicalEconomy(await read(page),expected);expect(expected.bag).toEqual(s.bag);expect(W.stock(expected)).toEqual(W.stock(s));expect(expected.serial).toBe(s.serial+1);expect(expected.j6?.references).toEqual(s.j6?.references);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});

for(const control of ['keys','touch'] as const)test.describe('J6 whole real staircase circuit '+control,()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('native '+control+' climb both flights, reload high deck, descend to the ground without new purchases',async({page},info)=>{
 test.setTimeout(240000);
 const {s}=fixture(['D','L','B','H']);stand(s,worldPoint(P42,-1.37,-2.05));
 await page.clock.install({time:new Date('2026-12-26T14:00:00Z')});await boot(page,s,true);
 await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+3000));
 const input=control==='touch'?await page.context().newCDPSession(page):undefined;
 const gain=async(axis:'x'|'z',target:number)=>{
  for(let i=0;i<80;i++){const a=await actor(page),q=localPoint(P42,a.x,a.z),d=target-q[axis];if(Math.abs(d)<.12)return;
   const keys=axis==='x'?(d>0?['a','s']:['d','w']):(d>0?['a','w']:['d','s']);
   const ms=Math.max(32,Math.min(190,Math.abs(d)/4.7*720));
   if(input){
    // CDP drives Chromium's own real pointer capture and existing joystick.
    // Fixed camera azimuth is zero; these same diagonal screen axes are unit length.
    const box=(await page.locator('#joystick').boundingBox())!,org={x:box.x+box.width/2,y:box.y+box.height/2},r=Math.max(22,Math.min(box.width,box.height)*.34);
    expect(await page.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('#joystick'),org)).toBe(true);
    const point={x:org.x+(keys.includes('d')?1:-1)*r/Math.SQRT2,y:org.y+(keys.includes('s')?1:-1)*r/Math.SQRT2,id:1};
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...org,id:1}]});
    try{await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});const offset=await page.locator('#knob').evaluate(el=>{const m=new DOMMatrix((el as HTMLElement).style.transform);return {x:m.e,z:m.f};});expect(offset.x*(keys.includes('d')?1:-1)).toBeGreaterThan(r/2);expect(offset.z*(keys.includes('s')?1:-1)).toBeGreaterThan(r/2);await holdNativeTouch(()=>page.clock.runFor(ms));}
    finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}expect(await page.locator('#knob').evaluate(el=>(el as HTMLElement).style.transform)).toBe('');
   }else{
    for(const k of keys)await page.keyboard.down(k);
    try{await page.clock.runFor(ms);}finally{for(const k of keys)await page.keyboard.up(k);}
   }
   const b=await actor(page),n=localPoint(P42,b.x,b.z);expect(Math.abs(target-n[axis])).toBeLessThan(Math.abs(d)+.085);
  }throw Error('native stair target not reached '+axis+' '+target+' '+JSON.stringify(await actor(page)));
 };
 await gain('z',-6.62);expect((await actor(page)).surface).toBe('landing:low');
 await gain('x',.65);expect((await actor(page)).surface).toBe('landing:high');
 await gain('z',.1);const deck=await actor(page);expect(deck.surface).toBe('deck');expect(deck.y).toBeGreaterThan(W.walkingHeight(s,deck.x,deck.z)+2);sameVisibleFoot(deck,deck.y);sameActorPosition(deck);await page.screenshot({path:info.outputPath('j6-deck-haut.png')});
 await page.locator('#pause').tap();await page.clock.runFor(64);const saved=await read(page);expect(saved.j6?.version===2?saved.j6.on?.surfaceId:undefined).toBe('deck');identicalEconomy(saved,s);
 await page.clock.resume();await page.reload();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready');await page.locator('#continue').tap();await waitRefugeReady(page);await expect.poll(async()=> (await actor(page)).surface).toBe('deck');
 const menu=page.locator('#pause-panel');if(await menu.isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();}await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+3000));
 await gain('z',-6.62);expect((await actor(page)).surface).toBe('landing:high');await gain('x',-1.37);expect((await actor(page)).surface).toBe('landing:low');await gain('z',-1.82);
 // The ground draw intentionally interpolates XZ, unlike an occupied J6
 // level. Compare the visual foot to the actual visual terrain, not a
 // different simulation sample. After a neutral fixed step both must agree.
 const ground=await actor(page);expect(ground.surface).toBe('ground');sameVisibleFoot(ground,W.walkingHeight(s,ground.actorX,ground.actorZ));
 await page.clock.runFor(64);const settled=await actor(page);expect(settled.surface).toBe('ground');sameActorPosition(settled);sameVisibleFoot(settled,W.walkingHeight(s,settled.x,settled.z));await page.screenshot({path:info.outputPath('j6-retour-sol.png')});
 await page.locator('#pause').tap();await page.clock.runFor(64);const done=await read(page);expect(done.j6?.version===2?done.j6.on:undefined).toBeUndefined();expect(W.playerFootHeight(done)).toBe(W.walkingHeight(done,done.player.x,done.player.z));identicalEconomy(done,s);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});

for(const [width,height,touch] of [[1280,720,false],[320,480,true]] as const)test.describe('J6 ordinary menu '+width,()=>{test.use({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});test('structure card with icon opens only one construction mode; cancelled true native quote returns to plans without payment',async({page},info)=>{
 const {s,ref}=fixture(['D']);stand(s,worldPoint(P42,-3.3,-6.42));await boot(page,s,touch);
 await expect(page.locator('#j6-lab-open')).toBeHidden();await act(page.locator('#build'),touch);
 const entry=page.locator('#build-family-structure + .build-family-grid #j6-lab-open');await expect(entry).toBeVisible();await expect(entry.locator('svg path')).toHaveAttribute('d',/M/);await expect(entry).toContainText('Coût selon le terrain');await entry.scrollIntoViewIfNeeded();const box=await entry.boundingBox();expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:info.outputPath('j6-plan-famille.png')});
 await act(entry,touch);await expect(page.locator('#build-panel')).toBeHidden();await expect(page.locator('#j6-lab-panel')).toBeVisible();await page.locator('#j6-reference').selectOption(ref);await act(page.locator('#j6-kind-l'),touch);await act(page.locator('#j6-prepare'),touch);await expect(page.locator('#j6-confirm')).toBeEnabled({timeout:30000});identicalEconomy(await read(page),s);
 await act(page.locator('#j6-cancel'),touch);await expect(page.locator('#j6-lab-panel')).toBeHidden();await expect(page.locator('#build-panel')).toBeVisible();await expect(entry).toBeVisible();await expect(page.locator('#j6-confirm')).toBeDisabled();identicalEconomy(await read(page),s);
 await act(page.locator('#cancel-build'),touch);await expect(page.locator('#build-panel')).toBeHidden();await expect(entry).toBeHidden();expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});

test.describe('J6 protected carnet retry',()=>{test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('a failed authored BH pack keeps both original LAB bytes and lets the genuine retry resume',async({page},info)=>{
 const {s}=fixture(['D','L','B','H']);stand(s,worldPoint(P42,-1.37,-2.05));const raw=W.serialize(s),backup=W.serialize(campJ6(42));
 let fail=true;await page.route('**/construction-j6-bh.glb*',r=>fail?r.abort():r.continue());
 await page.addInitScript(({key,raw,backup,legacyKey,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(!localStorage.getItem(key+'-backup'))localStorage.setItem(key+'-backup',backup);if(!localStorage.getItem(legacyKey))localStorage.setItem(legacyKey,legacy);},{key,raw,backup,legacyKey,legacy});
 await page.goto('/?lab-j6=1');await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','error',{timeout:60000});await expect(page.locator('#hero-entry-status')).toContainText('Mezzanine');await expect(page.locator('#continue')).toBeHidden();
 const original=()=>page.evaluate(k=>({raw:localStorage.getItem(k),backup:localStorage.getItem(k+'-backup')}),key);expect(await original()).toEqual({raw,backup});await page.locator('#manage-saves').tap();await expect(page.locator('#carnet-list')).toContainText('Mezzanine');await expect(page.locator('#carnet-list')).toContainText('Les deux copies restent intactes');await page.screenshot({path:info.outputPath('j6-carnets-proteges.png')});
 fail=false;await page.locator('#carnet-list').getByRole('button',{name:'Réessayer la mezzanine'}).tap();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});expect(await original()).toEqual({raw,backup});await page.locator('#close-carnets').tap();await expect(page.locator('#continue')).toBeEnabled();await page.locator('#continue').tap();await waitRefugeReady(page);await expect(page.locator('#scene')).toHaveAttribute('data-j6-paid-frame','true');identicalEconomy(await read(page),s);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});
