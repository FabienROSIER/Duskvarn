import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {stock} from '../src/world.ts';
import {readClochesSession,saveClochesSession} from '../src/cloches-session.ts';
import {readMoulinSession,saveMoulinSession,uninstallMoulin,chargeMoulin,setMoulinEnabled,stepMoulinSession} from '../src/lab-moulin-relais.ts';
import {moulinMigrationFixture} from './moulin-migration-fixture.ts';
import * as migration from '../src/moulin-migration.ts';


test('inspection et refus ne convertissent ni ne paient le carnet historique',()=>{
 const {s,saw,box}=moulinMigrationFixture(),before=saveClochesSession(s);
 assert.equal(JSON.parse(before).version,9);
 assert.deepEqual(migration.inspectStableMoulin(before),{kind:'legacy'});
 assert.equal(migration.prepareMoulinDerivation(s,saw,box,false).ok,false);
 assert.equal(migration.prepareMoulinDerivation(s,saw,'casier-absent',true).ok,false);
 assert.equal(saveClochesSession(s),before);
});

test('la copie payée est v10 distincte de LAB120 ; le démontage ne rétrograde pas',()=>{
 const {s,saw,box}=moulinMigrationFixture(),before=saveClochesSession(s);
 const candidate=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(candidate.ok,true);
 if(!candidate.ok)return;
 assert.equal(saveClochesSession(s),before);
 assert.equal(JSON.parse(candidate.raw).version,10);
 assert.deepEqual(JSON.parse(candidate.raw).requires,['moulin-relais.v1']);
 assert.equal(readClochesSession(candidate.raw),null);
 assert.equal(readMoulinSession(candidate.raw),null);
 assert.deepEqual(migration.inspectStableMoulin(saveMoulinSession(candidate.session)),{kind:'lab120'});
 const reloaded=migration.inspectStableMoulin(candidate.raw);assert.equal(reloaded.kind,'stable');
 if(reloaded.kind!=='stable')return;
 assert.deepEqual(reloaded.session.cloches.ferrage,s.ferrage);
 assert.deepEqual(reloaded.session.cloches.arpentage,s.arpentage);
 assert.equal(reloaded.session.cloches.world.bag.bois,s.world.bag.bois-2);
 assert.equal(reloaded.session.cloches.world.bag.pierre,s.world.bag.pierre-2);
 assert.equal(stock(reloaded.session.cloches.world).planche,stock(s.world).planche-2);
 assert.equal(stock(reloaded.session.cloches.world).corde,stock(s.world).corde-1);
 assert.equal(uninstallMoulin(reloaded.session).ok,true);
 const next=migration.saveStableMoulin(reloaded.session);
 assert.equal(JSON.parse(next).moulin,null);
 assert.equal(JSON.parse(next).version,10);
 assert.equal(readClochesSession(next),null);
 assert.equal(uninstallMoulin(reloaded.session).ok,false);
});

test('un futur v10 n’est jamais confondu avec une corruption ni un ancien carnet',()=>{
 const {s,saw,box}=moulinMigrationFixture(),candidate=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(candidate.ok,true);
 if(!candidate.ok)return;
 for(const [edit,kind] of [
  [(j:any)=>{j.requires=['moulin-relais.v1','quai-prochain.v1'];},'future'],
  [(j:any)=>{j.requires=['moulin-relais.v1','moulin-relais.v1'];},'invalid'],
  [(j:any)=>{j.requires=['moulin-relais.v1','???'];},'invalid'],
  [(j:any)=>{delete j.moulin;},'invalid'],
  [(j:any)=>{j.moulin.rack=12;},'invalid'],
  [(j:any)=>{j.prior=structuredClone(j);},'invalid'],
  [(j:any)=>{j.extra=true;},'invalid']
 ] as const){const j=JSON.parse(candidate.raw);edit(j);assert.equal(migration.inspectStableMoulin(JSON.stringify(j)).kind,kind);}
});

test('l’activation attend le commit durable ; échec et double validation ne débitent jamais l’original',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),before=saveClochesSession(s);
 const activation=migration.createMoulinActivation();
 let attempts=0,fail:(reason:Error)=>void=()=>{};
 const pending=activation.run(s,saw,box,true,async raw=>{
  attempts++;assert.equal(JSON.parse(raw).version,10);
  return new Promise<never>((_,reject)=>{fail=reject;});
 });
 const duplicate=await activation.run(s,saw,box,true,async()=>{attempts++;return 'bad';});
 assert.equal(duplicate.ok,false);assert.equal(attempts,1);
 assert.equal(saveClochesSession(s),before);
 fail(Error('quota'));assert.equal((await pending).ok,false);
 assert.equal(saveClochesSession(s),before);
 const persisted=await activation.run(s,saw,box,true,async()=>{attempts++;return 'carnet-derive';});
 assert.equal(persisted.ok,true);assert.equal(attempts,2);assert.equal(saveClochesSession(s),before);
});

