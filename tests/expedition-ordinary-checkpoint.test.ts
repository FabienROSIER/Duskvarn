import {test} from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {DatabaseSync} from 'node:sqlite';
import {slotBytes,slotWriter} from '../src/carnet-ecriture.ts';
import {readCarnet,saveKey} from '../src/carnets-accueil.ts';
import {readClochesSession,saveClochesSession,interactClochesSession,poseClochesSession,type ClochesSession} from '../src/cloches-session.ts';
import {expeditionSession,stepExpeditionSession} from '../src/expedition-session.ts';
import {nativeDentPassage} from '../src/expedition-dent.ts';import {dentIsland} from '../src/dent-terrain.ts';import {dist} from '../src/world.ts';
import {makeDentLabRepository,readDentLabCopies,type ExpeditionAtomicDriver,type ExpeditionRecord} from '../src/expedition-dent-store.ts';
const api=async()=>{const m=await import('../src/expedition-ordinary-checkpoint.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('expedition-ordinary-checkpoint.ts'))return null;throw e;});assert.ok(m,'native ordinary checkpoint coordinator required');return m;};
const fixture=JSON.parse(readFileSync(new URL('../experiments/expedition-v11-store-e2/fixture.json',import.meta.url),'utf8'));
let gateRaw:string;
function actualGate(){if(gateRaw)return gateRaw;const c=readClochesSession(fixture.backup)!;assert.ok(c);const s=expeditionSession(c),w=c.world,d=dentIsland(w.seed),dock=w.chart.docks.shoal;
 for(let i=0;i<1200;i++){const p=w.player,L=dist(p,dock.land);if(L<=1.3)break;stepExpeditionSession(s,1/30,{steer:0,throttle:0},{x:(dock.land.x-p.x)/L,z:(dock.land.z-p.z)/L});}
 assert.ok(interactClochesSession(c).ok);
 for(const q of [{x:dock.berth.x-12,z:dock.berth.z},{x:dock.berth.x-12,z:-30},{x:d.center.x,z:-30}]){
  let reached=false;for(let i=0;i<18000;i++){const p=poseClochesSession(c),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});}assert.ok(reached);
 }assert.ok(nativeDentPassage(s));return gateRaw=saveClochesSession(c);
}
function dbRepo(onInsert?:()=>void){const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE pair(id TEXT PRIMARY KEY,origin TEXT UNIQUE,j TEXT)');let chain=Promise.resolve();
 const driver:ExpeditionAtomicDriver={run<T>(write:boolean,fn:Parameters<ExpeditionAtomicDriver['run']>[1]){const next=chain.then(async()=>{db.exec(write?'BEGIN IMMEDIATE':'BEGIN');try{const result=await fn({get:async id=>{const r=db.prepare('SELECT j FROM pair WHERE id=?').get(id);return r?JSON.parse(r.j as string):undefined;},all:async()=>db.prepare('SELECT j FROM pair').all().map(row=>JSON.parse(row.j as string)),insert:async row=>{db.prepare('INSERT INTO pair VALUES(?,?,?)').run(row.id,row.origin,JSON.stringify(row));onInsert?.();},put:async row=>{db.prepare('UPDATE pair SET j=? WHERE id=?').run(JSON.stringify(row),row.id);}});db.exec('COMMIT');return result as T;}catch(e){db.exec('ROLLBACK');throw e;}});chain=next.then(()=>{},()=>{});return next;}};
 return {repo:makeDentLabRepository(driver),close:()=>db.close()};}
