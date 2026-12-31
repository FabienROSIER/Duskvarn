import {expect,test,type Page} from '@playwright/test';
import {makeTrialBorrowClochesRepo,makeTrialOrdinaryGate} from '../../tests/alpine-trial-fixture.ts';
import {readNativeDentSave} from '../../src/expedition-save.ts';

const dbName='duskvarn-lab-native-dent-v11',key='duskvarn-v1-1';
async function readRow(page:Page,id:string){
 return page.evaluate(async({dbName,id})=>new Promise<any>((resolve,reject)=>{
  const open=indexedDB.open(dbName,1);open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result,q=db.transaction('carnets','readonly').objectStore('carnets').get(id);q.onerror=()=>{db.close();reject(q.error);};q.onsuccess=()=>{db.close();resolve(q.result??null);};};
 }),{dbName,id});
}
function native(raw:string){
 const read=readNativeDentSave(raw);expect(read.kind).toBe('composite');if(read.kind!=='composite')throw Error('Carnet Dent');return read.session;
}
for(const viewport of [{width:1280,height:720},{width:320,height:480}]){
 test(`A4 discovered Dent atlas stays accessible in first southern crossing ${viewport.width}×${viewport.height}`,async({browser},info)=>{
  test.setTimeout(180000);
  const q=await makeTrialBorrowClochesRepo(),initial=structuredClone(q.row);q.close();
  const first=native(initial.primary);expect(first.dent?.seen).toBe(true);expect(first.cloches.seen).toBeUndefined();expect(first.cloches.excursion?.nav.mode).toBe('sailing');
  const historical=makeTrialOrdinaryGate(),touch=viewport.width===320;
  const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),p=await c.newPage();
  const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   await p.goto('/');
   // Genuine native journey and sealed pair, via exactly the same repository fixture
   // as the existing normal-world borrowed excursion test. No pose/stock injection.
   await p.evaluate(async({dbName,initial,key,historical})=>{
    localStorage.setItem(key,historical);localStorage.setItem(key+'-backup',historical);
    await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(dbName,1);q.onupgradeneeded=()=>{const o=q.result.createObjectStore('carnets',{keyPath:'id'});o.createIndex('origine','origin',{unique:true});};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(initial);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>{db.close();reject(tx.error);};};});
   },{dbName,initial,key,historical});
   await p.goto('/');const resume=p.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await resume.click();
   await expect(p.locator('#hud')).toBeVisible();await expect(p.locator('#alpine-overlay')).toBeHidden();await expect(p.locator('#scene')).toHaveAttribute('data-geste-cloches','ramer');
   // RED on the current product: north is known but this first southern trip
   // disables the existing map button before any local discovery.
   const mapButton=p.locator('#map-open');await expect(p.locator('#scene')).toHaveAttribute('data-canot','blender',{timeout:45000});
   await expect(mapButton).toBeEnabled({timeout:15000});
   // Freeze native frame time only after genuine mounting. Let any already
   // queued checkpoint finish before the observation; no new save is permitted.
   const now=new Date();await p.clock.install({time:now});await p.clock.pauseAt(new Date(now.getTime()+1000));
   await p.waitForTimeout(500);const beforeMap=await readRow(p,initial.id);
   await p.waitForTimeout(500);expect(await readRow(p,initial.id)).toEqual(beforeMap);
   if(touch)await mapButton.tap();else await mapButton.click();
   const panel=p.locator('#map-panel'),hint=p.locator('#map-exploration-hint'),svg=p.locator('#map-svg');
   await expect(panel).toBeVisible();await expect(svg).toHaveAttribute('data-view','archipelago');
   await expect(hint).toContainText(/Dent Blanche.*nord du Goulet/);await expect(hint).not.toContainText(/Cloches|Fours/);
   await expect(svg.locator('[data-island=cloches]')).toHaveCount(0);await expect(svg.locator('[data-repere=joueur]')).toHaveCount(0);await expect(p.locator('#map-cloches-cap')).toBeHidden();
   await p.screenshot({path:info.outputPath('atlas-nord-connu.png')});
   // Newly admitted known-atlas consultation must not request a checkpoint.
   // Compare the entire sealed pair, including revision, not merely its inventory.
   await p.waitForTimeout(500);const during=await readRow(p,initial.id),read=native(during.primary);
   expect(during).toEqual(beforeMap);expect(read.cloches.excursion?.nav.mode).toBe('sailing');
   expect(read.dent?.seen).toBe(true);expect(read.cloches.seen).toBeUndefined();expect(read.cloches.world.bag).toEqual(first.cloches.world.bag);
   expect(read.cloches.world.buildings).toEqual(first.cloches.world.buildings);expect(during.origin).toBe(initial.origin);
   await p.waitForTimeout(500);expect(await readRow(p,initial.id)).toEqual(during);
   expect(await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual([historical,historical]);
   if(touch)await p.locator('#map-close').tap();else await p.locator('#map-close').click();await expect(panel).toBeHidden();expect(errors).toEqual([]);
  }finally{await c.close();}
 });
}
