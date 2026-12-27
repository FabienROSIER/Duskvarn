import {test,expect,type Page} from '@playwright/test';
import {createHash} from 'node:crypto';
import {makeTrialCampRow} from './alpine-trial-fixture.ts';
const db='duskvarn-lab-native-massif-chantier-v11';
test.describe.configure({timeout:240000,retries:0});
const seed=317;
const variant=process.env.DUSK_PERF_VARIANT??'unknown',repeat=process.env.DUSK_PERF_REPEAT??'unknown';
async function resourceSnapshot(p:Page){
 return p.evaluate(()=>{const by=new Map<string,{transfer:number;encoded:number;decoded:number;count:number}>();for(const e of performance.getEntriesByType('resource') as PerformanceResourceTiming[]){const k=new URL(e.name).pathname;const a=by.get(k)??{transfer:0,encoded:0,decoded:0,count:0};a.transfer+=e.transferSize;a.encoded=Math.max(a.encoded,e.encodedBodySize);a.decoded=Math.max(a.decoded,e.decodedBodySize);a.count++;by.set(k,a);}return Array.from(by.entries());});
}
async function metrics(p:Page,label:string){
 const c=await p.context().newCDPSession(p);
 try{
  await c.send('Performance.enable');
  await p.waitForTimeout(1000); // warm-up outside the measured interval
  const before=await c.send('Performance.getMetrics');
  const data=await p.evaluate(async()=>{const duration=5000,frames:number[]=[];let first=0,last=0;await new Promise<void>(resolve=>{function tick(now:number){if(!first){first=last=now;requestAnimationFrame(tick);return;}frames.push(now-last);last=now;if(now-first>=duration)resolve();else requestAnimationFrame(tick);}requestAnimationFrame(tick);});const sorted=frames.slice().sort((a,b)=>a-b);const q=(x:number)=>sorted[Math.min(sorted.length-1,Math.floor(sorted.length*x))];const canvas=document.querySelector('canvas');return {viewport:[innerWidth,innerHeight],canvas:canvas?[canvas.width,canvas.height]:null,frames:frames.length,elapsed:last-first,p50:q(.5),p95:q(.95),max:q(1)};});
  const after=await c.send('Performance.getMetrics');const diff=Object.fromEntries(after.metrics.filter(x=>/Duration|Count/.test(x.name)).map(x=>[x.name,x.value-(before.metrics.find(y=>y.name===x.name)?.value??0)]));
  await expect(p.locator('#scene')).toHaveAttribute('data-alpine-frame','massif');
  const result={variant,repeat,seed,label,...data,cdp:diff,resources:await resourceSnapshot(p)};console.log('AUDIT_PERF '+JSON.stringify(result));expect(data.frames).toBeGreaterThan(0);return result;
 }finally{await c.detach();}
}
for(const [width,height] of [[360,720],[844,390]] as const)test('profil Massif 317 et titre '+width+'x'+height,async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'}),p=await ctx.newPage();const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  const r=await makeTrialCampRow(317),rawHash=createHash('sha256').update(r.primary).digest('hex');
  const nav=Date.now();await p.goto('/');await expect(p.locator('#opening-view')).toHaveAttribute('data-presented',/\d+/);const titleMs=Date.now()-nav;await expect(p.locator('#start')).toBeEnabled({timeout:30000});
  const usableMs=Date.now()-nav;await p.waitForTimeout(Math.max(0,10000-(Date.now()-nav)));const startup={variant,repeat,seed,width,height,titleMs,usableMs,rawHash,resources:await resourceSnapshot(p)};console.log('AUDIT_START '+JSON.stringify(startup));
  await p.screenshot({path:info.outputPath('title.png')});
  await p.evaluate(async({db,r})=>new Promise<void>((ok,fail)=>{const a=indexedDB.open(db,1);a.onupgradeneeded=()=>{const s=a.result.createObjectStore('carnets',{keyPath:'id'});s.createIndex('origine','origin',{unique:true});};a.onerror=()=>fail(a.error);a.onsuccess=()=>{const d=a.result,t=d.transaction('carnets','readwrite');t.objectStore('carnets').put(r);t.oncomplete=()=>{d.close();ok();};t.onabort=()=>{d.close();fail(t.error);};};}),{db,r});
  await p.goto('/');const start=Date.now();await p.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(p.locator('#scene')).toHaveAttribute('data-alpine-frame','massif',{timeout:60000});
  console.log('AUDIT_RESUME '+JSON.stringify({variant,repeat,seed,width,height,ms:Date.now()-start,rawHash}));
  const scene=p.locator('#scene'),overlay=p.locator('#alpine-overlay');const data=[];
  data.push(await metrics(p,'massif proche'));await p.screenshot({path:info.outputPath('massif-proche.png')});
  const wide=overlay.getByRole('button',{name:'Vue montagne',exact:true});await wide.tap();await expect(overlay.getByRole('button',{name:'Vue rapprochée',exact:true})).toHaveAttribute('aria-pressed','true');await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  data.push(await metrics(p,'massif panorama'));await p.screenshot({path:info.outputPath('massif-panorama.png')});
  await overlay.getByRole('button',{name:'Vue rapprochée',exact:true}).tap();await expect(wide).toHaveAttribute('aria-pressed','false');await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  data.push(await metrics(p,'massif retour proche'));await p.screenshot({path:info.outputPath('massif-retour.png')});
  expect(errors).toEqual([]);await info.attach('perf',{body:JSON.stringify({startup,data,errors}),contentType:'application/json'});
 }finally{await ctx.close();}
});