test('transaction : origines uniques et révision comparée, aucune réécriture après conflit',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const {atomicMemory,makeStableMoulinRepository}=await import('./moulin-store-fixture.ts');
 const db=atomicMemory(),repo=makeStableMoulinRepository(db);
 const [first,second]=await Promise.allSettled([repo.create('copie-a',c.raw,'1'),repo.create('copie-b',c.raw,'1')]);
 assert.equal(first.status,'fulfilled');assert.equal(second.status,'rejected');
 const row=await repo.get('copie-a');assert.ok(row);
 assert.deepEqual([row.primary,row.backup,row.revision],[c.raw,c.raw,1]);
 assert.equal(await repo.get('copie-b'),null);
 const next=migration.inspectStableMoulin(c.raw);assert.equal(next.kind,'stable');
 if(next.kind!=='stable')return;
 assert.equal(uninstallMoulin(next.session).ok,true);
 const raw=migration.saveStableMoulin(next.session);
 const other=migration.inspectStableMoulin(c.raw);assert.equal(other.kind,'stable');
 if(other.kind!=='stable')return;
 assert.equal(chargeMoulin(other.session,3).ok,true);
 const competing=migration.saveStableMoulin(other.session);
 const writes=await Promise.allSettled([repo.save(row,raw),repo.save(row,competing)]);
 assert.equal(writes.filter(w=>w.status==='fulfilled').length,1);
 assert.equal(writes.filter(w=>w.status==='rejected').length,1);
 const result=await repo.get(row.id);assert.ok(result);
 assert.deepEqual([result.id,result.origin,result.backup,result.revision],[row.id,row.origin,c.raw,2]);
 assert.equal(result.primary,writes[0].status==='fulfilled'?raw:competing);
});

test('transaction avortée : le principal et le secours ressortent exactement intacts',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const {atomicMemory,makeStableMoulinRepository}=await import('./moulin-store-fixture.ts');
 const db=atomicMemory(),repo=makeStableMoulinRepository(db);
 db.failCommit();
 await assert.rejects(repo.create('a',c.raw,'1'));
 assert.equal(await repo.get('a'),null);
 const saved=await repo.create('a',c.raw,'1');
 const next=migration.inspectStableMoulin(c.raw);assert.equal(next.kind,'stable');
 if(next.kind!=='stable')return;
 assert.equal(uninstallMoulin(next.session).ok,true);
 db.failCommit();
 await assert.rejects(repo.save(saved,migration.saveStableMoulin(next.session)));
 assert.deepEqual(await repo.get('a'),saved);
 const forged=JSON.parse(c.raw);forged.requires.push('future.v2');
 await assert.rejects(repo.save(saved,JSON.stringify(forged)));
 assert.deepEqual(await repo.get('a'),saved);
});

test('les sauvegardes simultanées d’un même onglet utilisent le dernier acquittement, jamais une ancienne révision',async()=>{
 const {makeMoulinSaveQueue}=await import('../src/moulin-store.ts');
 const base={id:'a',revision:4,primary:'ancien',backup:'précédent'};
 const calls:number[]=[];let finish:(r:typeof base)=>void=()=>{};
 const queue=makeMoulinSaveQueue(base,async(mounted,raw)=>{
  calls.push(mounted.revision);
  if(raw==='premier')return new Promise(resolve=>{finish=resolve;});
  return {...base,revision:6,primary:raw};
 });
 const a=queue.save('premier'),b=queue.save('second');await Promise.resolve();
 assert.deepEqual(calls,[4]);
 finish({...base,revision:5,primary:'premier'});
 await Promise.all([a,b]);
 assert.deepEqual(calls,[4,5]);assert.equal(queue.row().primary,'second');
});

