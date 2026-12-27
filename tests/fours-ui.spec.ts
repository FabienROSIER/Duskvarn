import {readFileSync} from 'node:fs';
import {expect,test} from '@playwright/test';
import {readClochesSession,saveClochesSession,presentationCloches} from '../src/cloches-session.ts';
import {forgeView,ferrureStock,forgeWarmth,forgeAction} from '../src/fours.ts';
import {fixtureEtapesFours,fixtureMurFerrure} from './fours-fixture.ts';
import {TOUCH_DEAD_ZONE} from '../src/touch-stick.ts';
import {waitInPlace} from './stationary-clock.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
const key='duskvarn-v1-1';
test.use({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
for(const [seed,width,height] of [[42,320,480],[233,844,390]])test.describe(`Les Fours ${width}×${height}`,()=>{
  test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('récupérer, chauffer, former les sabots puis choisir ou garder la paire',async({page,context},info)=>{
    test.setTimeout(180000);const route=fixtureEtapesFours(seed),raw=route.latte;
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    const now=new Date('2026-12-22T08:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
    await page.goto('/');
    await page.evaluate(()=>{const w=window as any;w.__foursEvents=[];for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>{const p=e as PointerEvent;w.__foursEvents.push({type,target:(e.target as HTMLElement)?.id,ts:e.timeStamp,pointer:p.pointerId,x:p.clientX,y:p.clientY,prevented:e.defaultPrevented});if(w.__foursEvents.length>24)w.__foursEvents.shift();},true);});
    const tap=async(sel:string)=>{const a=(await page.locator(sel).boundingBox())!;expect(a,sel).not.toBeNull();await page.touchscreen.tap(a.x+a.width/2,a.y+a.height/2);await page.clock.runFor(220);};
    await expect(page.locator('#continue')).toBeEnabled();await tap('#continue');await page.clock.runFor(500);
    const act=page.locator('#gather'),scene=page.locator('#scene');
    const input=await context.newCDPSession(page),joy=(await page.locator('#joystick').boundingBox())!,cx=joy.x+joy.width/2,cz=joy.y+joy.height/2,r=Math.min(joy.width,joy.height)*.34;
    const read=async()=>readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
    const checked=async()=>{await tap('#pause');try{await expect(page.locator('#resume')).toBeVisible();}catch(e){console.log('pointer diagnostic',await page.evaluate(()=>({events:(window as any).__foursEvents,hit:(()=>{const b=document.querySelector('#pause')!.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.outerHTML;})()})));throw e;}const s=await read();await tap('#resume');return s;};
    async function walk(next:{x:number;z:number},gap=.7){
      for(let i=0;i<16;i++){
        const s=await checked(),p=presentationCloches(s)!.player,dx=next.x-p.x,dz=next.z-p.z,L=Math.hypot(dx,dz);
        if(L<gap)return;
        // A precision correction is a slower natural held joystick gesture, not a
        // full-speed 32ms flick. Invert the production deadzone to keep the very
        // same intended distance while allowing an actual held touch.
        const ms=Math.max(180,Math.round(Math.min(1,L/4.7)*1000)),amplitude=Math.min(1,L/(4.7*ms/1000));
        const axis=TOUCH_DEAD_ZONE+(1-TOUCH_DEAD_ZONE)*amplitude;
        await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cz}]});
        await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+dx/L*r*axis,y:cz+dz/L*r*axis}]});
        await holdNativeTouch(()=>page.clock.runFor(ms));
        await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        // Separate the next actual touchscreen Pause from the preceding drag.
        // waitInPlace keeps the real 1/60 s simulation while drawing fewer frames.
        await waitInPlace(page,650);
      }
      throw Error('poste inaccessible au toucher '+JSON.stringify(next));
    }
    await expect(scene).toHaveAttribute('data-fours-modele','blender',{timeout:14000});await page.clock.runFor(160);
    await expect(act).toHaveAccessibleName('Ramasser');await expect(act).toHaveClass(/primary/);await expect(page.locator('#pack-bois')).toHaveText('0');
    await page.screenshot({path:info.outputPath('01-latte.png')});
    await tap('#gather');await expect(page.locator('#pack-bois')).toHaveText('2');await expect(page.locator('#inventory')).toContainText('Bois 2');let s=await checked();expect(s.world.bag.bois).toBe(2);expect(s.ferrage?.latteTaken).toBe(true);
    await walk(route.sites.tas);expect(forgeAction(await checked())?.ready).toBe(true);await page.clock.runFor(200);await expect(act).toHaveAccessibleName('Préparer');await expect(act).toHaveClass(/primary/);await tap('#gather');
    s=await checked();expect(s.ferrage?.rawLeft).toBe(2);expect(s.ferrage?.work).toBe('cold');expect(s.world.bag.bois).toBe(2);
    await walk({x:route.sites.four.x-1.22,z:route.sites.four.z},.15);await expect(act).toHaveAccessibleName('Chauffer');await expect(page.locator('#hint')).toContainText('1 bois');await tap('#gather');
    await expect(page.locator('#pack-bois')).toHaveText('1');await expect(page.locator('#inventory')).toContainText('Bois 1');s=await checked();expect(s.ferrage?.work).toBe('prepared');expect(s.world.bag.bois).toBe(1);
    await page.screenshot({path:info.outputPath('02-four.png')});
    await walk({x:route.sites.enclume.x,z:route.sites.enclume.z-1.08},.15);await expect(act).toHaveAccessibleName('Former');await tap('#gather');s=await checked();expect(ferrureStock(s)).toBe(1);expect(s.ferrage?.work).toBeNull();
    await page.screenshot({path:info.outputPath('03-enclume.png')});
    await walk({x:route.sites.four.x-1.4,z:route.sites.enclume.z-1.1},.15);await walk({x:route.sites.four.x-1.4,z:route.sites.abri.z-1.6},.15);await walk(route.sites.abri);await expect(act).toHaveAccessibleName('Restaurer');await expect(page.locator('#hint')).toContainText('1 paire');await tap('#gather');
    const dialog=page.locator('#forge-dialog');await expect(dialog).toBeVisible();await tap('#forge-cancel');await expect(dialog).toBeHidden();s=await checked();expect(ferrureStock(s)).toBe(1);expect(s.ferrage?.shelterInstalled).toBe(false);await expect(page.locator('#sheltered')).toBeHidden();await expect(page.locator('#vitals')).not.toContainText(/À couvert|Foyer abrité/);
    if(seed===233){await tap('#gather');await expect(dialog).toBeVisible();await tap('#forge-confirm');await expect(dialog).toBeHidden();s=await checked();expect(ferrureStock(s)).toBe(0);expect(s.ferrage?.shelterInstalled).toBe(true);expect(forgeWarmth(s)).toEqual({covered:true,fire:false});await expect(page.locator('#sheltered')).toBeVisible();await expect(page.locator('#sheltered small')).toHaveText('À couvert');await expect(page.locator('#vitals')).toContainText('À couvert');await expect(act).toHaveAccessibleName('Allumer');await expect(act).toHaveClass(/primary/);await tap('#gather');expect((await checked()).world.bag.bois).toBe(0);expect(forgeWarmth(await checked())).toEqual({covered:true,fire:true});await page.screenshot({path:info.outputPath('04-abri-restaure.png')});}
    else{await page.screenshot({path:info.outputPath('04-paire-gardee.png')});}
    await tap('#pause');await expect(page.locator('#resume')).toBeVisible();const bytes=await page.evaluate(k=>localStorage.getItem(k)!,key),before=readClochesSession(bytes)!;expect(JSON.parse(bytes).version).toBe(9);
    await page.reload();await expect(page.locator('#continue')).toBeVisible();expect(await page.evaluate(k=>localStorage.getItem(k)!,key)).toBe(bytes);await page.clock.resume();await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-fours-modele','blender',{timeout:14000});
    expect(forgeView(readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!)).toEqual(forgeView(before));
  });
  test('mur normalement refusé, appuis métalliques opt-in et coût réel puis démontage',async({page},info)=>{
    test.setTimeout(100000);const q=fixtureMurFerrure(seed,seed===233),raw=q.raw,old=readClochesSession(raw)!;
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await page.goto('/');await page.locator('#continue').tap();
    await page.locator('#craft').tap();
    const portable=page.locator('#supplies [data-stock="sabots"]');
    await expect(portable).toHaveAttribute('data-quantity','1');
    await expect(portable.locator('use')).toHaveAttribute('href','#plan-sabots');
    await expect(portable).toContainText(/paire[s]? de sabots/);
    await expect(portable.locator('svg')).toHaveAttribute('aria-hidden','true');
    await expect(portable).toBeInViewport({ratio:1});
    expect(await page.locator('#supplies').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    await page.screenshot({path:info.outputPath('sabots-stock-1.png')});
    await page.locator('#close-book').tap();
    await page.locator('#build').tap();await page.locator('[data-build="mur"]').tap();
    if(seed===233){await expect(page.locator('#survey-align')).toBeVisible();await page.locator('#survey-align').tap();}
    else for(let i=0;i<3;i++)await page.locator('#rotate').tap();
    const status=page.locator('#build-placement-status'),ferrure=page.locator('#ferrure-toggle'),scene=page.locator('#scene');
    await expect(status).toContainText('Un pied du mur ne touche pas le sol');await expect(status).toHaveAttribute('data-valid','false');
    await expect(ferrure).toBeVisible();await expect(ferrure.locator('use')).toHaveAttribute('href','#plan-sabots');await expect(ferrure).toHaveAccessibleName('Sabots · 1');await expect(ferrure).toHaveAttribute('aria-pressed','false');await ferrure.tap();
    await expect(ferrure).toHaveAttribute('aria-pressed','true');await expect(status).toHaveAttribute('data-valid','true');
    await expect(scene).toHaveAttribute('data-ferrure-preview','2');await expect(page.locator('#place')).toBeInViewport({ratio:1});
    await page.screenshot({path:info.outputPath('05-mur-preview.png')});await page.locator('#place').tap();
    // Native wall snap may keep a plan open; close it if there is one, then check saved result.
    if(await page.locator('#build-panel').isVisible())await page.locator('#cancel-build').tap();
    await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();
    const rawPlaced=await page.evaluate(k=>localStorage.getItem(k)!,key),placed=readClochesSession(rawPlaced)!;
    const wall=placed.world.buildings.at(-1)!;expect(wall).toMatchObject({kind:'mur',x:q.point.x,z:q.point.z,a:q.orientation});
    expect(placed.world.bag.bois).toBe(old.world.bag.bois-3);expect(placed.world.bag.fibre).toBe(old.world.bag.fibre-1);expect(ferrureStock(placed)).toBe(0);expect(placed.ferrage?.walls).toContain(wall.id);
    await page.reload();await expect(page.locator('#continue')).toBeVisible();expect(await page.evaluate(k=>localStorage.getItem(k)!,key)).toBe(rawPlaced);await page.locator('#continue').tap();
    await expect(scene).toHaveAttribute('data-ferrure-pieds','2');await expect(scene).toHaveAttribute('data-ferrure-modele','blender');await page.waitForTimeout(4500);await page.screenshot({path:info.outputPath('06-mur-pose.png')});
    await page.locator('#craft').tap();await page.locator('#workshop button:has-text("Camp")').tap();const card=page.locator('#recipes article').filter({hasText:'Mur n° '+wall.id.slice(5)});
    await expect(portable).toHaveAttribute('data-quantity','0');
    await expect(card.locator('.ferrure-badge')).toHaveText('Ferré');
    await expect(card.locator('.ferrure-badge use')).toHaveAttribute('href','#plan-sabots');
    await expect(card.locator('strong>svg use')).toHaveAttribute('href','#plan-mur');
    await card.locator('strong').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('sabots-mur-ferre.png')});
    await card.getByText('Démontage',{exact:true}).tap();const remove=card.getByRole('button',{name:/Démonter/});await expect(remove).toBeVisible();await remove.tap();await card.getByRole('button',{name:/Confirmer/}).tap();
    await expect(portable).toHaveAttribute('data-quantity','1');
    await expect(card).toHaveCount(0);
    await page.locator('#close-book').tap();await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();
    const final=readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;expect(ferrureStock(final)).toBe(1);expect(final.ferrage?.walls).not.toContain(wall.id);expect(final.world.buildings.some(b=>b.id===wall.id)).toBe(false);
  });
});

