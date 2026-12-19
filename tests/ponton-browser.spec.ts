import {expect,test,type Page} from '@playwright/test';
import {act,atSea,boatPose,dist,newWorld,restore,serialize,step,type State} from '../src/world.ts';
const key='duskvarn-v1-1';
function ready(seed:number){
 const s=newWorld(seed);
 Object.assign(s.player,s.rack);
 s.t=1510;s.axe=true;s.dawn=true;s.visits.ruins=true;
 return s;
}
async function fixture(p:Page,s:State){
 await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
 await p.goto('/');
 await p.locator('#continue').click();
}
const read=async(p:Page)=>restore(await p.evaluate(k=>localStorage.getItem(k)!,key))!;
function nearShoal(){
 const s=ready(233);
 act(s);
 for(const point of [...s.chart.routes.large,s.chart.docks.shoal.berth]){
  for(let i=0;i<1400;i++){
   const boat=boatPose(s),gap=dist(boat,point);
   if(gap<1.6&&Math.abs(boat.speed)<.48)break;
   const d=Math.atan2(point.x-boat.x,point.z-boat.z)-boat.heading;
   const angle=Math.atan2(Math.sin(d),Math.cos(d));
   const th=Math.abs(angle)>.63||gap<1.4?0:gap<6?.47:1;
   step(s,1/60,{x:0,z:0},false,{steer:Math.max(-1,Math.min(1,angle*2.9)),throttle:th});
  }
 }
 return s;
}
test('le vrai débarquement attend le ponton texturé sans déplacer le canot ni le joueur',async({browser},info)=>{
  test.setTimeout(65000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const near=nearShoal();
    let asked=false, release=()=>{};
    const gate=new Promise<void>(r=>{release=r;});
    await p.route('**/ponton-goulet-*.glb',async route=>{
      asked=true; await gate;await route.continue();
    });
    try{
      p.on('pageerror',e=>error.push(e.message));
      await fixture(p,near);
      const canvas=p.locator('canvas');
      await expect(p.locator('#hint')).toContainText('Accoster');
      await p.locator('#gather').tap();
      const landed=await read(p);
      expect(landed.region).toBe('shoal');
      expect(landed.nav).toEqual({version:1,dock:'shoal',mode:'moored'});
      expect(dist(landed.player,near.chart.docks.shoal.land)).toBeLessThan(2.8);
      await expect(canvas).toHaveAttribute('data-ponton','secours');
      await expect.poll(()=>asked).toBe(true);
      await p.screenshot({path:info.outputPath('01-ponton-goulet-secours-portrait.png')});
      release();
      await expect(canvas).toHaveAttribute('data-ponton','blender',{timeout:14000});
      expect(boatPose(await read(p))).toEqual(boatPose(landed));
      await p.screenshot({path:info.outputPath('02-ponton-goulet-blender-portrait.png')});
      await p.locator('#gather').tap();
      expect(atSea(await read(p))).toBe(true);
      await expect(p.locator('#hint')).toContainText('Manche vers le haut');
      expect(error).toEqual([]);
    }finally{release();}
  }finally{await c.close();}
});
test('le ponton absent ne bloque pas la rive ; relancer le modèle depuis Pause conserve les ancrages',async({page},info)=>{
  test.setTimeout(55000);
  await page.setViewportSize({width:1280,height:720});
  const near=nearShoal();
  let requests=0;
  await page.route('**/ponton-goulet-*.glb',r=>{requests++;return r.abort();});
  await fixture(page,near);
  await expect(page.locator('#hint')).toContainText('Accoster');
  await page.locator('#gather').click();
  await expect.poll(()=>requests).toBe(1);
  const landed=await read(page);
  expect(landed.region).toBe('shoal');
  const canvas=page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-ponton','secours');
  await page.locator('#pause').click();
  await expect(page.locator('#models-status')).toContainText('Ponton du Goulet · secours');
  await page.unroute('**/ponton-goulet-*.glb');
  await page.locator('#retry-models').click();
  await expect(canvas).toHaveAttribute('data-ponton','blender',{timeout:14000});
  await expect(page.locator('#models-status')).toContainText('Ponton du Goulet · Blender');
  await page.locator('#resume').click();
  await page.screenshot({path:info.outputPath('03-ponton-goulet-blender-pc.png')});
  expect((await read(page)).chart.docks.shoal).toEqual(near.chart.docks.shoal);
  expect((await read(page)).player.x).toEqual(landed.player.x);
  await page.locator('#gather').click();
  expect(atSea(await read(page))).toBeTruthy();
});
