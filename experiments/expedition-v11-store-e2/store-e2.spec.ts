import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const url='/experiments/expedition-v11-store-e2/index.html';
const key='duskvarn-v1-1';
const legacy=(p:Page)=>p.evaluate(k=>({raw:localStorage.getItem(k),backup:localStorage.getItem(k+'-backup')}),key);
async function row(p:Page){return p.evaluate(async()=>{
 const {makeExpeditionRepository,createExpeditionIndexedDriver}=await import('/src/expedition-store.ts');
 return makeExpeditionRepository(createExpeditionIndexedDriver()).get('copie-e2');
});}
async function fixture(p:Page){await p.goto(url);await expect(p.locator('#status')).toHaveText('Prêt');await p.locator('#fixture').click();await expect(p.locator('#status')).toHaveText('Fixture synthétique créée.');}
async function derive(p:Page){await fixture(p);await p.locator('#consent').check();await p.locator('#derive').click();await expect(p.locator('#status')).toContainText('Copie durable créée');}
test('consentement, stale secours, vrai choix du secours, rechargement et originaux intacts',async({page})=>{
 await fixture(page);const original=await legacy(page);expect(original.raw).not.toBe(original.backup);
 await expect(page.locator('#derive')).toBeDisabled();expect(await row(page)).toBeNull();
 await page.locator('#consent').check();await page.locator('#selected').selectOption('backup');await expect(page.locator('#consent')).not.toBeChecked();
 await page.locator('#consent').check();
 await page.evaluate(({key,value})=>localStorage.setItem(key+'-backup',value!),{key,value:original.raw});
 await page.locator('#derive').click();await expect(page.locator('#status')).toContainText('Refus');expect(await row(page)).toBeNull();
 await page.evaluate(({key,value})=>localStorage.setItem(key+'-backup',value!),{key,value:original.backup});
 await page.locator('#refresh').click();await expect(page.locator('#consent')).not.toBeChecked();await page.locator('#consent').check();
 await page.locator('#derive').click();await expect(page.locator('#status')).toContainText('Copie durable créée');await expect(page.locator('#mounted')).toContainText('Révision 1');
 const initial=(await row(page))!;expect(initial.primary).toBe(initial.backup);expect(await legacy(page)).toEqual(original);
 const paid=await page.evaluate(async({raw,old})=>{
  const {readExpeditionSave}=await import('/src/expedition-save.ts'),{readClochesSession}=await import('/src/cloches-session.ts'),{stock}=await import('/src/world.ts');
  const a=readClochesSession(old!)!,b=readExpeditionSave(raw);if(b.kind!=='composite')throw Error('non composite');const w=b.session.cloches.world;
  return {time:w.t,old:a.world.t,wood:a.world.bag.bois-w.bag.bois,stone:a.world.bag.pierre-w.bag.pierre,planks:stock(a.world).planche-stock(w).planche,rope:stock(a.world).corde-stock(w).corde};
 },{raw:initial.primary,old:original.backup});
 expect(paid).toEqual({time:1120,old:1120,wood:2,stone:2,planks:2,rope:1});
 await page.locator('#charge').click();await expect(page.locator('#mounted')).toContainText('Révision 2');const progressed=(await row(page))!;
 expect(progressed.backup).toBe(initial.primary);await page.reload();await expect(page.locator('#mounted')).toContainText('Révision 2');expect(await row(page)).toEqual(progressed);expect(await legacy(page)).toEqual(original);
});
test('deux onglets réels : une seule écriture gagne et la paire concurrente reste intacte',async({page,context})=>{
 await derive(page);const source=await legacy(page),initial=(await row(page))!,other=await context.newPage();await other.goto(url);await expect(other.locator('#mounted')).toContainText('Révision 1');
 await Promise.all([page.locator('#charge').click(),other.locator('#tick').click()]);
 await expect.poll(async()=>[await page.locator('#status').textContent(),await other.locator('#status').textContent()].filter(s=>s==='Enregistré.').length).toBe(1);
 await expect.poll(async()=>[await page.locator('#status').textContent(),await other.locator('#status').textContent()].filter(s=>s?.includes('Refus')).length).toBe(1);
 const current=(await row(page))!;expect(current.revision).toBe(2);expect(current.backup).toBe(initial.primary);expect(await legacy(page)).toEqual(source);await other.close();
});
test('IndexedDB réel : abort après put, substitution valide même révision avant lecture et avant CAS',async({page})=>{
 await derive(page);const source=await legacy(page);
 const result=await page.evaluate(async()=>{
  const {createExpeditionIndexedDriver,makeExpeditionRepository,readExpeditionCopies}=await import('/src/expedition-store.ts');
  const {readExpeditionSave,saveExpedition}=await import('/src/expedition-save.ts'),{chargeMoulin,uninstallMoulin}=await import('/src/moulin.ts'),{stepExpeditionSession}=await import('/src/expedition-session.ts');
  const driver=createExpeditionIndexedDriver(),repo=makeExpeditionRepository(driver),id='copie-e2',initial=(await repo.get(id))!;
  const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
  const next=(raw:string,kind:'charge'|'dismantle'|'tick')=>{const r=readExpeditionSave(raw);if(r.kind!=='composite')throw Error('reader');if(kind==='charge'&&!chargeMoulin(r.session,3).ok)throw Error('charge');if(kind==='dismantle'&&!uninstallMoulin(r.session).ok)throw Error('dismantle');if(kind==='tick')stepExpeditionSession(r.session,.25,{steer:0,throttle:0});return saveExpedition(r.session);};
  const rejects=async(op:()=>Promise<unknown>)=>{try{await op();return false;}catch{return true;}};
  // This wrapper lets the real IDB put succeed, then throws in the same live transaction.
  const aborting=makeExpeditionRepository({run:(write,fn)=>driver.run(write,async v=>{const out=await fn(v);if(write)throw Error('inject before transaction completion');return out;})});
  const aborted=await rejects(()=>aborting.save(initial,next(initial.primary,'charge'))),rollback=equal(await repo.get(id),initial);
  const a=await repo.save(initial,next(initial.primary,'charge'));
  // Test-only external transaction restores the prior state to construct a genuine alternative branch.
  await driver.run(true,v=>v.put(initial));const b=await repo.save(initial,next(initial.primary,'dismantle'));
  const valid= a.revision===b.revision&&a.primary!==b.primary&&(await readExpeditionCopies(a)).kind==='stable'&&(await readExpeditionCopies(b)).kind==='stable';
  const candidate=next(a.primary,'tick'),first=await rejects(()=>repo.save(a,candidate)),firstIntact=equal(await repo.get(id),b);
  await driver.run(true,v=>v.put(a));let inject=true;
  const racing=makeExpeditionRepository({run:async(write,fn)=>{if(write&&inject){inject=false;await driver.run(true,v=>v.put(b));}return driver.run(write,fn);}});
  const second=await rejects(()=>racing.save(a,candidate)),secondIntact=equal(await repo.get(id),b);
  return {aborted,rollback,valid,first,firstIntact,second,secondIntact};
 });
 expect(result).toEqual({aborted:true,rollback:true,valid:true,first:true,firstIntact:true,second:true,secondIntact:true});expect(await legacy(page)).toEqual(source);
});
test('export fichier/import explicite autre contexte, restaurer deux octets et rollback ancien lecteur',async({page,browser})=>{
 await derive(page);await page.locator('#charge').click();await expect(page.locator('#mounted')).toContainText('Révision 2');const original=await legacy(page),progressed=(await row(page))!;
 const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();const download=await downloadPromise;const path=(await download.path())!,bytes=await readFile(path,'utf8');
 expect(JSON.parse(bytes).record).toEqual(progressed);
 const context=await browser.newContext({acceptDownloads:true,baseURL:new URL(page.url()).origin});try{
  const fresh=await context.newPage();await fresh.goto(url);await expect(fresh.locator('#status')).toHaveText('Prêt');await expect(fresh.locator('#file')).toBeDisabled();
  const aborted=await fresh.evaluate(async(bundle)=>{
   const {createExpeditionIndexedDriver,makeExpeditionRepository}=await import('/src/expedition-store.ts');
   const driver=createExpeditionIndexedDriver(),repo=makeExpeditionRepository(driver);
   const failing=makeExpeditionRepository({run:(write,fn)=>driver.run(write,async v=>{const out=await fn(v);if(write)throw Error('inject after insert');return out;})});
   let refused=false;try{await failing.importCopy(bundle,true);}catch{refused=true;}
   return refused&&!(await repo.get('copie-e2'));
  },bytes);expect(aborted).toBe(true);
  await fresh.locator('#import-consent').check();await fresh.locator('#file').setInputFiles({name:'e2.json',mimeType:'application/json',buffer:Buffer.from(bytes)});
  await expect(fresh.locator('#status')).toContainText('Paire importée sans réécriture');expect(await row(fresh)).toEqual(progressed);
  const secondPromise=fresh.waitForEvent('download');await fresh.locator('#export').click();const second=await secondPromise;expect(await readFile((await second.path())!,'utf8')).toBe(bytes);
  await fresh.reload();await expect(fresh.locator('#mounted')).toContainText('Révision 2');expect(await row(fresh)).toEqual(progressed);
  const blocked=await fresh.evaluate(async({key,primary,backup,old})=>{
   const {readCarnet}=await import('/src/carnets-accueil.ts');
   return [[primary,backup],[old!,primary],[backup,old!]].map(([p,b])=>{localStorage.setItem(key,p);localStorage.setItem(key+'-backup',b);const r=readCarnet('1',true);
    return r.future&&r.state===null&&!r.canRotate(p)&&localStorage.getItem(key)===p&&localStorage.getItem(key+'-backup')===b;});
  },{key,primary:progressed.primary,backup:progressed.backup,old:original.raw});
  expect(blocked).toEqual([true,true,true]);expect(await legacy(page)).toEqual(original);expect(await row(page)).toEqual(progressed);
 }finally{await context.close();}
});
