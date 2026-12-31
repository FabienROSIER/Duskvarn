import {test,expect as baseExpect,type Page,type Locator} from '@playwright/test';
import * as W from '../../src/world.ts';
import {campJ6,P42,stand} from '../../tests/j6-codec-fixture.ts';
import {worldPoint,localPoint} from '../../src/construction-mezzanine.ts';
import type {AuthorityIntent} from '../../src/construction-mezzanine-authority.ts';
import {waitRefugeReady} from '../../tests/refuge-ready.ts';
import {holdNativeTouch} from '../../tests/native-touch-hold.ts';
import {encodeIdentityEnvelope,stageIdFor,parseIdentityEnvelope} from '../../src/adventure-identity.ts';
import {readIdentifiedClochesSession} from '../../src/adventure-codec.ts';
// Match the previous qualified dedicated candidate config in the normal gate.
test.describe.configure({timeout:180000});
const expect=baseExpect.configure({timeout:12000});
const key='duskvarn-identity-v1-1',legacyKey='duskvarn-j6-lab-v2-1',historicKey='duskvarn-v1-2',codec={j6LiveLabCodec:true} as const;
const adventureId='31229431-8191-4a00-8d70-101d0f0b3154',identity={adventureId,stage:'ordinary',stageId:stageIdFor(adventureId,'ordinary'),parent:null} as const;
const legacy=W.serialize(W.newWorld(233));
function fixture(members:readonly ('D'|'L'|'B'|'H')[]=[]){
 const s=campJ6(42);for(let n=0;n<4;n++)expect(W.assemble(s,'planche').ok).toBe(true);
 const positions={D:[3.5,0],L:[-3.3,-6.42],B:[-3,-1.82],H:[1.6,0]} as const;let ref='';
 for(const k of members){stand(s,worldPoint(P42,positions[k][0],positions[k][1]));const intent:AuthorityIntent=k==='D'?{action:'new',kind:k,pose:P42,mode:'toe'}:{action:'add',refId:ref,kind:k,...(k==='L'?{perimeter:'left' as const}:{})};const q=W.previewJ6LiveLab(s,intent);if(!q.ok)throw Error(q.why);ref=q.ticket.refId;expect(W.commitJ6LiveLab(s,q.ticket).ok).toBe(true);}
 return {s,ref};
}
async function untouchedHistory(p:Page){
 expect(await p.evaluate(({legacyKey,historicKey})=>[localStorage.getItem(legacyKey),localStorage.getItem(historicKey),localStorage.getItem(historicKey+'-backup')],{legacyKey,historicKey})).toEqual([legacy,legacy,legacy]);
}
const read=async(p:Page)=>{
 await untouchedHistory(p);
 const pair=await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
 for(const raw of pair){const parsed=parseIdentityEnvelope(raw,'ordinary');expect(parsed.kind).toBe('identified');if(parsed.kind==='identified')expect(parsed.identity).toEqual(identity);}
 const active=readIdentifiedClochesSession(pair[0]!,codec);expect(active).not.toBeNull();return active!.world;
};
type Actor={refId:string|null;surface:string;y:number;actorX:number;actorY:number;actorZ:number;x:number;z:number};
const actor=async(p:Page):Promise<Actor>=>JSON.parse((await p.locator('#scene').getAttribute('data-j6-actor'))!);
function sameVisibleFoot(a:Actor,y:number){expect(a.actorY).toBeCloseTo(y+.032,4);expect(a.y).toBeCloseTo(y,4);}
function sameActorPosition(a:Actor){expect(a.actorX).toBeCloseTo(a.x,5);expect(a.actorZ).toBeCloseTo(a.z,5);}
const scene=(p:Page)=>p.locator('#scene');
async function seedSave(p:Page,s:W.State){const raw=encodeIdentityEnvelope(identity,W.serialize(s));await p.addInitScript(({key,raw,legacyKey,historicKey,legacy})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',raw);localStorage.setItem(legacyKey,legacy);localStorage.setItem(historicKey,legacy);localStorage.setItem(historicKey+'-backup',legacy);}},{key,raw,legacyKey,historicKey,legacy});}
async function boot(p:Page,s:W.State,touch=false,path='/?carnets=independants'){
 await seedSave(p,s);await p.goto(path);await expect(scene(p)).toHaveAttribute('data-j6-lab-status',s.j6?'ready':'waiting',{timeout:60000});await expect(p.locator('#continue')).toBeEnabled({timeout:60000});await act(p.locator('#continue'),touch);await waitRefugeReady(p);
 if(s.j6)await expect(scene(p)).toHaveAttribute('data-j6-paid-frame','true');
 const menu=p.locator('#pause-panel');if(await menu.isVisible()){await expect(p.locator('#resume')).toBeEnabled({timeout:30000});await act(p.locator('#resume'),touch);}await expect(menu).toBeHidden();
}
const act=(l:Locator,touch:boolean)=>touch?l.tap():l.click();
function identicalEconomy(a:W.State,b:W.State){expect(a.bag).toEqual(b.bag);expect(W.stock(a)).toEqual(W.stock(b));expect(a.serial).toBe(b.serial);expect(a.j6?.references).toEqual(b.j6?.references);}

for(const control of ['touch'] as const)test.describe('J6 whole real staircase circuit '+control,()=>{test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});test('native '+control+' climb both flights, reload high deck, descend to the ground without new purchases',async({page},info)=>{
 test.setTimeout(240000);
 const {s}=fixture(['D','L','B','H']);stand(s,worldPoint(P42,-1.37,-2.05));
 // Observe only: preserve the genuine Web Locks query result and all existing gameplay assertions.
 page.on('console',message=>{if(message.text().startsWith('J6_LOCK_SNAPSHOT'))console.log(message.text());});
 page.on('pageerror',error=>console.log('J6_PAGE_ERROR',String(error)));
 await page.addInitScript(()=>{
  const manager=navigator.locks;if(!manager)return;
  const original=manager.query.bind(manager);
  manager.query=()=>original().then(result=>{console.debug('J6_LOCK_SNAPSHOT '+JSON.stringify({time:Date.now(),url:location.href,result}));return result;});
 });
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
 await page.clock.resume();await page.reload();expect(new URL(page.url()).searchParams.get('carnets')).toBe('independants');await expect(page.locator('#scene')).toHaveAttribute('data-j6-lab-status','ready',{timeout:60000});try{await expect(page.locator('#continue')).toBeEnabled({timeout:60000});}catch(error){
  console.log('J6_RELOAD_OBSERVATION',JSON.stringify(await page.evaluate(async k=>({locks:await navigator.locks.query(),pair:[localStorage.getItem(k),localStorage.getItem(k+'-backup')],db:await indexedDB.databases(),title:document.querySelector('#intro')?.textContent,now:Date.now()}),key)));
  await page.screenshot({path:info.outputPath('j6-reload-failure-title.png')});
  try{await page.locator('#manage-saves').tap({timeout:5000});await expect(page.locator('#carnet-list [data-namespace="identified"]')).toHaveCount(3,{timeout:10000});console.log('J6_RELOAD_MANAGER',await page.locator('#carnet-list').innerText());await page.screenshot({path:info.outputPath('j6-reload-failure-manager.png')});}catch(managerError){console.log('J6_RELOAD_MANAGER_ERROR',String(managerError));}
  throw error;
 }await page.locator('#continue').tap();await waitRefugeReady(page);await expect.poll(async()=> (await actor(page)).surface).toBe('deck');
 const menu=page.locator('#pause-panel');if(await menu.isVisible()){await expect(page.locator('#resume')).toBeEnabled();await page.locator('#resume').tap();}await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+3000));
 await gain('z',-6.62);expect((await actor(page)).surface).toBe('landing:high');await gain('x',-1.37);expect((await actor(page)).surface).toBe('landing:low');await gain('z',-1.82);
 // The ground draw intentionally interpolates XZ, unlike an occupied J6
 // level. Compare the visual foot to the actual visual terrain, not a
 // different simulation sample. After a neutral fixed step both must agree.
 const ground=await actor(page);expect(ground.surface).toBe('ground');sameVisibleFoot(ground,W.walkingHeight(s,ground.actorX,ground.actorZ));
 await page.clock.runFor(64);const settled=await actor(page);expect(settled.surface).toBe('ground');sameActorPosition(settled);sameVisibleFoot(settled,W.walkingHeight(s,settled.x,settled.z));await page.screenshot({path:info.outputPath('j6-retour-sol.png')});
 await page.locator('#pause').tap();await page.clock.runFor(64);const done=await read(page);expect(done.j6?.version===2?done.j6.on:undefined).toBeUndefined();expect(W.playerFootHeight(done)).toBe(W.walkingHeight(done,done.player.x,done.player.z));identicalEconomy(done,s);await untouchedHistory(page);
});});
