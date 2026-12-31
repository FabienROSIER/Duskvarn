import {expect,test} from '@playwright/test';
import {TOUCH_DEAD_ZONE} from '../src/touch-stick.ts';
import {newWorld,REFUGE_COVER_RADIUS,restore,serialize,step,warmth,worldHeight} from '../src/world.ts';

test('au premier orage le refuge sous roche connu indique une vraie entrée, puis réchauffe sans foyer',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try {
    const p=await c.newPage(),s=newWorld(42);
    s.t=752;s.player.temp=28;s.enemySeen=true;s.seen=['refuge'];
    const site=s.shelter;
    const axis=[
      {x:0,z:-7,dy:1,label:'en bas'},{x:0,z:7,dy:-1,label:'en haut'},
    ].find(axis=>{
      const from={x:site.x+axis.x,z:site.z+axis.z};
      if(worldHeight(s.seed,from.x,from.z)<.36)return false;
      const probe=structuredClone(s);
      Object.assign(probe.player,from);
      for(let i=0;i<88;i++)step(probe,1/60,{x:0,z:axis.dy});
      // Which access really enters, given the physical shelter pillars?
      return warmth(probe).covered&&!warmth(probe).fire;
    });
    expect(axis).toBeDefined();
    Object.assign(s.player,{x:site.x+axis!.x,z:site.z+axis!.z});
    await p.addInitScript(raw=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},serialize(s));
    await p.goto('/');await p.locator('#continue').tap();
    const hint=p.locator('#hint'),objective=p.locator('#objective');
    await expect(objective).toContainText('Aube dans');
    await expect(p.locator('#time')).toContainText('Pluie');
    await p.screenshot({path:info.outputPath('01-refuge-cap.png')});
    await expect(hint).toContainText('Froid : refuge sous roche · 7 m');
    await expect(hint.getByRole('img',{name:axis!.label,exact:true})).toBeVisible();

    const vitals=p.locator('#vitals'),knob=p.locator('#knob');
    const heat=async()=>Number((await vitals.textContent())!.match(/Chaleur (\d+)/)![1]);
    const joystick=(await p.locator('#joystick').boundingBox())!,input=await c.newCDPSession(p);
    // À pleine course, un sondage navigateur un peu tardif peut faire traverser
    // tout le refuge entre le premier « À l’abri de la pluie » et le relâchement.
    const stickRadius=Math.max(22,Math.min(joystick.width,joystick.height)*.34);
    const approach=stickRadius*(TOUCH_DEAD_ZONE+.42*(1-TOUCH_DEAD_ZONE));
    const x=joystick.x+joystick.width/2,y=joystick.y+joystick.height/2+axis!.dy*approach;
    // Read the actual native actor coordinates emitted by the compiled
    // production renderer. Do not advance its clock or change movement.
    await expect(p.locator('#scene')).toHaveAttribute('data-j6-actor',/"surface":"ground"/);
    await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    let inside:{x:number;z:number;distance:number;heat:number;text:string}|undefined;
    try {
      // Release as soon as the actual frame is safely INSIDE the refuge.
      // A cross-process heat poll while still walking can cross the far edge.
      inside=await p.evaluate(({site,radius})=>new Promise<{x:number;z:number;distance:number;heat:number;text:string}>((resolve,reject)=>{
        const deadline=performance.now()+10_000;
        function sample(){
          const raw=document.querySelector<HTMLCanvasElement>('#scene')?.dataset.j6Actor;
          const text=document.getElementById('vitals')?.textContent??'';
          const actor=raw?JSON.parse(raw):null;
          const distance=actor&&actor.surface==='ground'&&Number.isFinite(actor.x)&&Number.isFinite(actor.z)?Math.hypot(actor.x-site.x,actor.z-site.z):Infinity;
          const heat=Number(text.match(/Chaleur (\d+)/)?.[1]);
          if(distance<radius-.5&&text.includes('À l’abri de la pluie')&&Number.isFinite(heat)){resolve({x:actor.x,z:actor.z,distance,heat,text});return;}
          if(performance.now()>deadline){reject(Error('Native actor never reached a safe interior frame'));return;}
          requestAnimationFrame(sample);
        }sample();
      }),{site:{x:site.x,z:site.z},radius:REFUGE_COVER_RADIUS});
    } finally { await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); }
    expect(inside).toBeDefined();expect(inside!.distance).toBeLessThan(REFUGE_COVER_RADIUS-.5);
    console.log('[refuge-real-release]',JSON.stringify(inside));
    await expect.poll(()=>knob.evaluate(el=>(el as HTMLElement).style.transform)).toBe('');
    await expect(vitals).toContainText('À l’abri de la pluie');
    // The original real heat increase now occurs while stationary, not
    // while deliberately continuing to walk past the sheltered destination.
    await expect.poll(heat).toBeGreaterThan(inside!.heat);
    await expect(hint).not.toContainText('Froid :');
    const atPause=async()=>{
      await p.locator('#pause').tap();
      const saved=restore(await p.evaluate(()=>localStorage.getItem('duskvarn-v1-1')!))!;
      await p.locator('#resume').tap();
      return saved;
    };
    const arrival=await atPause();
    expect(warmth(arrival)).toEqual({covered:true,fire:false});
    expect(Math.hypot(arrival.player.x-site.x,arrival.player.z-site.z)).toBeLessThan(REFUGE_COVER_RADIUS-.07);
    await expect.poll(heat).toBeGreaterThan(Math.round(arrival.player.temp)+1);
    const warmed=await atPause();
    expect([warmed.player.x,warmed.player.z]).toEqual([arrival.player.x,arrival.player.z]);
    expect(warmed.player.temp).toBeGreaterThan(arrival.player.temp+1);
    await expect(vitals).toContainText('À l’abri de la pluie');
    await expect(hint).not.toContainText('Froid :');
    await expect(objective).toContainText('Aube dans');
    await p.screenshot({path:info.outputPath('02-refuge-attente.png')});
  }finally{await c.close();}
});
