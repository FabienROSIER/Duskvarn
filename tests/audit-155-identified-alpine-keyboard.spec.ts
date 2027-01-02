import {expect,test} from '@playwright/test';
import {makeTrialBorrowClochesRepo,makeTrialOrdinaryGate} from './alpine-trial-fixture.ts';
import {PairBoundary,repos,historical as historicalDb,dentName} from './identified-dent-mount-fixture.ts';
import {createIdentifiedDentCopyAdmission} from '../src/adventure-dent-copy.ts';
import {readIdentifiedDentPair} from '../src/adventure-pair-store.ts';
import {parseIdentityEnvelope,proofOfSealed} from '../src/adventure-identity.ts';
test('Dent indépendante clavier : vrai carnet scellé, navigation et choix carte sans altérer original',async({browser})=>{
 test.setTimeout(180000);const q=await makeTrialBorrowClochesRepo(),original=structuredClone(q.row);q.close();
 const db=new PairBoundary();db.putFixture(historicalDb,[original]);const {dentRepo,massifRepo}=repos(db);
 const admission=createIdentifiedDentCopyAdmission(dentRepo,massifRepo,db.factory,()=>({}),5000)!;
 const offer=(await admission.offer({kind:'legacy',row:original})).find(x=>x.selected==='backup');expect(offer).toBeTruthy();
 const result=await admission.copy(offer!,true,()=>true);expect(result.kind).toBe('committed');if(result.kind!=='committed')throw Error('Copie native');
 const initial=result.row,parsed=parseIdentityEnvelope(initial.primary,'dent');expect(parsed.kind).toBe('identified');if(parsed.kind!=='identified')throw Error('Identité native');
 expect(parsed.payload).toBe(original.backup);expect(parsed.identity.parent?.evidence).toEqual(await proofOfSealed(original,'backup'));expect((await readIdentifiedDentPair(initial,'production')).kind).toBe('stable');
 const historical=makeTrialOrdinaryGate(),key='duskvarn-v1-1',ctx=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'}),p=await ctx.newPage();
 const observe=(name:string,id:string)=>p.evaluate(async({name,id})=>new Promise<any>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,r=db.transaction('carnets','readonly').objectStore('carnets').get(id);r.onsuccess=()=>{db.close();resolve(r.result??null);};r.onerror=()=>{db.close();reject(r.error);};};}),{name,id});
 try{
  await p.goto('/');await p.evaluate(async({key,historical,rows})=>{
   localStorage.setItem(key,historical);localStorage.setItem(key+'-backup',historical);
   for(const {name,row} of rows)await new Promise<void>((resolve,reject)=>{const q=indexedDB.open(name,1);q.onupgradeneeded=()=>{const o=q.result.createObjectStore('carnets',{keyPath:'id'});o.createIndex('origine','origin',{unique:true});};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('carnets','readwrite');tx.objectStore('carnets').put(row);tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>reject(tx.error);};});
  },{key,historical,rows:[{name:historicalDb,row:original},{name:dentName,row:initial}]});
  await p.goto('/');await p.locator('#switch-carnet-mode').click();await expect(p).toHaveURL(/\?carnets=independants$/);
  const resume=p.locator('#continue');await expect(resume).toBeEnabled({timeout:45000});await resume.click();
  const overlay=p.locator('#alpine-overlay'),journal=overlay.getByRole('button',{name:'Carnet',exact:true});await expect(overlay).toBeVisible();await expect(p.locator('#scene')).toHaveAttribute('data-alpine-frame','dent');await expect(journal).toBeEnabled();
  await overlay.locator('[data-alpine-action=cam-out]').focus();
  for(let i=0;i<24&&!(await journal.evaluate(e=>document.activeElement===e));i++)await p.keyboard.press('Tab');await expect(journal).toBeFocused();
  await p.keyboard.press('Space');const panel=overlay.getByRole('region',{name:'Carnet ordinaire'});await expect(panel).toBeVisible();const close=panel.getByRole('button',{name:'Fermer',exact:true});await expect(close).toBeFocused();const mark=panel.locator('.alpine-chart-legend button').first();await expect(mark).toBeVisible();
  for(let i=0;i<24&&!(await mark.evaluate(e=>document.activeElement===e));i++)await p.keyboard.press('Tab');await expect(mark).toBeFocused();await p.keyboard.press('Enter');await expect(mark).toHaveAttribute('aria-pressed','true');
  for(let i=0;i<24&&!(await close.evaluate(e=>document.activeElement===e));i++)await p.keyboard.press('Shift+Tab');await expect(close).toBeFocused();await p.keyboard.press('Space');await expect(panel).toBeHidden();await expect(journal).toBeFocused();
  expect(await observe(historicalDb,original.id)).toEqual(original);expect(await p.evaluate(k=>[localStorage.getItem(k),localStorage.getItem(k+'-backup')],key)).toEqual([historical,historical]);expect((await readIdentifiedDentPair(await observe(dentName,initial.id),'production')).kind).toBe('stable');
 }finally{await ctx.close();}
});
