import {test,expect as baseExpect,type Page,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../src/world.ts';
import {campJ6,P42,stand} from './j6-codec-fixture.ts';
import {worldPoint,localPoint} from '../src/construction-mezzanine.ts';
import type {AuthorityIntent} from '../src/construction-mezzanine-authority.ts';
import {waitRefugeReady} from './refuge-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
// Match the previous qualified dedicated candidate config in the normal gate.
test.describe.configure({timeout:180000});
const expect=baseExpect.configure({timeout:12000});
const key='duskvarn-v1-1',legacyKey='duskvarn-j6-lab-v2-1',codec={j6LiveLabCodec:true} as const;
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
const raw=async(p:Page)=>p.evaluate(k=>localStorage.getItem(k)!,key);
const scene=(p:Page)=>p.locator('#scene');
async function seedSave(p:Page,s:W.State,backup?:string){await p.addInitScript(({key,raw,backup,legacyKey,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);if(backup&&!localStorage.getItem(key+'-backup'))localStorage.setItem(key+'-backup',backup);if(!localStorage.getItem(legacyKey))localStorage.setItem(legacyKey,legacy);},{key,raw:W.serialize(s),backup,legacyKey,legacy});}
async function boot(p:Page,s:W.State,touch=false,path='/'){
 await seedSave(p,s);await p.goto(path);await expect(scene(p)).toHaveAttribute('data-j6-lab-status',s.j6?'ready':'waiting',{timeout:60000});await act(p.locator('#continue'),touch);await waitRefugeReady(p);
 if(s.j6)await expect(scene(p)).toHaveAttribute('data-j6-paid-frame','true');
 const menu=p.locator('#pause-panel');if(await menu.isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:30000});await act(p.locator('#resume'),touch);}await expect(menu).toBeHidden();
}
const act=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
async function openJ6(p:Page,touch:boolean){
 await act(p.locator('#build'),touch);await expect(p.locator('#build-panel')).toBeVisible();
 const entry=p.locator('#build-family-structure + .build-family-grid #j6-lab-open');await expect(entry).toBeVisible();await act(entry,touch);
 await expect(p.locator('#build-panel')).toBeHidden();await expect(p.locator('#j6-lab-panel')).toBeVisible();
}
async function project(p:Page,s:W.State,q:W.P){const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176);const focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return {x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};}
function identicalEconomy(a:W.State,b:W.State){expect(a.bag).toEqual(b.bag);expect(W.stock(a)).toEqual(W.stock(b));expect(a.serial).toBe(b.serial);expect(a.j6?.references).toEqual(b.j6?.references);}
const j6Asset=(url:string)=>/\/construction-j6-(?:dl|bh)(?:-[^/]+)?\.glb$/.test(new URL(url).pathname);
function captureJ6Requests(p:Page){const urls:string[]=[];p.on('request',r=>{if(j6Asset(r.url()))urls.push(new URL(r.url()).pathname);});return urls;}
const assertLabUntouched=async(p:Page)=>expect(await p.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);

test.describe('J6 candidate ordinary old carnet and lazy plan',()=>{test.use({viewport:{width:1280,height:720},reducedMotion:'reduce'});test('ordinary / old bytes, lazy two assets, cancel while loading and at exact quote, D payment and ordinary reload',async({page},info)=>{
 test.setTimeout(180000);const {s}=fixture();stand(s,worldPoint(P42,3.5,0));const oracle=W.restore(W.serialize(s),codec)!,q=W.previewJ6LiveLab(oracle,{action:'new',kind:'D',pose:P42,mode:'toe'});if(!q.ok)throw Error(q.why);expect(W.commitJ6LiveLab(oracle,q.ticket).ok).toBe(true);
 const requests=captureJ6Requests(page);let unblock!:()=>void;const hold=new Promise<void>(r=>unblock=r);await page.route(url=>j6Asset(url.href),async route=>{await hold;await route.continue();});
 try{
  await boot(page,s);expect(new URL(page.url()).pathname).toBe('/');expect(new URL(page.url()).search).toBe('');expect(requests).toEqual([]);expect(W.restore(await raw(page))?.j6).toBeUndefined();identicalEconomy(await read(page),s);await assertLabUntouched(page);
  await openJ6(page,false);await expect(scene(page)).toHaveAttribute('data-j6-lab-status','loading');await expect.poll(()=>new Set(requests).size).toBe(2);await expect(page.locator('#j6-prepare')).toBeDisabled();await expect(page.locator('#j6-confirm')).toBeDisabled();
  await page.locator('#j6-cancel').click();await expect(page.locator('#build-panel')).toBeVisible();await expect(page.locator('#j6-lab-panel')).toBeHidden();identicalEconomy(await read(page),s);
 }finally{unblock();}
 await expect(scene(page)).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});expect(new Set(requests).size).toBe(2);
 const card=page.locator('#build-family-structure + .build-family-grid #j6-lab-open');await expect(card).toBeEnabled();await card.click();await expect(page.locator('#j6-lab-panel')).toBeVisible();await expect(page.locator('#j6-lab-panel strong').first()).not.toContainText('LAB');
 const quote=async()=>{for(let i=0;i<3;i++)await page.locator('#j6-rotate').click();await expect(page.locator('#j6-rotate')).toContainText('135');const point=await project(page,s,P42);expect(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,point)).toBe('scene');await page.mouse.click(point.x,point.y);await expect(page.locator('#j6-confirm')).toBeDisabled();await page.locator('#j6-prepare').click();await expect(page.locator('#j6-confirm')).toBeEnabled({timeout:30000});};
 await quote();identicalEconomy(await read(page),s);await page.screenshot({path:info.outputPath('candidate-d-quote.png')});await page.locator('#j6-cancel').click();await expect(page.locator('#build-panel')).toBeVisible();identicalEconomy(await read(page),s);await card.click();await quote();await page.locator('#j6-confirm').click();await expect(page.locator('#j6-lab-panel')).toBeHidden();identicalEconomy(await read(page),oracle);
 const paid=await raw(page);expect(W.restore(paid)).toBeNull();expect(W.futureCarnet(paid)).toBe(true);expect(W.serialize(W.restore(paid,codec)!)).toBe(paid);await assertLabUntouched(page);
 await page.reload();await expect(scene(page)).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});await page.locator('#continue').click();await waitRefugeReady(page);await expect(scene(page)).toHaveAttribute('data-j6-paid-frame','true');identicalEconomy(await read(page),oracle);await assertLabUntouched(page);
});});

