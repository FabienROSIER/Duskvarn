import {test} from 'node:test';import {makeExpeditionRepository,readExpeditionCopies} from '../src/expedition-store.ts';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import * as T from 'three';
import fixtures from '../experiments/dent-render-lab/fixtures.json' with {type:'json'};import manifest from '../src/alpine-assets.contract.json' with {type:'json'};
import {createCanonicalTransferLock} from '../src/canonical-transfer-lock.ts';import {readCarnet,saveKey} from '../src/carnets-accueil.ts';import {slotWriter,slotBytes} from '../src/carnet-ecriture.ts';import {readClochesSession,saveClochesSession,interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';import {expeditionSession,stepExpeditionSession} from '../src/expedition-session.ts';import {nativeDentPassage} from '../src/expedition-dent.ts';import {dentIsland} from '../src/dent-terrain.ts';import {saveExpedition} from '../src/expedition-save.ts';import {dist} from '../src/world.ts';import {makeDentLabRepository,readDentLabCopies,type ExpeditionAtomicDriver,type ExpeditionRecord} from '../src/expedition-dent-store.ts';import {installAlpineImageShim} from './alpine-image-shim.ts';
const api=async()=>{const m=await import('../src/expedition-dent-admission.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('expedition-dent-admission.ts'))return null;throw e;});assert.ok(m,'native Dent admission module required');return m;};
const urls={dent:'data:model/gltf-binary;base64,'+readFileSync(new URL('../'+manifest.dent.path,import.meta.url)).toString('base64')};
const gates=new Map<number,string>();
function actualGate(seed:number){if(gates.has(seed))return gates.get(seed)!;const f=fixtures.find(x=>x.seed===seed)!,c=readClochesSession(f.backup)!;assert.ok(c);const s=expeditionSession(c),w=c.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}assert.ok(interactClochesSession(c).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(c),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);}
 assert.ok(nativeDentPassage(s));const raw=saveClochesSession(c);gates.set(seed,raw);return raw;
}
function ordinary(seed=42,id='2',atGate=true,fixturePrelude?:(session:NonNullable<ReturnType<typeof readClochesSession>>)=>void){const f=fixtures.find(x=>x.seed===seed)!,session=readClochesSession(atGate?actualGate(seed):f.backup)!;fixturePrelude?.(session);const key=saveKey(id),data=new Map<string,string>();for(const i of ['1','2','3']){data.set(saveKey(i),f.backup);data.set(saveKey(i)+'-backup',f.backup);}const primarySession=readClochesSession(f.backup)!;stepExpeditionSession(expeditionSession(primarySession),.1,{steer:0,throttle:0});data.set(key,saveClochesSession(primarySession));assert.notEqual(data.get(key),data.get(key+'-backup'),'distinct native valid prior pair requires the two physical writes');const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');let sourceWrites=0,stops=0,resumes=0,checkpoints=0;
 const store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{sourceWrites++;data.set(k,v);}};Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
 const writer=slotWriter(key,slotBytes(store,key));let subject={slotId:id,session,writer};
 const gate=createCanonicalTransferLock({subject:()=>subject,mayFreeze:()=>true,pause:()=>{stops++;},resume:()=>{resumes++;},checkpoint:permit=>{checkpoints++;assert.ok(gate.authorizeSave(permit));return writer.write(store,saveClochesSession(session),readCarnet(id,true).canRotate,r=>!!readClochesSession(r));}});
 const owner=gate.host.current()!,original=new Map(data),ackRaw=saveClochesSession(session);
 return {gate,owner,store,data,writer,key,original,ackRaw,otherExact(){for(const i of ['1','2','3'].filter(x=>x!==id))for(const k of [saveKey(i),saveKey(i)+'-backup'])assert.equal(data.get(k),original.get(k));},counts:()=>({sourceWrites,stops,resumes,checkpoints}),normalSave:()=>gate.authorizeSave()&&writer.write(store,saveClochesSession(session),readCarnet(id,true).canRotate,r=>!!readClochesSession(r)),churn(){gate.ownerChanged();},restore(){if(old)Object.defineProperty(globalThis,'localStorage',old);else Reflect.deleteProperty(globalThis,'localStorage');}};
}
function database(onInsert?:()=>void){const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let chain=Promise.resolve(),inserts=0,puts=0;
 const driver:ExpeditionAtomicDriver={run<T>(write:boolean,fn:Parameters<ExpeditionAtomicDriver['run']>[1]){const next=chain.then(async()=>{db.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const result=await fn({get:async id=>{const r=db.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>db.prepare('SELECT j FROM pair').all().map(row=>JSON.parse(row.j as string)),insert:async row=>{db.prepare('INSERT INTO pair VALUES(?,?,?)').run(row.id,row.origin,JSON.stringify(row));inserts++;onInsert?.();},put:async row=>{db.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(row),row.id);puts++;}});db.exec('COMMIT');return result as T;}catch(e){db.exec('ROLLBACK');throw e;}});chain=next.then(()=>{},()=>{});return next;}};
 return {driver,repo:makeDentLabRepository(driver),counts:()=>({inserts,puts}),close:()=>db.close()};
}