for(const mirror of [false,true])test('deux compétences divergentes protégées : exporter et copier sans écraser '+(mirror?'forge secours':'forge principal'),async({browser})=>{
  const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const page=await context.newPage(),forge=fixtureEtapesFours(42,false).abri,craie=fixtureEtapesFours(42,true).latte;
    const raw=mirror?craie:forge,backup=mirror?forge:craie,other=fixtureEtapesFours(233,false).latte;
    await page.addInitScript(({key,raw,backup,other})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,raw);localStorage.setItem(key+'-backup',backup);localStorage.setItem('duskvarn-v1-3',other);}},{key,raw,backup,other});
    await page.goto('/');await page.locator('#manage-saves').tap();
    const first=page.locator('#carnet-list section').first(),second=page.locator('#carnet-list section').nth(1);
    await expect(first).toContainText(/Deux versions/i);await expect(first.getByRole('button',{name:'Reprendre'})).toHaveCount(0);
    for(const [role,expected] of [['principal',raw],['secours',backup]] as const){
      const download=page.waitForEvent('download');await first.getByRole('button',{name:new RegExp('Exporter.*'+role,'i')}).tap();
      const stream=await (await download).createReadStream(),parts:Buffer[]=[];for await(const chunk of stream!)parts.push(chunk);
      expect(Buffer.concat(parts).toString()).toBe(expected);
    }
    await first.getByRole('button',{name:/Copier.*principal/i}).tap();await expect(second.getByRole('button',{name:'Reprendre'})).toBeVisible();
    expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-2'))).toBe(raw);
    const both=await page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup'),localStorage.getItem('duskvarn-v1-3')],key);expect(both).toEqual([raw,backup,other]);
    await expect(first.getByRole('button',{name:/Copier.*secours/i})).toBeDisabled();
    await second.getByRole('button',{name:'Reprendre'}).tap();await page.locator('#pause').tap();await expect(page.locator('#return-title')).toBeVisible();await page.locator('#return-title').tap();
    expect(await page.evaluate(key=>[localStorage.getItem(key),localStorage.getItem(key+'-backup'),localStorage.getItem('duskvarn-v1-3')],key)).toEqual([raw,backup,other]);
  }finally{await context.close();}
});

