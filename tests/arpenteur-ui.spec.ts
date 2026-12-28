import {expect,test} from '@playwright/test';
import {saveClochesSession,readClochesSession,presentationCloches} from '../src/cloches-session.ts';
import {chalkAt,chalkVisible} from '../src/arpenteur.ts';
import {fixtureAvantVeine,fixtureProjetArpenteur} from './arpenteur-fixture.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {waitInPlace} from './stationary-clock.ts';
const key='duskvarn-v1-1';
for(const [seed,width,height] of [[42,320,480],[233,844,390]])test.describe(`Arpenteur tactile ${width}×${height}`,()=>{
  test.use({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  test('apprendre à la veine, tracer, reprendre et effacer en mode volontaire',async({page},info)=>{
    test.setTimeout(80000);
    const initial=fixtureAvantVeine(seed).session,raw=saveClochesSession(initial),before={...initial.world.bag};
    await page.clock.install({time:new Date('2026-12-22T08:00:00Z')});
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await page.goto('/');await page.locator('#continue').tap();
    const action=page.locator('#gather'),build=page.locator('#build'),panel=page.locator('#survey-panel'),scene=page.locator('#scene');
    await expect(action).toHaveAccessibleName('Étudier le calcaire');await expect(action).toHaveClass(/primary/);
    await expect(page.locator('#pack-axe')).toBeHidden();
    await expect(build).toBeDisabled();await action.tap();await expect(build).toHaveAccessibleName('Arpenter');await expect(build).toBeEnabled();
    await expect(build.locator('use')).toHaveAttribute('href','#act-chalk');
    await build.tap();await expect(panel).toBeVisible();await expect(page.locator('#chalk-draw')).toBeEnabled();
    await expect(page.locator('#chalk-draw use')).toHaveAttribute('href','#act-chalk');
    await page.locator('#chalk-draw').tap();await expect(scene).toHaveAttribute('data-chalk-marks','1');
    await expect(page.locator('#hint')).toBeHidden();
    await expect(page.locator('#chalk-draw')).toBeInViewport({ratio:1});
    expect(await page.evaluate(()=>{const a=document.querySelector('#survey-panel')!.getBoundingClientRect(),b=document.querySelector('#joystick')!.getBoundingClientRect();return !(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top);})).toBe(true);
    await page.screenshot({path:info.outputPath('craie-1.png')});
    await page.locator('#survey-close').tap();await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();
    const bytes=await page.evaluate(key=>localStorage.getItem(key)!,key),state=readClochesSession(bytes)!;
    expect(JSON.parse(bytes).version).toBe(8);expect(state.world.bag).toEqual(before);expect(chalkVisible(state)).toHaveLength(1);
    expect(chalkAt(state,presentationCloches(state)!.player)).not.toBeNull();
    await page.reload();await expect(page.locator('#continue')).toBeVisible();expect(await page.evaluate(key=>localStorage.getItem(key)!,key)).toBe(bytes);
    await page.locator('#continue').tap();await expect(scene).toHaveAttribute('data-chalk-marks','1');
    // Marche réelle après reprise : le trait est dans le terrain, pas un symbole attaché au joueur.
    // Les impulsions suivent le temps de simulation et non le débit WebGL.
    await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+1000));
    const input=await page.context().newCDPSession(page),mark=chalkVisible(state)[0],j=(await page.locator('#joystick').boundingBox())!;
    async function move(dx:number,dz:number,ms:number){const x=j.x+j.width/2,y=j.y+j.height/2;await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dz}]});await holdNativeTouch(()=>waitInPlace(page,ms));await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await waitInPlace(page,120);}
    async function readPose(){await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();const v=readClochesSession(await page.evaluate(key=>localStorage.getItem(key)!,key))!;await page.locator('#resume').tap();return presentationCloches(v)!.player;}
    const depart=await readPose();
    await move(0,-29,350);let p=await readPose();expect(Math.hypot(p.x-mark.x,p.z-mark.z)).toBeGreaterThan(.5);
    expect(depart.z-p.z).toBeGreaterThan(.5);
    const trace=[{x:p.x,z:p.z,gap:Math.hypot(p.x-mark.x,p.z-mark.z),hold:350}];
    await expect(scene).toHaveAttribute('data-chalk-marks','1');await page.screenshot({path:info.outputPath('craie-au-sol.png')});
    for(let i=0;i<8&&Math.hypot(p.x-mark.x,p.z-mark.z)>.85;i++){
      const dx=mark.x-p.x,dz=mark.z-p.z,L=Math.hypot(dx,dz),hold=Math.round(Math.max(80,Math.min(230,L*190)));
      await move(dx/L*25,dz/L*25,hold);p=await readPose();
      const gap=Math.hypot(p.x-mark.x,p.z-mark.z);trace.push({x:p.x,z:p.z,gap,hold});
      // Un contact, joystick perdu ou trajet bloqué reste un échec, pas une tolérance élargie.
      expect(L-gap).toBeGreaterThan(.04);
    }
    await info.attach('trajet-craie',{body:JSON.stringify({seed,depart,mark,trace}),contentType:'application/json'});
    expect(Math.hypot(p.x-mark.x,p.z-mark.z)).toBeLessThan(1);
    // La marche est achevée ; le rendu et l’effacement reprennent en temps réel.
    await page.clock.resume();
    await build.tap();await expect(panel).toBeVisible();
    await expect(page.locator('#chalk-erase')).toBeEnabled();await page.locator('#chalk-erase').tap();await expect(scene).toHaveAttribute('data-chalk-marks','0');
    await page.locator('#survey-close').tap();await page.locator('#pause').tap();await expect(page.locator('#resume')).toBeVisible();
    const final=readClochesSession(await page.evaluate(key=>localStorage.getItem(key)!,key))!;expect(final.arpentage?.traits).toHaveLength(0);expect(final.world.bag).toEqual(before);
  });
  test('aligner un vrai projet prévu, coût normal et angle exact : refus puis pose après récolte',async({browser},info)=>{
    test.setTimeout(80000);const q=fixtureProjetArpenteur(seed),pair={empty:q.avant,stocked:q.apres,point:q.point};
    for(const mode of ['empty','stocked'] as const){
      const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      try{
        const page=await context.newPage(),raw=pair[mode],initial=readClochesSession(raw)!;const before={...initial.world.bag};
        await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
        await page.goto('/');await page.locator('#continue').tap();await expect(page.locator('#scene')).toHaveAttribute('data-chalk-marks','1');
        await page.locator('#build').tap();if(width===320&&height===480)await page.locator('#change-build-plan').tap();await expect(page.locator('#survey-open')).toBeVisible();
        await expect(page.locator('#survey-open use')).toHaveAttribute('href','#act-chalk');
        await expect(page.locator('#build use')).toHaveAttribute('href','#act-tent');
        const align=page.locator('#survey-align');await expect(align).toBeVisible();await align.tap();
        const status=page.locator('#build-placement-status');
        if(mode==='empty')await expect(status).toContainText('Il faut');else await expect(status).toHaveAttribute('data-valid','true');
        await expect(page.locator('#place')).toBeInViewport({ratio:1});
        expect(await page.evaluate(()=>{const a=document.querySelector('#build-panel')!.getBoundingClientRect(),n=document.querySelector('#notice') as HTMLElement;if(n.hidden)return true;const b=n.getBoundingClientRect();return !(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top);})).toBe(true);
        const pause=page.locator('#pause');
        const pauseAccessible=()=>pause.evaluate(button=>{const r=button.getBoundingClientRect(),b=document.querySelector('#build-panel')!.getBoundingClientRect();return {size:r.width>=44&&r.height>=44,separate:b.top>=r.bottom||b.right<=r.left||b.left>=r.right||b.bottom<=r.top,hit:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};});
        await expect.poll(pauseAccessible).toEqual({size:true,separate:true,hit:true});
        await page.screenshot({path:info.outputPath('align-'+mode+'.png')});
        const pose=page.locator('#place');
        if(mode==='empty'){
          await expect(pose).toBeDisabled();
          const b=(await pose.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);
          expect(await pose.evaluate(button=>{const r=button.getBoundingClientRect();return button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));})).toBe(true);
          await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
          await expect(status).toHaveAttribute('data-valid','false');
        }else{await expect(pose).toBeEnabled();await pose.tap();}
        await expect.poll(pauseAccessible).toEqual({size:true,separate:true,hit:true});
        await pause.tap();await expect(page.locator('#resume')).toBeVisible();
        const saved=readClochesSession(await page.evaluate(key=>localStorage.getItem(key)!,key))!;
        expect(saved.arpentage?.traits).toEqual(initial.arpentage?.traits);
        if(mode==='empty'){expect(saved.world.buildings).toEqual(initial.world.buildings);expect(saved.world.bag).toEqual(before);}
        else{const placed=saved.world.buildings.at(-1)!;expect(placed).toMatchObject({kind:'feu',x:pair.point.x,z:pair.point.z,a:.45});expect(saved.world.bag.bois).toBe(before.bois-3);expect(saved.world.bag.pierre).toBe(before.pierre-3);}
      }finally{await context.close();}
    }
  });
});