// These tests exercise admission and durable repository CAS, not a result mock.
// Each ordinary() creates a distinct live owner and writer; its slot snapshots
// are independent physical inputs. The SQLite UNIQUE index mirrors native IDB.
const sha=(raw:string)=>createHash('sha256').update(raw).digest('hex');
const fingerprint=(rows:ExpeditionRecord[])=>rows.map(r=>({id:r.id,origin:r.origin,revision:r.revision,primary:sha(r.primary),backup:sha(r.backup)}));
async function visit(db:ReturnType<typeof database>,seed:number,id:string,target:string,independent=false){
 const f=ordinary(seed,id,true,c=>{
  if(independent)stepExpeditionSession(expeditionSession(c),.17,{steer:0,throttle:0});
  assert.ok(nativeDentPassage(expeditionSession(c)));
 });
 const m=await api(),parent=new T.Scene(),c=m.createNativeDentAdmission(f.gate,db.repo,parent,{urls});
 try{
  const before=await db.repo.list(),o=c.offer();assert.ok(o,'actual native passage still reachable');
  const r=await o.confirm(true,target);
  console.log('native Dent attempt',JSON.stringify({seed,slot:id,target,independent,gate:sha(f.ackRaw),kind:r.kind,reason:r.reason,checkpointed:r.checkpointed,writer:f.writer.ackGeneration(),before:fingerprint(before),after:fingerprint(await db.repo.list())}));
  f.otherExact();
  for(const old of before)assert.deepEqual(await db.repo.get(old.id),old,'non-target row and both sealed bytes must be preserved');
  assert.equal(f.writer.ackGeneration(),1,'real ordinary fresh checkpoint acknowledged before derivation');
  assert.deepEqual(slotBytes(f.store,f.key),{raw:f.ackRaw,backup:f.original.get(f.key)!});
  if(r.kind==='installed'){
   const mount=r.owner,start=mount.acknowledged(),decoded=await readDentLabCopies(start);
   assert.ok(decoded.kind==='stable');
   const ordinary=readClochesSession(f.ackRaw)!;assert.equal(decoded.session.cloches.world.seed,seed);
   assert.equal(decoded.session.cloches.world.t,ordinary.world.t);
   assert.deepEqual(decoded.session.cloches.world.bag,ordinary.world.bag);
   stepExpeditionSession(mount.session,.25,{steer:0,throttle:0});assert.ok(await mount.save());assert.ok(await mount.close());
   const row=mount.acknowledged();assert.equal(row.backup,start.primary);assert.notEqual(row.primary,row.backup);
   return {kind:r.kind,row,source:f.ackRaw};
  }
  return {kind:r.kind,source:f.ackRaw};
 }finally{f.restore();}
}
for(const id of ['1','2','3']){
 test('A0a: independent 317 may enter Dent after 42 left and the ordinary slot '+id+' was reused',async()=>{
  const db=database(),isolated=database(),shim=installAlpineImageShim();
  try{
   const control=await visit(isolated,317,id,'dent-'+id);assert.equal(control.kind,'installed','isolated 317 control');
   const first=await visit(db,42,id,'dent-'+id);assert.equal(first.kind,'installed');assert.ok(first.row);
   // New live owner in the same physical address, even with a non-colliding
   // proposed pair ID. This separates origin collision from target-id collision.
   const before=await db.repo.list(),next=await visit(db,317,id,'independent-'+id);
   assert.equal(next.source,control.source,'causal counterfactual: identical 317 gate bytes');
   assert.deepEqual(await db.repo.get(first.row.id),first.row);
   assert.equal(next.kind,'installed','same physical slot alone cannot forbid this new adventure');
   assert.ok(next.row);assert.notEqual(next.row.id,first.row.id);assert.notEqual(next.row.origin,first.row.origin);
   assert.equal((await db.repo.list()).length,before.length+1);
  }finally{db.close();isolated.close();shim.restore();}
 });
}
test('A0a: independent same-seed 42 is not the previously saved voyage',async()=>{
 const db=database(),shim=installAlpineImageShim();try{
  const a=await visit(db,42,'1','dent-1');assert.equal(a.kind,'installed');assert.ok(a.row);
  const b=await visit(db,42,'1','independent-42',true);
  assert.notEqual(a.source,b.source,'independent trajectory differs by actual native steps, not an edited seed');
  assert.deepEqual(await db.repo.get(a.row.id),a.row);
  assert.equal(b.kind,'installed','seed equality is not adventure identity');assert.ok(b.row);
  assert.notEqual(a.row.origin,b.row.origin);assert.notEqual(a.row.id,b.row.id);
 }finally{db.close();shim.restore();}
});
test('A0a: fourth genuine north passage cannot be prohibited by three physical addresses',async()=>{
 const db=database(),shim=installAlpineImageShim();try{
  for(const [id,seed] of [['1',42],['2',317],['3',42]] as const)assert.equal((await visit(db,seed,id,'dent-'+id)).kind,'installed');
  const old=await db.repo.list(),next=await visit(db,317,'1','fourth-voyage',true);
  for(const row of old)assert.deepEqual(await db.repo.get(row.id),row);
  assert.equal(next.kind,'installed','catalogue capacity is not the count of physical ordinary slots');
  assert.ok(next.row);assert.equal((await db.repo.list()).length,4);
 }finally{db.close();shim.restore();}
});
test('A0a: duplicate sealed identity remains protected; neither old byte changes',async()=>{
 const db=database(),shim=installAlpineImageShim();try{
  const a=await visit(db,42,'1','dent-1');assert.ok(a.row);
  const bundle=await db.repo.exportCopy(a.row);assert.notEqual(a.row.primary,a.row.backup);
  await assert.rejects(db.repo.importCopy(bundle,true));assert.deepEqual(await db.repo.list(),[a.row]);
 }finally{db.close();shim.restore();}
});

