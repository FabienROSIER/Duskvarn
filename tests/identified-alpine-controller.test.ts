import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PairBoundary,repos,dentName,massifName,U} from './identified-dent-mount-fixture.ts';
import {identifiedDentFixture,dentFixtureUrls} from './identified-dent-preparation-fixture.ts';
import {sameIdentifiedPair} from '../src/adventure-pair-store.ts';
import {createAdventureOwnership} from '../src/adventure-ownership.ts';
async function fixture(db=new PairBoundary()){
 const pair=repos(db),f=await identifiedDentFixture(pair);let title=false,ordinary=true,locks=0,returns=0;
 const ports={...pair,j6Enabled:false,ordinary:()=>ordinary?Object.freeze({gate:f.gate,owner:f.owner}):null,host:async()=>f.host,title:()=>title,beginTitleLock:()=>{if(locks)return false;locks++;return true;},endTitleLock:()=>{locks=0;},returnToTitle:()=>{returns++;ordinary=false;title=true;},viewAngle:()=>0,turn:()=>{},zoom:()=>{},urls:dentFixtureUrls,timeout:12000};
 return {...f,...pair,db,ports,countsUI:()=>({locks,returns,title,ordinary}),setTitle:(v:boolean)=>{title=v;ordinary=!v;}};
}
test('real identified controller source offer→genesis→first draw, native step draws once, close, exact title resume',async()=>{
 const f=await fixture();try{
 assert.ok(f.gate.host.current());const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts');const app=createIdentifiedAlpineController(f.ports);
 assert.equal(app.entryAvailable(),true);assert.equal(app.blocksOrdinary(),false);assert.equal(await app.enterDent(),true);assert.equal(app.snapshot().phase,'active');assert.equal(app.blocksOrdinary(),true);assert.equal(f.rig.witnessCount(),1);
 const before=f.rig.witnessCount(),t=app.snapshot().session!.cloches.world.t;assert.equal(app.step(.1,{steer:0,throttle:0}),true);assert.equal(f.rig.witnessCount(),before+1);assert.ok(app.snapshot().session!.cloches.world.t>t);
 assert.equal(await app.close(),true);assert.equal(app.snapshot().phase,'idle');assert.equal(f.lease.current(),false);assert.equal(f.countsUI().returns,1);assert.equal(f.rig.scene.children.length,2);
 const entries=await app.refreshRows(),dent=entries.find(x=>x.kind==='dent'&&x.resume);assert.ok(dent?.resume);assert.equal(await app.resume(dent.resume),true);assert.equal(app.snapshot().phase,'active');assert.ok(sameIdentifiedPair(app.snapshot().row,f.db.names.get(dentName)!.rows[0]));
 assert.equal(await app.abandon(),true);assert.equal(f.countsUI().returns,2);assert.equal(f.countsUI().locks,0);assert.equal(app.snapshot().phase,'idle');assert.deepEqual(f.db.writes,[dentName,dentName]);
 }finally{await f.close();}
});

