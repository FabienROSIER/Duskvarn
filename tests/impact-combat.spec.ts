import {waitFendReady} from './fend-ready.ts';
import {expect,test,type Page} from '@playwright/test';
import {newWorld,place,serialize,type State} from '../src/world.ts';

const SAVE='duskvarn-v1-1';
const portrait={viewport:{width:320,height:568},hasTouch:true,isMobile:true};
test.describe.configure({timeout:60_000});
const impact=(p:Page)=>p.locator('#combat-impact');
const read=(p:Page)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)!),SAVE);
type Seen={text:string;notice:string;target:string;placement:string;visible:boolean;bounds:{x:number;y:number;width:number;height:number};animation:string;pointerEvents:string};
type Signals={motion:number[];haptics:number[]};
type Instrumented=Window&{lastImpact?:Seen;feedbackSignals:Signals;firstOutgoing?:{impact:Seen;signals:Signals}};
async function boot(p:Page,s:State){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key:SAVE,raw:serialize(s)});
  await p.addInitScript(()=>{
    const signals=(window as Instrumented).feedbackSignals={motion:[],haptics:[]};
    const animate=HTMLElement.prototype.animate;
    HTMLElement.prototype.animate=function(frames,options){
      if(this.id==='scene'&&typeof options==='object'&&typeof options.duration==='number')signals.motion.push(options.duration);
      return animate.call(this,frames,options);
    };
    Object.defineProperty(navigator,'vibrate',{value:(duration:number)=>{signals.haptics.push(duration);return true;}});
  });
  await p.goto('/');
  await p.evaluate(()=>{
    const node=document.getElementById('combat-impact');
    if(!node)return;
    const detect=()=>{
      if(node.hidden)return;
      const style=getComputedStyle(node);
      const w=window as Instrumented;
      const record=w.lastImpact={
        text:node.textContent??'',notice:document.getElementById('notice')?.textContent??'',target:node.dataset.target??'',placement:node.dataset.placement??'',visible:true,
        bounds:node.getBoundingClientRect().toJSON(),animation:style.animationName,pointerEvents:style.pointerEvents,
      };
      // The enemy can counter while a screenshot is being written. Keep the
      // appearance and the signals from the actual outgoing impact frame.
      if(record.target==='fend-sel'&&!w.firstOutgoing){
        const {motion,haptics}=w.feedbackSignals;
        w.firstOutgoing={impact:record,signals:{motion:[...motion],haptics:[...haptics]}};
      }
    };
    new MutationObserver(detect).observe(node,{attributes:true,attributeFilter:['hidden']});
  });
  await p.locator('#continue').tap();if(s.enemy)await waitFendReady(p);
}
const signals=(p:Page)=>p.evaluate(()=>(window as Instrumented).feedbackSignals);
const seen=(p:Page)=>p.evaluate(()=>(window as Instrumented).lastImpact);
function unobstructive(record:Seen){
  const box=record.bounds;
  expect(box.width).toBeGreaterThan(0);expect(box.height).toBeGreaterThan(0);
  expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(320);
  expect(box.y).toBeGreaterThan(80);expect(box.y+box.height).toBeLessThan(410);
  expect(record.pointerEvents).toBe('none');
}

test('portrait : le coup de hache qui atteint le Fend-Sel est signé à côté de lui',async({browser},info)=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage(),s=newWorld(42);
  try{
    s.t=736;s.axe=true;s.player.a=0;s.enemySeen=true;
    s.enemy={x:s.player.x,z:s.player.z+1.75,a:Math.PI,hp:42,phase:'alerte',timer:4.7,spent:false};
    await boot(p,s);await p.locator('#attack').tap();
    const outgoing=()=>p.evaluate(()=>(window as Instrumented).firstOutgoing);
    await expect.poll(outgoing).toBeDefined();
    const first=(await outgoing())!;
    expect(first.impact).toMatchObject({text:'Fend-Sel touché',target:'fend-sel',placement:'nearby'});
    unobstructive(first.impact);
    expect(first.impact.notice).toContain('repoussé');
    expect((await read(p)).enemy.hp).toBe(19);
    expect(first.signals).toEqual({motion:[90],haptics:[14]});
    await p.screenshot({path:info.outputPath('coup-porte.png')});
    await expect(impact(p)).toBeHidden();
  }finally{await ctx.close();}
});

