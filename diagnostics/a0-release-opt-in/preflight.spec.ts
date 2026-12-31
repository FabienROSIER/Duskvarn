import {test,expect,type Page,type BrowserContext,type Locator} from '@playwright/test';
import {OrthographicCamera,Vector3} from 'three';
import * as W from '../../src/world.ts';
import {parseIdentityEnvelope,proofOfOrdinary} from '../../src/adventure-identity.ts';
import {readIdentifiedClochesSession} from '../../src/adventure-codec.ts';
import {holdNativeTouch} from '../../tests/native-touch-hold.ts';
import {waitInPlace} from '../../tests/stationary-clock.ts';
import {waitRefugeReady} from '../../tests/refuge-ready.ts';

const historical='duskvarn-v1-',identified='duskvarn-identity-v1-';
type Pair={raw:string|null;backup:string|null};
const tap=(l:Locator,mobile:boolean)=>mobile?l.tap():l.click();
const activateMode='?carnets=independants';
async function physical(p:Page,prefix:string):Promise<(string|null)[]>{
 return p.evaluate(prefix=>[1,2,3].flatMap(slot=>['','-backup'].map(suffix=>localStorage.getItem(prefix+slot+suffix))),prefix);
}
async function pair(p:Page,prefix=identified,slot=1):Promise<Pair>{const a=await physical(p,prefix);return {raw:a[2*(slot-1)],backup:a[2*(slot-1)+1]};}
async function read(p:Page){
 const bytes=await pair(p);const a=parseIdentityEnvelope(bytes.raw,'ordinary');
 if(a.kind!=='identified')throw Error('Missing qualified active primary');
 const session=readIdentifiedClochesSession(bytes.raw!);
 if(!session)throw Error('Active primary not natively readable');
 return {bytes,identity:a.identity,world:session.world};
}
async function openActive(p:Page,mobile:boolean){
 await p.goto('/');
 await expect(p.locator('#intro')).toBeVisible();
 const button=p.locator('#switch-carnet-mode');
 await expect(button).toHaveText('Aventures indépendantes');
 await tap(button,mobile);await p.waitForURL(u=>u.searchParams.getAll('carnets').length===1&&u.searchParams.get('carnets')==='independants');
 await expect(button).toHaveText('Jouer les anciens carnets');
}
async function initClock(p:Page){
 const start=new Date('2026-12-31T12:00:00Z');
 await p.clock.install({time:start});await p.clock.pauseAt(new Date(start.getTime()+1000));
}
async function hudReady(p:Page){
 await expect(p.locator('#intro')).toBeHidden({timeout:60_000});
 await p.clock.runFor(250);
 await waitRefugeReady(p,true);
 if(await p.locator('#pause-panel').isVisible()){await p.clock.runFor(120);await expect(p.locator('#resume')).toBeEnabled();await tap(p.locator('#resume'),await p.evaluate(()=>navigator.maxTouchPoints>0));}
 await expect(p.locator('#pause-panel')).toBeHidden();
 await expect(p.locator('#scene')).toHaveAttribute('data-j6-actor',/.+/);
}
async function paused(p:Page,mobile:boolean){
 await tap(p.locator('#pause'),mobile);await expect(p.locator('#pause-panel')).toBeVisible();
 await expect(p.locator('#save')).toBeEnabled();
 // Pause itself has a genuine synchronous native save; read the actual pair.
 return read(p);
}
async function resumed(p:Page,mobile:boolean){await expect(p.locator('#resume')).toBeEnabled();await tap(p.locator('#resume'),mobile);await expect(p.locator('#pause-panel')).toBeHidden();}
async function actor(p:Page):Promise<W.P>{
 const raw=await p.locator('#scene').getAttribute('data-j6-actor');
 if(!raw)throw Error('Actual rendered native actor unavailable');
 const a=JSON.parse(raw);expect(Number.isFinite(a.x)&&Number.isFinite(a.z)).toBe(true);
 return {x:a.x,z:a.z};
}
async function mover(p:Page,ctx:BrowserContext,mobile:boolean){
 const cdp=mobile?await ctx.newCDPSession(p):null;
 const pulse=async(dx:number,dz:number,ms:number)=>{
  if(cdp){
   const b=await p.locator('#joystick').boundingBox();if(!b)throw Error('Real joystick not visible');
   const point={x:b.x+b.width/2+dx*Math.max(22,Math.min(b.width,b.height)*.34)*.9,y:b.y+b.height/2+dz*Math.max(22,Math.min(b.width,b.height)*.34)*.9,id:1};
   expect(await p.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('#joystick'),point)).toBe(true);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
   try{const knob=await p.locator('#knob').evaluate(el=>({x:new DOMMatrixReadOnly(getComputedStyle(el).transform).m41,z:new DOMMatrixReadOnly(getComputedStyle(el).transform).m42}));expect(Math.hypot(knob.x,knob.z)).toBeGreaterThan(10);await holdNativeTouch(()=>waitInPlace(p,ms));}
   finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  }else{
   const a=Math.round(Math.atan2(dx,-dz)/(Math.PI/4))*Math.PI/4,x=Math.sin(a),z=-Math.cos(a);
   const keys=[...(Math.abs(x)>.3?[x>0?'d':'a']:[]),...(Math.abs(z)>.3?[z>0?'s':'w']:[])];
   for(const k of keys)await p.keyboard.down(k);
   try{await waitInPlace(p,ms);}finally{for(const k of keys)await p.keyboard.up(k);}
  }
  await p.clock.runFor(32);
 };
 return {pulse,close:async()=>{if(cdp)await cdp.detach();}};
}
async function walkToResource(p:Page,m:Awaited<ReturnType<typeof mover>>,state:W.State,resource:string){
 const goal=state.nodes.find(n=>n.id===resource)!;expect(goal.left).toBeGreaterThan(0);
 let stuck=0,shift=0,side=1;
 for(let i=0;i<36;i++){
  const at=await actor(p),gap=W.dist(at,goal);
  // This is a read-only native oracle over the real rendered position; no
  // position, clock, stock or any other state is injected into the game.
  const observed={...state,player:{...state.player,...at}};
  if(gap<=2.25&&W.reach(observed)?.id===resource)return;
  if(stuck>=2){shift=side*Math.min(1.42,Math.abs(shift)+.48);side=-side;}
  else shift*=.55;
  const a=shift+Math.atan2(goal.x-at.x,goal.z-at.z);
  await m.pulse(Math.sin(a),Math.cos(a),Math.max(120,Math.min(450,Math.round((gap-1.6)/4.3*1000))));
  const after=await actor(p);stuck=W.dist(after,goal)<gap-.09?Math.max(0,stuck-1):stuck+1;
 }
 throw Error('Real input could not approach '+resource+': '+JSON.stringify(await actor(p)));
}
async function gatherAt(p:Page,m:Awaited<ReturnType<typeof mover>>,mobile:boolean,resource:string,count:number){
 const before=(await read(p)).world;await walkToResource(p,m,before,resource);
 const check=await paused(p,mobile);expect(W.reach(check.world)?.id).toBe(resource);expect(W.footInteraction(check.world).kind).toBe('gather');await resumed(p,mobile);
 for(let i=0;i<count;i++){
  const prior=(await read(p)).world,oracle=W.restore(W.serialize(prior))!;
  expect(W.reach(oracle)?.id).toBe(resource);expect(W.gather(oracle).ok).toBe(true);
  await expect(p.locator('#gather')).toBeEnabled();await tap(p.locator('#gather'),mobile);await p.clock.runFor(100);
  await expect.poll(async()=> (await read(p)).world.bag).toEqual(oracle.bag);
  const actual=(await read(p)).world;expect(actual.nodes.find(n=>n.id===resource)?.left).toBe(oracle.nodes.find(n=>n.id===resource)?.left);
 }
}
async function project(p:Page,s:W.State,q:W.P){
 const b=(await p.locator('#scene').boundingBox())!,ratio=b.width/b.height,pitch=.96,y=Math.max(20.7,Math.min(28.7,23.9+(1-ratio)*7.4))*.84*.93*.5,lift=b.width<590&&b.height>b.width?.29*y:0;
 const cam=new OrthographicCamera(-y*ratio,y*ratio,y-lift,-y-lift,.18,176),focus=new Vector3(s.player.x,W.walkingHeight(s,s.player.x,s.player.z)+.39,s.player.z);
 cam.position.set(focus.x,focus.y+Math.sin(pitch)*62,focus.z+Math.cos(pitch)*62);cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const pt=new Vector3(q.x,W.constructionGround(s,q.x,q.z),q.z).project(cam);return {x:b.x+(pt.x+1)*b.width/2,y:b.y+(1-pt.y)*b.height/2};
}
async function placeWall(p:Page,mobile:boolean){
 const before=(await paused(p,mobile)).world;await resumed(p,mobile);
 expect(before.bag.bois).toBeGreaterThanOrEqual(3);expect(before.bag.fibre).toBeGreaterThanOrEqual(1);
 await tap(p.locator('#build'),mobile);await expect(p.locator('#build-panel')).toBeVisible();
 const wall=p.locator('[data-build="mur"]');if(!await wall.isVisible())await tap(p.locator('#change-build-plan'),mobile);await wall.scrollIntoViewIfNeeded();await tap(wall,mobile);
 // Free placement makes the final native x/z and angle predictable. The
 // actual aim still goes through the canvas and the normal 3D preview.
 const snap=p.locator('#snap');await expect(snap).toHaveText('Lié');await tap(snap,mobile);await p.clock.runFor(120);await expect(snap).toHaveText('Libre');
 await expect.poll(async()=>{await p.clock.runFor(40);return p.locator('#scene').getAttribute('data-mur-preview');},{timeout:20000}).toBe('blender');
 let aimed=false;
 for(const radius of [3,4,5]){for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2,Math.PI/4,-Math.PI/4,3*Math.PI/4,-3*Math.PI/4]){
  const q={x:Math.round(before.player.x+Math.sin(a)*radius),z:Math.round(before.player.z+Math.cos(a)*radius)};
  if(!W.canPlace(before,'mur',q,0).ok)continue;const at=await project(p,before,q);
  if(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,at)!=='scene')continue;
  if(mobile)await p.touchscreen.tap(at.x,at.y);else await p.mouse.move(at.x,at.y);
  await p.clock.runFor(120);if(await p.locator('#place').isEnabled()){aimed=true;break;}
 }if(aimed)break;}
 expect(aimed,'native valid and actually rendered free wall pose').toBe(true);
 expect((await read(p)).world.serial).toBe(before.serial);
 await tap(p.locator('#place'),mobile);await p.clock.runFor(120);await expect.poll(async()=> (await read(p)).world.serial).toBe(before.serial+1);
 const after=(await read(p)).world,b=after.buildings.at(-1)!;
 expect(b.kind).toBe('mur');expect(W.canPlace(before,'mur',b,b.a).ok).toBe(true);
 expect(after.bag).toEqual({...before.bag,bois:before.bag.bois-3,fibre:before.bag.fibre-1});
 expect(after.buildings.length).toBe(before.buildings.length+1);
 return after;
}
for(const {mobile,width,height} of [{mobile:false,width:1280,height:720},{mobile:true,width:844,height:390}]){
 test('production opt-in fresh, real survival/pay/save and identity resume '+(mobile?'mobile':'PC'),async({browser},info)=>{
  test.setTimeout(300_000);
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'}),p=await ctx.newPage();const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  let m:Awaited<ReturnType<typeof mover>>|undefined;
  try{
   await initClock(p);await openActive(p,mobile);
   expect(await physical(p,historical)).toEqual(Array(6).fill(null));expect(await physical(p,identified)).toEqual(Array(6).fill(null));
   await p.locator('#seed').fill('42');await tap(p.locator('#start'),mobile);await hudReady(p);
   const initial=await read(p);expect(initial.world.seed).toBe(42);expect(initial.identity.parent).toBeNull();expect(initial.world.bag).toEqual({bois:0,pierre:0,fibre:0,baies:0});expect(initial.world.buildings).toEqual([]);
   m=await mover(p,ctx,mobile);
   await gatherAt(p,m,mobile,'start-0',4);await gatherAt(p,m,mobile,'start-3',2);await gatherAt(p,m,mobile,'start-6',2);
   const materials=(await read(p)).world;expect(materials.bag).toEqual({bois:4,pierre:2,fibre:2,baies:0});expect(materials.axe).toBe(false);expect(W.dist(materials.player,initial.world.player)).toBeGreaterThan(2);
   await tap(p.locator('#craft'),mobile);await expect(p.locator('#workshop')).toBeVisible();await tap(p.locator('[data-recipe="axe"]'),mobile);await expect.poll(async()=> (await read(p)).world.axe).toBe(true);await tap(p.locator('#close-book'),mobile);await p.clock.runFor(100);
   expect((await read(p)).world.bag).toEqual({bois:2,pierre:0,fibre:1,baies:0});
   await gatherAt(p,m,mobile,'start-1',1);expect((await read(p)).world.bag.bois).toBeGreaterThanOrEqual(3);
   const built=await placeWall(p,mobile);expect(built.died).toBe(0);
   await paused(p,mobile);await tap(p.locator('#save'),mobile);await expect(p.locator('#notice')).toContainText('enregistrée');
   const saved=await read(p);expect(saved.identity).toEqual(initial.identity);expect(saved.world.buildings).toEqual(built.buildings);expect(saved.world.bag).toEqual(built.bag);
   expect(parseIdentityEnvelope(saved.bytes.backup,'ordinary')).toMatchObject({kind:'identified',identity:initial.identity});
   await tap(p.locator('#return-title'),mobile);await expect(p.locator('#intro')).toBeVisible({timeout:60000});
   await expect.poll(()=>p.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).length)).toBe(0);
   const beforeReload=await read(p);await p.reload();await expect(p.locator('#switch-carnet-mode')).toHaveText('Jouer les anciens carnets');await expect(p.locator('#continue')).toContainText('Reprendre au Rivage');await tap(p.locator('#continue'),mobile);await hudReady(p);
   const resumedState=await paused(p,mobile);expect(resumedState.identity).toEqual(initial.identity);expect(resumedState.world.buildings).toEqual(beforeReload.world.buildings);expect(resumedState.world.bag).toEqual(beforeReload.world.bag);expect(resumedState.world.axe).toBe(true);expect(resumedState.world.player.x).toBeCloseTo(beforeReload.world.player.x,5);expect(resumedState.world.player.z).toBeCloseTo(beforeReload.world.player.z,5);
   expect(await physical(p,historical)).toEqual(Array(6).fill(null));expect((await physical(p,identified)).slice(2)).toEqual(Array(4).fill(null));expect(errors).toEqual([]);
   await p.screenshot({path:info.outputPath('opt-in-fresh-real-payment.png')});
  }finally{if(m)await m.close().catch(()=>{});await ctx.close();}
 });
}