test('ancien carnet au four : transport suspendu, garde avant chauffe, retry distinct et consommation unique',async({page})=>{
  // Exact pre-lot5 v9 fixture from 5fb04dce3b650b773f8f1c62d328b27702e72ab7:
  // its native fixtureEtapesFours(42).four walked and gathered the historical single slat.
  test.setTimeout(50000);const raw=readFileSync(new URL('./fixtures/fours-cold-42-pre-lot5.v9.json',import.meta.url),'utf8');
  const old=readClochesSession(raw)!;expect(saveClochesSession(old)).toBe(raw);expect(old.world.bag.bois).toBe(1);expect(old.ferrage?.latteTaken).toBe(true);
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  const now=new Date('2026-12-22T08:00:00Z');await page.clock.install({time:now});await page.clock.pauseAt(new Date(now.getTime()+1000));
  let release!:()=>void;const hold=new Promise<void>(r=>release=r);let suspended=false;
  await page.route('**/fours-cloches-*.glb*',async r=>{if(r.request().url().includes('retry='))return r.continue();suspended=true;await hold;try{await r.continue();}catch{}});
  await page.goto('/');await page.locator('#continue').tap();await page.clock.runFor(250);
  const scene=page.locator('#scene');await expect.poll(()=>suspended).toBe(true);
  await page.clock.fastForward(12500);await page.clock.runFor(160);
  await expect(scene).toHaveAttribute('data-fours-modele','indisponible');await expect(page.locator('#resume')).toBeDisabled();
  await expect(page.locator('#construction-model-warning')).toContainText('Fours : modèle indisponible');
  const pair=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  const before=await pair(),cold=readClochesSession(before[0]!)!;expect(cold.ferrage?.work).toBe('cold');expect(cold.ferrage?.latteTaken).toBe(true);expect(cold.world.bag.bois).toBe(1);
  await page.keyboard.press('e');await page.clock.runFor(300);expect(await pair()).toEqual(before);
  const retry=page.waitForRequest(r=>/fours-cloches-.*\.glb\?retry=/.test(r.url()));
  await page.locator('#retry-construction').tap();await retry;await expect.poll(async()=>{await page.clock.runFor(60);return scene.getAttribute('data-fours-modele');},{timeout:14000}).toBe('blender');
  await page.clock.runFor(180);release();await expect(page.locator('#resume')).toBeEnabled();expect(await pair()).toEqual(before);
  await page.locator('#resume').tap();await page.clock.runFor(180);await expect(page.locator('#gather')).toHaveAccessibleName('Chauffer');await page.locator('#gather').tap();
  const after=readClochesSession((await pair())[0]!)!;expect(after.ferrage).toEqual({...cold.ferrage,work:'prepared'});expect(after.world.bag).toEqual({...cold.world.bag,bois:0});
  await page.keyboard.press('e');await page.clock.runFor(300);const repeated=readClochesSession((await pair())[0]!)!;expect(repeated.ferrage).toEqual(after.ferrage);expect(repeated.world.bag).toEqual(after.world.bag);
});