test('A0a: catalogue capacity alone does not reject a distinct genuine Moulin origin',async()=>{
 const db=database(),millDb=database(),emptyDb=database(),shim=installAlpineImageShim();
 try{
  for(const [id,seed] of [['1',42],['2',317],['3',42]] as const)assert.equal((await visit(db,seed,id,'dent-'+id)).kind,'installed');
  const fixture=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
  const mill=makeExpeditionRepository(millDb.driver),key=saveKey('1'),raw:string=fixture.raw;
  let source=await mill.derive('fourth-moulin','1',{getItem:k=>k===key||k===key+'-backup'?raw:null},{raw,backup:raw},'primary',fixture.saw,fixture.box,true);
  const loaded=await readExpeditionCopies(source);assert.ok(loaded.kind==='stable');
  const s=loaded.session,c=s.cloches,w=c.world,dock=w.chart.docks.shoal,d=dentIsland(w.seed);
  for(let i=0;i<10000;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
  assert.ok(interactClochesSession(c).ok);
  for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
   let reached=false;for(let i=0;i<22000;i++){const p=poseClochesSession(c),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);
  }
  assert.ok(nativeDentPassage(s));source=await mill.save(source,saveExpedition(s));
  const baseline=await emptyDb.repo.deriveMoulin('fourth-distinct',source,mill.get,true,()=>true),before=await db.repo.list();
  assert.ok(before.every(r=>r.id!==baseline.id&&r.origin!==baseline.origin),'no ID or origin collision');
  // Derive a genuinely different source. Its exact row was accepted in an empty repository.
  let derived:ExpeditionRecord|undefined,error:string|undefined;
  try{derived=await db.repo.deriveMoulin('fourth-distinct',source,mill.get,true,()=>true);}catch(e){error=String(e);}
  console.log('distinct fourth derivation',JSON.stringify({error,control:fingerprint([baseline]),before:fingerprint(before),after:fingerprint(await db.repo.list())}));
  assert.deepEqual(await mill.get(source.id),source);
  for(const old of before)assert.deepEqual(await db.repo.get(old.id),old);
  assert.ok(derived,error??'fourth distinct admitted');
  assert.deepEqual(derived,baseline);assert.equal((await db.repo.list()).length,4);
 }finally{db.close();millDb.close();emptyDb.close();shim.restore();}
});

