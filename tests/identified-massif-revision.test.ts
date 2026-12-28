import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/adventure-pair-store.ts';
import {saveIdentifiedExpedition} from '../src/adventure-codec.ts';
import {nativeMassifPassage} from '../src/expedition-massif.ts';
import {readNativeMassifCampSave,deriveMassifChantierCopy,saveExpedition} from '../src/expedition-save.ts';
import {stepExpeditionSession} from '../src/expedition-session.ts';
import {encodeIdentityEnvelope,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {readFileSync} from 'node:fs';
import {PairBoundary,U} from './identified-dent-mount-fixture.ts';

test('Massif pure revision requalifies native changes and exact parent, never authority',async()=>{
 const fixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
 const read=readNativeMassifCampSave(fixtures['42-sea']);assert.equal(read.kind,'composite');if(read.kind!=='composite')return;
 const dent={...read.session,massif:undefined,massifCamp:undefined,massifChantier:undefined};assert.ok(nativeMassifPassage(dent));
 const native=deriveMassifChantierCopy(saveExpedition(dent),true);assert.ok(native.ok);if(!native.ok)return;
 const identity:Identity={adventureId:U[0],stage:'massif',stageId:stageIdFor(U[0],'massif'),parent:{relation:'massif',adventureId:U[0],stageId:stageIdFor(U[0],'dent'),evidence:{kind:'sealed-pair',digest:'a'.repeat(64),selected:'primary',revision:1}}};
 const raw=encodeIdentityEnvelope(identity,saveExpedition(native.session)),origin='avent-'+U[0],id=identity.stageId,seal=await P.computeIdentifiedPairSeal('production','massif',id,origin,1,null,raw);
 const row:P.SealedPair={schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 const prior=await P.readIdentifiedMassifPair(row,'production');assert.equal(prior.kind,'stable');if(prior.kind!=='stable')return;
 const unchanged=await P.prepareIdentifiedMassifRevision(row,raw,'production');assert.ok(unchanged?.unchanged&&P.sameIdentifiedPair(unchanged.row,row));
 stepExpeditionSession(prior.session,1/60,{steer:0,throttle:0});
 const nextRaw=saveIdentifiedExpedition(prior.session);assert.notEqual(nextRaw,raw);
 const next=await P.prepareIdentifiedMassifRevision(row,nextRaw,'production');assert.ok(next&&!next.unchanged);assert.equal(next.row.revision,2);assert.equal(next.row.backup,raw);assert.deepEqual(next.row.backupSeal,seal);assert.equal(next.row.primarySeal.parent,seal.digest);
 assert.equal(await P.prepareIdentifiedMassifRevision(next.row,raw,'production'),null);
 assert.equal(await P.prepareIdentifiedMassifRevision(row,nextRaw,'j6-lab'),null);
 const changedParent={...identity,parent:{...identity.parent,evidence:{kind:'sealed-pair' as const,digest:'b'.repeat(64),selected:'primary' as const,revision:1}}};
 assert.equal(await P.prepareIdentifiedMassifRevision(row,encodeIdentityEnvelope(changedParent,JSON.parse(nextRaw).payload),'production'),null);
 const db=new PairBoundary(),repo=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(db.factory,'production','massif'));
 assert.equal((await repo.reviseMounted(next)).kind,'refused');assert.equal(db.calls.length,0);assert.equal(P.consumeCommittedMassifRevision(next,next,repo),null);
});

import {mountedMassifGate,massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {createIdentifiedMassifPreparation} from '../src/adventure-massif-preparation.ts';
import {mountPreparedIdentifiedMassif} from '../src/adventure-massif-runtime.ts';
import {catalogueDatabase} from '../src/adventure-storage.ts';
const opts={urls:massifFixtureUrls,timeout:12000};
async function mounted(paid?:Parameters<typeof mountedMassifGate>[0]){
 const f=await mountedMassifGate(paid);const offer=createIdentifiedMassifPreparation(f.owner,opts).offer()!,p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')throw Error('actual prep');
 const result=await f.massif.deriveDent(p.ticket,p.prepared);assert.equal(result.kind,'committed');if(result.kind!=='committed')throw Error('actual genesis');
 const m=await mountPreparedIdentifiedMassif(result,p.ticket,p.prepared,opts);assert.equal(m.kind,'mounted');if(m.kind!=='mounted')throw Error('actual Massif mount');
 const name=catalogueDatabase('identified','massif',f.massif.profile)!;
 return {...f,m:m.owner,name,close:async()=>{await m.owner.abandon();await offer.cancel();await f.close();}};
}
const advance=(m:Awaited<ReturnType<typeof mounted>>['m'])=>{const t=m.session.cloches.world.t;assert.equal(m.step(.1,{throttle:0,steer:0}),true);assert.ok(m.session.cloches.world.t>t);};
test('actual mounted Massif no-op ACK, changed CAS, busy native actor and independent historical Dent proof',async()=>{
 const f=await mounted();try{
 const m=f.m,old=m.row,dent=structuredClone(f.db.names.get(f.dentDBName)!.rows[0]),writes=f.db.writes.length;
 let started=performance.now();const no=await m.save();console.log('Massif native no-op save ms',Math.round(performance.now()-started),no.kind);assert.equal(no.kind,'unchanged',JSON.stringify(no));assert.ok(P.sameIdentifiedPair(m.row,old));assert.equal(f.db.writes.length,writes);
 advance(m);let competing:ReturnType<typeof m.save>|undefined;let blocked=false;const time=m.session.cloches.world.t;
 f.db.beforeWriteTransaction=name=>{if(name===f.name){blocked=!m.step(.1,{throttle:0,steer:0});competing=m.save();}};
 started=performance.now();const r=await m.save();console.log('Massif native changed save ms',Math.round(performance.now()-started),r.kind);assert.equal(r.kind,'saved',JSON.stringify(r));assert.ok(blocked);assert.equal((await competing!).kind,'refused');assert.equal(m.session.cloches.world.t,time);
 assert.equal(m.row.revision,2);assert.equal(m.row.backup,old.primary);assert.deepEqual(m.row.backupSeal,old.primarySeal);assert.equal(m.row.primarySeal.parent,old.primarySeal.digest);assert.ok(m.current());assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],m.row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],dent));
 }finally{await f.close();}
});
test('actual mounted CAS dual key backup seal interference preserves foreign row',async()=>{
 const f=await mounted();try{advance(f.m);const writes=f.db.writes.length;let put=0;f.db.beforeAdd=name=>{if(name===f.name)put++;};f.db.beforeWriteTransaction=name=>{if(name===f.name)f.db.names.get(name)!.rows[0].backupSeal.digest='0'.repeat(64);};
 const r=await f.m.save();assert.equal(r.kind,'recovery');assert.equal(put,0);assert.equal(f.db.writes.length,writes);assert.equal(f.db.names.get(f.name)!.rows[0].backupSeal.digest,'0'.repeat(64));assert.equal(f.m.current(),false);
 }finally{await f.close();}
});
test('actual lost Massif ACK preserves durable successor and refuses replay',async()=>{
 const f=await mounted();try{advance(f.m);const old=f.m.row,writes=f.db.writes.length;f.db.writeFault='lost';const r=await f.m.save();assert.equal(r.kind,'recovery');const physical=f.db.names.get(f.name)!.rows[0];assert.equal(physical.revision,2);assert.equal(physical.backup,old.primary);assert.ok(P.sameIdentifiedPair(f.m.row,old));assert.equal(f.m.current(),false);f.db.writeFault='';assert.equal((await f.m.save()).kind,'refused');assert.deepEqual(f.db.writes.slice(writes),[f.name]);
 }finally{await f.close();}
});
test('actual no-op still needs Massif transaction completion, lost ACK refuses replay without put',async()=>{
 const f=await mounted();try{const old=f.m.row,writes=f.db.writes.length;let transactions=0,put=0;f.db.beforeWriteTransaction=name=>{if(name===f.name)transactions++;};f.db.beforeAdd=name=>{if(name===f.name)put++;};f.db.writeFault='lost';
 const r=await f.m.save();assert.equal(r.kind,'recovery');assert.equal(transactions,1);assert.equal(put,0);assert.equal(f.db.writes.length,writes);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],old));f.db.writeFault='';assert.equal((await f.m.save()).kind,'refused');assert.equal(f.m.current(),false);
 }finally{await f.close();}
});
test('actual Massif existing DB disappearance after one-shot mark never initializes it',async()=>{
 const f=await mounted();try{advance(f.m);const writes=f.db.writes.length;let opens=0,removed=false;f.db.delayOpen=name=>{if(name===f.name&&++opens===2){removed=f.db.names.delete(name);}return 0;};
 const r=await f.m.save();assert.equal(r.kind,'recovery');assert.ok(removed);assert.equal(f.db.names.has(f.name),false);assert.equal(f.db.writes.length,writes);assert.equal(f.m.current(),false);
 }finally{await f.close();}
});
test('actual historical Dent drift during opened Massif writer is recovery before put',async()=>{
 const f=await mounted();try{advance(f.m);const old=f.m.row,writes=f.db.writes.length;let opens=0,changed=false,put=0;f.db.delayOpen=name=>{if(name===f.name&&++opens===2){changed=true;f.db.names.get(f.dentDBName)!.rows[0].backupSeal.digest='0'.repeat(64);}return 0;};f.db.beforeAdd=name=>{if(name===f.name)put++;};
 const r=await f.m.save();assert.equal(r.kind,'recovery');assert.ok(changed);assert.equal(put,0);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],old));assert.equal(f.db.writes.length,writes);assert.equal(f.m.current(),false);
 }finally{await f.close();}
});
test('actual historical Dent replacement after Massif put is durable recovery, not source rewrite',async()=>{
 const f=await mounted();try{advance(f.m);const old=f.m.row,writes=f.db.writes.length;let changed=false;f.db.afterAdd=name=>{if(name===f.name&&!changed){changed=true;f.db.names.get(f.dentDBName)!.rows[0].backupSeal.digest='0'.repeat(64);}};
 const r=await f.m.save();assert.equal(r.kind,'recovery');assert.ok(changed);assert.ok(P.sameIdentifiedPair(f.m.row,old));assert.equal(f.db.names.get(f.name)!.rows[0].revision,2);assert.equal(f.db.names.get(f.dentDBName)!.rows[0].backupSeal.digest,'0'.repeat(64));assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.equal(f.m.current(),false);
 }finally{await f.close();}
});
test('actual graph mutation after final physical Massif read before outer ACK cannot publish',async()=>{
 const f=await mounted();try{advance(f.m);const old=f.m.row,writes=f.db.writes.length;let reads=0,changed=false;
 f.db.afterRead=name=>{if(f.db.writes.length===writes+1&&name===f.name&&++reads===2)queueMicrotask(()=>queueMicrotask(()=>{f.m.session.cloches.world.bag.bois++;changed=true;}));};
 const r=await f.m.save();assert.equal(r.kind,'recovery');assert.ok(changed);assert.ok(P.sameIdentifiedPair(f.m.row,old));assert.equal(f.db.names.get(f.name)!.rows[0].revision,2);assert.equal(f.m.current(),false);assert.deepEqual(f.db.writes.slice(writes),[f.name]);
 }finally{await f.close();}
});
test('actual paid native Massif save and provider revoke at next target transaction preserve exact paid and historical rows',async()=>{
 const {makeJ6MassifCrossFixture}=await import('./j6-massif-cross-fixture.ts'),native=await makeJ6MassifCrossFixture();console.log('actual paid native steps',native.steps);
 let enabled=true;const f=await mounted({raw:native.dentRow.primary,provider:()=>enabled?{j6LiveLabCodec:true}:{}});
 try{const nativeBag=structuredClone(f.m.session.cloches.world.bag);advance(f.m);let started=performance.now();const success=await f.m.save();console.log('actual paid Massif changed save ms',Math.round(performance.now()-started),success.kind);assert.equal(success.kind,'saved',JSON.stringify(success));assert.equal(f.m.row.revision,2);assert.equal(JSON.stringify(f.m.session.cloches.world.j6?.references),native.refs);assert.deepEqual(f.m.session.cloches.world.bag,nativeBag);advance(f.m);const old=f.m.row,dent=structuredClone(f.db.names.get(f.dentDBName)!.rows[0]),writes=f.db.writes.length;let put=0,revoked=false;
 f.db.beforeWriteTransaction=name=>{if(name===f.name){enabled=false;revoked=true;}};f.db.beforeAdd=name=>{if(name===f.name)put++;};
 started=performance.now();const r=await f.m.save();console.log('actual paid Massif revoked save ms',Math.round(performance.now()-started),r.kind);assert.equal(r.kind,'recovery');assert.ok(revoked);assert.equal(put,0);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],old));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],dent));assert.equal(f.db.writes.length,writes);enabled=true;assert.equal(f.m.current(),false);assert.equal((await f.m.save()).kind,'refused');
 }finally{await f.close();}
});
