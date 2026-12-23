import {waitRefugeReady} from './refuge-ready.ts';
import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type BrowserContext,type Locator} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {dist,restore,serialize,stock,warmth} from '../src/world.ts';

const key='duskvarn-v1-1', fixtures=JSON.parse(readFileSync(new URL('./fixtures/carte-atelier-rivage.v1.json',import.meta.url),'utf8'));
async function open(c:BrowserContext,saved:unknown){
  const p=await c.newPage(),input=await c.newCDPSession(p),time=new Date('2026-12-21T14:00:00Z');
  const raw=JSON.stringify(saved),s=restore(raw)!;expect(serialize(s)).toBe(raw);
  const errors:string[]=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.clock.install({time});await p.clock.pauseAt(new Date(time.getTime()+1200));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
  await p.goto('/');
  const press=async(l:Locator)=>{
    const b=(await l.boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2;
    expect(await l.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y})).toBe(true);
    await p.touchscreen.tap(x,y);await p.clock.runFor(120);
  };
  const tap=(q:string)=>press(p.locator(q));
  const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
  const bytes=()=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await p.clock.runFor(280);
  return {p,input,press,tap,read,bytes,errors};
}
for(const [seed,width,height,oldDistance,newDistance] of [[42,320,480,'60 m · O','15 m · NO'],[233,844,390,'65 m · SO','15 m · O']] as const){
  test('le second atelier est retrouvable sur la carte jusqu’aux vraies récoltes, '+width+'×'+height,async({browser},info)=>{
    test.setTimeout(75_000);
    const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width,height},reducedMotion:'reduce'});
    try{
      const fixture=fixtures[seed].loin,{p,input,press,tap,read,bytes,errors}=await open(c,fixture);
      const chart=p.locator('#map-panel'),legend=chart.locator('#map-legend'),objective=p.locator('#objective'),marker=chart.locator('[data-repere=atelier-rivage]');
      const hint=p.locator('#hint');
      await expect(objective).toHaveText('Au Rivage · exploration libre');
      await expect(hint).toContainText('Froid : cherche un abri et un feu');await expect(hint.locator('[role=img]')).toHaveCount(0);
      await tap('#map-open');
      await expect(legend.getByText('Camp',{exact:true}).locator('..')).toContainText(oldDistance);
      await expect(marker).toHaveCount(1);
      const line=legend.getByText('Atelier du Rivage',{exact:true}).locator('..');
      await expect(line).toContainText(newDistance);
      await line.scrollIntoViewIfNeeded();await expect(line).toBeInViewport({ratio:1});
      await p.screenshot({path:info.outputPath('atelier-camp-deux-reperes.png')});
      const before=await bytes();await read();expect(await bytes()).toEqual(before);
      const close=chart.locator('#map-close');await close.scrollIntoViewIfNeeded();await press(close);
      const start=await read(),garden=start.buildings.find(o=>o.kind==='jardin')!,saw=start.buildings.find(o=>o.kind==='scierie')!,home=fixtures[seed].apres.player;
      const working=(s:typeof start)=>warmth(s).covered&&warmth(s).fire&&[garden,saw].every(site=>dist(s.player,site)<=3.40);
      let s=start;
      const b=(await p.locator('#joystick').boundingBox())!,j={x:b.x+b.width/2,y:b.y+b.height/2},r=Math.max(22,Math.min(b.width,b.height)*.34);
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...j,id:1}]});
      try{await holdNativeTouch(async()=>{
        for(let i=0;i<35&&!working(s)&&dist(s.player,home)>.16;i++){
          const d=dist(s.player,home),angle=Math.atan2(home.x-s.player.x,home.z-s.player.z);
          await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:j.x+r*Math.sin(angle),y:j.y+r*Math.cos(angle),id:1}]});
          await p.clock.runFor(Math.max(45,Math.min(240,Math.floor(d/4.7*1000-18))));s=await read();
        }
      });}finally{await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
      expect(working(s)).toBe(true);expect(s.player.hp).toBe(100);
      await tap('#craft');await tap('#workshop nav button:nth-child(4)');
      for(const post of ['Potager','Scierie']){
        const harvest=p.locator('.camp-card').filter({hasText:post}).getByRole('button',{name:/Récupérer ×/});
        await expect(harvest).toBeEnabled();await harvest.scrollIntoViewIfNeeded();await press(harvest);
      }
      const got=await read();expect(got.bag.fibre).toBe(5);expect(stock(got).planche).toBe(3);expect(got.player.hp).toBe(100);
      expect(got.shoalVisited).toBe(false);expect(got.visits.ruins).toBe(false);expect(got.axe).toBe(false);
      await tap('#close-book');await tap('#map-open');await expect(marker).toHaveCount(1);
      await expect(legend.getByText('Atelier du Rivage',{exact:true})).toBeVisible();
      expect(errors).toEqual([]);
    }finally{await c.close();}
  });
}
test('près du premier foyer, le potager ne crée pas de deuxième repère',async({browser})=>{
  const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:480},reducedMotion:'reduce'});
  try{
    const {p,tap,read,errors}=await open(c,fixtures[42].proche);
    // Les modèles authentiques du refuge et du camp proche sont nécessaires au geste.
    await waitRefugeReady(p,true);
    await expect(p.locator('#scene')).toHaveAttribute('data-potager','blender',{timeout:14000});
    await expect(p.locator('#scene')).toHaveAttribute('data-foyer',/^(rivage|blender)$/,{timeout:14000});
    await p.clock.runFor(150);
    await expect(p.locator('#pause-panel')).toBeHidden();
    await tap('#map-open');
    const chart=p.locator('#map-panel');
    await expect(chart.locator('[data-repere=camp]')).toHaveCount(1);
    await expect(chart.locator('[data-repere=atelier-rivage]')).toHaveCount(0);
    await tap('#map-close');
    await expect(p.locator('#gather')).toHaveAccessibleName('Récolter 5 fibres au potager');
    await tap('#gather');
    expect((await read()).bag.fibre).toBe(5);
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