test('arpentage natif au Rivage : le clavier active les boutons sans frapper et ferme proprement',async({browser})=>{
  const context=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  try{
    const page=await context.newPage(),q=fixtureProjetArpenteur(42),initial=readClochesSession(q.avant)!,raw=q.avant;
    await page.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    await page.goto('/');await page.locator('#continue').click();
    await page.keyboard.press('b');await expect(page.locator('#survey-open')).toBeVisible();
    await page.locator('#survey-open').focus();await page.keyboard.press('Space');
    const panel=page.locator('#survey-panel');await expect(panel).toBeVisible();
    // The new menu accepts keyboard Space rather than treating it as the attack shortcut.
    const draw=page.locator('#chalk-draw');await expect(draw).toBeEnabled();await draw.focus();await page.keyboard.press('Space');
    await expect(page.locator('#scene')).toHaveAttribute('data-chalk-marks','2');
    await page.keyboard.press('Escape');await expect(panel).toBeHidden();await expect(page.locator('#build')).toBeFocused();
    await page.locator('#pause').click();await expect(page.locator('#resume')).toBeVisible();
    const saved=readClochesSession(await page.evaluate(key=>localStorage.getItem(key)!,key))!;
    expect(saved.world.bag).toEqual(initial.world.bag);expect(saved.arpentage?.traits.slice(0,initial.arpentage!.traits.length)).toEqual(initial.arpentage?.traits);expect(saved.arpentage!.traits.length).toBe(initial.arpentage!.traits.length+1);
  }finally{await context.close();}
});

