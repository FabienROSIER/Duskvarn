import {test,expect} from '@playwright/test';
import {returnedPair} from './fixture.ts';
import {readIdentifiedMassifChantierSave} from '../../src/adventure-codec.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
const A='11111111-2222-4333-8444-555555555555',DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
test('actual borrowed mobile native gather held across overdue passive save is paid once after genuine release',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 // Passive observation only. The existing main RAF still owns simulation;
 // count its actual elapsed capped timestamps from genuine save re-enable.
 await context.addInitScript(()=>{
  let elapsed=0,last:number|undefined,generation=0,sawBusy=false;
  (window as any).__holdMonitor=()=>({elapsed,generation,saveDisabled:(document.getElementById('save') as HTMLButtonElement|null)?.disabled});
  const nativeRAF=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=(cb)=>nativeRAF(t=>{const save=document.getElementById('save') as HTMLButtonElement|null,gather=document.getElementById('gather'),pause=document.getElementById('pause-panel');
   if(document.body?.classList.contains('in-game')&&save&&!save.disabled&&gather?.classList.contains('primary')&&pause?.hidden&&!document.hidden){if(last!==undefined&&t>last)elapsed+=Math.min(75,t-last);last=t;}else last=undefined;cb(t);});
  document.addEventListener('DOMContentLoaded',()=>{const save=document.getElementById('save') as HTMLButtonElement|null;if(save)new MutationObserver(()=>{if(save.disabled)sawBusy=true;else if(sawBusy){generation++;elapsed=0;last=undefined;sawBusy=false;}}).observe(save,{attributes:true,attributeFilter:['disabled']});});
 });
 const page=await context.newPage(),rows=await returnedPair(A);
 const physical=async(name:string)=>page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);
 try{
  await page.goto('/');await expect(page.locator('#intro')).toBeVisible();await page.evaluate(async({rows,DENT,MASSIF})=>{for(const[name,row]of[[DENT,rows.dent],[MASSIF,rows.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await page.reload();
  await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await page.locator('#continue').tap();await expect(page.locator('#intro')).toBeHidden({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();await expect(page.locator('#gather')).toHaveClass(/primary/,{timeout:30000});
  // First passive save/ACK establishes a real unpaused timer origin.
  await expect.poll(async()=>(await physical(MASSIF))[0].revision,{timeout:45000}).toBeGreaterThan(rows.massif.revision);
  await expect(page.locator('#save')).toBeEnabled({timeout:30000});await expect.poll(async()=>page.evaluate(()=>(window as any).__holdMonitor().generation),{timeout:10000}).toBeGreaterThan(0);
  await page.waitForFunction(()=>{const x=(window as any).__holdMonitor();return x.elapsed>=3100&&x.elapsed<3500&&!x.saveDisabled;},{},{timeout:20000,polling:'raf'});
  const g=page.locator('#gather'),box=await g.boundingBox();if(!box)throw Error('actual gather hit region');const x=box.x+box.width/2,y=box.y+box.height/2,cdp=await context.newCDPSession(page);
  const start=await page.evaluate(()=>(window as any).__holdMonitor());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await page.waitForFunction(()=>{const h=(window as any).__holdMonitor();return h.elapsed>=4100||h.saveDisabled;},{},{timeout:5000,polling:'raf'});
  const beforeRelease=await page.evaluate(()=>(window as any).__holdMonitor());await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  console.log('actual native held action crossing passive deadline',JSON.stringify({start,beforeRelease}));
  await expect(g).toBeVisible();await expect(page.locator('#inventory')).toContainText('Pierre 4',{timeout:15000});
  expect(beforeRelease.saveDisabled).toBe(false);expect(beforeRelease.elapsed).toBeGreaterThanOrEqual(4100);
  await expect.poll(async()=>{const d=readIdentifiedMassifChantierSave((await physical(MASSIF))[0].primary);return d.kind==='composite'?d.session.cloches.world.bag.pierre:null;},{timeout:30000}).toBe(4);
  expect(sameIdentifiedPair((await physical(DENT))[0],rows.dent)).toBe(true);
 }finally{await context.close();}
});
