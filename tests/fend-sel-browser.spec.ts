import {expect,test} from '@playwright/test';
import {newWorld,serialize} from '../src/world.ts';
const key='duskvarn-v1-1';

test('le Fend-Sel Blender annonce vraiment sa charge, en portrait et sans animation continue',async({browser},info)=>{
  test.setTimeout(60_000);
  const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    const p=await c.newPage(),error:string[]=[];
    const s=newWorld(42);s.t=706;s.axe=true;s.player.a=0;
    p.on('pageerror',e=>error.push(e.message));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    const canvas=p.locator('canvas[data-fend-sel="blender"]');
    await expect(canvas).toBeVisible({timeout:18000});
    await expect(p.locator('#notice')).toContainText('carapace',{timeout:20000});
    await p.screenshot({path:info.outputPath('fend-sel-portrait-alerte.png')});
    await expect(canvas).toBeVisible();
    expect(error).toEqual([]);
  }finally{await c.close();}
});

test('si le modèle du Fend-Sel ne charge pas, l’avertissement et la défense restent jouables',async({browser})=>{
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  try{
    const p=await c.newPage(),error:string[]=[];
    const s=newWorld(42);s.t=752;s.axe=true;s.player.a=0;
    s.enemy={x:s.player.x,z:s.player.z+2.2,a:Math.PI,hp:42,phase:'traque',timer:0,spent:false};
    s.enemySeen=true;
    let refused=false;
    await p.route('**/fend-sel-*.glb',route=>{refused=true;return route.abort();});
    p.on('pageerror',e=>error.push(e.message));
    await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw:serialize(s)});
    await p.goto('/');await p.locator('#continue').tap();
    await expect(p.locator('#notice')).toContainText('carapace');
    await p.locator('#attack').tap();
    await expect(p.locator('#notice')).toContainText('repoussé');
    await expect.poll(()=>refused).toBe(true);
    await expect(p.locator('canvas[data-fend-sel="secours"]')).toBeVisible();
    expect(error).toEqual([]);
  }finally{await c.close();}
});
