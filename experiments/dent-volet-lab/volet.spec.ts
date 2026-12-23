import {expect,test,type Page,type Route} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {readNativeDentVoletSave} from '../../src/expedition-save.ts';
const base='/experiments/dent-volet-lab/index.html',asset=/\/dent-volet\.glb(?:\?.*)?$/,key='duskvarn-v1-1';
const fixtures=JSON.parse(readFileSync(new URL('../dent-render-lab/fixtures.json',import.meta.url),'utf8')) as {seed:number;source:string;backup:string}[];
const status=(p:Page)=>p.locator('#scene'),raw=(p:Page)=>p.evaluate(()=>window.voletLab.snapshot()),pair=(p:Page)=>p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key);
async function start(p:Page,seed:number,fixture:'quay'|'night'){
 const f=fixtures.find(x=>x.seed===seed)!;await p.addInitScript(({k,a,b})=>{if(localStorage.getItem(k)===null)localStorage.setItem(k,a);if(localStorage.getItem(k+'-backup')===null)localStorage.setItem(k+'-backup',b);},{k:key,a:f.source,b:f.backup});
 await p.goto(base+'?seed='+seed+'&fixture='+fixture);await expect(status(p)).toHaveAttribute('data-dent','blender',{timeout:20000});
}
const style='#lab, #feedback {visibility:hidden!important}';
async function comparePixels(p:Page,a:Buffer,b:Buffer){
 return p.evaluate(async({a,b})=>{
  async function data(s:string){const v=await createImageBitmap(new Blob([Uint8Array.from(atob(s),x=>x.charCodeAt(0))],{type:'image/png'})),c=new OffscreenCanvas(v.width,v.height),ctx=c.getContext('2d')!;ctx.drawImage(v,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;v.close();return d;}
  const x=await data(a),y=await data(b);let n=0;for(let i=0;i<x.length;i+=4)if(Math.max(...[0,1,2].map(k=>Math.abs(x[i+k]-y[i+k])))>4)n++;return n;
 },{a:a.toString('base64'),b:b.toString('base64')});
}
const parse=(v:string)=>readNativeDentVoletSave(v).session!;
test('42 portrait jour : vraie copie, vraie poignée ouest, toile alignée et repli visibles, aucun débit',async({page:p},info)=>{
 await p.setViewportSize({width:320,height:480});const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 await start(p,42,'quay');await expect(status(p)).toHaveAttribute('data-model','blender',{timeout:20000});
 const reach=await p.evaluate(()=>window.voletLab.reachPocket());expect(reach).toEqual({side:-1,wind:'east'});await expect(status(p)).toHaveAttribute('data-night','non');
 const before=await raw(p),historical=await pair(p);
 await p.locator('#copy').click();await expect(status(p)).toHaveAttribute('data-capability','dent-volet.v1');expect(await p.evaluate(()=>window.voletLab.legacy())).toBe('future');
 expect(parse(await raw(p)).cloches.world.bag).toEqual(parse(before).cloches.world.bag);
 await p.locator('#east').click();await expect(status(p)).toHaveAttribute('data-pose','tendu');await expect(status(p)).toHaveAttribute('data-lee','oui');expect(Number(await status(p).getAttribute('data-triangles'))).toBeLessThanOrEqual(10146);
 await p.evaluate(()=>window.voletLab.view(.65,12.6));const taut=await status(p).screenshot({style,path:info.outputPath('42-jour-tendu.png')});
 await p.locator('#fold').click();await expect(status(p)).toHaveAttribute('data-pose','replie');await expect(status(p)).toHaveAttribute('data-lee','non');
 const slack=await status(p).screenshot({style,path:info.outputPath('42-jour-replie.png')});const n=await comparePixels(p,taut,slack);expect(n).toBeGreaterThan(40);await info.attach('pixels-toile-jour',{body:JSON.stringify({n}),contentType:'application/json'});
 expect(await pair(p)).toEqual(historical);expect(parse(await raw(p)).cloches.world.t).toBe(parse(before).cloches.world.t);expect(errors).toEqual([]);
});
test('317 paysage nuit : vraie poignée est, chaleur mesurée sur vrai déplacement, changement réel de vent puis retournement',async({page:p},info)=>{
 await p.setViewportSize({width:844,height:390});await start(p,317,'night');await expect(status(p)).toHaveAttribute('data-model','blender',{timeout:20000});
 const reach=await p.evaluate(()=>window.voletLab.reachPocket());expect(reach).toEqual({side:1,wind:'west'});await expect(status(p)).toHaveAttribute('data-night','oui');
 await p.locator('#copy').click();await p.locator('#west').click();await expect(status(p)).toHaveAttribute('data-lee','oui');await p.evaluate(()=>window.voletLab.view(-.65,12.6));
 const taut=await status(p).screenshot({style,path:info.outputPath('317-nuit-tendu.png')});const before=await raw(p),historical=await pair(p);
 const protectedWalk=await p.evaluate(()=>window.voletLab.flank());const after=await raw(p);
 // Sequential cloned witness, never two live owners or a synthetic temperature assignment.
 await p.evaluate(v=>window.voletLab.reload(v),before);await p.locator('#fold').click();
 const folded=await status(p).screenshot({style,path:info.outputPath('317-nuit-replie.png')});const n=await comparePixels(p,taut,folded);expect(n).toBeGreaterThan(25);
 const unprotectedWalk=await p.evaluate(()=>window.voletLab.flank());expect(protectedWalk.dt).toBeCloseTo(unprotectedWalk.dt,7);expect(protectedWalk.dt).toBeLessThan(2);expect(protectedWalk.tempAfter-unprotectedWalk.tempAfter).toBeGreaterThan(1);
 await info.attach('gain-marche-native',{body:JSON.stringify({protectedWalk,unprotectedWalk,pixels:n}),contentType:'application/json'});
 await p.evaluate(v=>window.voletLab.reload(v),after);const changed=await p.evaluate(()=>window.voletLab.switchWind());expect(changed).toEqual({side:-1,wind:'east'});
 await expect(status(p)).toHaveAttribute('data-pose','replie');await expect(status(p)).toHaveAttribute('data-lee','non');await p.locator('#east').click();await expect(status(p)).toHaveAttribute('data-pose','tendu');await expect(status(p)).toHaveAttribute('data-lee','oui');
 const saved=await raw(p);await p.evaluate(v=>window.voletLab.reload(v),saved);expect(await raw(p)).toBe(saved);expect(parse(saved).dentVolet?.orientation).toBe('east');expect(parse(saved).cloches.world.died).toBe(0);expect(await pair(p)).toEqual(historical);
});
test('vrai transport volet suspendu puis refusé, retry distinct tardif dispose, aucun paiement et retour quai possible',async({page:p})=>{
 await p.setViewportSize({width:320,height:480});let parked:Route|undefined,initial=0;const retries:string[]=[];
 await p.route(asset,r=>{const n=new URL(r.request().url()).searchParams.get('retry');if(n){retries.push(n);return n==='2'?r.abort():r.continue();}if(++initial===1){parked=r;return;}return r.continue();});
 await start(p,42,'quay');await expect.poll(()=>!!parked).toBe(true);await expect(status(p)).toHaveAttribute('data-model','chargement');
 await p.evaluate(()=>window.voletLab.reachPocket());const frozen=await raw(p),historical=await pair(p);expect(await p.evaluate(()=>window.voletLab.meshes())).toEqual([]);
 await p.locator('#copy').click();await p.locator('#east').click();expect(await raw(p)).toBe(frozen);
 await expect(status(p)).toHaveAttribute('data-model','indisponible',{timeout:18000});await p.locator('#retry').click();await expect(status(p)).toHaveAttribute('data-model','indisponible',{timeout:16000});
 await expect.poll(()=>retries).toEqual(['2']);await p.locator('#copy').click();expect(await raw(p)).toBe(frozen);
 await p.locator('#retry').click();await expect(status(p)).toHaveAttribute('data-model','blender',{timeout:20000});expect(retries).toEqual(['2','3']);
 const url=parked!.request().url();await parked!.continue();await expect.poll(()=>p.evaluate(u=>window.voletLab.transport().filter(x=>x.url===u&&x.state==='disposed').length,url),{timeout:16000}).toBe(1);expect(await raw(p)).toBe(frozen);
 await p.locator('#copy').click();await p.locator('#east').click();await expect(status(p)).toHaveAttribute('data-pose','tendu');expect(parse(await raw(p)).cloches.world.bag).toEqual(parse(frozen).cloches.world.bag);
 const safe=await raw(p);await p.locator('#dispose').click();await expect(status(p)).toHaveAttribute('data-guard','oui');await p.evaluate(()=>window.voletLab.step());expect(await raw(p)).toBe(safe);
 await p.evaluate(()=>window.voletLab.rebuild());await expect(status(p)).toHaveAttribute('data-model','blender',{timeout:20000});await p.evaluate(()=>window.voletLab.goQuay());
 await p.locator('#dispose').click();await expect(status(p)).toHaveAttribute('data-guard','non');const ret=await p.evaluate(()=>window.voletLab.ferryReturn());
 expect(ret).toEqual({region:'shoal',died:0,trip:false});expect(parse(await raw(p)).dentVolet?.orientation).toBe('east');expect(await pair(p)).toEqual(historical);
});
