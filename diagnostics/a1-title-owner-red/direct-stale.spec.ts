import {test,expect,type Page} from '@playwright/test';
import {returnedPair} from './fixture.ts';
import {sameIdentifiedPair} from '../../src/adventure-pair-store.ts';
const A='11111111-2222-4333-8444-555555555555',DENT='duskvarn-identity-dent-v1',MASSIF='duskvarn-identity-massif-v1';
async function physical(page:Page,name:string){return page.evaluate(async(name)=>new Promise<any[]>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>{q.transaction!.abort();reject(Error('missing'));};q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readonly'),r=t.objectStore('carnets').getAll();t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=()=>{db.close();reject(t.error)};};}),name);}
async function seed(page:Page,rows:any){await page.goto('/');await expect(page.locator('#intro')).toBeVisible();await page.evaluate(async({rows,DENT,MASSIF})=>{for(const[name,row]of[[DENT,rows.dent],[MASSIF,rows.massif]])await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.result.createObjectStore('carnets',{keyPath:'id'}).createIndex('origine','origin',{unique:true});q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').add(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};});},{rows,DENT,MASSIF});await page.reload();await expect(page.locator('#intro')).toBeVisible();}
test('actual sole verified alpine shortcut mounts the predicted native normal region',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),rows=await returnedPair(A);
 try{await seed(page,rows);await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await expect(page.locator('#continue')).toHaveText('Reprendre au Goulet');await page.locator('#continue').click();await expect(page.locator('#intro')).toBeHidden({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden();await expect(page.locator('#gather')).toBeVisible();await expect(page.locator('#craft')).toBeVisible();
 expect(await page.evaluate(async()=>(await navigator.locks.query()).held.filter(x=>x.name.startsWith('duskvarn-identity:')).map(x=>x.name))).toEqual(['duskvarn-identity:adventure:'+A]);expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);
 }finally{await context.close();}
});
test('stale sole title shortcut refuses exact changed row and visibly offers preserved states',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),rows=await returnedPair(A);
 try{await seed(page,rows);await expect(page.locator('#continue')).toBeEnabled({timeout:45000});await expect(page.locator('#continue')).toHaveText('Reprendre au Goulet');
 const opaque={...rows.massif,primary:'opaque changed by another tab'};
 await page.evaluate(async({name,row})=>new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').put(row);t.oncomplete=()=>{db.close();resolve()};t.onabort=()=>{db.close();reject(t.error)};};}),{name:MASSIF,row:opaque});
 await page.locator('#continue').click();
 await expect(page.locator('#intro')).toBeVisible({timeout:60000});await expect(page.locator('#alpine-overlay')).toBeHidden({timeout:60000});await expect(page.locator('#continue')).toBeHidden({timeout:60000});expect((await physical(page,MASSIF))[0]).toEqual(opaque);expect(sameIdentifiedPair((await physical(page,DENT))[0],rows.dent)).toBe(true);expect(await page.evaluate(async()=>(await navigator.locks.query()).held.length)).toBe(0);
 await page.screenshot({path:info.outputPath('stale-direct-refusal.png')});
 // Refusal must not silently return to bare title: expose the exact preservation
 // route and the reason, not the historical Dent as playable fallback.
 await expect(page.locator('#carnets')).toBeVisible({timeout:10000});
 await expect(page.locator('#carnet-message')).toContainText('Cette suite ne peut pas être ouverte');await expect(page.getByRole('button',{name:'Exporter l’observation à préserver',exact:true}).first()).toBeVisible();
 }finally{await context.close();}
});