type Owner={epoch:object;slotId:string;session:ClochesSession;writer:ReturnType<typeof slotWriter>};
function memory({primary=fixture.backup,backup=fixture.raw,live=actualGate(),id='2',mode='normal'}:{primary?:string;backup?:string|null;live?:string;id?:string;mode?:'normal'|'lie'|'double'|'fail-primary'|'fail-before'|'throw'|'mutate'}={}){
 const key=saveKey(id),data=new Map<string,string>();for(const i of ['1','2','3']){data.set(saveKey(i),fixture.backup);data.set(saveKey(i)+'-backup',fixture.backup);}data.set(key,primary);if(backup===null)data.delete(key+'-backup');else data.set(key+'-backup',backup);
 const writes:{key:string;value:string}[]=[],attempts:string[]=[],store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{attempts.push(k);if(mode==='fail-primary'&&k===key)throw Error('primary quota');data.set(k,v);writes.push({key:k,value:v});}};
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store});
 const owner:Owner={epoch:{},slotId:id,session:readClochesSession(live)!,writer:slotWriter(key,slotBytes(store,key))};assert.ok(owner.session);
 let active:Owner|null=owner,locked:Owner|null=null,checkpointCount=0,freezeCount=0,thawCount=0,releaseCount=0,released=false,releaseHook:undefined|(()=>Promise<boolean>);
 const same=(a:Owner|null,b:Owner)=>a?.epoch===b.epoch&&a.slotId===b.slotId&&a.session===b.session&&a.writer===b.writer;
 const host={current:()=>active,freeze:(o:Owner)=>{freezeCount++;if(!same(active,o)||locked)return false;locked=o;return true;},frozen:(o:Owner)=>same(locked,o),checkpoint:(o:Owner)=>{
  checkpointCount++;assert.ok(same(active,o)&&same(locked,o),'checkpoint only while same owner frozen');if(mode==='lie')return true;if(mode==='fail-before')return false;if(mode==='throw')throw Error('checkpoint unavailable');
  const entry=readCarnet(o.slotId,true);try{if(mode==='mutate')stepExpeditionSession(expeditionSession(o.session),.1,{steer:0,throttle:0});const write=()=>o.writer.write(store,saveClochesSession(o.session),entry.canRotate,r=>!!readClochesSession(r));const ok=write();if(mode==='double')write();return ok;}catch{return false;}
 },release:async(o:Owner)=>{releaseCount++;assert.ok(same(active,o)&&same(locked,o),'release only current frozen owner');const ok=releaseHook?await releaseHook():true;if(ok)released=true;return ok;},thaw:(o:Owner)=>{assert.ok(!released&&same(active,o)&&same(locked,o),'never thaw stale or released owner');thawCount++;locked=null;}};
 return {key,data,store,writes,attempts,owner,host,counts:()=>({checkpointCount,freezeCount,thawCount,releaseCount}),releaseHook:(fn:()=>Promise<boolean>)=>releaseHook=fn,
  churn:()=>{active={...owner,epoch:{}};locked=active;},locked:()=>locked!==null,simulatedAutosave:()=>{if(locked||released)return false;return owner.writer.write(store,saveClochesSession(owner.session),()=>true,r=>!!readClochesSession(r));},
  simulatedFrame:()=>{if(locked||released)return false;stepExpeditionSession(expeditionSession(owner.session),.1,{steer:0,throttle:0});return true;},
  restore:()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else Reflect.deleteProperty(globalThis,'localStorage');}};
}
const eventually=async(f:()=>boolean)=>{for(let i=0;i<100&&!f();i++)await new Promise(r=>setImmediate(r));assert.ok(f(),'async boundary reached');};
function deferred(){let release!:()=>void;return {wait:new Promise<void>(r=>release=r),done:()=>release()};}

