import {test,expect} from '@playwright/test';
const url='/experiments/expedition-massif-camp-idb/index.html',probe='/experiments/expedition-massif-camp-idb/probe.ts';
for(const seed of [42,317])test('Massif camp '+seed+' real IDB: paid native payload, rollback, two CAS windows and exact retention',async({page,browser})=>{
 await page.goto(url);
 const data=await page.evaluate(async({probe,seed})=>{
  const p:typeof import('./probe.ts')=await import(probe),stage=await p.stage(seed),source=p.dent(),oldRoute=p.massif(),driver=p.createMassifCampLabIndexedDriver(),repo=p.makeMassifCampLabRepository(driver);
  const route=await oldRoute.deriveDent('route-a',stage.mounted,source.get,true,()=>true);
  let reads=0;
  const stale=await p.rejects(()=>repo.deriveDent('camp-a',stage.mounted,async id=>{const observed=await source.get(id);if(++reads===1)await source.save(stage.mounted,p.advanceDent(stage.mounted.primary));return observed;},true,()=>true));
  const mounted=await source.get(stage.mounted.id);if(!mounted)throw Error('source missing');
  const staleSource=stale&&reads===2&&mounted.revision===stage.mounted.revision+1&&mounted.backup===stage.mounted.primary&&await repo.get('camp-a')===null;
  const oldRefuse=await p.rejects(()=>repo.deriveDent('camp-a',route,oldRoute.get,true,()=>true))&&await repo.get('camp-a')===null;
  const abort=p.makeMassifCampLabRepository(p.aborted(driver));
  const abortedAdd=await p.rejects(()=>abort.deriveDent('camp-a',mounted,source.get,true,()=>true))&&await repo.get('camp-a')===null;
  const row=await repo.deriveDent('camp-a',mounted,source.get,true,()=>true);
  const prior=JSON.parse(mounted.primary),newRaw=JSON.parse(row.primary);
  const sourceExact=prior.prior===newRaw.prior&&p.equal(prior.modules.dent,newRaw.modules.dent)&&p.equal(prior.modules.moulin,newRaw.modules.moulin);
  const journey=await p.journey(seed,row),base=journey.row;
  // New payload stays in both divergent same-revision branches (actual native elapsed).
  const a=await repo.save(base,p.advanceCamp(base.primary,1));await driver.run(true,v=>v.put(base));
  const b=await repo.save(base,p.advanceCamp(base.primary,-1));
  const valid=a.revision===b.revision&&a.primary!==b.primary&&(await p.readMassifCampLabCopies(a)).kind==='stable'&&(await p.readMassifCampLabCopies(b)).kind==='stable';
  const candidate=p.advanceCamp(a.primary,1);
  const first=await p.rejects(()=>repo.save(a,candidate))&&p.equal(await repo.get(b.id),b);
  await driver.run(true,v=>v.put(a));let inject=true;
  const race=p.makeMassifCampLabRepository({run:async(w,fn)=>{if(w&&inject){inject=false;await driver.run(true,v=>v.put(b));}return driver.run(w,fn);}});
  const second=await p.rejects(()=>race.save(a,candidate))&&p.equal(await repo.get(b.id),b);
  const bundle=await repo.exportCopy(b);
  const oldReaders=p.readNativeMassifSave(b.primary).kind==='future'&&p.readNativeDentSave(b.primary).kind==='future'&&p.readExpeditionSave(b.primary).kind==='future'&&(await p.readMassifLabCopies(b)).kind==='preserve'&&(await p.readDentLabCopies(b)).kind==='preserve'&&(await p.readExpeditionCopies(b)).kind==='preserve';
  const refusedRotate=await p.rejects(()=>repo.save(b,route.primary));
  // Old route format refused even with explicit consent, and target collision cannot rotate it.
  const oldBundle=await oldRoute.exportCopy(route);
  const formatRefuse=await p.rejects(()=>repo.importCopy(oldBundle,true))&&p.equal(await repo.get(b.id),b);
  const originalsExact=p.equal(await source.get(mounted.id),mounted)&&p.equal(await oldRoute.get(route.id),route)&&p.equal(p.originals(),stage.old)&&p.equal(stage.moulinRow?await p.moulin().get(stage.moulinRow.id):null,stage.moulinRow);
  return {row:b,bundle,journey,mounted,route,old:stage.old,moulinRow:stage.moulinRow,flags:{staleSource,oldRefuse,abortedAdd,sourceExact,valid,first,second,oldReaders,refusedRotate,formatRefuse,originalsExact}};
 },{probe,seed});
 expect(data.flags).toEqual({staleSource:true,oldRefuse:true,abortedAdd:true,sourceExact:true,valid:true,first:true,second:true,oldReaders:true,refusedRotate:true,formatRefuse:true,originalsExact:true});
 expect(data.journey.checkpoints.map(q=>q.label)).toEqual(['quay','harvest','built','dent','goulet']);
 expect(data.journey.hp).toBe(100);expect(data.journey.died).toBe(0);
 if(seed===42)expect(data.journey.moulin?.issued).toBe(12);else expect(data.journey.moulin).toBeNull();
 expect(data.row.revision).toBe(data.journey.row.revision+1);expect(data.row.backup).toBe(data.journey.row.primary);
 await page.reload();
 expect(await page.evaluate(async probe=>{const p:typeof import('./probe.ts')=await import(probe);return p.camp().get('camp-a');},probe)).toEqual(data.row);
 const context=await browser.newContext({baseURL:new URL(page.url()).origin});
 try{
  const fresh=await context.newPage();await fresh.goto(url);
  const result=await fresh.evaluate(async({probe,data})=>{
   const p:typeof import('./probe.ts')=await import(probe),repo=p.camp(),driver=p.createMassifCampLabIndexedDriver(),abort=p.makeMassifCampLabRepository(p.aborted(driver));
   const rollback=await p.rejects(()=>abort.importCopy(data.bundle,true))&&await repo.get('camp-a')===null;
   const imported=await repo.importCopy(data.bundle,true),bytes=await repo.exportCopy(imported)===data.bundle;
   const oldVacant=await p.dent().get('dent-a')===null&&await p.massif().get('route-a')===null&&await p.moulin().get('moulin-a')===null;
   const readerPath='/src/carnets-accueil.ts';const {readCarnet}:typeof import('../../src/carnets-accueil.ts')=await import(readerPath);const key='duskvarn-v1-1';
   const original=JSON.stringify({raw:data.old.raw,backup:data.row.primary});
   if(data.old.raw===null)throw Error('original missing');localStorage.setItem(key,data.old.raw);localStorage.setItem(key+'-backup',data.row.primary);
   const old=readCarnet('1',true),blocked=old.future&&old.state===null&&!old.canRotate(data.old.raw)&&JSON.stringify(p.originals())===original;
   // Future forensic row deliberately injected with its correct seal in the actual camp DB.
   const payload=JSON.parse(data.row.primary);payload.version=12;const bytesFuture=JSON.stringify(payload),id='future-camp',origin='dent-foreign';
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(['duskvarn-massif-camp-v11-pair-v1',id,origin,1,null,bytesFuture])))),b=>b.toString(16).padStart(2,'0')).join('');
   const seal={revision:1,parent:null,digest},future={id,origin,schema:1 as const,revision:1,primary:bytesFuture,backup:bytesFuture,primarySeal:seal,backupSeal:seal};
   await driver.run(true,v=>v.insert(future));
   const futurePreserved=p.readNativeMassifCampSave(bytesFuture).kind==='future'&&(await p.readMassifCampLabCopies(future)).kind==='preserve'&&await p.rejects(()=>repo.save(future,data.row.primary))&&p.equal(await repo.get(id),future);

   return {rollback,bytes,oldVacant,blocked,futurePreserved,exact:p.equal(imported,data.row)};
  },{probe,data});
  expect(result).toEqual({rollback:true,bytes:true,oldVacant:true,blocked:true,futurePreserved:true,exact:true});
  await fresh.reload();expect(await fresh.evaluate(async probe=>{const p:typeof import('./probe.ts')=await import(probe);return p.camp().get('camp-a');},probe)).toEqual(data.row);
 }finally{await context.close();}
 console.log(JSON.stringify({seed,ticks:data.journey.ticks,elapsed:data.journey.elapsedTotal,checkpoints:data.journey.checkpoints,finalRevision:data.row.revision,primary:data.row.primarySeal?.digest,backup:data.row.backupSeal?.digest,moulin:data.journey.moulin?.issued}));
});
