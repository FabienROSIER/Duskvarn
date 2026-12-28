import {holdNativeTouch} from './native-touch-hold.ts';
import {expect,test,type Page} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {assemble,newWorld,restore,serialize,stock,useCable,worldCableRoute,worldCarreletStatus} from '../src/world.ts';

const key='duskvarn-v1-1';
const cases=[
  {name:'bac libre',width:320,height:480,cable:'pret',rope:1,far:true,cold:false,
    tip:'Pour le filet : porte le bloc ou sangle-le au bac libre (1 corde).'},
  {name:'sans corde',width:390,height:844,cable:'pret',rope:0,far:false,cold:false,
    tip:'Filet : à bras. Manque 1 corde.'},
  {name:'bac occupé',width:844,height:390,cable:'descente',rope:1,far:false,cold:false,
    tip:'Pour le filet : porte le bloc. Le bac est occupé.'},
  {name:'câble non monté',width:320,height:480,cable:'aReparer',rope:1,far:false,cold:false,
    tip:'Filet : à bras (bac non monté).'},
  {name:'froid urgent',width:320,height:480,cable:'pret',rope:1,far:false,cold:true,
    tip:'Tu portes le contrepoids.'},
] as const;

async function center(page:Page,selector:string){
  const b=await page.locator(selector).boundingBox();expect(b,selector).not.toBeNull();
  const x=b!.x+b!.width/2,y=b!.y+b!.height/2;
  expect(await page.evaluate(({x,y,selector})=>!!document.elementFromPoint(x,y)?.closest(selector),{x,y,selector}),selector).toBe(true);
  return {x,y};
}
async function clearNotice(page:Page){
  const value=await page.evaluate(()=>{
    const r=(q:string)=>{const a=document.querySelector<HTMLElement>(q)!;return a.checkVisibility()?a.getBoundingClientRect().toJSON():null;};
    const notice=r('#notice');
    const others=Object.fromEntries(['#hint','#gather','#joystick','.cameras','#cable-panel','#hud'].map(q=>[q,r(q)]));
    return {notice,others};
  });
  if(!value.notice)return value; // successful lift is visible in the persistent cap, not an overlay
  const a=value.notice!;
  const off=(b:DOMRect|null)=>!b||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top;
  for(const [q,b] of Object.entries(value.others))expect(off(b as DOMRect|null),JSON.stringify({q,notice:a,other:b})).toBe(true);
  return value;
}

