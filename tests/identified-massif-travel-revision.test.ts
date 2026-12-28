import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as P from '../src/adventure-pair-store.ts';
import {encodeIdentityEnvelope,stageIdFor,type Identity} from '../src/adventure-identity.ts';
import {readNativeMassifCampSave,readNativeMassifChantierSave,deriveMassifChantierCopy,saveExpedition} from '../src/expedition-save.ts';
import {nativeMassifPassage,poseNativeMassif,nativeMassifDockTarget,interactNativeMassif} from '../src/expedition-massif.ts';
import {massifIsland} from '../src/massif-terrain.ts';
import {stepExpeditionSession,type ExpeditionSession} from '../src/expedition-session.ts';
import {U,PairBoundary} from './identified-dent-mount-fixture.ts';
const identity:Identity={adventureId:U[0],stage:'massif',stageId:stageIdFor(U[0],'massif'),parent:{relation:'massif',adventureId:U[0],stageId:stageIdFor(U[0],'dent'),evidence:{kind:'sealed-pair',digest:'a'.repeat(64),selected:'primary',revision:1}}};
function sourceGate(){
 const fixtures=JSON.parse(readFileSync(new URL('../experiments/massif-native-render/fixtures.json',import.meta.url),'utf8'));
 const read=readNativeMassifCampSave(fixtures['42-sea']);assert.equal(read.kind,'composite');if(read.kind!=='composite')throw Error('gate');
 const dent={...read.session,massif:undefined,massifCamp:undefined,massifChantier:undefined};assert.ok(nativeMassifPassage(dent));
 const native=deriveMassifChantierCopy(saveExpedition(dent),true);assert.ok(native.ok);if(!native.ok)throw Error('derive');return native.session;
}
function realDock(s:ExpeditionSession){
 const q=massifIsland(s.cloches.world.seed,s.massif!.profile).dock.berth;let reached=false,steps=0;
 for(let i=0;i<22000;i++){const p=poseNativeMassif(s),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);if(L<.87&&Math.abs(p.speed)<.35){reached=true;break;}const a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});steps++;assert.equal(s.cloches.world.died,0);}
 assert.ok(reached);assert.equal(nativeMassifDockTarget(s),'massif');console.log('actual native Massif travel steering steps',steps);
}
function read(raw:string){const r=readNativeMassifChantierSave(raw);assert.equal(r.kind,'composite');if(r.kind!=='composite')throw Error('actual native decode');return r.session;}
const wrap=(s:ExpeditionSession,i=identity)=>encodeIdentityEnvelope(i,saveExpedition(s));
test('pure exact native dock replay preserves unsaved live movement, auto-Combe arrival, parent and clock; rejects disguised state changes',async()=>{
 const s=sourceGate(),raw=wrap(s),id=identity.stageId,origin='avent-'+U[0],seal=await P.computeIdentifiedPairSeal('production','massif',id,origin,1,null,raw),row:P.SealedPair={schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 realDock(s);const sourceRaw=wrap(s),sourceNative=saveExpedition(s),clock=s.cloches.world.t;assert.notEqual(sourceRaw,raw);assert.equal(s.massifCamp?.nodes,undefined);
 const arrived=read(sourceNative);assert.ok(interactNativeMassif(arrived).ok);assert.equal(arrived.cloches.world.t,clock);assert.deepEqual(arrived.massifCamp?.nodes?.map(n=>n.left),[6,5,5,3]);const nextRaw=wrap(arrived);
 assert.notEqual(nextRaw,sourceRaw);assert.equal(nativeMassifDockTarget(s),'massif');assert.equal(wrap(s),sourceRaw,'actual source remains untouched');
 const prepared=await P.prepareIdentifiedMassifTravelRevision(row,sourceRaw,nextRaw,'dock-massif','production');assert.ok(prepared&&!prepared.unchanged);assert.equal(prepared.row.revision,2);assert.equal(prepared.row.primary,nextRaw);assert.equal(prepared.row.backup,raw);assert.deepEqual(prepared.row.backupSeal,seal);assert.equal(prepared.row.primarySeal.parent,seal.digest);
 const bad=read(saveExpedition(arrived));bad.cloches.world.bag.bois++;const unrelated=wrap(bad);assert.notEqual(unrelated,nextRaw);const {readIdentifiedMassifChantierSave}=await import('../src/adventure-codec.ts');assert.equal(readIdentifiedMassifChantierSave(unrelated).kind,'composite');
 for(const [src,target,command] of [[sourceRaw,unrelated,'dock-massif'],[sourceRaw,nextRaw,'dock-dent'],[sourceRaw,sourceRaw,'dock-massif'],[sourceRaw,raw,'dock-massif'],[raw,nextRaw,'dock-massif']] as const)assert.equal(await P.prepareIdentifiedMassifTravelRevision(row,src,target,command,'production'),null);
 const moved=read(saveExpedition(arrived));stepExpeditionSession(moved,1/60,{throttle:0,steer:0});assert.ok(moved.cloches.world.t>clock);assert.equal(await P.prepareIdentifiedMassifTravelRevision(row,sourceRaw,wrap(moved),'dock-massif','production'),null);
 const alternate:Identity={...identity,parent:{...identity.parent!,evidence:{kind:'sealed-pair',digest:'b'.repeat(64),selected:'primary',revision:1}}};assert.equal(await P.prepareIdentifiedMassifTravelRevision(row,sourceRaw,wrap(arrived,alternate),'dock-massif','production'),null);
 const db=new PairBoundary(),repo=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(db.factory,'production','massif'));assert.equal((await repo.reviseMounted(prepared)).kind,'refused');assert.equal(db.calls.length,0);assert.equal(P.consumeCommittedMassifRevision(prepared,prepared,repo),null);
});