test('production opt-in: real legacy tab advances after copy preview; stale exact source refused',async({browser})=>{
 test.setTimeout(180_000);const ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),legacy=await ctx.newPage(),active=await ctx.newPage();const errors:string[]=[];for(const p of [legacy,active])p.on('pageerror',e=>errors.push(e.message));
 try{
  await initClock(legacy);await legacy.goto('/');await expect(legacy.locator('#switch-carnet-mode')).toHaveText('Aventures indépendantes');
  await legacy.locator('#seed').fill('42');await legacy.locator('#start').click();await hudReady(legacy);
  await legacy.locator('#pause').click();await expect(legacy.locator('#pause-panel')).toBeVisible();await legacy.locator('#save').click();
  const source=await pair(legacy,historical);expect(W.restore(source.raw!)).not.toBeNull();expect(await physical(legacy,identified)).toEqual(Array(6).fill(null));
  await initClock(active);await openActive(active,false);await active.locator('#manage-saves').click();
  const original=active.locator('[data-namespace="legacy"][data-slot="1"]');await expect(original).toContainText('Original historique en lecture seule');
  await original.getByRole('button',{name:'Copier la version principale',exact:true}).click();
  const target=active.getByRole('button',{name:'Créer la copie dans le carnet 1',exact:true});await expect(target).toBeEnabled();
  expect(await physical(active,identified)).toEqual(Array(6).fill(null));
  // Real separate historical tab write, not a localStorage test setter.
  await legacy.bringToFront();await legacy.locator('#resume').click();await legacy.keyboard.down('d');try{await legacy.clock.runFor(500);}finally{await legacy.keyboard.up('d');}
  await legacy.locator('#pause').click();await legacy.locator('#save').click();
  const changed=await pair(legacy,historical);expect(changed.raw).not.toBe(source.raw);expect(W.restore(changed.raw!)!.player.x).toBeGreaterThan(W.restore(source.raw!)!.player.x+.2);
  await active.bringToFront();
  // Storage-event refresh may have already cancelled the preview. If it has
  // not, submit the genuine captured target and demand exact stale refusal.
  if(await target.isVisible())await target.click().catch(async e=>{if(await target.isVisible())throw e;});
  await expect(active.locator('#carnet-message')).toContainText(/changé|Vérifie|refus/i);
  await expect(target).toHaveCount(0);
  expect(await physical(active,identified)).toEqual(Array(6).fill(null));expect(await pair(active,historical)).toEqual(changed);
  // A new explicit preview from current source succeeds and proves bytes.
  await expect(original.getByRole('button',{name:'Copier la version principale',exact:true})).toBeEnabled();
  await original.getByRole('button',{name:'Copier la version principale',exact:true}).click();await expect(target).toBeEnabled();await target.click();
  await expect(active.locator('#carnet-message')).toContainText('Copie indépendante enregistrée',{timeout:60000});
  const result=await read(active);expect(result.identity.parent?.relation).toBe('copy');expect(result.identity.parent?.adventureId).toBeNull();expect(result.identity.parent?.evidence).toEqual(await proofOfOrdinary(changed,'primary'));expect(result.world.player.x).toBeCloseTo(W.restore(changed.raw!)!.player.x,8);
  expect(await pair(active,historical)).toEqual(changed);expect(errors).toEqual([]);
 }finally{await ctx.close();}
});