test('writer generation counts only actual acknowledged successful writes including noop, never partial or failed attempts',()=>{
 const key='1',data=new Map([[key,'A'],[key+'-backup','older']]),store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}},w=slotWriter(key,slotBytes(store,key));
 assert.equal(typeof w.ackGeneration,'function','fresh checkpoint receipt generation required');assert.equal(w.ackGeneration(),0);assert.equal(w.acknowledged(store),null);
 assert.ok(w.write(store,'A',()=>true,r=>r==='A'));assert.equal(w.ackGeneration(),1);assert.ok(w.write(store,'A',()=>true,r=>r==='A'));assert.equal(w.ackGeneration(),2);
 assert.throws(()=>w.write({...store,setItem(k,v){if(k===key)throw Error('primary quota');store.setItem(k,v);}},'B',()=>true,r=>r==='B'),/primary quota/);
 assert.equal(w.ackGeneration(),2);assert.equal(w.acknowledged(store),null);assert.deepEqual(slotBytes(store,key),{raw:'A',backup:'A'});
 assert.ok(w.write(store,'A',()=>true,r=>r==='A'));assert.equal(w.ackGeneration(),3);data.set(key+'-backup','elsewhere');assert.equal(w.write(store,'C',()=>true,r=>r==='C'),false);assert.equal(w.ackGeneration(),3);assert.equal(w.acknowledged(store),null);
});
test('offer at real native gate is read-only; outside gate and cancelled or declined offer produce no checkpoint',async()=>{
 const m=await api();for(const atGate of [false,true]){const f=memory({live:atGate?actualGate():fixture.backup}),db=dbRepo();try{const before=[...f.data],controller=m.createOrdinaryDentCheckpoint(f.host,db.repo),t=controller.offer();
 assert.equal(!!t,atGate);if(t){assert.equal(controller.offer(),null);t.cancel();assert.equal((await t.confirm(true,'dent-2',async()=>true)).kind,'refused');const q=controller.offer()!;assert.ok(q);assert.equal((await q.confirm(false,'dent-2',async()=>true)).kind,'refused');}
 assert.deepEqual(f.counts(),{checkpointCount:0,freezeCount:0,thawCount:0,releaseCount:0});assert.deepEqual([...f.data],before);assert.equal(f.writes.length,0);assert.equal((await db.repo.list()).length,0);
 }finally{db.close();f.restore();}}
});
for(const id of ['1','2','3'])test('explicit checkpoint owns exact slot '+id+' and returns a sealed candidate, never mounts a second owner',async()=>{
 const m=await api(),f=memory({id}),db=dbRepo(),d=deferred();try{const before=[...f.data],c=m.createOrdinaryDentCheckpoint(f.host,db.repo),t=c.offer()!;assert.ok(t);let modelCalled=false;
 const promise=t.confirm(true,'dent-'+id,async()=>{modelCalled=true;assert.ok(f.locked());await d.wait;return true;});await eventually(()=>modelCalled);
 assert.equal(f.counts().checkpointCount,1);assert.equal(f.owner.writer.ackGeneration(),1);assert.deepEqual(slotBytes(f.store,f.key),{raw:actualGate(),backup:fixture.backup});assert.deepEqual(f.writes.map(w=>w.key),[f.key+'-backup',f.key]);
 for(const slot of ['1','2','3'].filter(s=>s!==id))for(const k of [saveKey(slot),saveKey(slot)+'-backup'])assert.equal(f.data.get(k),new Map(before).get(k));
 assert.equal(f.simulatedFrame(),false);assert.equal(f.simulatedAutosave(),false);assert.equal(c.offer(),null);assert.equal((await t.confirm(true,'different',async()=>true)).kind,'refused');assert.equal(f.counts().checkpointCount,1);
 d.done();const result=await promise;assert.equal(result.kind,'ready');if(result.kind!=='ready')throw Error('sealed candidate missing');assert.equal(result.checkpointed,true);assert.equal(result.sourceFrozen,true);assert.equal(result.row.origin,'legacy-'+id);assert.equal(JSON.parse(result.row.primary).prior,actualGate());assert.equal((await readDentLabCopies(result.row)).kind,'stable');assert.equal(f.host.current(),f.owner);assert.ok(f.locked());assert.deepEqual(f.counts(),{checkpointCount:1,freezeCount:1,thawCount:0,releaseCount:1});
 }finally{d.done();db.close();f.restore();}
});
test('old ACK cannot masquerade as fresh noop; genuine noop increments exactly once; doubled checkpoint refused',async()=>{
 const m=await api();for(const mode of ['normal','lie','double'] as const){const f=memory({mode,primary:actualGate(),backup:fixture.backup}),db=dbRepo();try{assert.ok(f.owner.writer.write(f.store,actualGate(),()=>true,r=>!!readClochesSession(r)));assert.equal(f.owner.writer.ackGeneration(),1);const before=[...f.data],t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);
 assert.equal(r.kind,mode==='normal'?'ready':'refused',mode);assert.equal(f.owner.writer.ackGeneration(),mode==='normal'?2:mode==='lie'?1:3);assert.equal(f.counts().checkpointCount,1);assert.equal(f.writes.length,0);assert.deepEqual([...f.data],before);assert.equal((await db.repo.list()).length,mode==='normal'?1:0);
 }finally{db.close();f.restore();}}
});
test('protected, corrupt, future or stale source refused before any checkpoint or rotation',async()=>{
 const m=await api(),seen=readClochesSession(actualGate())!;seen.seen=true;const protectedRaw=saveClochesSession(seen),future=JSON.stringify({...JSON.parse(actualGate()),version:10});
 for(const kind of ['protected','corrupt','future','stale'] as const){const f=memory({backup:kind==='protected'?protectedRaw:kind==='corrupt'?'broken':kind==='future'?future:fixture.backup}),db=dbRepo();try{
 if(kind==='stale')f.data.set(f.key+'-backup',fixture.raw);const before=[...f.data],t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);assert.equal(r.kind,'refused',kind);assert.equal(r.checkpointed,false);assert.equal(f.counts().checkpointCount,0);assert.equal(f.writes.length,0);assert.deepEqual([...f.data],before);assert.equal((await db.repo.list()).length,0);
 }finally{db.close();f.restore();}}
});
test('ordinary writer partial rotation cannot be rolled back or certified; no target; source stays frozen',async()=>{
 const m=await api(),f=memory({mode:'fail-primary'}),db=dbRepo();try{const before=slotBytes(f.store,f.key),t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);
 assert.equal(r.kind,'refused');assert.equal(r.checkpointAttempted,true);assert.equal(r.checkpointed,false);assert.equal(r.sourceFrozen,true);assert.equal(f.owner.writer.ackGeneration(),0);assert.equal(f.owner.writer.acknowledged(f.store),null);assert.equal(f.counts().checkpointCount,1);assert.equal(f.counts().thawCount,0);assert.equal(slotBytes(f.store,f.key).raw,before.raw);assert.equal(slotBytes(f.store,f.key).backup,before.raw);assert.notEqual(before.backup,before.raw);assert.equal(f.writes.length,1);assert.equal((await db.repo.list()).length,0);
 }finally{db.close();f.restore();}
});
test('cancel or model failure safely thaws only original exact owner; stale pair, live mutation or owner churn cannot thaw another',async()=>{
 const m=await api();for(const fault of ['cancel','model','pair','owner','live'] as const){const f=memory(),db=dbRepo(),d=deferred();try{const c=m.createOrdinaryDentCheckpoint(f.host,db.repo),t=c.offer()!;assert.ok(t);let asked=false;const p=t.confirm(true,'dent-2',async()=>{asked=true;await d.wait;return fault!=='model';});await eventually(()=>asked);
 if(fault==='cancel')t.cancel();if(fault==='pair')f.data.set(f.key+'-backup','external bytes');if(fault==='owner')f.churn();if(fault==='live')stepExpeditionSession(expeditionSession(f.owner.session),.1,{steer:0,throttle:0});d.done();const r=await p;assert.equal(r.kind,'refused',fault);assert.equal(r.checkpointed,true);assert.equal(f.counts().checkpointCount,1);assert.equal(f.counts().releaseCount,0);assert.equal((await db.repo.list()).length,0);assert.equal(f.counts().thawCount,fault==='cancel'||fault==='model'?1:0);assert.equal(f.locked(),fault==='pair'||fault==='owner'||fault==='live',fault);
 if(fault==='model'){const fresh=c.offer()!;assert.ok(fresh);const r2=await fresh.confirm(true,'dent-2',async()=>true);assert.equal(r2.kind,'ready');assert.equal(f.counts().checkpointCount,2);}
 }finally{d.done();db.close();f.restore();}}
});
test('cancel after durable insert or while releasing returns created, never ready or deletion; release keeps frozen source',async()=>{
 const m=await api();for(const when of ['insert','release'] as const){const f=memory(),d=deferred();let cancel=()=>{};const db=dbRepo(when==='insert'?()=>cancel():undefined);try{const releaseStarted=deferred();if(when==='release')f.releaseHook(async()=>{releaseStarted.done();await d.wait;return true;});const c=m.createOrdinaryDentCheckpoint(f.host,db.repo),t=c.offer()!;assert.ok(t);cancel=()=>t.cancel();const p=t.confirm(true,'dent-2',async()=>true);
 if(when==='release'){await Promise.race([releaseStarted.wait,p.then(()=>assert.fail('handoff settled before actual release hook'))]);assert.ok(await db.repo.get('dent-2'));t.cancel();d.done();}
 const r=await p;assert.equal(r.kind,'created',when);assert.equal(r.checkpointed,true);const row=await db.repo.get('dent-2');assert.ok(row);assert.equal((await readDentLabCopies(row)).kind,'stable');assert.equal(f.counts().releaseCount,when==='release'?1:0);assert.equal(f.locked(),when==='release');assert.equal(c.offer()===null,when==='release');assert.equal(slotBytes(f.store,f.key).raw,actualGate());
 }finally{d.done();db.close();f.restore();}}
});