import {actualMassifDockGate} from './identified-massif-travel-fixture.ts';
import {massifFixtureUrls} from './identified-massif-preparation-fixture.ts';
import {inspectMountedMassifRevision} from '../src/adventure-massif-runtime.ts';
const opts={urls:massifFixtureUrls,timeout:12000};
async function actualPrepared(options?:Parameters<typeof actualMassifDockGate>[0]){
 const {createIdentifiedMassifTravelPreparation}=await import('../src/adventure-massif-commands.ts');
 const f=await actualMassifDockGate(options),offer=createIdentifiedMassifTravelPreparation(f.m,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared',p.kind==='prepared'?'prepared':p.reason);if(p.kind!=='prepared')throw Error('actual travel prep');const i=inspectMountedMassifRevision(p.ticket);assert.ok(i&&i.kind==='command');if(!i||i.kind!=='command')throw Error('actual command receipt');
 return {...f,...p,i,close:async()=>{await offer.cancel();await f.close();}};
 }catch(e){await offer.cancel();await f.close();throw e;}
}
test('genuine frozen source and offstage travel commit only exact actual candidate; brand one-shot, source remains terminal',async()=>{
 const f=await actualPrepared();try{const {m,i,ticket}=f,old=m.row,dent=structuredClone(f.db.names.get(f.dentDBName)!.rows[0]),writes=f.db.writes.length,physicalCalls=f.db.calls.length,source=m.session,t=source.cloches.world.t;
 const wrong=P.makeIdentifiedMassifRepository(P.createIdentifiedPairDriver(f.db.factory,f.massif.profile,'massif'));
 assert.equal((await wrong.reviseMounted(ticket)).kind,'refused');assert.equal((await f.massif.reviseMounted({...ticket as object})).kind,'refused');assert.equal(f.db.calls.length,physicalCalls);
 const started=performance.now(),r=await f.massif.reviseMounted(ticket);console.log('actual native travel CAS ms',Math.round(performance.now()-started),r.kind);assert.equal(r.kind,'committed',JSON.stringify(r));if(r.kind!=='committed')return;assert.equal(r.unchanged,false);
 assert.equal(r.row.revision,old.revision+1);assert.equal(r.row.primary,i.raw);assert.equal(r.row.backup,old.primary);assert.deepEqual(r.row.backupSeal,old.primarySeal);assert.equal(r.row.primarySeal.parent,old.primarySeal.digest);assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],r.row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],dent));
 assert.equal(m.session,source);assert.equal(source.cloches.world.t,t);assert.equal(source.massif?.trip?.nav.mode,'sailing');assert.equal(source.massifCamp?.nodes,undefined);assert.equal(i.session.massif?.trip?.nav.mode,'moored');assert.ok(P.sameIdentifiedPair(m.row,old));assert.equal(m.current(),false);
 assert.equal(P.inspectCommittedMassifRevision({...r},ticket,f.massif),null);assert.equal(P.inspectCommittedMassifRevision(r,ticket,wrong),null);const ack=P.inspectCommittedMassifRevision(r,ticket,f.massif);assert.ok(ack&&ack.kind==='command');if(!ack||ack.kind!=='command')return;
 assert.equal(ack.command,'dock-massif');assert.equal(ack.sourceSession,source);assert.equal(ack.session,i.session);assert.equal(ack.owner,m);assert.ok(P.sameIdentifiedPair(ack.previous,old));assert.ok(P.sameIdentifiedPair(ack.row,r.row));assert.equal(P.consumeCommittedMassifRevision(r,ticket,f.massif),ack);assert.equal(P.consumeCommittedMassifRevision(r,ticket,f.massif),null);
 assert.equal((await f.massif.reviseMounted(ticket)).kind,'refused');assert.deepEqual(f.db.writes.slice(writes),[f.name]);
 }finally{await f.close();}
});
test('actual native detached travel hidden graph mutation before put gives recovery, preserves live source and both physical rows',async()=>{
 const f=await actualPrepared();try{const old=f.m.row,dent=structuredClone(f.db.names.get(f.dentDBName)!.rows[0]),writes=f.db.writes.length;let put=0,changed=false;
 f.db.beforeWriteTransaction=name=>{if(name===f.name){changed=true;f.i.session.cloches.world.shelter.x+=.125;}};f.db.beforeAdd=name=>{if(name===f.name)put++;};
 const r=await f.massif.reviseMounted(f.ticket);assert.equal(r.kind,'recovery');assert.ok(changed);assert.equal(put,0);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],old));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],dent));assert.equal(f.db.writes.length,writes);assert.equal(f.m.session.massif?.trip?.nav.mode,'sailing');assert.equal(f.m.session.massifCamp?.nodes,undefined);assert.equal(P.inspectCommittedMassifRevision(r,f.ticket,f.massif),null);assert.equal((await f.massif.reviseMounted(f.ticket)).kind,'refused');
 }finally{await f.close();}
});
test('actual detached travel lost ACK preserves durable exact successor, no replay or source resurrection',async()=>{
 const f=await actualPrepared();try{const old=f.m.row,writes=f.db.writes.length;f.db.writeFault='lost';const r=await f.massif.reviseMounted(f.ticket);assert.equal(r.kind,'recovery');const physical=f.db.names.get(f.name)!.rows[0];assert.equal(physical.revision,old.revision+1);assert.equal(physical.primary,f.i.raw);assert.equal(physical.backup,old.primary);assert.ok(P.sameIdentifiedPair(f.m.row,old));assert.equal(f.m.current(),false);f.db.writeFault='';assert.equal(P.inspectCommittedMassifRevision(r,f.ticket,f.massif),null);assert.equal((await f.massif.reviseMounted(f.ticket)).kind,'refused');assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.equal(f.m.session.massif?.trip?.nav.mode,'sailing');
 }finally{await f.close();}
});
test('actual detached command candidate changes after final physical read before tracked ACK: durable recovery, never brand',async()=>{
 const f=await actualPrepared();try{const old=f.m.row,writes=f.db.writes.length;let reads=0,changed=false;
 f.db.afterRead=name=>{if(f.db.writes.length===writes+1&&name===f.name&&++reads===2)queueMicrotask(()=>queueMicrotask(()=>{f.i.session.cloches.world.bag.bois++;changed=true;}));};
 const r=await f.massif.reviseMounted(f.ticket);assert.equal(r.kind,'recovery');assert.ok(changed);assert.equal(f.db.names.get(f.name)!.rows[0].revision,old.revision+1);assert.equal(f.db.names.get(f.name)!.rows[0].primary,f.i.raw);assert.ok(P.sameIdentifiedPair(f.m.row,old));assert.equal(P.inspectCommittedMassifRevision(r,f.ticket,f.massif),null);assert.equal(f.m.current(),false);assert.equal((await f.massif.reviseMounted(f.ticket)).kind,'refused');assert.deepEqual(f.db.writes.slice(writes),[f.name]);
 }finally{await f.close();}
});
test('actual paid full native14138 travel replay durable ACK preserves exact paid source and candidate graph',async()=>{
 const {makeJ6MassifCrossFixture}=await import('./j6-massif-cross-fixture.ts'),native=await makeJ6MassifCrossFixture();console.log('actual paid native complete route steps',native.steps);const f=await actualPrepared({raw:native.dentRow.primary,provider:()=>({j6LiveLabCodec:true})});
 try{const old=f.m.row,dent=structuredClone(f.db.names.get(f.dentDBName)!.rows[0]),bag=structuredClone(f.m.session.cloches.world.bag),refs=JSON.stringify(f.m.session.cloches.world.j6?.references),writes=f.db.writes.length;const started=performance.now(),r=await f.massif.reviseMounted(f.ticket);console.log('actual paid native travel CAS ms',Math.round(performance.now()-started),r.kind);assert.equal(r.kind,'committed',JSON.stringify(r));if(r.kind!=='committed')return;
 assert.equal(r.unchanged,false);assert.equal(r.row.primary,f.i.raw);assert.equal(r.row.backup,old.primary);assert.deepEqual(r.row.backupSeal,old.primarySeal);assert.equal(r.row.revision,2);assert.deepEqual(f.db.writes.slice(writes),[f.name]);assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],r.row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],dent));assert.equal(refs,native.refs);assert.equal(JSON.stringify(f.i.session.cloches.world.j6?.references),refs);assert.deepEqual(f.i.session.cloches.world.bag,bag);assert.deepEqual(f.m.session.cloches.world.bag,bag);
 const ack=P.consumeCommittedMassifRevision(r,f.ticket,f.massif);assert.ok(ack&&ack.kind==='command');assert.equal(P.consumeCommittedMassifRevision(r,f.ticket,f.massif),null);assert.equal(f.m.current(),false);assert.equal(f.m.session.massif?.trip?.nav.mode,'sailing');assert.equal(f.i.session.massif?.trip?.nav.mode,'moored');
 }finally{await f.close();}
});

