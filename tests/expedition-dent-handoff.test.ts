import {test} from 'node:test';import {handoffDent} from '../src/expedition-dent-handoff.ts';import {mountExpeditionForApp} from '../src/expedition-app-mount.ts';import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
import {makeExpeditionRepository,readExpeditionCopies,type ExpeditionRecord,type ExpeditionAtomicView} from '../src/expedition-store.ts';
import {makeDentLabRepository,readDentLabCopies} from '../src/expedition-dent-store.ts';
import {readExpeditionSave,readNativeDentSave,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {dentIsland} from '../src/dent-terrain.ts';
import {nativeDentPassage} from '../src/expedition-dent.ts';
import {dist} from '../src/world.ts';
const f=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
function db(){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let tail=Promise.resolve(),fail=false,hook:(()=>void)|undefined;
 return {force(r:ExpeditionRecord){sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);},fail(){fail=true;},beforeWrite(cb:()=>void){hook=cb;},run<T>(write:boolean,fn:(v:ExpeditionAtomicView)=>Promise<T>){const work=tail.then(async()=>{if(write&&hook){const h=hook;hook=undefined;h();}sql.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const result=await fn({get:async id=>{const r=sql.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>sql.prepare('SELECT j FROM pair').all().map(r=>JSON.parse(r.j as string)),insert:async r=>{sql.prepare('INSERT INTO pair VALUES(?,?,?)').run(r.id,r.origin,JSON.stringify(r));},put:async r=>{sql.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(r),r.id);}});if(write&&fail){fail=false;throw Error('SQL rollback');}sql.exec('COMMIT');return result;}catch(e){sql.exec('ROLLBACK');throw e;}});tail=work.then(()=>{},()=>{});return work;}};
}
function gate(s:ExpeditionSession){const w=s.cloches.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 assert.ok(interactClochesSession(s.cloches).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(s.cloches),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);
 }
 assert.ok(nativeDentPassage(s));return saveExpedition(s);
}
const key='duskvarn-v1-1';
function oldAtGate(){const r=readExpeditionSave(f.backup);assert.ok(r.kind==='legacy');const raw=gate(r.session),observed={raw,backup:f.backup},m=new Map([[key,raw],[key+'-backup',f.backup]]);return {observed,m,source:{getItem:(k:string)=>m.get(k)??null}};}
function legacySource(){
 const x=oldAtGate(),r=readExpeditionSave(x.observed.raw);assert.ok(r.kind==='legacy');
 let leaves=0;return {...x,sourceSpec:{kind:'legacy' as const,session:r.session,origin:'1',source:x.source,observed:x.observed,selected:'primary' as 'primary'|'backup',leave:async()=>{leaves++;return true;}},leaves:()=>leaves};
}
const options=()=>({id:'dent-a',explicit:true,current:()=>true,locked:()=>true,ensureModels:async()=>true});
test('handoff refuses absent consent, model failure, invalid ticket and moved owner at true gate before commit',async()=>{
 const x=legacySource(),repo=makeDentLabRepository(db()),opts=options();
 assert.equal((await handoffDent(x.sourceSpec,repo,{...opts,explicit:false})).kind,'refused');
 assert.equal((await handoffDent(x.sourceSpec,repo,{...opts,locked:()=>false})).kind,'refused');
 assert.equal((await handoffDent(x.sourceSpec,repo,{...opts,ensureModels:async()=>false})).kind,'refused');
 let alive=true;assert.equal((await handoffDent(x.sourceSpec,repo,{...opts,current:()=>alive,ensureModels:async()=>{alive=false;return true;}})).kind,'refused');
 assert.equal((await handoffDent(x.sourceSpec,repo,{...opts,ensureModels:async()=>{stepExpeditionSession(x.sourceSpec.session,.25,{steer:1,throttle:.7});return true;}})).kind,'refused');
 assert.equal(await repo.get('dent-a'),null);assert.equal(x.leaves(),0);assert.deepEqual([...x.m.values()],[x.observed.raw,x.observed.backup]);
 const no=readExpeditionSave(f.backup);assert.ok(no.kind==='legacy');assert.equal((await handoffDent({...x.sourceSpec,session:no.session,observed:{raw:f.backup,backup:f.backup}},repo,opts)).kind,'refused');
});
test('legacy exact pair handoff returns one owner only after successful durable target and source leave',async()=>{
 const x=legacySource(),repo=makeDentLabRepository(db()),source=x.sourceSpec,opts=options();let leaves=0;
 const transfer=await handoffDent({...source,leave:async()=>{leaves++;assert.ok(await repo.get(opts.id));return true;}},repo,opts);
 assert.equal(transfer.kind,'ready');assert.equal(leaves,1);if(transfer.kind!=='ready')throw Error('handoff not ready');
 assert.notEqual(transfer.session,source.session);assert.equal(transfer.session.cloches.world.t,source.session.cloches.world.t);
 assert.equal(saveExpedition(transfer.session),transfer.row.primary);assert.equal((await readDentLabCopies(transfer.row)).kind,'stable');
 assert.equal(readExpeditionSave(transfer.row.primary).kind,'future');assert.deepEqual([...x.m.values()],[x.observed.raw,x.observed.backup]);
});
test('post-commit invalidation and failed leave preserve target but never return a second owner',async()=>{
 for(const fault of ['commit','leave','leave-ticket'] as const){
  const x=legacySource(),driver=db(),repo=makeDentLabRepository(driver);let alive=true,calls=0;
  const hooked=makeDentLabRepository({run:async(w,fn)=>{const value=await driver.run(w,fn);if(w&&fault==='commit')alive=false;return value;}});
  const result=await handoffDent({...x.sourceSpec,leave:async()=>{calls++;if(fault==='leave-ticket')alive=false;return fault!=='leave';}},hooked,{...options(),current:()=>alive});
  assert.equal(result.kind,'created');assert.ok(await repo.get('dent-a'));assert.equal(calls,fault==='commit'?0:1);
  assert.equal('session' in result,false);assert.deepEqual([...x.m.values()],[x.observed.raw,x.observed.backup]);
 }
});
test('paid Moulin real mount leave keeps old pair exact and refuses stale source at commit',async()=>{
 const {source,observed}=oldAtGate(),driver=db(),m=makeExpeditionRepository(driver);
 const oldSource={getItem:(k:string)=>k===key?f.raw:k===key+'-backup'?f.backup:null};
 const genesis=await m.derive('moulin-a','1',oldSource,{raw:f.raw,backup:f.backup},'primary',f.saw,f.box,true);
 const r=readExpeditionSave(genesis.primary);assert.ok(r.kind==='composite');const atGate=await m.save(genesis,gate(r.session));
 const createMount=()=>mountExpeditionForApp(atGate,()=>true,async()=>true,m.save);
 const mounted=await createMount();assert.ok(mounted);
 const repo=makeDentLabRepository(db()),spec={kind:'moulin' as const,mount:mounted,sourceGet:m.get};
 const result=await handoffDent(spec,repo,options());
 assert.equal(result.kind,'ready');assert.equal(await mounted.save(),false);assert.deepEqual(await m.get(atGate.id),atGate);assert.equal((await readExpeditionCopies(atGate)).kind,'stable');
 if(result.kind!=='ready')throw Error('handoff not ready');assert.deepEqual(result.session.moulin,mounted.session.moulin);
 const target=makeDentLabRepository(db()),another=await createMount();assert.ok(another);let reads=0;
 const fail=await handoffDent({kind:'moulin',mount:another,sourceGet:async id=>{const row=await m.get(id);if(++reads===1){const n=readExpeditionSave(atGate.primary);assert.ok(n.kind==='composite');stepExpeditionSession(n.session,.25,{steer:0,throttle:0});await m.save(atGate,saveExpedition(n.session));}return row;}},target,options());
 assert.equal(fail.kind,'refused');assert.equal(await target.get('dent-a'),null);assert.deepEqual([source.getItem(key),source.getItem(key+'-backup')],[observed.raw,observed.backup]);
});
test('selection target and source cannot be mutated while model gate awaits; concurrent valid target substitution never returns stale owner',async()=>{
 const first=legacySource(),repo=makeDentLabRepository(db()),o=options();
 const changed=await handoffDent(first.sourceSpec,repo,{...o,ensureModels:async()=>{first.sourceSpec.selected='backup';return true;}});
 assert.equal(changed.kind,'refused');assert.equal(await repo.get('dent-a'),null);assert.equal(first.leaves(),0);
 const second=legacySource(),opts=options();
 opts.ensureModels=async()=>{opts.id='different';return true;};
 assert.equal((await handoffDent(second.sourceSpec,repo,opts)).kind,'refused');assert.equal(await repo.get('different'),null);
 const third=legacySource();
 const candidate=await handoffDent({...third.sourceSpec,leave:async()=>{
  const row=(await repo.get('dent-a'))!,r=readNativeDentSave(row.primary);assert.ok(r.kind==='composite');stepExpeditionSession(r.session,.25,{steer:1,throttle:.7});await repo.save(row,saveExpedition(r.session));return true;
 }},repo,options());
 assert.equal(candidate.kind,'created');assert.equal((await repo.get('dent-a'))!.revision,2);assert.equal('session' in candidate,false);
});