test('lecteur et sélecteur historiques : une copie v10 principale ou secours interdit toute reprise ancienne',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),old=saveClochesSession(s),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const {readCarnet,saveKey}=await import('../src/carnets-accueil.ts');
 const key=saveKey('1'),neighbor=saveKey('2'),data=new Map<string,string>([[neighbor,old]]);
 const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>data.get(k)??null}});
 try{
  for(const [primary,backup] of [[c.raw,old],[old,c.raw],[c.raw,c.raw]]){
   data.set(key,primary);data.set(key+'-backup',backup);
   const historical=readCarnet('1',true);
   assert.equal(historical.future,true);assert.equal(historical.state,null);
   assert.equal(historical.canRotate(primary),false);
   assert.deepEqual(historical.bytes,{raw:primary,backup});
   assert.equal(data.get(neighbor),old);
  }
  for(const [primary,backup] of [[c.raw,old],[old,c.raw]]){
   const {readStableCopies}=await import('../src/moulin-store.ts');
   assert.equal((await readStableCopies({id:'m',revision:1,primary,backup})).kind,'preserve');
  }
 }finally{if(prior)Object.defineProperty(globalThis,'localStorage',prior);else Reflect.deleteProperty(globalThis,'localStorage');}
});

test('deux trajectoires valides au même Goulet ne forment pas une lignée, même si leurs révisions et heures semblent ordonnées',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const left=migration.inspectStableMoulin(c.raw),right=migration.inspectStableMoulin(c.raw);
 assert.equal(left.kind,'stable');assert.equal(right.kind,'stable');
 if(left.kind!=='stable'||right.kind!=='stable')return;
 assert.equal(uninstallMoulin(left.session).ok,true);
 assert.equal(chargeMoulin(right.session,3).ok,true);assert.equal(setMoulinEnabled(right.session,true).ok,true);
 stepMoulinSession(right.session,.25,{steer:0,throttle:0});
 const primary=migration.saveStableMoulin(right.session),backup=migration.saveStableMoulin(left.session);
 const {readStableCopies}=await import('../src/moulin-store.ts');
 assert.equal((await readStableCopies({id:'m',revision:2,primary,backup})).kind,'preserve');

 const {atomicMemory,makeStableMoulinRepository}=await import('./moulin-store-fixture.ts');
 const db=atomicMemory(),repo=makeStableMoulinRepository(db);
 const mounted=await repo.create('m',c.raw,'1');
 const genuine=await repo.save(mounted,primary);
 assert.equal((await readStableCopies(genuine)).kind,'stable');
 for(const edited of [{...genuine,backup},{...genuine,primary:backup},{...genuine,revision:0},
  {...genuine,id:'autre-id'},{...genuine,origin:'2'},{...genuine,backup:genuine.primary},{...genuine,revision:genuine.revision+1}]){
  await db.run(true,v=>v.put({...edited,id:'m'}));
  const disturbed=await repo.get('m');assert.ok(disturbed);
  if(edited.id!=='m'){assert.equal((await readStableCopies(edited)).kind,'preserve');continue;}
  assert.equal((await readStableCopies(disturbed)).kind,'preserve');
  await assert.rejects(repo.save(disturbed,primary));
  assert.deepEqual(await repo.get('m'),disturbed);
 }
});

test('la création valide et la rotation de vrais dérivés conservent une preuve de parenté contiguë',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const first=migration.inspectStableMoulin(c.raw);assert.equal(first.kind,'stable');
 if(first.kind!=='stable')return;
 const {atomicMemory,makeStableMoulinRepository}=await import('./moulin-store-fixture.ts');
 const {readStableCopies}=await import('../src/moulin-store.ts');
 const repo=makeStableMoulinRepository(atomicMemory());
 const genesis=await repo.create('id-test',c.raw,'1');
 assert.equal(genesis.schema,1);
 assert.deepEqual(genesis.primarySeal,genesis.backupSeal);
 assert.equal(genesis.primarySeal.parent,null);assert.equal(genesis.primarySeal.revision,1);
 assert.equal(uninstallMoulin(first.session).ok,true);
 const next=await repo.save(genesis,migration.saveStableMoulin(first.session));
 assert.equal(next.primarySeal.parent,genesis.primarySeal.digest);
 assert.deepEqual(next.backupSeal,genesis.primarySeal);
 assert.equal(next.primarySeal.revision,2);
 assert.equal((await readStableCopies(next)).kind,'stable');
 assert.equal((await readStableCopies({...next,backupSeal:{...next.backupSeal,digest:next.primarySeal.digest}})).kind,'preserve');
});

test('un ticket de reprise asynchrone n’est plus valable après fermeture, réouverture ou changement de session',async()=>{
 const {createMoulinResumeGate}=await import('../src/moulin-migration.ts');
 const gate=createMoulinResumeGate();let shown=true,session=1;
 const first=gate.issue(()=>shown&&session===1);
 assert.equal(first(),true);
 shown=false;gate.invalidate();shown=true;
 assert.equal(first(),false);
 const second=gate.issue(()=>shown&&session===1);session=2;
 assert.equal(second(),false);
 const stale=gate.issue(()=>shown),fresh=gate.issue(()=>shown);
 assert.equal(stale(),false);assert.equal(fresh(),true);
});

