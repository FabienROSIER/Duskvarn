import {expect,test} from '@playwright/test';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {restore,stock,dist} from '../src/world.ts';
import {axeTiers,axePoses,axeVersions,axeCaptureView,axeCaptureCrop,fixtureAxe,importedAxeMatch} from './hero-ab-native-fixtures.ts';
import {waitRefugeReady} from './refuge-ready.ts';

// Ordinary file import and native slot entry, not injected localStorage.
// No input for player, camera or time after import; initial state itself was
// produced through native place/assemble/step and serialized in fixture.
const pack=process.env.HERO_AB_PACK??'heros-lisibilite-v2';
if(!['heros-lisibilite','heros-lisibilite-v2'].includes(pack))throw Error('HERO_AB_PACK inconnu');
const packName=(p:string)=>/\/assets\/(heros-(?:lisibilite-v2|lisibilite|ameliorations))-[^?]+\.glb$/.exec(p)?.[1];
const key='duskvarn-v1-1',sha=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex');
for(const tier of axeTiers)test('A/B natif '+tier+' : vrai import, monté, face et est, caméra normale',async({browser},info)=>{
 test.setTimeout(90000);
 for(const pose of axePoses){
  const f=fixtureAxe(tier,pose),context=await browser.newContext({viewport:axeCaptureView,deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),requests:string[]=[],errors:string[]=[];
   page.on('request',r=>{const p=new URL(r.url()).pathname;if(/\/assets\/hache-[^?]+\.glb$/.test(p)||packName(p))requests.push(p);});
   page.on('pageerror',e=>errors.push(e.message));
   const read=async()=>{const r=restore(await page.evaluate(k=>localStorage.getItem(k)!,key));expect(r).not.toBeNull();return r!;};
   await page.goto('/');await expect(page.locator('#continue')).toBeHidden();
   await page.locator('#manage-saves').tap();
   await page.locator('#carnet-import').setInputFiles({name:'fixture-native-'+tier+'-'+pose+'.json',mimeType:'application/json',buffer:Buffer.from(f.raw)});
   await expect(page.locator('#carnet-message')).toContainText('Partie importée dans le carnet 1');
   const imported=await read();importedAxeMatch(imported,f.s);
   expect(await page.evaluate(()=>[2,3].flatMap(id=>['','-backup'].map(s=>localStorage.getItem('duskvarn-v1-'+id+s))))).toEqual([null,null,null,null]);
   const resume=page.locator('#carnet-list section').first().getByRole('button',{name:'Reprendre',exact:true});
   await expect(resume).toBeEnabled({timeout:14000});await resume.tap();
   await expect(page.locator('#intro')).toBeHidden();
   if(!await page.locator('#pause-panel').isVisible())await page.locator('#pause').tap();
   await expect(page.locator('#pause-panel')).toBeVisible();
   await waitRefugeReady(page);
   const scene=page.locator('#scene');await expect(scene).toHaveAttribute('data-hero','blender',{timeout:14000});
   if(tier==='base')await expect(scene).toHaveAttribute('data-axe-model','blender',{timeout:14000});
   else await expect(scene).toHaveAttribute('data-hero-upgrades','blender',{timeout:14000});
   await expect(page.locator('#resume')).toBeEnabled({timeout:8000});
   const before=await read();importedAxeMatch(before,f.s);
   await page.locator('#resume').tap();await expect(page.locator('#pause-panel')).toBeHidden();
   await expect(scene).toHaveAttribute('data-axe','blender');await expect(scene).toHaveAttribute('data-axe-version',axeVersions[tier]);await expect(scene).toHaveAttribute('data-gesture','none');
   // Actual render frames for the native 150ms equip opening to settle.
   // Read-only performance.now/rAF; no synthetic clock or frame setter.
   // The two native-size captures must subsequently agree at pixel level.
   await page.evaluate(()=>new Promise<void>(resolve=>{const start=performance.now();let frames=0;function next(now:number){if(++frames>=2&&now-start>=240)resolve();else requestAnimationFrame(next);}requestAnimationFrame(next);}));
   const images:{file:string;sha256:string;size:number}[]=[];
   for(const repeat of [1,2]){
    await expect(scene).toHaveAttribute('data-axe-version',axeVersions[tier]);await expect(scene).toHaveAttribute('data-gesture','none');
    const file=pack+'-'+tier+'-'+pose+'-'+repeat+'.png';const png=await page.screenshot({path:info.outputPath(file)});
    expect(png.readUInt32BE(16)).toBe(axeCaptureView.width);expect(png.readUInt32BE(20)).toBe(axeCaptureView.height);
    images.push({file,sha256:sha(png),size:png.length});
   }
   await page.locator('#pause').tap();await expect(page.locator('#pause-panel')).toBeVisible();
   const after=await read();importedAxeMatch(after,f.s);expect(Math.hypot(after.player.x-before.player.x,after.player.z-before.player.z)).toBeLessThan(.01);expect(Math.abs(after.player.a-before.player.a)).toBeLessThan(.01);
   expect(after.t-before.t).toBeLessThan(8);expect(errors).toEqual([]);
   if(tier==='base')expect(requests.some(p=>/\/hache-/.test(p))).toBe(true);
   else expect(requests.some(p=>packName(p)===pack)).toBe(true);
   expect(requests.filter(p=>packName(p)).every(p=>packName(p)===pack)).toBe(true);
   const measure={pack,tier,pose,fixtureSha256:sha(f.raw),actions:f.actions,view:axeCaptureView,crop:axeCaptureCrop,version:axeVersions[tier],before:{x:before.player.x,z:before.player.z,a:before.player.a,t:before.t},after:{x:after.player.x,z:after.player.z,a:after.player.a,t:after.t},bag:after.bag,atelier:stock(after),minNode:Math.min(...after.nodes.map(n=>dist(n,after.player))),minBuilding:Math.min(...after.buildings.map(b=>dist(b,after.player))),requests,images,errors};
   const file=pack+'-'+tier+'-'+pose+'-measure.json';await writeFile(info.outputPath(file),JSON.stringify(measure,null,2));await info.attach(file,{path:info.outputPath(file),contentType:'application/json'});
   console.log(JSON.stringify(measure));
  }finally{await context.close();}
 }
});