test('actual catalogue refresh invalidates old button token and Massif successor before title resume is preserved',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts'),app=createIdentifiedAlpineController(f.ports);
 assert.ok(await app.enterDent());assert.ok(await app.close());const rows=await app.refreshRows(),first=rows.find(x=>x.resume)?.resume;assert.ok(first);const refreshed=await app.refreshRows(),second=refreshed.find(x=>x.resume)?.resume;assert.ok(second);assert.notEqual(first,second);assert.equal(await app.resume(first),false);
 const old=f.db.names.get(dentName)!.rows[0];f.db.putFixture(massifName,[{id:'massif-'+U[0],origin:'avent-'+U[0],opaque:'foreign preserved'}]);assert.equal(await app.resume(second),false);assert.equal(app.snapshot().phase,'idle');assert.equal(f.countsUI().locks,0);assert.ok(sameIdentifiedPair(f.db.names.get(dentName)!.rows[0],old));assert.equal(f.db.names.get(massifName)!.rows[0].opaque,'foreign preserved');const linked=await app.refreshRows();assert.ok(linked.some(x=>x.kind==='dent'&&x.status==='linked'&&!x.resume));assert.ok(linked.some(x=>x.kind==='massif'&&x.status==='preserve'&&!x.resume));assert.deepEqual(f.db.writes,[dentName]);
 }finally{await f.close();}
});
test('pagehide during actual source host await invalidates epoch and genuine ordinary lock; no mount or write',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts');let resolve!:(v:typeof f.host)=>void;const held=new Promise<typeof f.host>(r=>resolve=r),app=createIdentifiedAlpineController({...f.ports,host:()=>held});const pending=app.enterDent();assert.ok(app.blocksOrdinary());app.pagehide();assert.equal(app.snapshot().phase,'disposed');assert.equal(f.lease.current(),false);resolve(f.host);assert.equal(await pending,false);assert.equal(f.rig.witnessCount(),0);assert.deepEqual(f.db.writes,[]);assert.ok(await f.lease.releaseAfterRetire());const fresh=await createAdventureOwnership().acquire(U[0]);assert.ok(fresh);fresh.retire();assert.ok(await fresh.releaseAfterRetire());
 }finally{await f.close();}
});
test('pagehide during real title stage attachment prevents stale mount, revokes fresh adventure lease',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts'),app=createIdentifiedAlpineController(f.ports);
 assert.ok(await app.enterDent());assert.ok(await app.close());const e=(await app.refreshRows()).find(x=>x.resume);assert.ok(e?.resume);const before=f.rig.witnessCount();let hidden=false;const hide=()=>{hidden=true;app.pagehide();};f.rig.scene.addEventListener('childadded',hide);try{assert.equal(await app.resume(e.resume),false);}finally{f.rig.scene.removeEventListener('childadded',hide);}
 assert.ok(hidden);assert.equal(app.snapshot().phase,'disposed');assert.equal(f.rig.witnessCount(),before);assert.equal(f.rig.scene.children.length,2);assert.equal(f.countsUI().returns,1);const fresh=await createAdventureOwnership().acquire(U[0]);assert.ok(fresh);fresh.retire();assert.ok(await fresh.releaseAfterRetire());assert.deepEqual(f.db.writes,[dentName]);
 }finally{await f.close();}
});
test('actual final save lost ACK transitions recovery, no return until explicit abandon releases',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts'),app=createIdentifiedAlpineController(f.ports);
 assert.ok(await app.enterDent());assert.ok(app.step(.1,{steer:0,throttle:0}));f.db.writeFault='lost';assert.equal(await app.close(),false);assert.equal(app.snapshot().phase,'recovery');assert.equal(app.blocksOrdinary(),true);assert.equal(f.countsUI().returns,0);assert.equal(f.db.names.get(dentName)!.rows[0].revision,2);assert.equal(await app.save(),false);assert.equal(app.step(.1,{steer:0,throttle:0}),false);f.db.writeFault='';assert.ok(await app.abandon());assert.equal(f.countsUI().returns,1);assert.equal(f.lease.current(),false);assert.deepEqual(f.db.writes,[dentName,dentName]);
 }finally{await f.close();}
});

test('ordinary admission changes while actual host await pending: no checkpoint, no stale gate activation',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts');let available=true,resolve!:(h:typeof f.host)=>void,competing:Promise<boolean>|undefined;const held=new Promise<typeof f.host>(r=>resolve=r),app=createIdentifiedAlpineController({...f.ports,ordinary:()=>{competing??=app.enterDent();return available?f.ports.ordinary():null;},host:()=>held});const pending=app.enterDent();assert.ok(app.blocksOrdinary());assert.equal(await competing,false);available=false;resolve(f.host);assert.equal(await pending,false);assert.equal(app.snapshot().phase,'idle');assert.equal(f.gate.locked(),false);assert.equal(f.lease.current(),true);assert.equal(f.claim.current(),true);assert.equal(f.rig.witnessCount(),0);assert.deepEqual(f.db.writes,[]);
 }finally{await f.close();}
});