test('a live owner losing a previously acquired monotone capability cannot checkpoint over its qualified source',async()=>{
 const m=await api(),seen=readClochesSession(actualGate())!;seen.seen=true;const source=saveClochesSession(seen),f=memory({primary:source,backup:fixture.backup}),db=dbRepo();try{
  const before=[...f.data];assert.equal(readCarnet(f.owner.slotId,true).selectedRaw,source);const t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);
  const r=await t.confirm(true,'dent-2',async()=>true);assert.equal(r.kind,'refused');assert.equal(r.checkpointed,false);assert.equal(f.counts().checkpointCount,0,'capability mismatch refused before rotation');assert.deepEqual([...f.data],before);assert.equal(f.writes.length,0);assert.equal((await db.repo.list()).length,0);
 }finally{db.close();f.restore();}
});
test('checkpoint failure without any write can thaw exact owner, unlike release refusal after durable creation',async()=>{
 const m=await api();for(const mode of ['fail-before','throw'] as const){const f=memory({mode}),db=dbRepo();try{
  const before=[...f.data],t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);
  assert.equal(r.kind,'refused');assert.equal(r.checkpointed,false);assert.equal(r.sourceFrozen,false);assert.equal(f.counts().checkpointCount,1);assert.equal(f.counts().thawCount,1);assert.deepEqual([...f.data],before);assert.equal((await db.repo.list()).length,0);
 }finally{db.close();f.restore();}}
 const f=memory(),db=dbRepo();try{f.releaseHook(async()=>false);const t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);
  assert.equal(r.kind,'created');assert.equal(r.checkpointed,true);assert.equal(r.sourceFrozen,true);assert.equal(f.counts().releaseCount,1);assert.equal(f.counts().thawCount,0);assert.ok(await db.repo.get('dent-2'));
 }finally{db.close();f.restore();}
});

