import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {dist,restore,worldCarreletStatus,type P} from '../src/world.ts';

const raw=readFileSync(new URL('./fixtures/contrepoids-dernier-souffle-233.v5.json',import.meta.url),'utf8');
const key='duskvarn-v1-1';
test('la chute tactile laisse un point consultable, puis la vraie prise le retire',async({browser},info)=>{
  test.setTimeout(140_000);
  const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:480},reducedMotion:'reduce'});
  const errors:string[]=[];
  try{
    const boot=async()=>{
      const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));
      const date=new Date('2026-12-21T11:00:00Z');
      await p.clock.install({time:date});await p.clock.pauseAt(new Date(date.getTime()+1000));
      await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
      await p.goto('/');
      // Moins de scènes WebGL sur CI. Pas du monde inchangé ; chaque trame est sous le plafond de 75 ms.
      await p.evaluate(()=>{window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),66);window.cancelAnimationFrame=clearTimeout;});
      const touch=await c.newCDPSession(p);
      const run=(ms:number)=>p.clock.runFor(ms);
      const tap=async(sel:string)=>{
        const rect=await p.locator(sel).boundingBox();expect(rect,sel).not.toBeNull();
        const x=rect!.x+rect!.width/2,y=rect!.y+rect!.height/2;
        expect(await p.evaluate(({x,y,sel})=>document.elementFromPoint(x,y)?.closest(sel)!==null&&
          !!document.elementFromPoint(x,y),{x,y,sel}),sel+' à portée du pouce').toBe(true);
        await p.touchscreen.tap(x,y);
      };
      const state=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
      const walk=async(goal:P,reach:number)=>{
        for(let i=0;i<24;i++){
          const s=await state(),d=dist(s.player,goal);if(d<=reach){await run(145);return;}
          const b=(await p.locator('#joystick').boundingBox())!,cx=b.x+b.width/2,cz=b.y+b.height/2,r=Math.min(b.width,b.height)*.34;
          await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx+r*(goal.x-s.player.x)/d,y:cz+r*(goal.z-s.player.z)/d}]});
          await run(Math.max(66,Math.min(990,Math.ceil((d-reach+.09)/4.3*1000/66)*66)));
          await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await run(66);
        }
        throw new Error('Dalle non atteinte '+JSON.stringify({goal,position:(await state()).player}));
      };
      const shot=async(name:string)=>p.screenshot({path:info.outputPath(name)});
      await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await run(66);await expect(p.locator('#scene')).toHaveAttribute('data-contrepoids-modele','blender');return {p,run,tap,state,walk,shot};
    };
    let x=await boot();await x.run(630);await expect(x.p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});
    const death=await x.state(),block=worldCarreletStatus(death)!;
    expect(death.died).toBe(1);expect(death.player.hp).toBe(85);expect(death.axe).toBe(true);
    expect(death.bag).toEqual({bois:8,pierre:4,fibre:3,baies:3});
    expect(block.phase).toBe('ground');expect(dist(block.blockAt!,death.player)).toBeGreaterThan(23);
    await expect(x.p.locator('#notice')).toContainText('Tu reprends connaissance');
    await expect(x.p.locator('#notice')).toBeInViewport({ratio:1});
    await expect(x.p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
    await x.shot('01-vrai-regain.png');
    async function checkMap(name:string,hasMarker:boolean){
      await x.tap('#map-open');
      const point=x.p.locator('#map-svg [data-repere="contrepoids"]');
      const row=x.p.locator('#map-legend .chart-row').filter({hasText:'Contrepoids posé'});
      // Vérifier carte et conseil local sur le même rouge sans court-circuiter les vrais contrôles.
      await expect.soft(point).toHaveCount(hasMarker?1:0,{timeout:1000});
      await expect.soft(row).toHaveCount(hasMarker?1:0,{timeout:1000});
      if(await row.count()){
        await expect(row).toBeInViewport({ratio:1});
        await expect(row.locator('small')).toContainText(/(?:24 m · E|Ici)/);
      }
      await expect(x.p.locator('#map-close')).toBeInViewport({ratio:1});await x.shot(name);
      await x.tap('#map-close');
    }
    await checkMap('02-carte-apres-chute.png',true);
    await x.p.close(); x=await boot();await x.run(210);await expect(x.p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});
    expect((await x.state()).died).toBe(1);expect(worldCarreletStatus(await x.state())?.blockAt).toEqual(block.blockAt);
    await checkMap('03-carte-apres-reouverture.png',true);
    await x.walk({x:132.86,z:.10},.26);
    const hint=x.p.locator('#hint');
    await expect.soft(hint).toContainText(/contrepoids posé.*carte/i,{timeout:1000});
    await expect.soft(hint).not.toContainText('près de la réserve haute',{timeout:1000});
    await expect(hint.locator('.direction-mark')).toHaveCount(0);
    await x.shot('04-levier-sans-fausse-route.png');
    await x.walk(death.shoal.plateau,1.14);await x.walk(block.blockAt!,1.23);
    await expect(x.p.locator('#gather')).toHaveAccessibleName('Soulever le contrepoids du carrelet');
    await x.tap('#gather');await x.run(165);
    await expect(x.p.locator('#scene')).toHaveAttribute('data-contrepoids-phase','held');
    await checkMap('05-bloc-souleve.png',false);
    await x.walk(death.shoal.plateau,1.14);await x.walk(death.chart.docks.shoal.land,.34);
    await expect(x.p.locator('#gather')).toHaveAccessibleName('Poser le contrepoids sur sol stable');
    await x.tap('#gather');await x.run(165);
    await expect(x.p.locator('#gather')).toHaveAccessibleName('Rembarquer vers le premier rivage');
    await expect(x.p.locator('#quay-lift')).toHaveAccessibleName('Soulever le bloc');
    await expect(x.p.locator('#quay-lift')).toBeInViewport({ratio:1});
    await x.shot('06-a-la-cale-deux-vrais-gestes.png');
    await checkMap('07-bloc-laisse-a-la-cale.png',true);
    await x.tap('#quay-lift');await x.run(165);
    await expect(x.p.locator('#scene')).toHaveAttribute('data-contrepoids-phase','held');
    await checkMap('08-reprise-choisie-a-la-cale.png',false);
    await x.walk(block.site.lever,1.46);await expect(x.p.locator('#gather')).toHaveAccessibleName('Installer le contrepoids au carrelet');
    await x.tap('#gather');await x.run(165);
    expect(worldCarreletStatus(await x.state())?.phase).toBe('mounted');expect((await x.state()).died).toBe(1);
    await checkMap('09-pas-de-repere-apres-montage.png',false);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
