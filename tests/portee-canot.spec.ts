import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Browser,type Locator} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {atSea,dist,footInteraction,navigationUnlocked,reach,restore} from '../src/world.ts';

const key='duskvarn-v1-1',canoe='Approche la cale pour embarquer.';
const resource='Approche une branche, un amas de pierre ou une touffe de fibres.';
async function open(browser:Browser,at:string,touch:boolean){
  const c=await browser.newContext(touch?{viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}:{
    viewport:{width:1280,height:720},reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),input=await c.newCDPSession(p),errors:string[]=[];
    const raw=readFileSync(new URL('./fixtures/portee-canot/'+at+'.json',import.meta.url),'utf8');
    const base=new Date('2026-12-21T11:00:00Z');
    p.on('pageerror',e=>errors.push(String(e)));
    await p.clock.install({time:base});await p.clock.pauseAt(new Date(base.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    const step=(ms:number)=>p.clock.runFor(ms);
    const tap=async(sel:Locator)=>{
      if(touch){
        const b=(await sel.boundingBox())!,mid={x:b.x+b.width/2,y:b.y+b.height/2};
        expect(await sel.evaluate((el,p)=>{const a=document.elementFromPoint(p.x,p.y);return !!a&&el.contains(a);},mid)).toBe(true);
        await p.touchscreen.tap(mid.x,mid.y);
      }else{await sel.focus();await p.keyboard.press('Enter');}
      await step(165);
    };
    const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
    const press=async(key:string)=>{await p.keyboard.press(key);await step(165);};
    const action=p.locator('#gather'),notice=p.locator('#notice[role=status]');
    const use=async()=>{if(touch)await tap(action);else await press('e');};
    const towards=async(goal:{x:number,z:number},ms:number)=>{
      const s=await read(),length=dist(s.player,goal), dx=(goal.x-s.player.x)/length,dz=(goal.z-s.player.z)/length;
      if(touch){
        const b=(await p.locator('#joystick').boundingBox())!,org={x:b.x+b.width/2,y:b.y+b.height/2};
        const radius=Math.max(22,Math.min(b.width,b.height)*.34);
        await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[org]});
        await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:org.x+radius*dx,y:org.y+radius*dz}]});
        await holdNativeTouch(()=>step(ms));
        await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }else{
        const keys:string[]=[];if(Math.abs(dx)>=.36)keys.push(dx>0?'d':'a');if(Math.abs(dz)>=.36)keys.push(dz>0?'s':'w');
        for(const k of keys)await p.keyboard.down(k);await step(ms);for(const k of keys)await p.keyboard.up(k);
      }
      await step(121);
    };
    const restart=async()=>{await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap(p.locator('#continue'));};
    await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap(p.locator('#continue'));
    return {c,p,action,notice,read,press,tap,use,towards,restart,errors};
  }catch(e){await c.close();throw e;}
}
for(const touch of [true,false])test('après la caisse, le pas vers la cale est expliqué sans embarquer · '+(touch?'tactile 320×480':'clavier'),async({browser},info)=>{
  test.setTimeout(65000);
  const x=await open(browser,'caisse-prise',touch);
  try{
    await x.restart();const start=await x.read();
    expect(start.cargo).toBe('pris');expect(start.dawn).toBe(true);expect(start.t).toBeGreaterThan(900);
    expect(start.axe).toBe(false);expect(start.visits.ruins).toBe(false);
    expect(start.bag).toEqual({bois:5,pierre:3,fibre:2,baies:0});
    const d=dist(start.player,start.chart.docks.home.land);
    expect(d).toBeCloseTo(3.363,2);expect(footInteraction(start).kind).toBe('none');expect(reach(start)).toBeUndefined();
    await expect(x.action).toHaveAccessibleName('Agir');await expect(x.action).toBeEnabled();
    await expect(x.p.locator('#hint')).toContainText('Canot : encore 1 m');
    await x.use();await expect(x.notice).toHaveText(canoe,{timeout:1600});
    await expect(x.notice).not.toHaveAttribute('data-tone','warn');
    const same=await x.read();
    expect([same.player.x,same.player.z,same.player.a]).toEqual([start.player.x,start.player.z,start.player.a]);
    expect(same.bag).toEqual(start.bag);expect(same.buildings).toEqual(start.buildings);expect(same.nav).toEqual(start.nav);
    await x.p.screenshot({path:info.outputPath('01-cale-hors-de-portee.png')});
    await x.towards(start.chart.docks.home.land,touch?420:480);
    await expect(x.action).toHaveAccessibleName('Embarquer vers l’autre rive');await expect(x.action).toBeEnabled();
    expect(dist((await x.read()).player,start.chart.docks.home.land)).toBeLessThan(2.8);
    await x.use();const at=await x.read();expect(atSea(at)).toBe(true);
    expect(at.bag).toEqual(start.bag);expect(at.cargo).toBe('pris');expect(x.errors).toEqual([]);
  }finally{await x.c.close();}
});
test('avant la vraie aube, même caisse ouverte au même point, pas de conseil pour embarquer',async({browser})=>{
  const x=await open(browser,'avant-aube',true);
  try{
    const s=await x.read();expect(s.cargo).toBe('pris');expect(s.dawn).toBe(false);expect(navigationUnlocked(s)).toBe(false);
    expect(dist(s.player,s.chart.docks.home.land)).toBeCloseTo(3.363,2);expect(footInteraction(s).kind).toBe('none');
    await expect(x.p.locator('#voyage-bar')).toBeHidden();
    await x.use();await expect(x.notice).toHaveText(resource);expect(atSea(await x.read())).toBe(false);
    expect(x.errors).toEqual([]);
  }finally{await x.c.close();}
});
test('loin du quai, le vrai refus de récolte puis Ramasser restent disponibles',async({browser})=>{
  const x=await open(browser,'roche-hors-portee',true);
  try{
    const s=await x.read(),rock=s.nodes.find(n=>n.id==='wild-37')!;
    expect(s.cargo).toBe('pris');expect(dist(s.player,s.rack)).toBeGreaterThan(7.5);expect(reach(s)).toBeUndefined();
    await x.use();await expect(x.notice).toHaveText(resource);
    await x.towards(rock,175);await expect(x.action).toHaveAccessibleName('Ramasser des pierres');
    await x.use();expect((await x.read()).bag.pierre).toBe(s.bag.pierre+1);expect(x.errors).toEqual([]);
  }finally{await x.c.close();}
});
test('au même point sans cible, E conserve le vrai refus de mur puis la pose du foyer',async({browser})=>{
  const x=await open(browser,'caisse-prise',false);
  try{
    const s=await x.read();expect(footInteraction(s).kind).toBe('none');
    await x.press('b');await x.tap(x.p.locator('[data-build=mur]'));
    await expect(x.p.locator('#build-placement-status')).toHaveText('Garde la cale dégagée.');
    await x.press('e');await expect(x.notice).toHaveText('Garde la cale dégagée.');
    expect((await x.read()).bag).toEqual(s.bag);
    await x.tap(x.p.locator('[data-build=feu]'));await expect(x.p.locator('#build-placement-status')).toHaveAttribute('data-valid','true');
    await x.press('e');await expect(x.notice).toHaveText('Le foyer est allumé.');
    const b=await x.read();expect(b.buildings.at(-1)).toMatchObject({kind:'feu',x:61,z:6});
    expect(b.bag).toEqual({bois:2,pierre:0,fibre:2,baies:0});expect(x.errors).toEqual([]);
  }finally{await x.c.close();}
});
