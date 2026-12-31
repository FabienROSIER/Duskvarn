import {expect,test,type Locator} from '@playwright/test';
import {newWorld,stock,discover,serialize,restore,placeJ2Kit,attachJ2Ramp,constructionGround,dist,costText,costs} from '../src/world.ts';
import {worldPoint} from '../src/construction-elevation.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
const key='duskvarn-v1-1',pose={x:-25,z:18,a:Math.PI};
function camp(){
 const s=newWorld(233);s.atelier={...stock(s),bench2:true,corde:10,planche:10};s.bag={bois:50,pierre:50,fibre:20,baies:0};
 Object.assign(s.player,worldPoint(pose,0,-2.65),{a:Math.PI});discover(s);return s;
}
for(const [width,height,touch] of [[1280,720,false],[320,480,true],[844,390,true]] as const)test('J2 actual 060 placement, linked ramp, ascent and reload '+width+'×'+height,async({browser},info)=>{
 // GitHub SwiftShader desktop traces exhausted 120s during the final deck confirmation
 // (30 completed native clicks alone took >76s). Keep the existing individual action and assertion
 // deadlines; allow the full desktop lifecycle enough time for its refund assertions.
 test.setTimeout(touch?120000:180000);
 const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),input=await context.newCDPSession(page),s=camp(),canvas=page.locator('#scene'),errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  const activate=(l:Locator)=>touch?l.tap({timeout:10000}):l.click({timeout:10000});
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
  await page.goto('/');await activate(page.locator('#continue'));
  await expect(canvas).toHaveAttribute('data-hero','blender',{timeout:30000});
  const read=async()=>restore(await page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
  async function kitMode(){
    await activate(page.locator('#build'));
    if(width===320){await page.locator('#build-family-jump').selectOption('structure');const first=page.locator('#build-deck');await expect(first).toBeInViewport({ratio:1});expect(await first.evaluate(el=>{const r=el.getBoundingClientRect();return [[r.left+2,r.top+2],[r.right-2,r.top+2],[r.left+2,r.bottom-2],[r.right-2,r.bottom-2]].every(([x,y])=>el.contains(document.elementFromPoint(x,y)));})).toBe(true);await expect(first.locator('[data-build-cost]')).toHaveText(costText(costs.caillebotis));}
    await activate(page.locator('#build-j2-kit'));
    await expect(canvas).toHaveAttribute('data-j2-model','blender',{timeout:30000});
    for(let i=0;i<4;i++)await activate(page.locator('#rotate'));
    await expect(canvas).toHaveAttribute('data-j2-preview','valide');
    await expect(page.locator('#build-placement-status')).toContainText('7 bois, 3 pierres, 2 planches, 1 corde');
    await expect(page.locator('#place')).toBeEnabled();
    await expect(canvas).toHaveAttribute('data-j2-preview-frame','visible');
    // Measured real mesh bounds must lie outside the actual HUD and sheet.
    const measure=await page.evaluate(()=>{
      const rect=(id:string)=>{const b=document.getElementById(id)!.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,height:b.height,width:b.width};};
      const ghost=JSON.parse(document.getElementById('scene')!.dataset.j2PreviewBounds!);
      return {ghost,hud:rect('hud'),panel:rect('build-panel'),place:rect('place'),rotate:rect('rotate'),plans:rect('change-build-plan'),
        exposed:document.elementFromPoint((ghost.left+ghost.right)/2,(ghost.top+ghost.bottom)/2)?.id==='scene'};
    });
    expect(measure.exposed).toBe(true);expect(measure.ghost.bottom-measure.ghost.top).toBeGreaterThan(20);
    if(touch){
      await expect(page.locator('#build-catalogue')).toBeHidden();
      expect(measure.place.height).toBeGreaterThanOrEqual(44);expect(measure.rotate.height).toBeGreaterThanOrEqual(44);expect(measure.plans.height).toBeGreaterThanOrEqual(44);
    }
    if(width===320){expect(measure.ghost.top).toBeGreaterThanOrEqual(measure.hud.bottom+4);expect(measure.ghost.bottom).toBeLessThanOrEqual(measure.panel.top-4);}
  }
  await kitMode();await page.screenshot({path:info.outputPath('j2-ghost.png')});
  if(touch){
    const before=await canvas.getAttribute('data-j2-preview-poses');
    await activate(page.locator('#change-build-plan'));await expect(page.locator('#build-catalogue')).toBeVisible();await expect(page.locator('#place')).toBeDisabled();await expect(page.locator('#place')).toBeHidden();
    await expect(page.locator('#build-title')).toHaveText('Choisir un plan');await expect(canvas).not.toHaveAttribute('data-j2-preview-bounds',/.+/);
    await page.touchscreen.tap(width/2,height===480?200:height/2);await page.keyboard.press('r');await page.keyboard.press('e');
    await expect(canvas).not.toHaveAttribute('data-j2-preview-bounds',/.+/);const unopened=await read();expect(unopened.j2).toBeUndefined();expect(unopened.bag).toEqual(s.bag);
    await activate(page.locator('#change-build-plan'));await expect(page.locator('#build-catalogue')).toBeHidden();await expect(page.locator('#place')).toBeEnabled();
    expect(await canvas.getAttribute('data-j2-preview-poses')).toBe(before);
  }
  await activate(page.locator('#cancel-build'));await expect(canvas).not.toHaveAttribute('data-j2-preview-bounds',/.+/);const cancelled=await read();expect(cancelled.j2).toBeUndefined();expect(cancelled.bag).toEqual(s.bag);
  await kitMode();const preview=JSON.parse((await canvas.getAttribute('data-j2-preview-poses'))!);await activate(page.locator('#place'));
  await expect(canvas).toHaveAttribute('data-j2-rendus','4|1|0');
  const paidKit=await read(),kit=paidKit.j2!.kits[0];
  expect(JSON.parse((await canvas.getAttribute('data-j2-poses'))!)[0].parts).toEqual(preview);
  expect(kit).toEqual({id:'pose-1',...pose});expect(paidKit.bag).toMatchObject({bois:43,pierre:47});
  await activate(page.locator('#build'));await activate(page.locator('#build-j2-ramp'));
  await expect(page.locator('#build-placement-status')).toContainText('Palier n° 1 · 3 bois, 1 corde');
  await expect(canvas).toHaveAttribute('data-j2-preview','valide');
  const rampPreview=JSON.parse((await canvas.getAttribute('data-j2-preview-poses'))!);await activate(page.locator('#place'));await expect(canvas).toHaveAttribute('data-j2-rendus','4|1|1');
  expect(JSON.parse((await canvas.getAttribute('data-j2-poses'))!)[0].parts.slice(5)).toEqual(rampPreview);
  const paidRamp=await read();expect(paidRamp.j2!.kits[0].ramp).toBe(true);expect(paidRamp.bag.bois).toBe(40);
  await page.screenshot({path:info.outputPath('j2-reel.png')});
  // Native touch control: no state editing, no teleport. Stop when the real actor reaches the deck.
  if(touch){
    const box=(await page.locator('#joystick').boundingBox())!,org={x:box.x+box.width/2,y:box.y+box.height/2},r=Math.max(22,Math.min(box.width,box.height)*.34);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[org]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:org.x,y:org.y-r}]});
    await holdNativeTouch(async()=>{await expect(canvas).toHaveAttribute('data-j2-actor',/"part":"deck"/,{timeout:10000});});
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{await page.keyboard.down('w');await expect(canvas).toHaveAttribute('data-j2-actor',/"part":"deck"/,{timeout:10000});await page.keyboard.up('w');}
  const on=await read();expect(on.j2?.on).toEqual({id:kit.id,part:'deck'});
  const actor=JSON.parse((await canvas.getAttribute('data-j2-actor'))!);
  expect(actor.y).toBeCloseTo(constructionGround(s,pose.x,pose.z)+.72,6);
  expect(Math.abs(Number(await canvas.getAttribute('data-j2-actor-render-y'))-actor.y)).toBeLessThan(.12);
  await page.screenshot({path:info.outputPath('j2-acteur-haut.png')});
  await page.reload();await activate(page.locator('#continue'));
  await expect(canvas).toHaveAttribute('data-j2-rendus','4|1|1',{timeout:30000});
  await expect(canvas).toHaveAttribute('data-j2-actor',/"part":"deck"/);
  const resume=page.locator('#resume');if(await resume.isVisible()){await expect(resume).toBeEnabled();await activate(resume);}
  await activate(page.locator('#craft'));await activate(page.getByRole('button',{name:'Camp',exact:true}));
  const card=page.locator('.camp-card').filter({hasText:'Palier n° 1'});
  await activate(card.locator('summary'));await expect(card.getByRole('button',{name:/Démonter la rampe/})).toBeDisabled();await expect(card).toContainText('Redescends avant le démontage.');
  await activate(page.locator('#close-book'));
  if(touch){
    const bb=(await page.locator('#joystick').boundingBox())!,back={x:bb.x+bb.width/2,y:bb.y+bb.height/2},br=Math.max(22,Math.min(bb.width,bb.height)*.34);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[back]});
    await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:back.x,y:back.y+br}]});
    await holdNativeTouch(async()=>{await expect.poll(()=>canvas.getAttribute('data-j2-actor'),{timeout:10000}).toBeNull();});
    await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{await page.keyboard.down('s');await expect.poll(()=>canvas.getAttribute('data-j2-actor'),{timeout:10000}).toBeNull();await page.keyboard.up('s');}
  let ground=await read();expect(ground.j2?.on).toBeUndefined();
  // Real input release on cloud SwiftShader can overshoot the approach.
  // Walk back in short pulses, never re-enter the ramp, rather than changing
  // the game's 3.5m interaction reach or editing the player coordinates.
  for(let n=0;dist(ground.player,pose)>3.45&&n<14;n++){
    if(touch){
      const bb=(await page.locator('#joystick').boundingBox())!,org={x:bb.x+bb.width/2,y:bb.y+bb.height/2},r=Math.max(22,Math.min(bb.width,bb.height)*.34);
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[org]});
      await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:org.x,y:org.y-r*.42}]});
      await holdNativeTouch(()=>page.waitForTimeout(180));
      await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else await page.keyboard.press('w',{delay:90});
    ground=await read();expect(ground.j2?.on).toBeUndefined();
  }
  expect(dist(ground.player,pose)).toBeLessThanOrEqual(3.45);
  await page.screenshot({path:info.outputPath('j2-retour-sol.png')});
  await activate(page.locator('#craft'));await activate(page.getByRole('button',{name:'Camp',exact:true}));
  await activate(card.locator('summary'));await activate(card.getByRole('button',{name:/Démonter la rampe/}));await activate(card.getByRole('button',{name:/Confirmer/}));
  await expect(canvas).toHaveAttribute('data-j2-rendus','4|1|0');
  await activate(card.locator('summary'));await activate(card.getByRole('button',{name:/Démonter le palier/}));await activate(card.getByRole('button',{name:/Confirmer/}));
  const refunded=await read();expect(refunded.j2).toBeUndefined();expect(refunded.bag).toEqual(s.bag);
  expect(refunded.atelier).toEqual(s.atelier);
  expect(errors).toEqual([]);
 }finally{await context.close();}
});
test('J2 restored near missing real GLB preserves original, distinct retry mounts exact saved parts',async({page})=>{
 test.setTimeout(80000);
 const s=camp();expect(placeJ2Kit(s,pose).ok).toBe(true);expect(attachJ2Ramp(s,s.j2!.kits[0].id).ok).toBe(true);
 const raw=serialize(s),urls:string[]=[];let fail=true;
 await page.route('**/construction-j2-060*.glb*',async r=>{urls.push(r.request().url());if(fail)await r.abort();else await r.continue();});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.goto('/');await page.locator('#continue').click();
 const canvas=page.locator('#scene');await expect(canvas).toHaveAttribute('data-j2-model','indisponible');await expect(page.locator('#construction-model-warning')).toContainText('Palier sur pilotis : modèle indisponible. Partie en pause pour éviter un obstacle invisible.');await expect(page.locator('#construction-model-warning')).not.toContainText('J2');
 await expect(page.locator('#resume')).toBeDisabled();
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);
 fail=false;await page.locator('#retry-construction').click();
 await expect(canvas).toHaveAttribute('data-j2-rendus','4|1|1',{timeout:30000});await expect(page.locator('#resume')).toBeEnabled();
 expect(urls.some(u=>u.includes('retry=2'))).toBe(true);
 const after=restore(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(after.j2).toEqual(s.j2);expect(after.bag).toEqual(s.bag);
});
test('J2 first purchase with failed GLB cannot debit or leave invisible obstacle, retry then exact paid kit',async({page})=>{
 test.setTimeout(80000);
 const s=camp(),raw=serialize(s);let fail=true;
 await page.route('**/construction-j2-060*.glb*',async r=>{if(fail)await r.abort();else await r.continue();});
 await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.goto('/');await page.locator('#continue').click();
 const canvas=page.locator('#scene');await page.locator('#build').click();await page.locator('#build-j2-kit').click();
 await expect(canvas).toHaveAttribute('data-j2-model','indisponible');await expect(page.locator('#place')).toBeDisabled();await page.keyboard.press('e');
 const read=async()=>restore(await page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
 expect((await read()).j2).toBeUndefined();expect((await read()).bag).toEqual(s.bag);
 await page.locator('#cancel-build').click();await page.locator('#pause').click();fail=false;await page.locator('#retry-models').click();
 await expect(canvas).toHaveAttribute('data-j2-model','blender');await page.locator('#resume').click();
 await page.locator('#build').click();await page.locator('#build-j2-kit').click();for(let i=0;i<4;i++)await page.locator('#rotate').click();
 await expect(canvas).toHaveAttribute('data-j2-preview','valide');await page.locator('#place').click();
 await expect(canvas).toHaveAttribute('data-j2-rendus','4|1|0');expect((await read()).bag.bois).toBe(43);
});

test('J2 famille structure unique : passage clavier vers casier P1 et mur, annulation sans paiement',async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width:1280,height:720});
 const s=camp(),raw=serialize(s);await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
 await page.goto('/');await page.locator('#continue').click();const canvas=page.locator('#scene');
 await page.locator('#build').click();const catalog=page.locator('#build-catalogue');
 await expect(catalog.locator('[data-build-family=structure] [data-build]:not([hidden])')).toHaveCount(3);
 await expect(page.locator('#build-j2-ramp')).toBeDisabled();
 const kit=page.locator('#build-j2-kit');await kit.focus();await kit.press('Space');
 await expect(kit).toHaveAttribute('aria-pressed','true');
 await expect(canvas).toHaveAttribute('data-j2-model','blender',{timeout:30000});
 for(let i=0;i<4;i++)await page.locator('#rotate').click();
 await expect(canvas).toHaveAttribute('data-j2-preview-frame','visible');
 const crate=catalog.locator('[data-build=casier]');await crate.focus();await crate.press('Enter');
 await expect(crate).toHaveAttribute('aria-pressed','true');await expect(canvas).not.toHaveAttribute('data-j2-preview-bounds',/.+/);
 await expect(page.locator('#floor-placement')).toBeVisible();await expect(page.locator('#build-ground')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#build-floor')).toBeVisible();
 const mur=catalog.locator('[data-build=mur]');await mur.focus();await mur.press('Enter');
 await expect(mur).toHaveAttribute('aria-pressed','true');await expect(page.locator('#snap')).toBeVisible();
 await expect(page.locator('#floor-placement')).toBeHidden();await expect(canvas).not.toHaveAttribute('data-j2-preview',/.+/);
 await page.keyboard.press('Escape');await expect(page.locator('#build-panel')).toBeHidden();
 const after=restore(await page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
 expect(after.j2).toBeUndefined();expect(after.buildings).toEqual(s.buildings);expect(after.bag).toEqual(s.bag);expect(after.atelier).toEqual(s.atelier);
});
