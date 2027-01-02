import {test,expect,type Page,type Locator} from '@playwright/test';
import {makeTrialMassifRow} from './alpine-trial-fixture.ts';
const dbName='duskvarn-lab-native-massif-chantier-v11';
test('Massif clavier : Tab et Espace ouvrent le carnet puis permettent la réparation',async({page})=>{
 test.setTimeout(180000);const initial=await makeTrialMassifRow();
 const get=()=>page.evaluate(({name,id})=>new Promise<any>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,r=db.transaction('carnets','readonly').objectStore('carnets').get(id);r.onsuccess=()=>{db.close();resolve(r.result);};r.onerror=()=>reject(r.error);};}),{name:dbName,id:initial.id});
 await page.goto('/');await page.evaluate(({name,initial})=>new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const s=q.result.createObjectStore('carnets',{keyPath:'id'});s.createIndex('origine','origin',{unique:true});};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('carnets','readwrite');t.objectStore('carnets').put(initial);t.oncomplete=()=>{db.close();resolve();};t.onabort=()=>reject(t.error);};}),{name:dbName,initial});await page.goto('/');
 const resume=page.locator('#alpine-resume').getByRole('button',{name:'Reprendre',exact:true});await expect(resume).toBeEnabled();await resume.click();
 const overlay=page.locator('#alpine-overlay'),repair=overlay.getByRole('button',{name:'Réparer · 3 bois'}),journal=overlay.getByRole('button',{name:'Carnet',exact:true}),panel=overlay.getByRole('region',{name:'Carnet ordinaire'});
 await expect(page.locator('#scene')).toHaveAttribute('data-alpine-frame','massif');await expect(repair).toBeEnabled();
 // Focus a real rendered, enabled camera command; subsequent exploration of
 // the action group must happen through the browser's keyboard navigation.
 await overlay.locator('[data-alpine-action=cam-out]').focus();
 async function find(l:Locator,key='Tab'){
  const seen:string[]=[];
  for(let i=0;i<24;i++){if(await l.evaluate(e=>document.activeElement===e))return;await page.keyboard.press(key);seen.push(await page.evaluate(()=>document.activeElement?.textContent?.trim().slice(0,100)??''));}
  console.log('alpine-keyboard',JSON.stringify({want:await l.textContent(),seen}));await expect(l).toBeFocused();
 }
 await find(journal);await page.keyboard.press('Space');await expect(panel).toBeVisible();const close=panel.getByRole('button',{name:'Fermer',exact:true});await expect(close).toBeFocused();
 const mark=panel.locator('.alpine-chart-legend button').first();await find(mark);await page.keyboard.press('Enter');await expect(mark).toHaveAttribute('aria-pressed','true');await find(close,'Shift+Tab');await page.keyboard.press('Space');await expect(panel).toBeHidden();await expect(journal).toBeFocused();expect(await get()).toEqual(initial);
 await find(repair,'Shift+Tab');await page.keyboard.press('Space');await expect.poll(async()=>(await get()).revision).toBe(initial.revision+1);const paid=await get();expect(paid.backup).toBe(initial.primary);expect(JSON.parse(paid.primary).modules.massifChantier.data.phase).toBe('restaure');
});