test('actual opaque Dent and Massif preservation exports exact captured copies with honest stale/partial status and no writes',async()=>{
 const db=new PairBoundary(),f=await fixture(db);try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts'),{inspectPreservation}=await import('../src/adventure-preservation.ts');f.setTitle(true);
 const dent={id:'foreign-dent',origin:'opaque-dent',primary:'original\r\nraw',backup:'old\u0000copy',metadata:{opaque:true}},massif={id:'foreign-massif',origin:'opaque-massif',primary:'massif primary',backup:'massif backup',metadata:new Uint8Array([9,7])};db.putFixture(dentName,[dent]);db.putFixture(massifName,[massif]);
 const app=createIdentifiedAlpineController(f.ports),rows=await app.refreshRows(),d=rows.find(x=>x.kind==='dent'),m=rows.find(x=>x.kind==='massif');assert.ok(d?.preserve&&!d.resume);assert.ok(m?.preserve&&!m.resume);assert.match(m.label,/Métadonnées incomplètes/);
 const first=await app.exportPreservation(d.preserve);assert.ok(first?.complete&&!first.captured);const decoded=inspectPreservation(first.raw)!;assert.ok(decoded);assert.deepEqual(decoded.copies,{primary:{kind:'value',value:dent.primary},backup:{kind:'value',value:dent.backup}});
 const changed={...dent,primary:'outside changed'};db.names.get(dentName)!.rows[0]=changed;const stale=await app.exportPreservation(d.preserve);assert.ok(stale?.captured&&stale.complete);assert.deepEqual(inspectPreservation(stale.raw)?.copies,decoded.copies);assert.deepEqual(db.names.get(dentName)!.rows,[changed]);
 const partial=await app.exportPreservation(m.preserve);assert.ok(partial?.captured&&!partial.complete);assert.deepEqual(inspectPreservation(partial.raw)?.copies,{primary:{kind:'value',value:massif.primary},backup:{kind:'value',value:massif.backup}});assert.deepEqual(inspectPreservation(partial.raw)?.metadata,{kind:'unsupported'});assert.deepEqual(db.names.get(massifName)!.rows,[massif]);assert.deepEqual(db.writes,[]);
 }finally{await f.close();}
});
test('actual genesis lost ACK never revives source; explicit recovery abandonment drains actual ordinary adventure',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts'),app=createIdentifiedAlpineController(f.ports);f.db.writeFault='lost';
 assert.equal(await app.enterDent(),false);assert.equal(app.snapshot().phase,'recovery');assert.equal(app.blocksOrdinary(),true);assert.equal(f.gate.locked(),true);assert.equal(f.counts().resumes,0);assert.equal(f.rig.witnessCount(),0);assert.equal(f.countsUI().returns,0);assert.equal(f.db.names.get(dentName)!.rows.length,1);f.db.writeFault='';assert.ok(await app.abandon());assert.equal(f.lease.current(),false);assert.equal(f.countsUI().returns,1);assert.deepEqual(f.db.writes,[dentName]);assert.equal(f.counts().resumes,0);
 }finally{await f.close();}
});