test('backward live clock, unrelated seed or invalid live codec are refused before checkpoint',async()=>{
 const m=await api(),later=readClochesSession(actualGate())!;stepExpeditionSession(expeditionSession(later),.1,{steer:0,throttle:0});assert.ok(nativeDentPassage(expeditionSession(later)));
 const other=JSON.parse(readFileSync(new URL('../experiments/dent-render-lab/fixtures.json',import.meta.url),'utf8')).find((f:any)=>f.seed===317).backup;
 for(const kind of ['time','seed','invalid-live'] as const){const f=memory({primary:kind==='seed'?other:kind==='time'?saveClochesSession(later):fixture.backup,backup:null}),db=dbRepo();try{
  if(kind==='invalid-live')f.owner.session.world.bag.bois=1_000_001;
  const before=[...f.data],t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);
  assert.equal(r.kind,'refused',kind);assert.equal(r.checkpointAttempted,false,kind);assert.equal(f.counts().checkpointCount,0,kind);assert.deepEqual([...f.data],before);assert.equal(f.writes.length,0);assert.equal((await db.repo.list()).length,0);
 }finally{db.close();f.restore();}}
});
test('a host mutating the live native world during its frozen checkpoint cannot derive or show ready',async()=>{
 const m=await api(),f=memory({mode:'mutate'}),db=dbRepo();try{const t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);
  assert.equal(r.kind,'refused');assert.equal(r.checkpointAttempted,true);assert.equal(r.checkpointed,false);assert.equal(r.sourceFrozen,true);assert.notEqual(slotBytes(f.store,f.key).raw,actualGate());assert.equal(f.counts().checkpointCount,1);assert.equal(f.counts().releaseCount,0);assert.equal((await db.repo.list()).length,0);
 }finally{db.close();f.restore();}
});

test('three real distinct origins fill the isolated copy repository; duplicate id/origin cannot overwrite',async()=>{
 const m=await api(),db=dbRepo();try{for(const id of ['1','2','3']){const f=memory({id});try{const t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-'+id,async()=>true);assert.equal(r.kind,'ready');}finally{f.restore();}}
  const originals=await db.repo.list();assert.equal(originals.length,3);for(const target of ['dent-1','new-id']){const f=memory({id:'2'});try{const t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,target,async()=>true);assert.equal(r.kind,'refused');assert.equal(r.checkpointed,true);assert.equal(r.sourceFrozen,false);assert.equal(f.counts().releaseCount,0);assert.deepEqual(await db.repo.list(),originals);assert.deepEqual(slotBytes(f.store,f.key),{raw:actualGate(),backup:fixture.backup});}finally{f.restore();}}
 }finally{db.close();}
});
test('SQL insert failure rolls back only the attempted target, not the acknowledged ordinary checkpoint',async()=>{
 const m=await api(),f=memory(),db=dbRepo(()=>{throw Error('transaction rollback');});try{const t=m.createOrdinaryDentCheckpoint(f.host,db.repo).offer()!;assert.ok(t);const r=await t.confirm(true,'dent-2',async()=>true);
  assert.equal(r.kind,'refused');assert.equal(r.checkpointAttempted,true);assert.equal(r.checkpointed,true);assert.equal(r.sourceFrozen,false);assert.equal(f.counts().releaseCount,0);assert.deepEqual(slotBytes(f.store,f.key),{raw:actualGate(),backup:fixture.backup});assert.deepEqual(await db.repo.list(),[]);
 }finally{db.close();f.restore();}
});
