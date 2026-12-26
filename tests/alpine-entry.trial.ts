import {expect,test,type Page} from '@playwright/test';
import {makeTrialMassifRow,makeTrialOrdinaryGate} from './alpine-trial-fixture.ts';
const dbName='duskvarn-lab-native-massif-chantier-v11',dentDb='duskvarn-lab-native-dent-v11';
async function row(page:Page,name:string,id:string){
 return page.evaluate(async({name,id})=>new Promise<any>((resolve,reject)=>{
  const req=indexedDB.open(name,1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains('carnets')){db.close();resolve(null);return;}
   const q=db.transaction('carnets','readonly').objectStore('carnets').get(id);q.onerror=()=>{db.close();reject(q.error);};q.onsuccess=()=>{db.close();resolve(q.result??null);};};
 }),{name,id});
}
test('actual ordinary north passage enters a canonical rendered Dent owner on mobile',async({browser},info)=>{
 const raw=makeTrialOrdinaryGate(),ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));try{
  await page.addInitScript(({raw})=>{if(!localStorage.getItem('duskvarn-v1-1'))localStorage.setItem('duskvarn-v1-1',raw);},{raw});
  await page.goto('/?alpine-lab=1');await page.locator('#continue').tap();
  const entry=page.getByRole('button',{name:'Vers la Dent Blanche · expédition LAB'});await expect(entry).toBeVisible();await entry.tap();
  await expect(page.locator('#alpine-overlay')).toBeVisible();await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');
  await expect(page.locator('#alpine-overlay [role=status]')).toContainText('Dent Blanche');
  await expect.poll(async()=>!!await row(page,dentDb,'dent-1')).toBe(true);
  await page.screenshot({path:info.outputPath('dent-entree-mobile.png')});expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
test('genuine sealed Massif repair-ready row resumes in portrait, real purchase and reload',async({browser},info)=>{
 const initial=await makeTrialMassifRow(),ctx=await browser.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));try{
  await page.goto('/');
  // Only test setup: initialize a genuine native sealed row in the isolated
  // browser database using the same store schema as the actual repository.
  await page.evaluate(async({name,initial})=>new Promise<void>((resolve,reject)=>{
   const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const store=q.result.createObjectStore('carnets',{keyPath:'id'});store.createIndex('origine','origin',{unique:true});};
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};
  }),{name:dbName,initial});
  await page.goto('/?alpine-lab=1');
  const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled();await resume.tap();
  const overlay=page.locator('#alpine-overlay'),scene=page.locator('#scene');await expect(overlay).toBeVisible();await expect(scene).toHaveAttribute('data-alpine-frame','massif');
  const repair=overlay.getByRole('button',{name:'Réparer · 3 bois'});await expect(repair).toBeEnabled();await repair.tap();
  await expect.poll(async()=>(await row(page,dbName,initial.id))?.revision).toBe(initial.revision+1);
  await expect(overlay.getByRole('status')).toContainText('Refuge réparé.');await expect(repair).toBeHidden();
  const paid=await row(page,dbName,initial.id);expect(paid.backup).toBe(initial.primary);expect(paid.origin).toBe(initial.origin);
  expect(JSON.parse(paid.primary).modules.massifChantier.data.phase).toBe('restaure');
  await page.screenshot({path:info.outputPath('massif-refuge-repare-portrait.png')});
  await overlay.getByRole('button',{name:'Sauver et quitter'}).tap();await expect(page.locator('#alpine-resume')).toBeVisible();
  await page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true}).tap();await expect(scene).toHaveAttribute('data-alpine-frame','massif');await expect(repair).toBeHidden();
  const resumed=await row(page,dbName,initial.id);expect(resumed.revision).toBeGreaterThanOrEqual(paid.revision);expect(JSON.parse(resumed.primary).modules.massifChantier.data.phase).toBe('restaure');
  expect(await page.evaluate(()=>localStorage.getItem('duskvarn-v1-1'))).toBeNull();expect(errors).toEqual([]);
 }finally{await ctx.close();}
});