test('exporter le seul secours v8, importer dans un autre carnet, et garder les traits hors du titre',async({browser})=>{
  const context=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const page=await context.newPage(),prior=saveClochesSession(fixtureAvantVeine(42).session),advanced=fixtureProjetArpenteur(42).avant;
    await page.addInitScript(({key,prior,advanced})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,prior);localStorage.setItem(key+'-backup',advanced);}},{key,prior,advanced});
    await page.goto('/');await page.locator('#manage-saves').tap();
    const first=page.locator('#carnet-list section').first(),second=page.locator('#carnet-list section').nth(1);
    const download=page.waitForEvent('download');await first.getByRole('button',{name:'Exporter'}).tap();
    const stream=await (await download).createReadStream(),parts:Buffer[]=[];for await(const chunk of stream!)parts.push(chunk);
    const bytes=Buffer.concat(parts);expect(bytes.toString()).toBe(advanced);
    await page.locator('#carnet-import').setInputFiles({name:'arpenteur.json',mimeType:'application/json',buffer:bytes});
    await expect(second.getByRole('button',{name:'Reprendre'})).toBeVisible();
    expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-2'))).toBe(advanced);
    await first.getByRole('button',{name:'Reprendre'}).tap();await expect(page.locator('#scene')).toHaveAttribute('data-chalk-marks','1');
    await page.locator('#pause').tap();await expect(page.locator('#return-title')).toBeVisible();await page.locator('#return-title').tap();
    await expect(page.locator('#intro')).toBeVisible();await expect(page.locator('#scene')).toHaveAttribute('data-chalk-marks','0');
    expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-2'))).toBe(advanced);
  }finally{await context.close();}
});