test('le CAS relit toute la paire après vérification : une altération intercalée à révision égale n’est pas écrasée',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const {atomicMemory,makeStableMoulinRepository}=await import('./moulin-store-fixture.ts');
 const db=atomicMemory(),repo=makeStableMoulinRepository(db);
 const first=await repo.create('m',c.raw,'1');
 const other=migration.inspectStableMoulin(c.raw);assert.equal(other.kind,'stable');if(other.kind!=='stable')return;
 assert.equal(uninstallMoulin(other.session).ok,true);
 const next=migration.saveStableMoulin(other.session),interleaved={...first,backup:next};
 let race=true;
 const racer=makeStableMoulinRepository({async run(write,fn){
  if(write&&race){race=false;await db.run(true,v=>v.put(interleaved));}
  return db.run(write,fn);
 }});
 await assert.rejects(racer.save(first,next),/autre onglet/);
 assert.deepEqual(await repo.get('m'),interleaved);
});

test('deux sceaux individuellement valides de branches sœurs ne peuvent pas former la paire suivante',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const left=migration.inspectStableMoulin(c.raw),right=migration.inspectStableMoulin(c.raw);
 if(left.kind!=='stable'||right.kind!=='stable')assert.fail('Genèse attendue');
 const {atomicMemory,makeStableMoulinRepository}=await import('./moulin-store-fixture.ts');
 const {readStableCopies}=await import('../src/moulin-store.ts');
 const a=makeStableMoulinRepository(atomicMemory()),b=makeStableMoulinRepository(atomicMemory());
 const genesisA=await a.create('m',c.raw,'1'),genesisB=await b.create('m',c.raw,'1');
 assert.equal(uninstallMoulin(left.session).ok,true);
 const sibling=await a.save(genesisA,migration.saveStableMoulin(left.session));
 assert.equal(chargeMoulin(right.session,3).ok,true);assert.equal(setMoulinEnabled(right.session,true).ok,true);
 const priorB=await b.save(genesisB,migration.saveStableMoulin(right.session));
 stepMoulinSession(right.session,.25,{steer:0,throttle:0});
 const genuine=await b.save(priorB,migration.saveStableMoulin(right.session));
 assert.equal((await readStableCopies(sibling)).kind,'stable');
 assert.equal((await readStableCopies(genuine)).kind,'stable');
 assert.equal((await readStableCopies({...genuine,backup:sibling.primary,backupSeal:sibling.primarySeal})).kind,'preserve');
});

test('une autre paire scellée apparaît AVANT la première lecture : le checkpoint monté ne doit pas lui être greffé',async()=>{
 const {s,saw,box}=moulinMigrationFixture(),c=migration.prepareMoulinDerivation(s,saw,box,true);
 assert.equal(c.ok,true);if(!c.ok)return;
 const left=migration.inspectStableMoulin(c.raw),right=migration.inspectStableMoulin(c.raw);
 if(left.kind!=='stable'||right.kind!=='stable')assert.fail('Genèse attendue');
 const {atomicMemory,makeStableMoulinRepository}=await import('./moulin-store-fixture.ts');
 const {makeMoulinSaveQueue}=await import('../src/moulin-store.ts');
 const db=atomicMemory(),a=makeStableMoulinRepository(db),b=makeStableMoulinRepository(atomicMemory());
 const genesisA=await a.create('m',c.raw,'1'),genesisB=await b.create('m',c.raw,'1');
 assert.equal(uninstallMoulin(left.session).ok,true);
 const mounted=await a.save(genesisA,migration.saveStableMoulin(left.session));
 const queue=makeMoulinSaveQueue(mounted,a.save);
 assert.equal(chargeMoulin(right.session,3).ok,true);assert.equal(setMoulinEnabled(right.session,true).ok,true);
 stepMoulinSession(right.session,.25,{steer:0,throttle:0});
 const replacement=await b.save(genesisB,migration.saveStableMoulin(right.session));
 stepMoulinSession(left.session,.5,{steer:0,throttle:0});
 await db.run(true,v=>v.put(replacement));
 await assert.rejects(queue.save(migration.saveStableMoulin(left.session)),/autre onglet/);
 assert.deepEqual(await a.get('m'),replacement);
 assert.deepEqual(queue.row(),mounted);
});