test('A0a causal control: seed-keyed Massif target aliases distinct sealed Dent origins, while distinct target and seed work',async()=>{
 const {makeTrialMassifGateDentBundle}=await import('./alpine-trial-fixture.ts');
 const {makeMassifChantierLabRepository,readMassifChantierLabCopies}=await import('../src/expedition-massif-store.ts');
 const sourceDb=database(),targetDb=database();try{
  const repo=makeMassifChantierLabRepository(targetDb.driver);
  const a=await makeTrialMassifGateDentBundle(42,'1'),b=await makeTrialMassifGateDentBundle(42,'2',true),c=await makeTrialMassifGateDentBundle(317,'3');
  for(const record of [a,b,c])assert.deepEqual(await sourceDb.repo.importCopy(record.bundle,true),record.row);
  const input=(row:ExpeditionRecord,id:string)=>repo.deriveDent(id,row,sourceDb.repo.get,true,()=>true);
  let first=await input(a.row,'massif-42');
  const initial=await readMassifChantierLabCopies(first);assert.ok(initial.kind==='stable');
  stepExpeditionSession(initial.session,.25,{steer:0,throttle:0});first=await repo.save(first,saveExpedition(initial.session));
  assert.notEqual(first.primary,first.backup);const before=await repo.list();
  assert.notEqual(a.row.origin,b.row.origin);assert.notEqual(a.row.primary,b.row.primary);
  // Current app enters with this identical id for the two sources. The
  // repository is right to refuse the second write; the caller is wrong.
  await assert.rejects(input(b.row,'massif-42'));assert.deepEqual(await repo.list(),before);
  const differentSeed=await input(c.row,'massif-317');
  const differentId=await input(b.row,'massif-independent-42');
  assert.notEqual(first.origin,differentId.origin);assert.notEqual(first.origin,differentSeed.origin);
  assert.deepEqual(await repo.get(first.id),first);
  assert.deepEqual(await sourceDb.repo.list(),[a.row,b.row,c.row]);
  console.log('Massif target alias',JSON.stringify({first:fingerprint([first]),differentSeed:fingerprint([differentSeed]),distinctSameSeed:fingerprint([differentId]),refusedId:'massif-42'}));
 }finally{sourceDb.close();targetDb.close();}
});
