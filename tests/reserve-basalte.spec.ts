import {expect,test,type Browser} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {dist,newWorld,restore,serialize,voyageStatus,type State} from '../src/world.ts';
const key='duskvarn-v1-1';

function atBerth(seed:number,time:number){
  const s=newWorld(seed),f=s.chart.forward,berth=s.chart.docks.shoal.berth,heading=Math.atan2(f.x,f.z);
  s.t=time;s.dawn=s.axe=s.visits.ruins=true;s.passage='large';
  s.nav={version:1,mode:'sailing',lastDock:'home',...berth,heading,speed:0};
  Object.assign(s.player,berth,{a:heading,temp:75});
  expect(voyageStatus(s).action).toBe('dock');
  return s;
}
async function boot(browser:Browser,s:State,fallback=false){
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();
  const clock=new Date('2026-12-20T01:39:00Z');
  // Unique indexed draw of the 272-triangle authored dedicated reserve across tracked GLBs.
  await p.addInitScript(()=>{
    const w=window as Window&{__reserveDraws:number};w.__reserveDraws=0;
    const proto=WebGL2RenderingContext.prototype,previous=proto.drawElements;
    proto.drawElements=function(mode,n,type,offset){if(mode===4&&n===816)w.__reserveDraws++;return previous.call(this,mode,n,type,offset);};
  });
  const drawn=async()=>{await p.evaluate(()=>{(window as Window&{__reserveDraws:number}).__reserveDraws=0;});await p.clock.runFor(95);await expect.poll(()=>p.evaluate(()=>(window as Window&{__reserveDraws:number}).__reserveDraws)).toBeGreaterThan(0);};
  let refused=0;
  if(fallback)await p.route('**/reserve-basalte-*.glb',async route=>{refused++;await route.abort();});
  await p.clock.install({time:clock});await p.clock.pauseAt(new Date(clock.getTime()+1000));
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw)},{key,raw:serialize(s)});
  await p.goto('/');
  const input=await c.newCDPSession(p);
  const touch=async(x:number,y:number)=>input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  const release=async()=>input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const tap=async(sel:string)=>{
    const b=(await p.locator(sel).boundingBox())!;
    expect(b,sel).not.toBeNull();
    await touch(b.x+b.width/2,b.y+b.height/2);await release();await p.clock.runFor(190);
  };
  const walk=async(ms:number)=>{
    const b=(await p.locator('#joystick').boundingBox())!;
    await touch(b.x+b.width/2+29,b.y+b.height/2);
    await p.clock.runFor(ms);await release();await p.clock.runFor(145);
  };
  const read=async()=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
  await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await expect(p.locator('#scene')).toHaveAttribute('data-ponton','blender',{timeout:14000});
  return {c,p,tap,walk,read,drawn,refused:()=>refused};
}

for(const wet of [false,true])test('réserve Blender à son vrai point après Accoster : '+(wet?'pluie':'sec'),async({browser},info)=>{
  test.setTimeout(80000);
  const init=atBerth(233,wet?1537:1492);
  const {c,p,tap,walk,read,drawn}=await boot(browser,init);
  try{
    await expect(p.locator('#gather span')).toHaveText('Accoster');await tap('#gather');
    expect((await read()).region).toBe('shoal');
    const scene=p.locator('#scene');
    for(let i=0;i<6&&(await scene.getAttribute('data-reserve-haute-modele'))!=='blender';i++){
      await p.waitForTimeout(140);await p.clock.runFor(95);
    }
    await expect(scene).toHaveAttribute('data-reserve-haute-modele','blender',{timeout:2600});
    await walk(2500);await walk(4900);
    await expect(p.locator('#gather span')).toHaveText('Ramasser');
    await expect(scene).toHaveAttribute('data-reserve-haute','visible');
    await drawn();
    await p.screenshot({path:info.outputPath(wet?'apres-pluie.png':'apres-sec.png')});
    await tap('#gather');
    const after=await read();
    expect(after.shoal.reserve).toMatchObject({id:init.shoal.reserve.id,x:init.shoal.reserve.x,z:init.shoal.reserve.z});
    expect(dist(after.player,init.shoal.reserve)).toBeLessThan(3);
    expect(after.bag.pierre).toBe(1);
    expect(after.shoal.nodes[0].left).toBe(3);
    await expect(scene).toHaveAttribute('data-reserve-haute','visible');
    if(wet){
      await tap('#camera-right');
      for(let i=0;i<4;i++)await tap('#camera-out');
      await expect(p.locator('#gather span')).toHaveText('Ramasser');
      await p.screenshot({path:info.outputPath('apres-pluie-recule.png')});
    }
    for(let i=0;i<3;i++)await tap('#gather');
    const empty=await read();
    expect(empty.bag.pierre).toBe(4);expect(empty.shoal.nodes[0].left).toBe(0);
    await expect(scene).toHaveAttribute('data-reserve-haute','masquee');
    await tap('#pause');
    const bytes=await p.evaluate(k=>localStorage.getItem(k)!,key);
    await p.reload();expect(await p.evaluate(k=>localStorage.getItem(k)!,key)).toBe(bytes);
    await expect(p.locator('#continue')).toBeEnabled();await tap('#continue');await expect(scene).toHaveAttribute('data-reserve-haute','masquee');
  }finally{await c.close();}
});

test('GLB refusé sur une autre graine : la réserve de secours reste récoltable',async({browser})=>{
  const s=newWorld(317);
  s.t=1537;s.dawn=s.axe=s.visits.ruins=s.shoalVisited=true;s.region='shoal';
  s.nav={version:1,mode:'moored',dock:'shoal'};Object.assign(s.player,{x:s.shoal.reserve.x-1.6,z:s.shoal.reserve.z,a:Math.PI/2});
  const {c,p,tap,read,drawn,refused}=await boot(browser,s,true);
  try{
    await expect.poll(refused).toBe(1);
    const scene=p.locator('#scene');
    await expect(scene).toHaveAttribute('data-reserve-haute-transport','indisponible');
    await expect(scene).toHaveAttribute('data-reserve-haute-modele','blender-synchrone');
    const jpeg=readFileSync(new URL('../art/reserve-basalte/textures/basalte-web.jpg',import.meta.url)).toString('base64');
    // Vérifie le décodage JPEG réel dans Chromium, pas le shim CPU.
    const pixels=await p.evaluate(async jpeg=>{
      const blob=new Blob([Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0))],{type:'image/jpeg'});
      const bitmap=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'});
      const c=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=c.getContext('2d')!;
      ctx.drawImage(bitmap,0,0);
      const data=ctx.getImageData(0,0,c.width,c.height).data;
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
      bitmap.close();return {width:c.width,height:c.height,digest};
    },jpeg);
    expect(pixels).toEqual({width:288,height:192,digest:'2ef8262ab5870ad33eb5dd8387c2b844832cccc60d8e498f139a630fe8ebbf94'});
    await expect(scene).toHaveAttribute('data-reserve-haute','visible');
    await expect(p.locator('#gather span')).toHaveText('Ramasser');
    await drawn();
    await tap('#gather');expect((await read()).bag.pierre).toBe(1);expect((await read()).shoal.nodes[0].left).toBe(3);
    for(let i=0;i<3;i++)await tap('#gather');
    await expect(scene).toHaveAttribute('data-reserve-haute','masquee');
    expect((await read()).bag.pierre).toBe(4);
  }finally{await c.close();}
});
