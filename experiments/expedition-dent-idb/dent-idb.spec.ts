import {test,expect} from '@playwright/test';
const url='/experiments/expedition-dent-idb/index.html';
const probe='/experiments/expedition-dent-idb/probe.ts';
test('legacy actual gate, explicit consent and ticket, abort insert, exact original pair and fail closed',async({page})=>{
 await page.goto(url);
 const result=await page.evaluate(async(path)=>{
  const p=await import(path),source=p.seedLegacy(),d=p.createDentLabIndexedDriver(),repo=p.makeDentLabRepository(d);
  const derive=(explicit=true,current=()=>true,r=repo)=>r.deriveLegacy('dent-a','1',localStorage,source,'primary',explicit,current);
  const absent=await p.rejects(()=>derive(false))&&await p.rejects(()=>derive(true,()=>false))&&await repo.get('dent-a')===null;
  localStorage.setItem('duskvarn-v1-1-backup',source.raw);const stale=await p.rejects(()=>derive());localStorage.setItem('duskvarn-v1-1-backup',source.backup);
  let ticket=true;const revoked=p.makeDentLabRepository({run:(w,fn)=>d.run(w,async v=>{if(w)ticket=false;return fn(v);})});
  const revokedRefused=await p.rejects(()=>derive(true,()=>ticket,revoked));
  const aborting=p.makeDentLabRepository({run:(w,fn)=>d.run(w,async v=>{const out=await fn(v);if(w)throw Error('abort after insert');return out;})});
  const aborted=await p.rejects(()=>derive(true,()=>true,aborting)),rollback=await repo.get('dent-a')===null;
  const row=await derive(),valid=(await p.readDentLabCopies(row)).kind==='stable',old=(await p.readExpeditionCopies(row)).kind==='preserve'&&p.readExpeditionSave(row.primary).kind==='future';
  return {absent,stale,revokedRefused,aborted,rollback,valid,old,distinct:source.raw!==source.backup,exact:p.equal(p.originals(),source)};
 },probe);
 expect(result).toEqual({absent:true,stale:true,revokedRefused:true,aborted:true,rollback:true,valid:true,old:true,distinct:true,exact:true});
});
test('paid Moulin actual gate, two source banks intact, ticket and stale exact source refuse',async({page})=>{
 await page.goto(url);
 const result=await page.evaluate(async(path)=>{
  const p=await import(path),old=p.seedLegacy(false),m=p.moulin(),f=p.fixture,repo=p.dent();
  const genesis=await m.derive('moulin-a','1',localStorage,old,'primary',f.saw,f.box,true);
  const r=p.readExpeditionSave(genesis.primary);if(r.kind!=='composite')throw Error('Moulin reader');
  const gate=await m.save(genesis,p.gate(r.session));
  const refuse=await p.rejects(()=>repo.deriveMoulin('dent-a',gate,m.get,false,()=>true))&&await p.rejects(()=>repo.deriveMoulin('dent-a',gate,m.get,true,()=>false));
  const derived=await repo.deriveMoulin('dent-a',gate,m.get,true,()=>true);
  const native=p.readNativeDentSave(derived.primary);
  if(native.kind!=='composite')throw Error('Dent reader');
  const sourceEnvelope=JSON.parse(gate.primary),dentEnvelope=JSON.parse(derived.primary);
  const priorExact=p.equal(sourceEnvelope.prior,dentEnvelope.prior);
  const moulinExact=p.equal(sourceEnvelope.modules.moulin,dentEnvelope.modules.moulin);
  const sourceRead=p.readExpeditionSave(gate.primary);if(sourceRead.kind!=='composite')throw Error('source reader');
  const worldDiff=Object.keys(native.session.cloches.world).filter(k=>!p.equal(native.session.cloches.world[k],sourceRead.session.cloches.world[k]));
  const paid=priorExact&&moulinExact&&p.equal(native.session.moulin,sourceRead.session.moulin);
  const exact=p.equal(await m.get(gate.id),gate)&&p.equal(p.originals(),old);
  let reads=0;const stale=await p.rejects(()=>repo.deriveMoulin('dent-stale',gate,async id=>{
   const row=await m.get(id);if(++reads===1){const x=p.readExpeditionSave(gate.primary);if(x.kind!=='composite')throw Error('Moulin reader');const {stepExpeditionSession}=await import('/src/expedition-session.ts');stepExpeditionSession(x.session,.25,{steer:0,throttle:0});await m.save(gate,p.saveExpedition(x.session));}return row;
  },true,()=>true));
  return {refuse,paid,priorExact,moulinExact,worldDiff,exact,stale,reads,sourceIntact:p.equal(p.originals(),old),dentUnchanged:p.equal(await repo.get(derived.id),derived),staleAbsent:await repo.get('dent-stale')===null,oldReader:p.readExpeditionSave(derived.primary).kind==='future',moulinValid:(await p.readExpeditionCopies(await m.get(gate.id))).kind==='stable'};
 },probe);
 expect(result).toEqual({refuse:true,paid:true,priorExact:true,moulinExact:true,worldDiff:[],exact:true,stale:true,reads:2,sourceIntact:true,dentUnchanged:true,staleAbsent:true,oldReader:true,moulinValid:true});
});
test('real IDB rollback after put, valid same-revision substitution before read and CAS; two tabs one winner',async({page,context})=>{
 await page.goto(url);
 const original=await page.evaluate(async path=>{const p=await import(path);await p.freshDent();return p.originals();},probe);
 const checks=await page.evaluate(async path=>{
  const p=await import(path),d=p.createDentLabIndexedDriver(),repo=p.makeDentLabRepository(d),initial=await repo.get('dent-a');
  const abort=p.makeDentLabRepository({run:(w,fn)=>d.run(w,async v=>{const out=await fn(v);if(w)throw Error('abort after put');return out;})});
  const aborted=await p.rejects(()=>abort.save(initial,p.next(initial.primary,1))),rollback=p.equal(await repo.get(initial.id),initial);
  const a=await repo.save(initial,p.next(initial.primary,1));await d.run(true,v=>v.put(initial));const b=await repo.save(initial,p.next(initial.primary,-1));
  const valid=a.revision===b.revision&&a.primary!==b.primary&&(await p.readDentLabCopies(a)).kind==='stable'&&(await p.readDentLabCopies(b)).kind==='stable';
  const candidate=p.next(a.primary,0),first=await p.rejects(()=>repo.save(a,candidate)),firstExact=p.equal(await repo.get(initial.id),b);
  await d.run(true,v=>v.put(a));let inject=true;
  const racing=p.makeDentLabRepository({run:async(w,fn)=>{if(w&&inject){inject=false;await d.run(true,v=>v.put(b));}return d.run(w,fn);}});
  const second=await p.rejects(()=>racing.save(a,candidate)),secondExact=p.equal(await repo.get(initial.id),b);
  return {aborted,rollback,valid,first,firstExact,second,secondExact,b};
 },probe);
 const {b,...flags}=checks;expect(flags).toEqual({aborted:true,rollback:true,valid:true,first:true,firstExact:true,second:true,secondExact:true});
 const other=await context.newPage();await other.goto(url);
 const write=(tab:typeof page,steer:number)=>tab.evaluate(async({probe,b,steer})=>{const p=await import(probe);return p.rejects(()=>p.dent().save(b,p.next(b.primary,steer)));},{probe,b,steer});
 expect((await Promise.all([write(page,1),write(other,-1)])).sort()).toEqual([false,true]);
 const now=await page.evaluate(async path=>{const p=await import(path);return {row:await p.dent().get('dent-a'),old:p.originals()};},probe);
 expect(now.row.revision).toBe(b.revision+1);expect(now.row.backup).toBe(b.primary);expect(now.old).toEqual(original);await other.close();
});
test('explicit export/import exact bundle in new context, abort restoration, reload and old reader blocks',async({page,browser})=>{
 await page.goto(url);
 const data=await page.evaluate(async path=>{const p=await import(path),a=await p.freshDent(),r=p.dent(),row=await r.save(a,p.next(a.primary,0));return {row,bundle:await r.exportCopy(row),old:p.originals()};},probe);
 const context=await browser.newContext({baseURL:new URL(page.url()).origin});
 try{
  const fresh=await context.newPage();await fresh.goto(url);
  const outcome=await fresh.evaluate(async({probe,data})=>{
   const p=await import(probe),d=p.createDentLabIndexedDriver(),r=p.makeDentLabRepository(d);
   const absent=await p.rejects(()=>r.importCopy(data.bundle,false))&&await r.get('dent-a')===null;
   const abort=p.makeDentLabRepository({run:(w,fn)=>d.run(w,async v=>{const out=await fn(v);if(w)throw Error('abort after import');return out;})});
   const aborted=await p.rejects(()=>abort.importCopy(data.bundle,true)),rollback=await r.get('dent-a')===null;
   const copy=await r.importCopy(data.bundle,true),collision=await p.rejects(()=>r.importCopy(data.bundle,true));
   const {readCarnet}=await import('/src/carnets-accueil.ts');
   const blocked=[[copy.primary,copy.backup],[data.old.raw,copy.primary],[copy.backup,data.old.raw]].every(([a,b])=>{
    localStorage.setItem('duskvarn-v1-1',a);localStorage.setItem('duskvarn-v1-1-backup',b);const c=readCarnet('1',true);
    return c.future&&c.state===null&&!c.canRotate(a)&&p.equal(p.originals(),{raw:a,backup:b});
   });
   return {absent,aborted,rollback,collision,blocked,exact:p.equal(copy,data.row),bytes:await r.exportCopy(copy)===data.bundle};
  },{probe,data});
  expect(outcome).toEqual({absent:true,aborted:true,rollback:true,collision:true,blocked:true,exact:true,bytes:true});
  await fresh.reload();expect(await fresh.evaluate(async path=>{const p=await import(path);return p.dent().get('dent-a');},probe)).toEqual(data.row);
  expect(await page.evaluate(async path=>{const p=await import(path);return {row:await p.dent().get('dent-a'),old:p.originals()};},probe)).toEqual({row:data.row,old:data.old});
 }finally{await context.close();}
});