test.describe('J6 candidate protected ordinary carnet',()=>{test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('paid v2 ordinary raw+backup untouched on actual BH asset abort, explicit retry resumes correct assembly',async({page},info)=>{
 const {s}=fixture(['D','L','B','H']);stand(s,worldPoint(P42,-1.37,-2.05));const original=W.serialize(s),backup=W.serialize(campJ6(42));let fail=true;
 await page.route(url=>/\/construction-j6-bh(?:-[^/]+)?\.glb$/.test(url.pathname),r=>fail?r.abort():r.continue());await seedSave(page,s,backup);await page.goto('/');
 await expect(scene(page)).toHaveAttribute('data-j6-lab-status','error',{timeout:60000});await expect(page.locator('#continue')).toBeHidden();await expect(page.locator('#hero-entry-status')).toContainText('Mezzanine');const bytes=()=>page.evaluate(k=>({raw:localStorage.getItem(k),backup:localStorage.getItem(k+'-backup')}),key);expect(await bytes()).toEqual({raw:original,backup});await assertLabUntouched(page);
 await page.locator('#manage-saves').tap();await expect(page.locator('#carnet-list')).toContainText('Les deux copies restent intactes');await page.screenshot({path:info.outputPath('candidate-carnets-proteges.png')});fail=false;await page.locator('#carnet-list').getByRole('button',{name:'Réessayer la mezzanine'}).tap();await expect(scene(page)).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});expect(await bytes()).toEqual({raw:original,backup});await page.locator('#close-carnets').tap();await page.locator('#continue').tap();await waitRefugeReady(page);await expect(scene(page)).toHaveAttribute('data-j6-paid-frame','true');identicalEconomy(await read(page),s);await assertLabUntouched(page);
});});

test.describe('J6 ordinary candidate without Établi II',()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('old ordinary save and LAB query do not choose another namespace or fetch J6 assets before requirement',async({page})=>{
 const s=W.newWorld(42),requests=captureJ6Requests(page);await boot(page,s,true,'/?lab-j6=1');await page.locator('#build').tap();await expect(page.locator('#build-panel')).toBeVisible();await expect(page.locator('#j6-lab-open')).toBeHidden();expect(requests).toEqual([]);expect(W.restore(await raw(page))?.seed).toBe(s.seed);identicalEconomy(await read(page),s);await assertLabUntouched(page);
});});

for(const control of ['touch'] as const)test.describe('J6 whole real staircase circuit '+control,()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('native '+control+' climb both flights, reload high deck, descend to the ground without new purchases',async({page},info)=>{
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
 await page.clock.resume();await page.reload();await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});await page.locator('#continue').tap();await waitRefugeReady(page);await expect.poll(async()=> (await actor(page)).surface).toBe('deck');
 const menu=page.locator('#pause-panel');if(await menu.isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();}await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+3000));
 await gain('z',-6.62);expect((await actor(page)).surface).toBe('landing:high');await gain('x',-1.37);expect((await actor(page)).surface).toBe('landing:low');await gain('z',-1.82);
 // The ground draw intentionally interpolates XZ, unlike an occupied J6
 // level. Compare the visual foot to the actual visual terrain, not a
 // different simulation sample. After a neutral fixed step both must agree.
 const ground=await actor(page);expect(ground.surface).toBe('ground');sameVisibleFoot(ground,W.walkingHeight(s,ground.actorX,ground.actorZ));
 await page.clock.runFor(64);const settled=await actor(page);expect(settled.surface).toBe('ground');sameActorPosition(settled);sameVisibleFoot(settled,W.walkingHeight(s,settled.x,settled.z));await page.screenshot({path:info.outputPath('j6-retour-sol.png')});
 await page.locator('#pause').tap();await page.clock.runFor(64);const done=await read(page);expect(done.j6?.version===2?done.j6.on:undefined).toBeUndefined();expect(W.playerFootHeight(done)).toBe(W.walkingHeight(done,done.player.x,done.player.z));identicalEconomy(done,s);expect(await page.evaluate(k=>localStorage.getItem(k),legacyKey)).toBe(legacy);
});});