test('actual paid J6 ordinary route through explicit identified UI feature port mounts real Dent model',async()=>{
 const {makeJ6OrdinaryDentGateFixture}=await import('./j6-massif-cross-fixture.ts'),paid=makeJ6OrdinaryDentGateFixture();console.log('actual paid outward route',paid.steps);
 const {dentFixtureIdentity}=await import('./identified-dent-preparation-fixture.ts'),{encodeIdentityEnvelope}=await import('../src/adventure-identity.ts'),{createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts');
 const provider=()=>({j6LiveLabCodec:true as const}),db=new PairBoundary(),pair=repos(db,5000,provider),id=dentFixtureIdentity();
 const f=await identifiedDentFixture({...pair,raw:encodeIdentityEnvelope(id,paid.ordinaryPrior),backupRaw:encodeIdentityEnvelope(id,paid.ordinaryBackup),codec:provider,j6Enabled:true,advance:false,modelTimeout:12000});let returned=0;
 try{const app=createIdentifiedAlpineController({...pair,ordinary:()=>Object.freeze({gate:f.gate,owner:f.owner}),host:async()=>f.host,title:()=>false,beginTitleLock:()=>true,endTitleLock:()=>{},returnToTitle:()=>{returned++;},codec:provider,j6Enabled:true,ordinaryEntryOptions:()=>({}),viewAngle:()=>0,turn:()=>{},zoom:()=>{},urls:dentFixtureUrls,timeout:12000});
 assert.ok(app.entryAvailable());const before=f.writer.ackGeneration(),funds=JSON.stringify(f.source.world.bag),graph=JSON.stringify(f.source.world.j6);
 assert.equal(await app.enterDent(),true,JSON.stringify(app.snapshot().notice));assert.equal(app.snapshot().phase,'active');assert.equal(app.snapshot().session!.cloches.world.j6?.version,2);assert.equal(JSON.stringify(app.snapshot().session!.cloches.world.j6),graph);assert.equal(JSON.stringify(app.snapshot().session!.cloches.world.bag),funds);assert.equal(f.writer.ackGeneration(),before+1);assert.equal(f.rig.witnessCount(),1);assert.deepEqual(db.writes,[dentName]);assert.ok(await app.abandon());assert.equal(returned,1);assert.equal(f.lease.current(),false);assert.equal(f.counts().resumes,0);
 }finally{await f.close();}
});

test('actual Dent foot diagonal at rotated camera advances capped native speed and draws once, no recovery',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts'),{alpineMovement}=await import('../src/alpine-app.ts'),{nativeDentDockTarget,poseNativeDent,presentationNativeDent}=await import('../src/expedition-dent.ts'),{dentIsland}=await import('../src/dent-terrain.ts');const app=createIdentifiedAlpineController(f.ports);assert.ok(await app.enterDent());
 const s=app.snapshot().session!,dock=dentIsland(s.cloches.world.seed).dock.berth;
 // Actual native helm to genuine dock, every tick through mounted UI owner.
 for(let i=0;i<1800&&nativeDentDockTarget(s)!=='dent';i++){
  const p=poseNativeDent(s),dx=dock.x-p.x,dz=dock.z-p.z,L=Math.hypot(dx,dz),a=Math.atan2(dx,dz)-p.heading,delta=Math.atan2(Math.sin(a),Math.cos(a));assert.ok(app.step(.1,{steer:Math.max(-1,Math.min(1,delta*3)),throttle:Math.abs(delta)<.3&&L>.74?Math.min(.75,L*.48):0}),'actual native sailing tick');
 }
 assert.equal(nativeDentDockTarget(s),'dent');assert.ok(app.act());const before=presentationNativeDent(s)!;assert.equal(before.atSea,false);
 const move=alpineMovement(new Set(['d','s']),new Map<number,string>(),Math.PI/4);assert.ok(move.dir.x>1.4);const draws=f.rig.witnessCount();assert.equal(app.step(.1,move.helm,move.dir,move.sprint),true);const after=presentationNativeDent(s)!;assert.equal(app.snapshot().phase,'active');assert.equal(f.rig.witnessCount(),draws+1);assert.ok(Math.abs(Math.hypot(after.player.x-before.player.x,after.player.z-before.player.z)-.47)<1e-5);assert.ok(after.player.x>before.player.x);assert.ok(await app.abandon());
 }finally{await f.close();}
});
test('real title stage attachment changes actual title state before asynchronous resume publication; no stale mount',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts'),app=createIdentifiedAlpineController(f.ports);
 assert.ok(await app.enterDent());assert.ok(await app.close());const e=(await app.refreshRows()).find(x=>x.resume);assert.ok(e?.resume);const before=f.rig.witnessCount();
 let changed=false;const leave=()=>{changed=true;f.setTitle(false);};f.rig.scene.addEventListener('childadded',leave);
 try{const resumed=await app.resume(e.resume);if(resumed)await app.abandon();assert.equal(resumed,false);assert.ok(changed);assert.equal(app.snapshot().phase,'idle');assert.equal(f.countsUI().locks,0);assert.equal(f.countsUI().returns,1);assert.equal(f.rig.scene.children.length,2);assert.equal(f.rig.witnessCount(),before+1);const fresh=await createAdventureOwnership().acquire(U[0]);assert.ok(fresh);fresh.retire();assert.ok(await fresh.releaseAfterRetire());}finally{f.rig.scene.removeEventListener('childadded',leave);}
 }finally{await f.close();}
});

test('actual close returnToTitle callback triggers pagehide; disposed controller cannot resurrect idle',async()=>{
 const f=await fixture();try{const {createIdentifiedAlpineController}=await import('../src/identified-alpine-controller.ts');let app:ReturnType<typeof createIdentifiedAlpineController>,called=0;
 app=createIdentifiedAlpineController({...f.ports,returnToTitle:()=>{f.ports.returnToTitle();called++;app.pagehide();}});
 assert.ok(await app.enterDent());await app.close();assert.equal(called,1);assert.equal(app.snapshot().phase,'disposed');assert.equal(app.blocksOrdinary(),true);assert.equal(f.lease.current(),false);assert.equal(f.countsUI().returns,1);assert.equal(await app.enterDent(),false);
 }finally{await f.close();}
});