test('ferrures refusées : aucun pied fantôme, aucun débit de la paire, retry puis pose réelle',async({page})=>{
  test.setTimeout(80000);const q=fixtureMurFerrure(42),raw=q.raw,old=readClochesSession(raw)!;
  const asset='**/fours-cloches-*.glb*';await page.route(asset,r=>r.abort());
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await page.goto('/');await page.locator('#continue').tap();await page.locator('#build').tap();await page.locator('[data-build="mur"]').tap();
  for(let i=0;i<3;i++)await page.locator('#rotate').tap();await page.locator('#ferrure-toggle').tap();
  const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-ferrure-modele','indisponible');await expect(scene).toHaveAttribute('data-ferrure-preview','0');
  await page.locator('#place').tap();const read=async()=>readClochesSession(await page.evaluate(k=>localStorage.getItem(k)!,key))!;
  const refused=await read();expect(refused.world.bag).toEqual(old.world.bag);expect(ferrureStock(refused)).toBe(ferrureStock(old));expect(refused.world.buildings).toEqual(old.world.buildings);
  await page.locator('#cancel-build').tap();await page.locator('#pause').tap();await page.unroute(asset);
  const retry=page.waitForRequest(r=>/fours-cloches-.*\.glb\?retry=/.test(r.url()));await page.locator('#retry-models').tap();await retry;
  await expect(scene).toHaveAttribute('data-ferrure-modele','blender');await page.locator('#resume').tap();await page.locator('#build').tap();await page.locator('[data-build="mur"]').tap();
  for(let i=0;i<3;i++)await page.locator('#rotate').tap();await page.locator('#ferrure-toggle').tap();
  await expect(scene).toHaveAttribute('data-ferrure-preview','2');await page.locator('#place').tap();
  const placed=await read();expect(placed.world.bag.bois).toBe(old.world.bag.bois-3);expect(placed.world.bag.fibre).toBe(old.world.bag.fibre-1);expect(ferrureStock(placed)).toBe(0);
  expect(placed.world.buildings.at(-1)).toMatchObject({kind:'mur',x:q.point.x,z:q.point.z,a:q.orientation});
});

