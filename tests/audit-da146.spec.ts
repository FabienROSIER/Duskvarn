import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {expect,test} from '@playwright/test';
import {newWorld,stock,serialize,restore} from '../src/world.ts';
const key='duskvarn-v1-1',pack=/\/assets\/heros-lisibilite-v2-[^?]+\.glb(?:\?.*)?$/;
const sha=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
const a={seed:42,point:{x:7.639811354346833,z:-6.444244226279313}},b={seed:233,point:{x:6.2005667944286404,z:-4.332609001630875}};
const fixtures=[{...a,viewport:{width:320,height:480},touch:true},{...b,viewport:{width:360,height:720},touch:true},{...b,viewport:{width:844,height:390},touch:true},{...a,viewport:{width:1280,height:720},touch:false}];
const variant=process.env.DUSK_PERF_VARIANT??'unknown';
for(const f of fixtures)test(`DA01 V4 : comparison ${f.seed} ${f.viewport.width}×${f.viewport.height}`,async({browser},info)=>{
 test.setTimeout(180000);const manifest=[] as unknown[];
 for(let level=0;level<3;level++){
  // Controlled, native-validated inspection fixture, not evidence of acquisition.
  // Real purchase and save/reload are covered separately in hero-haches-v3-browser.
  const s=newWorld(f.seed);s.t=450;s.axe=true;s.atelier={...stock(s),lame:level>0,...(level===2?{axe2:true as const,bench2:true as const}:{})};Object.assign(s.player,{...f.point,a:Math.PI});const raw=serialize(s);expect(serialize(restore(raw)!)).toBe(raw);
  const c=await browser.newContext({viewport:f.viewport,deviceScaleFactor:1,hasTouch:f.touch,isMobile:f.touch,reducedMotion:'reduce'});try{
   const p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);},{key,raw});
   const response=p.waitForResponse(r=>pack.test(r.url())&&r.ok());await p.goto('/');if(f.touch)await p.locator('#continue').tap();else await p.locator('#continue').click();const scene=p.locator('#scene');await expect(scene).toHaveAttribute('data-hero','blender');await expect(scene).toHaveAttribute('data-hero-upgrades','blender');await expect(scene).toHaveAttribute('data-axe-version',['base','Hache1','Hache2'][level]);const bytes=await(await response).body();expect(sha(bytes)).toBe('9923d9181663e8878a758140b47a3e186313edaff26d0bdf24c6d0479d0179f0');
   const north=p.locator('#time .direction-mark');for(let angle=0;angle<4;angle++){
    if(angle){for(let j=0;j<2;j++){if(f.touch)await p.locator('#camera-right').tap();else await p.locator('#camera-right').click();}}await expect(north).toHaveAttribute('aria-label',['en haut','à droite','en bas','à gauche'][angle]);await expect(scene).toHaveAttribute('data-gesture','none');const file=`${variant}-hache-${level}-az${angle*90}.png`;const img=await p.screenshot({path:info.outputPath(file),scale:'css'});manifest.push({file,sha:sha(img),seed:f.seed,level,azimuth:angle*90,viewport:f.viewport,fixtureTime:s.t,fixturePoint:f.point,asset:sha(bytes)});
    if(angle===0){const repeat=await p.screenshot({path:info.outputPath(file.replace('.png','-repeat.png')),scale:'css'});manifest.push({file:file.replace('.png','-repeat.png'),sha:sha(repeat)});}
   }
   if(f.touch)await p.locator('#pause').tap();else await p.locator('#pause').click();const after=restore(await p.evaluate(key=>localStorage.getItem(key)!,key))!;expect(after.player.x).toBe(s.player.x);expect(after.player.z).toBe(s.player.z);expect(after.atelier).toEqual(s.atelier);expect(after.t).toBeGreaterThanOrEqual(450);expect(after.t).toBeLessThan(507);expect(errors).toEqual([]);manifest.push({level,endTime:after.t});
  }finally{await c.close();}
 }
 writeFileSync(info.outputPath('da-manifest.json'),JSON.stringify(manifest,null,2));
});
