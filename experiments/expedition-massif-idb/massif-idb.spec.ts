import {test,expect} from '@playwright/test';
import type {ExpeditionRecord} from '../../src/expedition-dent-store.ts';
const url='/experiments/expedition-massif-idb/index.html',probe='/experiments/expedition-massif-idb/probe.ts';
for(const seed of [42,317])test('Massif '+seed+' real IDB: true pass, source twice, ticket, abort, CAS, exact restore',async({page,context,browser})=>{
 await page.goto(url);
 const data=await page.evaluate(async({probe,seed})=>{
  const p:typeof import("./probe.ts")=await import(probe),stage=await p.stage(seed),source=p.dent(),driver=p.createMassifLabIndexedDriver(),repo=p.makeMassifLabRepository(driver),id='massif-a';
  const derive=(explicit=true,current=()=>true,repository=repo,get=source.get,mounted:ExpeditionRecord=stage.mounted)=>repository.deriveDent(id,mounted,get,explicit,current);
  const absent=await p.rejects(()=>derive(false))&&await p.rejects(()=>derive(true,()=>false))&&await repo.get(id)===null;
  const first=await p.rejects(()=>derive(true,()=>true,repo,source.get,{...stage.mounted,backup:stage.mounted.primary}));
  let reads=0,changed:Awaited<ReturnType<typeof source.get>>=null;
  const second=await p.rejects(()=>derive(true,()=>true,repo,async key=>{
   const row=await source.get(key);
   if(++reads===1)changed=await source.save(stage.mounted,p.advanceDent(stage.mounted.primary));
   return row;
  }));
  if(!changed||reads!==2)throw Error('source race not exercised');
  const mounted=await source.get(stage.mounted.id);if(!mounted)throw Error('source gone');
  const stale=first&&second&&p.equal(mounted,changed)&&mounted.backup===stage.mounted.primary&&await repo.get(id)===null;
  let ticket=true;
  const revoked=p.makeMassifLabRepository({run:(w,fn)=>driver.run(w,async v=>{if(w)ticket=false;return fn(v);})});
  const ticketRefused=await p.rejects(()=>derive(true,()=>ticket,revoked,source.get,mounted))&&await repo.get(id)===null;
  const abort=p.makeMassifLabRepository(p.aborted(driver));
  const insertAbort=await p.rejects(()=>derive(true,()=>true,abort,source.get,mounted))&&await repo.get(id)===null;
  let afterCommit=true;
  const postCommit=p.makeMassifLabRepository({run:async(w,fn)=>{const saved=await driver.run(w,fn);if(w)afterCommit=false;return saved;}});
  const row=await derive(true,()=>afterCommit,postCommit,source.get,mounted);
  const retained=!afterCommit&&p.equal(await repo.get(id),row); // No game/owner exists here; copy is independent.
  const prior=JSON.parse(mounted.primary),candidate=JSON.parse(row.primary);
  const moduleExact=prior.prior===candidate.prior&&p.equal(prior.modules.dent,candidate.modules.dent)&&p.equal(prior.modules.moulin,candidate.modules.moulin);
  const paid=seed===42?!!candidate.modules.moulin:!candidate.modules.moulin;
  const failClosed=(await p.readDentLabCopies(row)).kind==='preserve'&&(await p.readExpeditionCopies(row)).kind==='preserve'&&p.readNativeDentSave(row.primary).kind==='future'&&p.readExpeditionSave(row.primary).kind==='future';
  const actual=(await p.readMassifLabCopies(row)).kind==='stable'&&row.primary===row.backup&&row.revision===1;
  const saveAbort=await p.rejects(()=>abort.save(row,p.advance(row.primary,1)))&&p.equal(await repo.get(id),row);
  // Two actually sealed, valid, divergent rows at the same revision.
  const a=await repo.save(row,p.advance(row.primary,1));await driver.run(true,v=>v.put(row));
  const b=await repo.save(row,p.advance(row.primary,-1));
  const valid=a.revision===b.revision&&a.primary!==b.primary&&(await p.readMassifLabCopies(a)).kind==='stable'&&(await p.readMassifLabCopies(b)).kind==='stable';
  const conflictBefore=await p.rejects(()=>repo.save(a,p.advance(a.primary,0)))&&p.equal(await repo.get(id),b);
  await driver.run(true,v=>v.put(a));let inject=true;
  const racing=p.makeMassifLabRepository({run:async(w,fn)=>{if(w&&inject){inject=false;await driver.run(true,v=>v.put(b));}return driver.run(w,fn);}});
  const conflictCAS=await p.rejects(()=>racing.save(a,p.advance(a.primary,0)))&&p.equal(await repo.get(id),b);
  const sourceExact=p.equal(await source.get(mounted.id),mounted)&&p.equal(p.originals(),stage.old)&&p.equal(stage.moulinRow?await p.moulin().get(stage.moulinRow.id):null,stage.moulinRow);
  return {mounted,b,old:stage.old,moulinRow:stage.moulinRow,flags:{absent,stale,ticketRefused,insertAbort,retained,moduleExact,paid,failClosed,actual,saveAbort,valid,conflictBefore,conflictCAS,sourceExact}};
 },{probe,seed});
 expect(data.flags).toEqual({absent:true,stale:true,ticketRefused:true,insertAbort:true,retained:true,moduleExact:true,paid:true,failClosed:true,actual:true,saveAbort:true,valid:true,conflictBefore:true,conflictCAS:true,sourceExact:true});
 const tab=await context.newPage();await tab.goto(url);
 const write=(p:typeof page,steer:number)=>p.evaluate(async({probe,b,steer})=>{const h=await import(probe);return h.rejects(()=>h.massif().save(b,h.advance(b.primary,steer)));},{probe,b:data.b,steer});
 try{expect((await Promise.all([write(page,1),write(tab,-1)])).sort()).toEqual([false,true]);}finally{await tab.close();}
 const now=await page.evaluate(async({probe,data})=>{
  const p:typeof import("./probe.ts")=await import(probe),r=p.massif(),row=await r.get('massif-a');if(!row)throw Error('Massif row missing');
  return {row,bundle:await r.exportCopy(row),source:await p.dent().get(data.mounted.id),old:p.originals(),moulinRow:data.moulinRow?await p.moulin().get(data.moulinRow.id):null};
 },{probe,data});
 expect(now.row.revision).toBe(data.b.revision+1);expect(now.row.backup).toBe(data.b.primary);expect(now.source).toEqual(data.mounted);expect(now.old).toEqual(data.old);expect(now.moulinRow).toEqual(data.moulinRow);
 await page.reload();
 expect(await page.evaluate(async probe=>(await import(probe)).massif().get('massif-a'),probe)).toEqual(now.row);
 const fresh=await browser.newContext({baseURL:new URL(page.url()).origin});
 try{
  const p=await fresh.newPage();await p.goto(url);
  const result=await p.evaluate(async({probe,now})=>{
   const h:typeof import("./probe.ts")=await import(probe),d=h.createMassifLabIndexedDriver(),r=h.makeMassifLabRepository(d),abort=h.makeMassifLabRepository(h.aborted(d));
   const refuse=await h.rejects(()=>r.importCopy(now.bundle,false))&&await r.get('massif-a')===null;
   const rollback=await h.rejects(()=>abort.importCopy(now.bundle,true))&&await r.get('massif-a')===null;
   const imported=await r.importCopy(now.bundle,true),collision=await h.rejects(()=>r.importCopy(now.bundle,true));
   const oldStores=await h.dent().get('dent-a')===null&&await h.moulin().get('moulin-a')===null;
   return {refuse,rollback,collision,oldStores,exact:h.equal(imported,now.row),bytes:await r.exportCopy(imported)===now.bundle};
  },{probe,now});
  expect(result).toEqual({refuse:true,rollback:true,collision:true,oldStores:true,exact:true,bytes:true});
  await p.reload();expect(await p.evaluate(async probe=>(await import(probe)).massif().get('massif-a'),probe)).toEqual(now.row);
 }finally{await fresh.close();}
 console.log(JSON.stringify({seed,sourceRevision:data.mounted.revision,finalRevision:now.row.revision,primary:now.row.primarySeal?.digest,backup:now.row.backupSeal?.digest,source: data.mounted.primarySeal?.digest}));
});