for(const q of ['?carnets=inconnu','?carnets=independants&carnets=independants','?carnets=historiques&carnets=independants','?carnets=historiques']){
 test('production opt-in requires exact unique value '+q,async({page})=>{
  await page.goto('/'+q);await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#switch-carnet-mode')).toHaveText('Aventures indépendantes');
  await page.locator('#manage-saves').click();await expect(page.locator('#carnet-list section')).toHaveCount(3);await expect(page.locator('#carnet-list')).toContainText('Carnet 1 · Libre');await expect(page.locator('#carnet-list')).not.toHaveAttribute('data-identified-carnets','true');
  expect(await physical(page,identified)).toEqual(Array(6).fill(null));expect(await physical(page,historical)).toEqual(Array(6).fill(null));
 });
}

for(const viewport of [{width:320,height:480},{width:640,height:360}]){
 test('production title old and opt-in controls remain reachable '+viewport.width,async({browser},info)=>{
  test.setTimeout(120000);
  const c=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage(),raw=W.serialize(W.newWorld(42));
  try{
   await p.addInitScript(({key,raw})=>{if(localStorage.getItem(key)===null){localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',raw);}}, {key:historical+'1',raw});
   await p.goto('/?v=title-check');await expect(p.locator('#intro')).toBeVisible();
   const old=await physical(p,historical);expect(old.slice(0,2)).toEqual([raw,raw]);
   const resume=p.locator('#continue'),choose=p.locator('#switch-carnet-mode');
   const reachable=async(l:Locator)=>{
    await l.scrollIntoViewIfNeeded();
    await expect.poll(()=>l.evaluate(el=>new Promise(resolve=>{const observer=new IntersectionObserver(([entry])=>{observer.disconnect();const r=el.getBoundingClientRect();resolve({ratio:entry.intersectionRatio,width:r.width>=44,height:r.height>=44,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});},{threshold:[0,1]});observer.observe(el);}))).toEqual({ratio:1,width:true,height:true,hit:true});
   };
   await expect(resume).toBeEnabled({timeout:45000});await reachable(resume);await expect(choose).toHaveText('Aventures indépendantes');await reachable(choose);await p.screenshot({path:info.outputPath('historical-title-'+viewport.width+'.png')});
   await choose.tap();await p.waitForURL(u=>u.searchParams.get('carnets')==='independants');await expect(choose).toHaveText('Jouer les anciens carnets');await reachable(choose);
   expect(new URL(p.url()).searchParams.get('v')).toBe('title-check');expect(await physical(p,historical)).toEqual(old);expect(await physical(p,identified)).toEqual(Array(6).fill(null));await p.screenshot({path:info.outputPath('independent-title-'+viewport.width+'.png')});
   await choose.tap();await p.waitForURL(u=>u.searchParams.get('carnets')==='historiques');await expect(choose).toHaveText('Aventures indépendantes');expect(await physical(p,historical)).toEqual(old);expect(await physical(p,identified)).toEqual(Array(6).fill(null));
  }finally{await c.close();}
 });
}

test('production opt-in browser back and forward retire live owner then resume exact independently saved adventure',async({browser},info)=>{
 test.setTimeout(180000);const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 const locks=()=>p.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name).sort());
 try{
  await initClock(p);await openActive(p,true);await p.locator('#seed').fill('42');await p.locator('#start').tap();await hudReady(p);
  const old=await physical(p,historical);expect(old).toEqual(Array(6).fill(null));
  const saved=await paused(p,true);await p.locator('#save').tap();await expect(p.locator('#notice')).toContainText('enregistrée');const before=await read(p);
  expect(before.identity).toEqual(saved.identity);expect(await locks()).toEqual(['duskvarn-identity:adventure:'+before.identity.adventureId,'duskvarn-identity:slot:1']);
  // Browser history itself, not a game-navigation or DOM mock. Save has been
  // explicitly acknowledged prior to leaving; stale mounted owners may not
  // be resurrected on BFCache restore.
  await p.goBack();await expect(p.locator('#intro')).toBeVisible({timeout:60000});await expect(p.locator('#switch-carnet-mode')).toHaveText('Aventures indépendantes');expect(new URL(p.url()).searchParams.has('carnets')).toBe(false);
  await expect.poll(locks,{timeout:30000}).toEqual([]);expect(await pair(p)).toEqual(before.bytes);expect(await physical(p,historical)).toEqual(old);
  await p.goForward();await expect(p.locator('#intro')).toBeVisible({timeout:60000});await expect(p.locator('#switch-carnet-mode')).toHaveText('Jouer les anciens carnets');expect(new URL(p.url()).searchParams.get('carnets')).toBe('independants');
  await expect(p.locator('#continue')).toContainText('Reprendre au Rivage',{timeout:45000});expect(await locks()).toEqual([]);expect(await pair(p)).toEqual(before.bytes);
  await p.locator('#continue').tap();await hudReady(p);const after=await paused(p,true);expect(after.identity).toEqual(before.identity);expect(after.world.seed).toBe(before.world.seed);expect(after.world.bag).toEqual(before.world.bag);expect(after.world.buildings).toEqual(before.world.buildings);expect(await physical(p,historical)).toEqual(old);expect(await locks()).toEqual(['duskvarn-identity:adventure:'+before.identity.adventureId,'duskvarn-identity:slot:1']);expect(errors).toEqual([]);
  await p.screenshot({path:info.outputPath('back-forward-owner-preserved.png')});
 }finally{await c.close();}
});