for(const v of cases)test(`premier contrepoids tactile : ${v.name}`,async({browser},info)=>{
  const c=await browser.newContext({viewport:{width:v.width,height:v.height},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),input=await c.newCDPSession(p),s=newWorld(233),errors:string[]=[];
    p.on('pageerror',e=>errors.push(e.message));
    Object.assign(s,{t:v.cold?1550:1040,dawn:true,axe:true,shoalVisited:true,region:'shoal',nav:{mode:'moored',version:1,dock:'shoal'}});
    s.visits.ruins=true;
    if(v.rope){s.bag.fibre=2;expect(assemble(s,'corde').ok).toBe(true);}
    const {block}=worldCarreletStatus(s)!.site,source=worldCableRoute(s).source;
    Object.assign(s.player,source);
    if(v.cable!=='aReparer')expect(useCable(s,{kind:'rig'}).ok).toBe(true);
    if(v.cable==='descente')expect(useCable(s,{kind:'dispatch',amount:1}).ok).toBe(true);
    Object.assign(s.player,{x:block.x+(v.far?-.8:.94),z:block.z,temp:v.cold?32:85});
    const before=serialize(s),clock=new Date('2026-12-20T08:00:00Z');
    await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
    await p.addInitScript(({key,before})=>{if(!localStorage.getItem(key))localStorage.setItem(key,before);},{key,before});
    const run=(ms:number)=>p.clock.runFor(ms);
    const tap=async(sel:string)=>{if(sel==='#gather'||sel==='#cable-heavy')await expect(p.locator(sel)).toBeEnabled();const a=await center(p,sel);await p.touchscreen.tap(a.x,a.y);await run(175);};
    const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
    const grab=p.locator('#gather'),notice=p.locator('#notice');
    const screen=async(name:string)=>{
      const {data}=await input.send('Page.captureScreenshot',{format:'png'});
      await writeFile(info.outputPath(name),Buffer.from(data,'base64'));
    };
    await p.goto('/');await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await expect(p.locator('#scene')).toHaveAttribute('data-stations-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-bac-cable','blender',{timeout:14000});await expect(p.locator('#scene')).toHaveAttribute('data-tether-cable','blender',{timeout:14000});
    await expect(grab).toHaveAccessibleName('Soulever le contrepoids du carrelet');
    await expect(notice).not.toHaveText(/^(Pour le filet|Filet :)/);
    expect((await read()).carrelet).toBeUndefined();
    await tap('#gather');
    await expect(p.locator('#objective')).toHaveText('Tu portes le bloc · à bras');await expect(notice).not.toHaveText(v.tip);
    await expect(p.locator('#scene')).toHaveAttribute('data-gesture','pickup');
    await expect(grab).toHaveAccessibleName('Poser le contrepoids sur sol stable');
    const after=await read();expect(after.carrelet?.state.block.place).toBe('held');
    expect(after.cable?.phase??'aReparer').toBe(v.cable);
    expect(stock(after).corde).toBe(v.rope);expect(after.bag).toEqual(s.bag);
    expect(after.shoal.reserve.left).toBe(s.shoal.reserve.left);
    if(v.cold)await expect(p.locator('#hint')).toContainText('Froid :');
    else await expect(p.locator('#hint')).toContainText('Plateau sous le vent');
    console.log(JSON.stringify({profile:v.name,width:v.width,height:v.height,layout:await clearNotice(p)}));
    await screen('00-premiere-prise.png');
    if(v.width!==320){
      await p.setViewportSize({width:320,height:480});await run(115);
      await expect(p.locator('#objective')).toHaveText('Tu portes le bloc · à bras');await expect(notice).not.toHaveText(v.tip);
      console.log(JSON.stringify({profile:v.name,width:320,height:480,layout:await clearNotice(p)}));
      await screen('03-portrait-court.png');
    }

    if(v.name==='bac libre'){
      await expect(p.locator('#cable-heavy')).toBeHidden();
      const j=await center(p,'#joystick'),dx=source.x-s.player.x,dz=source.z-s.player.z,d=Math.hypot(dx,dz);
      await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[j]});
      await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:j.x+28*dx/d,y:j.y+28*dz/d}]});
      await holdNativeTouch(()=>run(780));
      await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await run(190);
      await expect(p.locator('#objective')).toHaveText('Tu portes le bloc · à bras');await expect(notice).not.toHaveText(v.tip);
      await expect(p.locator('#cable-heavy')).toBeEnabled();
      await expect(p.locator('#cable-heavy')).toHaveText('Sangler · 1 corde');await center(p,'#cable-heavy');
      console.log(JSON.stringify({profile:'station',layout:await clearNotice(p)}));
      await screen('01-portee-station.png');
      await tap('#cable-heavy');
      const dispatched=await read();expect(dispatched.carrelet?.state.block.place).toBe('descending');
      expect(stock(dispatched).corde).toBe(0);expect(dispatched.shoal.reserve.left).toBe(4);
    }else if(v.name==='sans corde'){
      await expect(p.locator('#cable-heavy')).toBeDisabled();
      await tap('#gather');expect((await read()).carrelet?.state.block.place).toBe('ground');
      await p.reload();await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');
      await expect(notice).not.toHaveText(/^(Pour le filet|Filet :)/);
      await tap('#gather');await expect(p.locator('#objective')).toHaveText('Tu portes le bloc · à bras');
      expect((await read()).carrelet?.state.block.place).toBe('held');
    }else if(v.cable!=='pret')await expect(p.locator('#cable-heavy')).toBeHidden();
    expect(errors).toEqual([]);
  }finally{await c.close();}
});
