import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actualCapeBench} from './identified-massif-cape-fixture.ts';
import {campPlacementOptions as opts} from './identified-massif-camp-placement-fixture.ts';
import * as R from '../src/adventure-massif-runtime.ts';
import * as P from '../src/adventure-pair-store.ts';
import {saveIdentifiedExpedition,sameIdentity} from '../src/adventure-codec.ts';
import {stock} from '../src/world.ts';
function exactRows(f:Awaited<ReturnType<typeof actualCapeBench>>,row:P.SealedPair){assert.ok(P.sameIdentifiedPair(f.db.names.get(f.name)!.rows[0],row));assert.ok(P.sameIdentifiedPair(f.db.names.get(f.dentDBName)!.rows[0],f.historical));}
test('actual repaired native bench, real carried rope/fibre and prospective authentic cape before one paid mounted cut',async()=>{
 const f=await actualCapeBench(),m=f.m,w=m.session.cloches.world,row=m.row,source=saveIdentifiedExpedition(m.session),writes=f.db.writes.length,draws=f.rig.witnessCount(),children=f.rig.scene.children.length,hero=f.rig.hero();
 const A=await import('../src/adventure-massif-cape-preparation.ts').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('adventure-massif-cape-preparation.ts'))return null;throw e;});
 let n:R.MountedIdentifiedMassifOwner|undefined,offer:any;
 try{
 assert.ok(A,'actual private prospective Cape issuer required');assert.equal(stock(w).corde,2);assert.equal(w.bag.fibre,3);assert.equal(hero.actualGear.cape,'none');assert.equal(hero.capeVisible,false);
 const q=R.quoteMountedMassifCape(m);assert.ok(q.ok);assert.deepEqual(q.parts,[{key:'corde',have:2,need:2},{key:'fibre',have:3,need:2}]);assert.equal(saveIdentifiedExpedition(m.session),source);
 assert.equal(A.createIdentifiedMassifCapePreparation({...m},opts).offer(),null);
 offer=A.createIdentifiedMassifCapePreparation(m,opts).offer();assert.ok(offer);assert.equal((await offer.confirm(false)).kind,'refused');
 const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
 const view=A.inspectPreparedMassifCape(p.ticket,p.prepared);assert.ok(view);const deepStarted=performance.now();assert.ok(view.current());const deepMs=performance.now()-deepStarted,shallowStarted=performance.now();assert.ok(view.codecCurrent());console.log('actual Cape guard ms',JSON.stringify({deep:deepMs,codec:performance.now()-shallowStarted}));assert.equal(stock(view.session.cloches.world).cape,true);assert.equal(stock(view.session.cloches.world).corde,0);assert.equal(view.session.cloches.world.bag.fibre,1);
 assert.equal(stock(w).cape,false);assert.equal(hero.actualGear.cape,'none');assert.equal(hero.capeVisible,false);assert.ok(hero.scene.getObjectByName('CapeDoublee'),'authentic prospective cape model loaded but not equipped');
 assert.equal(f.rig.scene.children.length,children);assert.equal(f.rig.witnessCount(),draws);assert.equal(f.db.writes.length,writes);assert.equal(saveIdentifiedExpedition(m.session),source);
 const casStarted=performance.now(),r=await m.repo.reviseMounted(p.ticket);if(r.kind!=='committed')console.log('actual Cape CAS failure',JSON.stringify({result:r,elapsedMs:performance.now()-casStarted,writes:f.db.writes.length-writes,physicalRevision:f.db.names.get(f.name)!.rows[0].revision,viewCurrent:view.current(),sourceClaim:m.claim.current(),sourceLease:m.lease.current(),actualGear:hero.actualGear,capeVisible:hero.capeVisible,calls:f.db.calls.slice(-20)}));assert.equal(r.kind,'committed',JSON.stringify(r));if(r.kind!=='committed')return;console.log('actual Cape CAS ms',Math.round(performance.now()-casStarted));
 assert.equal(r.row.revision,row.revision+1);assert.equal(r.row.primary,view.raw);assert.equal(r.row.backup,row.primary);assert.deepEqual(r.row.backupSeal,row.primarySeal);assert.deepEqual(f.db.writes.slice(writes),[f.name]);exactRows(f,r.row);
 assert.equal(hero.actualGear.cape,'none');assert.equal(hero.capeVisible,false);assert.equal(w.bag.fibre,3);assert.equal(stock(w).corde,2);assert.equal(f.rig.witnessCount(),draws);assert.equal(saveIdentifiedExpedition(m.session),source);
 const ack=P.inspectCommittedMassifRevision(r,p.ticket,m.repo);assert.ok(ack&&ack.kind==='local'&&ack.command.kind==='craft-cape');
 assert.equal((await R.mountCommittedMassifCape({...r},p.ticket,p.prepared,opts)).kind,'refused');
 const out=await R.mountCommittedMassifCape(r,p.ticket,p.prepared,opts);assert.equal(out.kind,'mounted');if(out.kind!=='mounted')return;n=out.owner;
 assert.ok(n.current());assert.equal(n.lease,m.lease);assert.notEqual(n.claim,m.claim);assert.ok(sameIdentity(n.identity,m.identity));assert.equal(m.claim.current(),false);assert.equal(m.current(),false);
 const next=n.session.cloches.world;assert.equal(next.t,w.t);assert.equal(stock(next).cape,true);assert.equal(stock(next).corde,0);assert.equal(next.bag.fibre,1);assert.equal(next.bag.bois,8);assert.equal(next.player.hp,100);
 assert.equal(hero.actualGear.cape,'base');assert.equal(hero.capeVisible,true);assert.equal(f.rig.witnessCount(),draws+1);assert.ok(hero.scene.getObjectByName('CapeDoublee'));
 await offer.cancel();assert.ok(n.current());assert.equal(await m.abandon(),false);assert.equal(A.createIdentifiedMassifCapePreparation(n,opts).offer(),null);assert.equal((await m.repo.reviseMounted(p.ticket)).kind,'refused');assert.equal((await R.mountCommittedMassifCape(r,p.ticket,p.prepared,opts)).kind,'refused');assert.deepEqual(f.db.writes.slice(writes),[f.name]);exactRows(f,r.row);console.log('actual Cape carried rope native',JSON.stringify({nativeDentSteps:f.route.steps,mountedSteps:f.steps,revision:n.row.revision,bag:next.bag,stock:stock(next),hp:next.player.hp}));
 }finally{await offer?.cancel();await n?.abandon();await f.close();}
});
test('real prospective cape asset missing: no debit, no mounted change, exact old source thaws',async()=>{
 const f=await actualCapeBench({cape:null}),m=f.m,row=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount(),source=saveIdentifiedExpedition(m.session),hero=f.rig.hero();
 const A=await import('../src/adventure-massif-cape-preparation.ts'),offer=A.createIdentifiedMassifCapePreparation(m,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.deepEqual(p,{kind:'refused',reason:'target-gear',sourceFrozen:false});await offer.cancel();assert.ok(m.current());assert.equal(saveIdentifiedExpedition(m.session),source);assert.equal(hero.actualGear.cape,'none');assert.equal(hero.capeVisible,false);assert.equal(f.db.writes.length,writes);assert.equal(f.rig.witnessCount(),draws);exactRows(f,row);}
 finally{await offer.cancel();await f.close();}
});
test('actual prospective cape geometry revoked during write boundary: no put or stale payment',async()=>{
 const f=await actualCapeBench(),m=f.m,row=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount(),hero=f.rig.hero();
 const A=await import('../src/adventure-massif-cape-preparation.ts'),offer=A.createIdentifiedMassifCapePreparation(m,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
 const mesh=hero.scene.getObjectByName('CapeDoublee') as unknown as import('three').Mesh;assert.ok(mesh?.isMesh);const attr=mesh.geometry.getAttribute('position'),x=attr.getX(0);let changed=false,put=0;
 f.db.beforeWriteTransaction=name=>{if(name===f.name){attr.setX(0,x+.25);changed=true;}};f.db.beforeAdd=name=>{if(name===f.name)put++;};
 const r=await m.repo.reviseMounted(p.ticket);assert.equal(r.kind,'recovery');assert.ok(changed);assert.equal(put,0);assert.equal(f.db.writes.length,writes);attr.setX(0,x);
 await offer.cancel();assert.equal(m.current(),false);assert.equal((await m.repo.reviseMounted(p.ticket)).kind,'refused');assert.equal(P.inspectCommittedMassifRevision(r,p.ticket,m.repo),null);assert.equal(stock(m.session.cloches.world).corde,2);assert.equal(m.session.cloches.world.bag.fibre,3);assert.equal(hero.capeVisible,false);assert.equal(f.rig.witnessCount(),draws);exactRows(f,row);
 }finally{await offer.cancel();await f.close();}
});