import {dentIsland} from '../src/dent-terrain.ts';
import {nativeDentDockTarget,nativeDentPassage,interactNativeDent,poseNativeDent} from '../src/expedition-dent.ts';
import {interactClochesSession,poseClochesSession} from '../src/cloches-session.ts';
import {selectedNativeMassifTravel,type NativeMassifTravel} from '../src/adventure-massif-travel-native.ts';
test('five allowed native travel commands replay exact canonical successor on one real reversible nonpaid route',async()=>{
 let s=sourceGate(),steps=0;const raw=wrap(s),id=identity.stageId,origin='avent-'+U[0],seal=await P.computeIdentifiedPairSeal('production','massif',id,origin,1,null,raw);let row:P.SealedPair={schema:1,id,origin,revision:1,primary:raw,backup:raw,primarySeal:seal,backupSeal:seal};
 const d=dentIsland(s.cloches.world.seed),site=massifIsland(s.cloches.world.seed,s.massif!.profile),goulet=s.cloches.world.chart.docks.shoal;
 const rowTo=(q:{x:number;z:number},pose:()=>{x:number;z:number;heading:number;speed:number})=>{for(let i=0;i<22000;i++){const p=pose(),L=Math.hypot(q.x-p.x,q.z-p.z);if(L<.87&&Math.abs(p.speed)<.35)return;const delta=Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-p.heading),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-p.heading));stepExpeditionSession(s,1/60,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0});steps++;assert.equal(s.cloches.world.died,0);}assert.fail('actual travel route reached '+JSON.stringify(q));};
 const commit=async(command:NativeMassifTravel,action:(x:ExpeditionSession)=>{ok:boolean;why:string})=>{
  assert.equal(selectedNativeMassifTravel(s),command);const src=wrap(s),next=read(saveExpedition(s)),t=s.cloches.world.t;assert.ok(action(next).ok);assert.equal(next.cloches.world.t,t);const target=wrap(next);
  const prepared=await P.prepareIdentifiedMassifTravelRevision(row,src,target,command,'production');assert.ok(prepared&&!prepared.unchanged,'exact native replay '+command);assert.equal(prepared.row.primary,target);assert.equal(prepared.row.backup,row.primary);assert.equal(prepared.row.revision,row.revision+1);assert.equal(prepared.row.primarySeal.parent,row.primarySeal.digest);assert.equal(wrap(s),src);row=prepared.row;s=next;
 };
 rowTo(site.dock.berth,()=>poseNativeMassif(s));await commit('dock-massif',interactNativeMassif);
 assert.ok(interactNativeMassif(s).ok);for(const q of [{x:d.center.x+26,z:-126},{x:d.center.x+26,z:d.dock.berth.z},d.dock.berth])rowTo(q,()=>poseNativeMassif(s));assert.equal(nativeMassifDockTarget(s),'dent');await commit('dock-dent',interactNativeMassif);
 assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x,z:-30},{x:goulet.berth.x-12,z:-30},{x:goulet.berth.x-12,z:goulet.berth.z},goulet.berth])rowTo(q,()=>poseNativeDent(s));assert.equal(nativeDentDockTarget(s),'goulet');await commit('return-goulet',interactNativeDent);
 assert.ok(interactClochesSession(s.cloches).ok);for(const q of [{x:goulet.berth.x-12,z:goulet.berth.z},{x:goulet.berth.x-12,z:-30},{x:d.center.x,z:-30}])rowTo(q,()=>poseClochesSession(s.cloches));assert.ok(nativeDentPassage(s));await commit('enter-dent',interactNativeDent);
 rowTo(d.dock.berth,()=>poseNativeDent(s));assert.ok(interactNativeDent(s).ok);assert.ok(interactNativeDent(s).ok);for(const q of [{x:d.center.x+26,z:d.dock.berth.z},{x:d.center.x+26,z:-126}])rowTo(q,()=>poseNativeDent(s));assert.ok(nativeMassifPassage(s));await commit('enter-massif',interactNativeMassif);
 assert.equal(row.revision,6);assert.equal((await P.readIdentifiedMassifPair(row,'production')).kind,'stable');assert.equal(s.cloches.world.died,0);assert.ok(s.massif?.trip);console.log('actual five native travel route steps',steps);
});
