import {expect,test,type Page,type Locator,type BrowserContext} from '@playwright/test';
import {newWorld,stock,discover,placeJ2Kit,attachJ2Ramp,serialize,restore,constructionGround,previewJ3Extension,type State} from '../src/world.ts';
import {worldPoint,J2} from '../src/construction-elevation.ts';
import {PLAYER_CLEARANCE} from '../src/solides.ts';
import {j3PreviewKey,j3MountKey} from '../src/construction-j3-render.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {waitRefugeReady} from './refuge-ready.ts';
const key='duskvarn-v1-1',pose={x:-18.5,z:7.5,a:0},asset=/\/assets\/construction-j3-terrasse-[^?]+\.glb(?:\?.*)?$/;
function camp(stocked=true){
 const s=newWorld(42);s.atelier={...stock(s),bench2:true,planche:20,corde:20};s.bag={bois:100,pierre:100,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65));discover(s);expect(placeJ2Kit(s,pose).ok).toBe(true);expect(attachJ2Ramp(s,s.j2!.kits[0].id).ok).toBe(true);
 Object.assign(s.player,worldPoint(pose,1.35,.75));discover(s);if(!stocked)s.atelier.planche=0;return s;
}
async function boot(p:Page,s:State,touch=false){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await p.goto('/');const go=p.locator('#continue');if(touch)await go.tap();else await go.click();await waitRefugeReady(p);
 await expect(p.locator('#scene')).toHaveAttribute('data-j2-rendus','4|1|1',{timeout:30000});
}
const read=async(p:Page)=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
async function openExtend(p:Page,activate:(l:Locator)=>Promise<void>){
 await activate(p.locator('#build'));await expect(p.locator('#build-j2-extension')).toBeVisible();
 await activate(p.locator('#build-j2-extension'));await expect(p.locator('#build-placement-status')).toContainText('7 bois, 3 pierres, 2 planches, 1 corde');
 await expect(p.locator('#rotate')).toBeHidden();await expect(p.locator('#snap')).toBeHidden();
}
async function ready(p:Page,s:State){
 const native=previewJ3Extension(s,s.j2!.kits[0].id);expect(native.ok).toBe(true);
 const scene=p.locator('#scene');await expect(scene).toHaveAttribute('data-j3-model','blender',{timeout:30000});
 await expect(scene).toHaveAttribute('data-j3-preview','valide',{timeout:30000});
 await expect(scene).toHaveAttribute('data-j3-preview-key',j3PreviewKey(s,s.j2!.kits[0].id,native.platform!)!);
 const measured=()=>p.evaluate(()=>{const rect=(id:string)=>{const b=document.getElementById(id)!.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};};const canvas=document.getElementById('scene')!,notice=document.getElementById('notice')!;return {ghost:JSON.parse(canvas.dataset.j3PreviewBounds??'null'),frame:canvas.dataset.j3PreviewFrame,hud:rect('hud'),panel:rect('build-panel'),status:rect('build-placement-status'),text:document.getElementById('build-placement-status')?.textContent,notice:notice.hidden?null:rect('notice'),place:rect('place'),next:rect('j2-next')};});
 try{await expect(scene).toHaveAttribute('data-j3-preview-frame','visible',{timeout:30000});}catch(e){console.log('J3_FRAME_FAILURE',JSON.stringify(await measured()));throw e;}console.log('J3_FRAME_VISIBLE',JSON.stringify(await measured()));await expect(p.locator('#place')).toBeEnabled();
}
async function navigation(p:Page,c:BrowserContext,touch:boolean){
 const session=touch?await c.newCDPSession(p):null;
 const drive=async(x:number,z:number,until:()=>Promise<void>)=>{
  if(!touch){const k=x<0?'a':x>0?'d':z<0?'w':'s';await p.keyboard.down(k);try{await until();}finally{await p.keyboard.up(k);}return;}
  const b=(await p.locator('#joystick').boundingBox())!,org={x:b.x+b.width/2,y:b.y+b.height/2},r=Math.max(22,Math.min(b.width,b.height)*.34);
  await session!.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[org]});await session!.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:org.x+r*x,y:org.y+r*z}]});
  try{await holdNativeTouch(until);}finally{await session!.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 };
 // Actual input and observed persisted player coordinates, never modify live state.
 const rel=async()=>{const s=await read(p);return {x:s.player.x-pose.x,z:s.player.z-pose.z};};
 // The prior live poll kept the input down during the costly save/read
 // transport. On SwiftShader that added ~1 m after observing the threshold,
 // causing an actual 18-cycle oscillation. Release first, then read.
 let keyGain=4.7/1000,touchGain=4.7*.18;
 const clamp=(value:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,value));
 // Use the existing final post-release tolerance throughout: a valid
 // released position must not trigger another minimum keyboard tick.
 const arrivalTolerance=.22;
 const axis=async(k:'x'|'z',target:number)=>{
  // Before lateral alignment, keep the full player radius south of the ramp toe.
  const toeApproach=k==='z'&&target===-2.75;
  const arrived=(v:number)=>Math.abs(v-target)<arrivalTolerance&&(!toeApproach||v<=J2.toe-PLAYER_CLEARANCE);
  // The released keyboard position was just read from the real save.
  // Within this axis only, avoid an identical second save before the next pulse.
  let lastReleased:number|undefined;
  for(let n=0;n<40;n++){
   const now=(!touch&&lastReleased!==undefined)?lastReleased:(await rel())[k],d=target-now;if(arrived(now))return;
   const sign=Math.sign(d),x=k==='x'?sign:0,z=k==='z'?sign:0;
   const wanted=Math.min(.50,Math.max(.075,Math.abs(d)*.70));
   let input:number;
   if(touch){
    // The real joystick remaps its .125 dead-zone; small genuine analog
    // pulses remain controllable despite the >=180ms native hold.
    const amplitude=clamp(wanted/touchGain,.10,1);
    input=.125+.875*amplitude;
    await drive(x*input,z*input,()=>p.waitForTimeout(100));
    const after=(await rel())[k],moved=sign*(after-now);
    if(moved>.02)touchGain=clamp(.45*touchGain+.55*moved/amplitude,.18,3);
    else if(moved>=0)touchGain=clamp(touchGain*.70,.18,3);
    console.log('J3 pulse tactile',k,{target,now,input,after});
    if(arrived(after))return;
   }else{
    // A single native press RPC supplies both keydown and keyup. No DOM
    // or save read occurs while the key is held, and the pulse is bounded.
    input=Math.round(clamp(wanted/keyGain,16,100));
    const key=x<0?'a':x>0?'d':z<0?'w':'s';await p.keyboard.press(key,{delay:input});
    const after=(await rel())[k],moved=sign*(after-now);
    lastReleased=after;
    if(moved>.02)keyGain=clamp(.45*keyGain+.55*moved/input,.0007,.04);
    else if(moved>=0)keyGain=clamp(keyGain*.70,.0007,.04);
    console.log('J3 pulse clavier',k,{target,now,input,after});
    if(arrived(after))return;
   }
  }
  const released=(await rel())[k];
  expect(Math.abs(released-target),'distance après libération des vrais inputs').toBeLessThan(arrivalTolerance);
  if(toeApproach)expect(released,'accès latéral hors collision du nez de rampe').toBeLessThanOrEqual(J2.toe-PLAYER_CLEARANCE);
 };
 return {drive,axis,rel};
}
for(const [width,height,touch] of [[1280,720,false],[320,480,true],[844,390,true]] as const)test('J3 actual UI extension paid, true seam ascent/reload and removal '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(180000);const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),s=camp(),scene=page.locator('#scene'),activate=(l:Locator)=>touch?l.tap():l.click();
  await boot(page,s,touch);await openExtend(page,activate);await ready(page,s);
  const measured=await page.evaluate(()=>{const rect=(id:string)=>{const b=document.getElementById(id)!.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,height:b.height,width:b.width};};const ghost=JSON.parse(document.getElementById('scene')!.dataset.j3PreviewBounds!);return {ghost,hud:rect('hud'),panel:rect('build-panel'),place:rect('place'),next:rect('j2-next'),toggle:rect('change-build-plan'),exposed:document.elementFromPoint((ghost.left+ghost.right)/2,(ghost.top+ghost.bottom)/2)?.id==='scene'};});
  expect(measured.exposed).toBe(true);expect(measured.place.height).toBeGreaterThanOrEqual(44);expect(measured.next.height).toBeGreaterThanOrEqual(44);
  if(touch){await expect(page.locator('#build-catalogue')).toBeHidden();expect(measured.toggle.height).toBeGreaterThanOrEqual(44);}
  if(width===320){expect(measured.ghost.top).toBeGreaterThanOrEqual(measured.hud.bottom+4);expect(measured.ghost.bottom).toBeLessThanOrEqual(measured.panel.top-4);}
  await page.screenshot({path:info.outputPath('j3-ghost-real.png')});
  const originalPreview=await scene.getAttribute('data-j3-preview-poses');
  if(touch){
   await activate(page.locator('#change-build-plan'));await expect(page.locator('#build-catalogue')).toBeVisible();await expect(scene).not.toHaveAttribute('data-j3-preview-key',/.+/);await expect(page.locator('#place')).toBeDisabled();
   await activate(page.locator('#change-build-plan'));await ready(page,s);expect(await scene.getAttribute('data-j3-preview-poses')).toBe(originalPreview);
  }
  await activate(page.locator('#cancel-build'));await expect(scene).not.toHaveAttribute('data-j3-preview-key',/.+/);await expect(scene).toHaveAttribute('data-j2-rendus','4|1|1');
  let exact=await read(page);expect(exact.j2).toEqual(s.j2);expect(exact.bag).toEqual(s.bag);expect(exact.atelier).toEqual(s.atelier);
  await openExtend(page,activate);await ready(page,s);const preview=JSON.parse((await scene.getAttribute('data-j3-preview-poses'))!);await activate(page.locator('#place'));
  await expect(scene).toHaveAttribute('data-j3-rendus','8|2|1');const paid=await read(page);
  expect(JSON.parse((await scene.getAttribute('data-j3-poses'))!)[0].parts).toEqual(preview);
  expect(paid.j2!.kits[0].extension).toEqual({id:'pose-2'});expect(paid.bag).toMatchObject({bois:83,pierre:94});expect(paid.atelier).toMatchObject({corde:17,planche:16});
  await expect(scene).toHaveAttribute('data-j3-mounted',j3MountKey(paid));
  const nav=await navigation(page,context,touch);await nav.axis('z',-2.75);await nav.axis('x',0);
  await nav.drive(0,1,async()=>{await expect(scene).toHaveAttribute('data-j2-actor',/"part":"ramp"/,{timeout:14000});await expect(scene).toHaveAttribute('data-j2-actor',/"part":"deck"/,{timeout:14000});await expect(scene).toHaveAttribute('data-j2-actor',/"part":"extension"/,{timeout:14000});});
  const elevated=await read(page);expect(elevated.j2?.on).toEqual({id:'pose-1',part:'extension'});
  expect(JSON.parse((await scene.getAttribute('data-j2-actor'))!).y).toBeCloseTo(constructionGround(s,pose.x,pose.z)+J2.rise,6);
  await page.screenshot({path:info.outputPath('j3-actor-high-real.png')});
  await page.reload();await activate(page.locator('#continue'));await expect(scene).toHaveAttribute('data-j3-rendus','8|2|1');await expect(scene).toHaveAttribute('data-j2-actor',/"part":"extension"/);
  const resume=page.locator('#resume');if(await resume.isVisible()){await expect(resume).toBeEnabled();await activate(resume);}
  await activate(page.locator('#craft'));await activate(page.getByRole('button',{name:'Camp',exact:true}));const card=page.locator('.camp-card').filter({hasText:'Palier n° 1'});
  await activate(card.locator('summary'));await expect(card.locator('[data-remove-j3]')).toBeDisabled();await expect(card.getByRole('button',{name:/Démonter la rampe/})).toBeDisabled();await expect(card).toContainText('Redescends avant le démontage.');
  await activate(page.locator('#close-book'));
  await nav.drive(0,-1,async()=>{await expect(scene).toHaveAttribute('data-j2-actor',/"part":"deck"/,{timeout:14000});await expect(scene).toHaveAttribute('data-j2-actor',/"part":"ramp"/,{timeout:14000});await expect.poll(()=>scene.getAttribute('data-j2-actor'),{timeout:14000}).toBeNull();});
  await nav.axis('z',-2.75);await nav.axis('x',1.35);await nav.axis('z',.75);
  await activate(page.locator('#craft'));await activate(page.getByRole('button',{name:'Camp',exact:true}));await activate(card.locator('summary'));
  await expect(card.getByRole('button',{name:/Démonter la rampe/})).toBeDisabled();
  await activate(card.locator('[data-remove-j3]'));await activate(card.locator('[data-remove-j3]'));
  await expect(scene).toHaveAttribute('data-j2-rendus','4|1|1');await expect(scene).not.toHaveAttribute('data-j3-rendus',/.+/);
  exact=await read(page);expect(exact.j2!.kits[0].extension).toBeUndefined();expect(exact.bag).toEqual(s.bag);expect(exact.atelier).toEqual(s.atelier);
  await page.screenshot({path:info.outputPath('j3-refunded-closed.png')});
 }finally{await context.close();}
});
test('J3 first purchase true GLB abort refuses debit and preserves closed rail; distinct retry exact purchase',async({page},info)=>{
 test.setTimeout(100000);const s=camp(),urls:string[]=[];let fail=true;await page.route(asset,r=>{urls.push(r.request().url());return fail?r.abort():r.continue();});await boot(page,s);
 const activate=(l:Locator)=>l.click(),scene=page.locator('#scene');await openExtend(page,activate);
 await expect(scene).toHaveAttribute('data-j3-model','indisponible');await expect(page.locator('#place')).toBeDisabled();await page.keyboard.press('e');
 const exact=await read(page);expect(exact.j2).toEqual(s.j2);expect(exact.bag).toEqual(s.bag);expect(exact.atelier).toEqual(s.atelier);
 await expect(scene).toHaveAttribute('data-j2-rendus','4|1|1');await expect(scene).not.toHaveAttribute('data-j3-preview-key',/.+/);await page.screenshot({path:info.outputPath('j3-first-failure.png')});
 await page.locator('#cancel-build').click();await page.locator('#pause').click();fail=false;await page.locator('#retry-models').click();
 await expect(scene).toHaveAttribute('data-j3-model','blender');expect(urls.some(u=>new URL(u).searchParams.get('retry')==='2')).toBe(true);
 await page.locator('#resume').click();await openExtend(page,activate);await ready(page,s);await activate(page.locator('#place'));
 await expect(scene).toHaveAttribute('data-j3-rendus','8|2|1');expect((await read(page)).bag.bois).toBe(83);
});
test('J3 keyboard real plan selection and native stock refusal, Escape restores old parent, no debit',async({page})=>{
 const s=camp(false);await boot(page,s);await page.locator('#build').click();const ext=page.locator('#build-j2-extension');
 await ext.focus();await ext.press('Space');await expect(ext).toHaveAttribute('aria-pressed','true');await expect(page.locator('#scene')).toHaveAttribute('data-j3-model','blender',{timeout:30000});await expect(page.locator('#build-placement-status')).toContainText('matériaux');
 await expect(page.locator('#place')).toBeDisabled();await page.keyboard.press('Escape');await expect(page.locator('#build-panel')).toBeHidden();await expect(page.locator('#scene')).not.toHaveAttribute('data-j3-preview-key',/.+/);
 const exact=await read(page);expect(exact.j2).toEqual(s.j2);expect(exact.bag).toEqual(s.bag);expect(exact.atelier).toEqual(s.atelier);
 await page.locator('#build').click();await page.locator('[data-build=casier]').click();await expect(page.locator('#floor-placement')).toBeVisible();await page.locator('[data-build=mur]').click();await expect(page.locator('#snap')).toBeVisible();await page.keyboard.press('Escape');
});