test('actual final source provider callback mutates hidden prospective cape: no stale full proof or payment',async()=>{
 let hook=()=>{};const f=await actualCapeBench(undefined,()=>{hook();return {};});
 const m=f.m,row=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount(),hero=f.rig.hero();
 const A=await import('../src/adventure-massif-cape-preparation.ts'),offer=A.createIdentifiedMassifCapePreparation(m,opts).offer();assert.ok(offer);
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;
 const view=A.inspectPreparedMassifCape(p.ticket,p.prepared);assert.ok(view);const mesh=hero.scene.getObjectByName('CapeDoublee') as unknown as import('three').Mesh;assert.ok(mesh?.isMesh);const attr=mesh.geometry.getAttribute('position'),x=attr.getX(0);
 let count=0;hook=()=>{count++;};assert.ok(view.current());const total=count;assert.ok(total>0);
 let changed=false;count=0;hook=()=>{if(++count===total){attr.setX(0,x+.25);changed=true;}};
 const current=view.current();hook=()=>{};console.log('actual Cape last source callback',JSON.stringify({total,count,changed,current}));
 assert.ok(changed,'actual last provider callback hit');assert.equal(current,false,'last callback must not leave stale prospective proof');
 const r=await m.repo.reviseMounted(p.ticket);assert.equal(r.kind,'refused');assert.equal(f.db.writes.length,writes);attr.setX(0,x);assert.equal(view.current(),false);await offer.cancel();assert.ok(m.current(),'pre-begin candidate fault leaves exact old source safe');assert.equal(hero.capeVisible,false);assert.equal(f.rig.witnessCount(),draws);exactRows(f,row);
 }finally{hook=()=>{};await offer.cancel();await f.close();}
});
test('actual hidden prospective cape mutation after final durable read: no ACK brand or obsolete source, true title resume one payment',async()=>{
 const f=await actualCapeBench(),m=f.m,row=m.row,writes=f.db.writes.length,draws=f.rig.witnessCount(),hero=f.rig.hero();
 const A=await import('../src/adventure-massif-cape-preparation.ts'),offer=A.createIdentifiedMassifCapePreparation(m,opts).offer();assert.ok(offer);let n:R.MountedIdentifiedMassifOwner|undefined;
 try{const p=await offer.confirm(true);assert.equal(p.kind,'prepared');if(p.kind!=='prepared')return;const view=A.inspectPreparedMassifCape(p.ticket,p.prepared);assert.ok(view);
 const mesh=hero.scene.getObjectByName('CapeDoublee') as unknown as import('three').Mesh;assert.ok(mesh?.isMesh);const attr=mesh.geometry.getAttribute('position'),x=attr.getX(0);let reads=0,changed=false;
 f.db.afterRead=name=>{if(f.db.writes.length===writes+1&&name===f.name&&++reads===2)queueMicrotask(()=>queueMicrotask(()=>{attr.setX(0,x+.25);changed=true;}));};
 const r=await m.repo.reviseMounted(p.ticket);assert.equal(r.kind,'recovery');assert.ok(changed);const physical=f.db.names.get(f.name)!.rows[0] as P.SealedPair;assert.equal(physical.revision,row.revision+1);assert.equal(physical.primary,view.raw);assert.equal(physical.backup,row.primary);assert.deepEqual(f.db.writes.slice(writes),[f.name]);exactRows(f,physical);
 assert.equal(P.inspectCommittedMassifRevision(r,p.ticket,m.repo),null);assert.equal(hero.capeVisible,false);assert.equal(f.rig.witnessCount(),draws);assert.equal(stock(m.session.cloches.world).corde,2);attr.setX(0,x);await offer.cancel();assert.equal(m.current(),false);assert.equal((await m.repo.reviseMounted(p.ticket)).kind,'refused');assert.equal(await m.abandon(),true);
 const resume=R.createIdentifiedMassifResume(m.dentRepo,m.repo,f.host,opts),out=await resume.open(physical,true);assert.equal(out.kind,'mounted');if(out.kind!=='mounted')return;n=out.owner;
 assert.ok(n.current());assert.equal(stock(n.session.cloches.world).cape,true);assert.equal(stock(n.session.cloches.world).corde,0);assert.equal(n.session.cloches.world.bag.fibre,1);assert.equal(hero.actualGear.cape,'base');assert.equal(hero.capeVisible,true);assert.equal(f.rig.witnessCount(),draws+1);assert.deepEqual(f.db.writes.slice(writes),[f.name]);exactRows(f,physical);assert.equal(A.createIdentifiedMassifCapePreparation(n).offer(),null);
 }finally{await offer.cancel();await n?.abandon();await f.close();}
});
