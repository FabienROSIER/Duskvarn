import {expect,test,type Page,type Route} from '@playwright/test';
import {readFileSync} from 'node:fs';
const fixtures=JSON.parse(readFileSync(new URL('./fixtures.json',import.meta.url),'utf8')) as {seed:number;source:string;backup:string;gateDir:{x:number;z:number}}[];
import {readNativeDentSave} from '../../src/expedition-save.ts';
const base='/experiments/dent-render-lab/index.html',asset=/\/dent-blanche\.glb(?:\?.*)?$/;
const original='duskvarn-v1-1';
const snapshot=(p:Page)=>p.evaluate(()=>window.dentLab.snapshot());
const status=(p:Page)=>p.locator('#scene');
const oldPair=(p:Page)=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],original);
async function seed(p:Page,seed:number,fixture:string){
 const f=fixtures.find(x=>x.seed===seed)!;
 await p.addInitScript(({k,a,b})=>{if(localStorage.getItem(k)===null)localStorage.setItem(k,a);if(localStorage.getItem(k+'-backup')===null)localStorage.setItem(k+'-backup',b);},{k:original,a:f.source,b:f.backup});
 await p.goto(base+'?seed='+seed+'&fixture='+fixture);
 await expect(status(p)).toHaveAttribute('data-seed',String(seed));
}
const hideStyle='#lab,#feedback{visibility:hidden!important}';
async function visiblePixels(p:Page,a:Buffer,b:Buffer,box:{left:number;right:number;top:number;bottom:number}){
 return p.evaluate(async({a,b,box})=>{
  async function pixels(raw:string){const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(raw),ch=>ch.charCodeAt(0))],{type:'image/png'}));const c=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=c.getContext('2d')!;ctx.drawImage(bitmap,0,0);const result=ctx.getImageData(0,0,c.width,c.height);bitmap.close();return result;}
  const x=await pixels(a),y=await pixels(b);if(x.width!==y.width||x.height!==y.height)throw Error('cadrage instable');
  let n=0,outside=0;
  for(let j=0;j<x.height;j++)for(let i=0;i<x.width;i++){const k=(i+j*x.width)*4;if(Math.max(...[0,1,2].map(c=>Math.abs(x.data[k+c]-y.data[k+c])))>4){if(i>=box.left-3&&i<=box.right+3&&j>=box.top-3&&j<=box.bottom+3)n++;else outside++;}}
  return {n,outside};
 },{a:a.toString('base64'),b:b.toString('base64'),box});
}
async function silhouette(p:Page,name:'refuge'|'amer',yaw:number,field:number,info:any,label:string){
 await p.evaluate(({name,yaw,field})=>window.dentLab.view(name,yaw,field),{name,yaw,field});
 const box=await p.evaluate(n=>window.dentLab.projected(n),name);expect(box).not.toBeNull();
 const before=await snapshot(p);
 const normal=await status(p).screenshot({style:hideStyle,path:info.outputPath(label+'.png')});
 await p.evaluate(n=>window.dentLab.diagnosticHide(n),name);
 const absent=await status(p).screenshot({style:hideStyle});
 await p.evaluate(()=>window.dentLab.diagnosticHide(null));
 const restored=await status(p).screenshot({style:hideStyle});
 const pixels=await visiblePixels(p,normal,absent,box!);const same=await visiblePixels(p,normal,restored,box!);
 expect(pixels.n).toBeGreaterThan(name==='amer'?12:120);
 expect(same.n+same.outside).toBeLessThanOrEqual(3);
 expect(await snapshot(p)).toBe(before); // no gameplay step during diagnostic suppression
 await info.attach(label+'-mesures',{body:JSON.stringify({box,pixels,same,field}),contentType:'application/json'});
}
for(const profile of [{seed:42,width:320,height:480,yaw:.65},{seed:317,width:844,height:390,yaw:-.65}]){
 test(`vrais GLB Dent ${profile.seed} / ${profile.width}x${profile.height} : jour et nuit, refuge et amer à distance`,async({page:p},info)=>{
  await p.setViewportSize({width:profile.width,height:profile.height});const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  for(const period of ['Day','Night'] as const){
   await seed(p,profile.seed,'approach'+period);const pair=await oldPair(p);
   await expect(status(p)).toHaveAttribute('data-model','blender',{timeout:20000});
   await expect(status(p)).toHaveAttribute('data-night',period==='Night'?'oui':'non');await expect(status(p)).toHaveAttribute('data-covered','non');
   await expect(status(p)).toHaveAttribute('data-guard','non');await expect(status(p)).toHaveAttribute('data-marker','visible');
   expect(await p.evaluate(()=>window.dentLab.meshes())).toEqual(['dent-amer','dent-relief-native','dent-roof','dent-wall-0','dent-wall-1','dent-wall-2'].sort());
   expect(Number(await status(p).getAttribute('data-triangles'))).toBeLessThanOrEqual(10000);
   await silhouette(p,'refuge',profile.yaw,12.6,info,period+'-refuge'); // entrée sud lisible
   await silhouette(p,'amer',profile.yaw,22.15,info,period+'-amer-distance');
   expect(await oldPair(p)).toEqual(pair);
  }
  expect(errors).toEqual([]);
 });
}
test('retard 12s du vrai GLB : garde 7m, carnet exact, retry URL distinct et ancien modèle libéré',async({page:p})=>{
 await p.setViewportSize({width:320,height:480});let parked:Route|undefined;const retries:string[]=[];
 await p.route(asset,r=>{if(new URL(r.request().url()).searchParams.has('retry')){retries.push(r.request().url());return r.continue();}parked=r;});
 await seed(p,42,'approachGate');await expect.poll(()=>!!parked).toBe(true);
 await expect(status(p)).toHaveAttribute('data-model','chargement');await expect(status(p)).toHaveAttribute('data-guard','non');
 const pre=await snapshot(p);await p.evaluate(dir=>window.dentLab.advance(.25,dir),fixtures.find(x=>x.seed===42)!.gateDir);await expect(status(p)).toHaveAttribute('data-guard','oui');expect(await snapshot(p)).not.toBe(pre);
 const raw=await snapshot(p),pair=await oldPair(p);expect(await p.evaluate(()=>window.dentLab.meshes())).toEqual(['dent-relief-native']);
 await p.locator('#step').click();await p.locator('#act').click();expect(await snapshot(p)).toBe(raw);
 await expect(status(p)).toHaveAttribute('data-model','indisponible',{timeout:18000});expect(await snapshot(p)).toBe(raw);
 await p.locator('#retry').click();await expect(status(p)).toHaveAttribute('data-model','blender',{timeout:20000});await expect(status(p)).toHaveAttribute('data-guard','non');
 expect(retries).toHaveLength(1);expect(new URL(retries[0]).searchParams.get('retry')).toBe('2');
 const original=parked!.request().url();await parked!.continue();
 await expect.poll(()=>p.evaluate(u=>window.dentLab.transport().filter(e=>e.url===u&&e.state==='disposed').length,original),{timeout:16000}).toBe(1);
 await expect(status(p)).toHaveAttribute('data-model','blender');expect(await snapshot(p)).toBe(raw);expect(await oldPair(p)).toEqual(pair);
 const before=readNativeDentSave(raw).session!.cloches.world.t;await p.locator('#step').click();expect(readNativeDentSave(await snapshot(p)).session!.cloches.world.t-before).toBeCloseTo(.25,6);
 expect(await oldPair(p)).toEqual(pair);
});
test('GLB refusé : vrai embarquement et navigation retour Goulet sans obstacle fictif; paire historique intacte',async({page:p})=>{
 await p.setViewportSize({width:844,height:390});await p.route(asset,r=>r.abort());
 await seed(p,317,'quay');await expect(status(p)).toHaveAttribute('data-model','indisponible');await expect(status(p)).toHaveAttribute('data-guard','non');
 expect(await p.evaluate(()=>window.dentLab.meshes())).toEqual(['dent-relief-native']);
 const raw=await snapshot(p),pair=await oldPair(p);await p.evaluate(raw=>window.dentLab.reload(raw),raw);expect(await snapshot(p)).toBe(raw);
 const ret=await p.evaluate(()=>window.dentLab.ferryReturn());expect(ret).toEqual({region:'shoal',died:0,trip:false});
 expect(await oldPair(p)).toEqual(pair);expect(readNativeDentSave(await snapshot(p)).kind).toBe('composite');
});
test('démontage avant retour du vrai transport : aucun remontage tardif, ressources libérées',async({page:p})=>{
 let parked:Route|undefined;await p.route(asset,r=>{parked=r;});
 await seed(p,42,'approachDay');await expect.poll(()=>!!parked).toBe(true);const raw=await snapshot(p);
 await p.locator('#dispose').click();await expect(status(p)).toHaveAttribute('data-model','indisponible');expect(await p.evaluate(()=>window.dentLab.meshes())).toEqual([]);
 const u=parked!.request().url();await parked!.continue();await expect.poll(()=>p.evaluate(u=>window.dentLab.transport().filter(e=>e.url===u&&e.state==='disposed').length,u),{timeout:16000}).toBe(1);
 expect(await p.evaluate(()=>window.dentLab.meshes())).toEqual([]);expect(await snapshot(p)).toBe(raw);
});