test('portrait mouvement réduit : le vrai choc adverse est indiqué près de Vie, sans animation',async({browser},info)=>{
  const ctx=await browser.newContext({...portrait,reducedMotion:'reduce'}),p=await ctx.newPage(),s=newWorld(42);
  try{
    s.t=736;s.axe=true;s.player.a=0;s.enemySeen=true;
    s.enemy={x:s.player.x,z:s.player.z+2.7,a:Math.PI,hp:42,phase:'charge',timer:.65,spent:false};
    await boot(p,s);
    await expect(impact(p)).toBeVisible();
    await p.screenshot({path:info.outputPath('coup-recu-stable.png')});
    expect(await seen(p)).toMatchObject({text:'Tu es touché',target:'survivor',placement:'hud',animation:'none'});
    unobstructive((await seen(p))!);
    await expect(p.locator('#vitals')).toContainText('Vie 80');
    await p.locator('#pause').tap();await expect(impact(p)).toBeHidden();
    expect((await read(p)).player.hp).toBe(80);
    expect(await signals(p)).toEqual({motion:[],haptics:[]});
  }finally{await ctx.close();}
});

test('une charge reçue par la palissade et un coup dans le mur ne produisent aucun signe de dégâts',async({browser})=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage(),s=newWorld(42);
  try{
    s.t=735;s.axe=true;s.player.a=0;s.enemySeen=true;s.bag.bois=3;s.bag.fibre=1;
    const wall={x:s.spawn.x,z:s.spawn.z+1.3};
    expect(place(s,'mur',wall,0).ok).toBe(true);
    Object.assign(s.player,{x:wall.x,z:wall.z-.58});
    s.enemy={x:wall.x,z:wall.z+1.55,a:Math.PI,hp:42,phase:'alerte',timer:3.0,spent:false};
    await boot(p,s);
    await p.locator('#attack').tap();
    await expect(p.locator('#notice')).toHaveText('Le mur intercepte le coup.');
    await expect(impact(p)).toBeHidden();
    await expect(p.locator('#notice')).toHaveText('La palissade arrête la charge.',{timeout:15_000});
    await expect(impact(p)).toBeHidden();
    await p.locator('#pause').tap();
    const saved=await read(p);expect(saved.player.hp).toBe(100);expect(saved.enemy.hp).toBe(42);
    expect(await seen(p)).toBeUndefined();
    expect(await signals(p)).toEqual({motion:[],haptics:[]});
  }finally{await ctx.close();}
});

test('en plein jour hors combat, un vrai coup dans le vide ne signale aucun dégât',async({browser})=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage(),s=newWorld(42);
  try{
    s.t=120;s.axe=true;s.enemy=null;s.enemySeen=false;
    await boot(p,s);
    await p.locator('#attack').tap();
    await expect(p.locator('#notice')).toHaveText('Coup dans le vide.');
    await expect(impact(p)).toBeHidden();
    expect(await seen(p)).toBeUndefined();
    expect(await signals(p)).toEqual({motion:[],haptics:[]});
    await p.locator('#pause').tap();
    expect((await read(p)).player.hp).toBe(100);
  }finally{await ctx.close();}
});

test('sur tactile un dégât reçu produit une secousse et une vibration distinctes',async({browser})=>{
  const ctx=await browser.newContext(portrait),p=await ctx.newPage(),s=newWorld(42);
  try{
    s.t=736;s.axe=true;s.player.a=0;s.enemySeen=true;
    s.enemy={x:s.player.x,z:s.player.z+2.7,a:Math.PI,hp:42,phase:'charge',timer:.65,spent:false};
    await boot(p,s);await expect(impact(p)).toBeVisible();
    expect(await signals(p)).toEqual({motion:[145],haptics:[32]});
    await expect(p.locator('#vitals')).toContainText('Vie 80');
  }finally{await ctx.close();}
});