test('mur ferré ancien : pieds réellement absents et carnet gelé près du mur, retry et pose conservée',async({page})=>{
  const q=fixtureMurFerrure(42);const {placeFerrure}=await import('../src/fours.ts');expect(placeFerrure(q.session,q.point,q.orientation).ok).toBe(true);
  const raw=saveClochesSession(q.session);const asset='**/fours-cloches-*.glb*';await page.route(asset,r=>r.abort());
  await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await page.goto('/');await page.locator('#continue').tap();const scene=page.locator('#scene');
  await expect(scene).toHaveAttribute('data-ferrure-modele','indisponible');await expect(scene).toHaveAttribute('data-ferrure-pieds','0');await expect(page.locator('#resume')).toBeDisabled();
  const pair=()=>page.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);const bytes=await pair();await page.waitForTimeout(300);expect(await pair()).toEqual(bytes);
  await page.unroute(asset);await page.locator('#retry-construction').tap();await expect(scene).toHaveAttribute('data-ferrure-modele','blender');await expect(scene).toHaveAttribute('data-ferrure-pieds','2');
  await expect(page.locator('#resume')).toBeEnabled();expect(await pair()).toEqual(bytes);await page.locator('#resume').tap();
  expect(readClochesSession((await pair())[0]!)!.world.buildings).toEqual(q.session.world.buildings);
});
