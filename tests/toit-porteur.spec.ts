import {expect,test,type Browser,type Locator} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {dist,isWet,restore,warmth,worldCarreletStatus} from '../src/world.ts';

const key='duskvarn-v1-1',roof={x:143,z:7};
type View={width:number;height:number;motion:'reduce'|'no-preference'};
const tall:View={width:320,height:480,motion:'reduce'},wide:View={width:844,height:390,motion:'no-preference'};
async function open(browser:Browser,view:View,at:string){
  const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:view.width,height:view.height},reducedMotion:view.motion});
  try{
    const p=await c.newPage(),error:string[]=[];p.on('pageerror',e=>error.push(String(e)));
    const raw=readFileSync(new URL('./fixtures/toit-porteur/'+at+'.json',import.meta.url),'utf8');
    const base=new Date('2026-12-21T11:00:00Z');
    await p.clock.install({time:base});await p.clock.pauseAt(new Date(base.getTime()+1000));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
    const step=(ms:number)=>p.clock.runFor(ms);
    const tap=async(l:Locator,ms=175)=>{
      const b=(await l.boundingBox())!,mid={x:b.x+b.width/2,y:b.y+b.height/2};
      expect(await l.evaluate((el,p)=>{const a=document.elementFromPoint(p.x,p.y);return !!a&&el.contains(a);},mid)).toBe(true);
      await p.touchscreen.tap(mid.x,mid.y);if(ms)await step(ms);
    };
    const read=async()=>restore(await p.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(k)!;},key))!;
    await p.goto('/');
    await expect(p.locator('#continue')).toBeEnabled();await tap(p.locator('#continue'));
    await step(550);
    const scene=p.locator('#scene'), action=p.locator('#gather');
    await expect(scene).toHaveAttribute('data-toit-rendus','1|0');
    await expect(scene).toHaveAttribute('data-hero','blender');
    await expect(scene).toHaveAttribute('data-carrelet-modele','blender');
    return {c,p,scene,action,read,step,tap,error};
  }catch(e){await c.close();throw e;}
}
for(const {view,at,distance} of [
  {view:tall,at:'sortie-197',distance:1.97},{view:wide,at:'entree-215',distance:2.15}
])test('la toile ne masque pas le porteur au bord du toit · '+view.width,async({browser},info)=>{
  test.setTimeout(80000);
  const x=await open(browser,view,at);
  try{
    const before=await x.read();
    expect(dist(roof,before.player)).toBeCloseTo(distance,2);expect(isWet(before.t)).toBe(true);
    expect(warmth(before)).toEqual({covered:true,fire:true});expect(worldCarreletStatus(before)?.phase).toBe('held');
    await expect(x.scene).toHaveAttribute('data-toit-proche','voilee',{timeout:1400});
    await expect(x.action).toHaveAccessibleName('Poser le contrepoids sur sol stable');
    await x.p.screenshot({path:info.outputPath('01-porteur-visible.png')});
    // Le même porteur, la même toile, mais deux crans de caméra : elle est désormais sur le côté.
    await x.tap(x.p.locator('#camera-right'));await x.tap(x.p.locator('#camera-right'),340);
    await expect(x.scene).toHaveAttribute('data-toit-proche','aucun');
    const side=await x.read();
    expect([side.player.x,side.player.z,side.player.a,side.player.hp]).toEqual([before.player.x,before.player.z,before.player.a,100]);
    expect(side.buildings).toEqual(before.buildings);expect(side.bag).toEqual(before.bag);
    expect(warmth(side)).toEqual(warmth(before));expect(worldCarreletStatus(side)?.phase).toBe('held');
    await x.p.screenshot({path:info.outputPath('02-toile-laterale-opaque.png')});
    if(view===wide){
      await x.tap(x.p.locator('#camera-left'));await x.tap(x.p.locator('#camera-left'),340);
      await expect(x.scene).toHaveAttribute('data-toit-proche','voilee');
      await x.tap(x.p.locator('#build'),340);
      await expect(x.p.locator('#build-panel')).toBeVisible();
      await expect(x.scene).toHaveAttribute('data-toit-proche','aucun');
    }
    expect(x.error).toEqual([]);
  }finally{await x.c.close();}
});
test('le rayon ne s’ajoute pas au loin ni sans contrepoids porté ; le voile très proche existe toujours',async({browser})=>{
  test.setTimeout(100000);
  for(const sample of [
    {at:'hors-rayon',distance:2.52,phase:'held',veil:'aucun'},
    {at:'monte-bord',distance:1.99,phase:'mounted',veil:'aucun'},
    {at:'pose-bord',distance:1.97,phase:'ground',veil:'aucun'},
    {at:'monte-proche',distance:.98,phase:'mounted',veil:'voilee'},
  ] as const){
    const x=await open(browser,tall,sample.at);
    try{
      const s=await x.read();expect(dist(roof,s.player)).toBeCloseTo(sample.distance,2);
      expect(worldCarreletStatus(s)?.phase).toBe(sample.phase);expect(isWet(s.t)).toBe(true);
      await expect(x.scene).toHaveAttribute('data-toit-proche',sample.veil);
      expect(x.error).toEqual([]);
    }finally{await x.c.close();}
  }
});
test('l’extension visuelle ne change ni l’accès ni le geste de montage au carrelet',async({browser},info)=>{
  const x=await open(browser,wide,'levier');
  try{
    await expect(x.scene).toHaveAttribute('data-toit-proche','aucun');
    await expect(x.action).toHaveAccessibleName('Installer le contrepoids au carrelet');
    const before=await x.read();expect(worldCarreletStatus(before)?.atLever).toBe(true);
    await x.tap(x.action,250);
    const after=await x.read();expect(worldCarreletStatus(after)?.phase).toBe('mounted');
    expect(after.player.hp).toBe(100);expect(after.bag).toEqual(before.bag);
    await expect(x.action).toHaveAccessibleName('Abaisser le filet du carrelet');
    await x.p.screenshot({path:info.outputPath('03-levier-et-action-reels.png')});
    expect(x.error).toEqual([]);
  }finally{await x.c.close();}
});
